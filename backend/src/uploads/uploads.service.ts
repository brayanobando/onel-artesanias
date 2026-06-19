import {
  Injectable,
  BadRequestException,
  Logger,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';
import * as Minio from 'minio';

export interface UploadResult {
  url: string;
  publicId: string;
  provider: 'cloudinary' | 'minio' | 'local';
}

@Injectable()
export class UploadsService implements OnModuleInit {
  private readonly logger = new Logger(UploadsService.name);
  private cloudinary: any = null;
  private minioClient: Minio.Client | null = null;
  private minioBucket: string = 'onel-images';

  constructor(private readonly configService: ConfigService) {}

  async onModuleInit() {
    this.initCloudinary();
    await this.initMinio();
  }

  // ── Cloudinary ────────────────────────────────────────────────────────────
  private initCloudinary() {
    const cloudName = this.configService.get<string>('CLOUDINARY_CLOUD_NAME');
    const apiKey    = this.configService.get<string>('CLOUDINARY_API_KEY');
    const apiSecret = this.configService.get<string>('CLOUDINARY_API_SECRET');

    if (cloudName && apiKey && apiSecret &&
        cloudName !== 'your_cloud_name') {
      try {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const cloudinaryLib = require('cloudinary').v2;
        cloudinaryLib.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret });
        this.cloudinary = cloudinaryLib;
        this.logger.log('✅ Cloudinary inicializado');
      } catch {
        this.logger.warn('⚠️  Paquete cloudinary no instalado');
      }
    }
  }

  // ── MinIO ─────────────────────────────────────────────────────────────────
  private async initMinio() {
    const endpoint  = this.configService.get<string>('MINIO_ENDPOINT');
    const port      = parseInt(this.configService.get<string>('MINIO_PORT', '9000'), 10);
    const accessKey = this.configService.get<string>('MINIO_ACCESS_KEY');
    const secretKey = this.configService.get<string>('MINIO_SECRET_KEY');

    if (!endpoint || !accessKey || !secretKey) {
      this.logger.warn('⚠️  Variables MinIO no configuradas — usando almacenamiento local');
      return;
    }

    try {
      this.minioClient = new Minio.Client({
        endPoint: endpoint,
        port,
        useSSL: false,
        accessKey,
        secretKey,
      });

      this.minioBucket = this.configService.get<string>('MINIO_BUCKET', 'onel-images');

      // Crear bucket si no existe
      const exists = await this.minioClient.bucketExists(this.minioBucket);
      if (!exists) {
        await this.minioClient.makeBucket(this.minioBucket, 'us-east-1');
        this.logger.log(`📦 Bucket "${this.minioBucket}" creado`);
      }

      // Política pública de lectura para que las imágenes sean accesibles
      const policy = JSON.stringify({
        Version: '2012-10-17',
        Statement: [
          {
            Effect: 'Allow',
            Principal: { AWS: ['*'] },
            Action: ['s3:GetObject'],
            Resource: [`arn:aws:s3:::${this.minioBucket}/*`],
          },
        ],
      });
      await this.minioClient.setBucketPolicy(this.minioBucket, policy);

      this.logger.log(`✅ MinIO inicializado — bucket: ${this.minioBucket} en ${endpoint}:${port}`);
    } catch (error) {
      this.logger.error('❌ Error al inicializar MinIO:', error?.message ?? error);
      this.minioClient = null;
    }
  }

  // ── API pública ───────────────────────────────────────────────────────────
  async uploadImage(
    file: Express.Multer.File,
    folder: string = 'onel',
  ): Promise<UploadResult> {
    if (!file) throw new BadRequestException('No se proporcionó ningún archivo');

    const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedMimeTypes.includes(file.mimetype))
      throw new BadRequestException('Tipo no permitido. Use JPEG, PNG, WebP o GIF');

    if (file.size > 5 * 1024 * 1024)
      throw new BadRequestException('El archivo supera el máximo de 5 MB');

    if (this.cloudinary)  return this.uploadToCloudinary(file, folder);
    if (this.minioClient) return this.uploadToMinio(file, folder);
    return this.uploadToLocal(file, folder);
  }

  async uploadMultiple(
    files: Express.Multer.File[],
    folder: string = 'onel',
  ): Promise<UploadResult[]> {
    if (!files || files.length === 0)
      throw new BadRequestException('No se proporcionaron archivos');
    if (files.length > 10)
      throw new BadRequestException('Máximo 10 archivos por solicitud');
    return Promise.all(files.map((f) => this.uploadImage(f, folder)));
  }

  async deleteImage(publicId: string): Promise<{ message: string }> {
    if (this.cloudinary) {
      try {
        await this.cloudinary.uploader.destroy(publicId);
        return { message: 'Imagen eliminada de Cloudinary' };
      } catch {
        throw new BadRequestException('Error al eliminar de Cloudinary');
      }
    }

    if (this.minioClient) {
      try {
        await this.minioClient.removeObject(this.minioBucket, publicId);
        return { message: 'Imagen eliminada de MinIO' };
      } catch {
        throw new BadRequestException('Error al eliminar de MinIO');
      }
    }

    // Local
    try {
      const filePath = path.join(this.getLocalUploadsDir(), publicId);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      return { message: 'Imagen eliminada del almacenamiento local' };
    } catch {
      throw new BadRequestException('Error al eliminar imagen local');
    }
  }

  // ── Proveedores privados ──────────────────────────────────────────────────
  private async uploadToCloudinary(
    file: Express.Multer.File,
    folder: string,
  ): Promise<UploadResult> {
    try {
      const result = await new Promise<any>((resolve, reject) => {
        const uploadStream = this.cloudinary.uploader.upload_stream(
          {
            folder: `onel/${folder}`,
            resource_type: 'image',
            transformation: [{ quality: 'auto', fetch_format: 'auto' }],
          },
          (error: any, result: any) => {
            if (error) reject(error);
            else resolve(result);
          },
        );
        uploadStream.end(file.buffer);
      });
      return { url: result.secure_url, publicId: result.public_id, provider: 'cloudinary' };
    } catch (error) {
      this.logger.error('Cloudinary upload error', error);
      throw new BadRequestException('Error al subir imagen a Cloudinary');
    }
  }

  private async uploadToMinio(
    file: Express.Multer.File,
    folder: string,
  ): Promise<UploadResult> {
    try {
      const ext      = path.extname(file.originalname) || '.jpg';
      const filename = `${folder}/${Date.now()}-${Math.random().toString(36).substring(2, 8)}${ext}`;

      await this.minioClient!.putObject(
        this.minioBucket,
        filename,
        file.buffer,
        file.size,
        { 'Content-Type': file.mimetype },
      );

      const publicUrl = this.configService.get<string>('MINIO_PUBLIC_URL', 'http://localhost:9000');
      const url = `${publicUrl}/${this.minioBucket}/${filename}`;

      return { url, publicId: filename, provider: 'minio' };
    } catch (error) {
      this.logger.error('MinIO upload error', error);
      throw new BadRequestException('Error al subir imagen a MinIO');
    }
  }

  private async uploadToLocal(
    file: Express.Multer.File,
    folder: string,
  ): Promise<UploadResult> {
    try {
      const uploadsDir = path.join(this.getLocalUploadsDir(), folder);
      if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

      const ext      = path.extname(file.originalname) || '.jpg';
      const filename = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}${ext}`;
      const filePath = path.join(uploadsDir, filename);
      fs.writeFileSync(filePath, file.buffer);

      const baseUrl  = this.configService.get<string>('APP_URL', 'http://localhost:3001');
      const publicId = path.join(folder, filename);

      return { url: `${baseUrl}/uploads/${folder}/${filename}`, publicId, provider: 'local' };
    } catch (error) {
      this.logger.error('Local upload error', error);
      throw new BadRequestException('Error al guardar imagen localmente');
    }
  }

  private getLocalUploadsDir(): string {
    return this.configService.get<string>('UPLOADS_DIR', '/tmp/uploads');
  }
}
