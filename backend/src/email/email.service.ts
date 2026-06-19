import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

interface EmailUser {
  firstName: string;
  lastName: string;
  email: string;
}

interface EmailOrder {
  orderNumber: string;
  total: number | string;
  status?: string;
  items?: Array<{
    quantity: number;
    unitPrice: number | string;
    subtotal: number | string;
    product: { name: string };
  }>;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private resend: any = null;
  private nodemailerTransport: any = null;
  private fromAddress: string;

  constructor(private readonly configService: ConfigService) {
    this.fromAddress = this.configService.get<string>(
      'EMAIL_FROM',
      'O\'nel Artesanías <noreply@onel-artesanias.com>',
    );
    this.initProvider();
  }

  private async initProvider() {
    const resendKey = this.configService.get<string>('RESEND_API_KEY');

    if (resendKey) {
      try {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const { Resend } = require('resend');
        this.resend = new Resend(resendKey);
        this.logger.log('Email provider: Resend');
        return;
      } catch {
        this.logger.warn('Resend package not installed — falling back to Nodemailer');
      }
    }

    await this.initNodemailer();
  }

  private async initNodemailer() {
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const nodemailer = require('nodemailer');

      const smtpHost = this.configService.get<string>('SMTP_HOST');
      const smtpPort = this.configService.get<number>('SMTP_PORT');
      const smtpUser = this.configService.get<string>('SMTP_USER');
      const smtpPass = this.configService.get<string>('SMTP_PASS');

      if (smtpHost && smtpUser) {
        this.nodemailerTransport = nodemailer.createTransport({
          host: smtpHost,
          port: smtpPort || 587,
          secure: smtpPort === 465,
          auth: { user: smtpUser, pass: smtpPass },
        });
        this.logger.log('Email provider: SMTP (Nodemailer)');
      } else {
        // Ethereal test account
        const testAccount = await nodemailer.createTestAccount();
        this.nodemailerTransport = nodemailer.createTransport({
          host: 'smtp.ethereal.email',
          port: 587,
          secure: false,
          auth: { user: testAccount.user, pass: testAccount.pass },
        });
        this.fromAddress = `O'nel Artesanías <${testAccount.user}>`;
        this.logger.log(`Email provider: Ethereal (test) — ${testAccount.user}`);
      }
    } catch {
      this.logger.error('Failed to initialize email provider');
    }
  }

  private async send(to: string, subject: string, html: string): Promise<void> {
    if (this.resend) {
      try {
        await this.resend.emails.send({ from: this.fromAddress, to, subject, html });
        return;
      } catch (error) {
        this.logger.error('Resend send error', error);
        throw error;
      }
    }

    if (this.nodemailerTransport) {
      try {
        const info = await this.nodemailerTransport.sendMail({
          from: this.fromAddress,
          to,
          subject,
          html,
        });
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const nodemailer = require('nodemailer');
        const previewUrl = nodemailer.getTestMessageUrl(info);
        if (previewUrl) {
          this.logger.log(`Email preview URL: ${previewUrl}`);
        }
        return;
      } catch (error) {
        this.logger.error('Nodemailer send error', error);
        throw error;
      }
    }

    this.logger.warn(`Email not sent (no provider configured): to=${to} subject=${subject}`);
  }

  private baseTemplate(content: string): string {
    return `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>O'nel Artesanías</title>
  <style>
    body { margin: 0; padding: 0; background-color: #0f0f0f; font-family: 'Segoe UI', Arial, sans-serif; color: #e8e8e8; }
    .wrapper { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { text-align: center; padding: 30px 0 20px; }
    .logo { font-size: 32px; font-weight: 900; letter-spacing: 2px; }
    .logo span:nth-child(1) { color: #ff6b6b; }
    .logo span:nth-child(2) { color: #ffa500; }
    .logo span:nth-child(3) { color: #ffd700; }
    .logo span:nth-child(4) { color: #7fff00; }
    .logo span:nth-child(5) { color: #00bfff; }
    .logo span:nth-child(6) { color: #9370db; }
    .tagline { color: #999; font-size: 12px; letter-spacing: 3px; text-transform: uppercase; margin-top: 4px; }
    .card { background-color: #1a1a1a; border-radius: 12px; padding: 32px; margin: 20px 0; border: 1px solid #2a2a2a; }
    .btn { display: inline-block; background: linear-gradient(135deg, #ff6b6b, #ffa500); color: #fff; text-decoration: none; padding: 14px 28px; border-radius: 8px; font-weight: 700; font-size: 16px; margin: 20px 0; }
    .divider { border: none; border-top: 1px solid #2a2a2a; margin: 20px 0; }
    .footer { text-align: center; color: #555; font-size: 12px; padding: 20px 0; }
    table { width: 100%; border-collapse: collapse; }
    th { text-align: left; color: #999; font-size: 12px; text-transform: uppercase; padding: 8px 0; border-bottom: 1px solid #2a2a2a; }
    td { padding: 10px 0; border-bottom: 1px solid #1e1e1e; font-size: 14px; }
    .total-row td { font-weight: 700; font-size: 16px; border-bottom: none; color: #ffa500; }
    .status-badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 700; }
    .status-confirmado { background: #1a3a1a; color: #7fff00; }
    .status-pendiente { background: #3a3a1a; color: #ffd700; }
    .status-cancelado { background: #3a1a1a; color: #ff6b6b; }
    .status-enviado { background: #1a2a3a; color: #00bfff; }
    .status-entregado { background: #1a1a3a; color: #9370db; }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="header">
      <div class="logo">
        <span>O</span><span>'</span><span>n</span><span>e</span><span>l</span><span> Artesanías</span>
      </div>
      <div class="tagline">Puerto Caicedo · Putumayo · Colombia</div>
    </div>
    ${content}
    <div class="footer">
      <p>O'nel Artesanías Puerto Caicedo Putumayo</p>
      <p>© ${new Date().getFullYear()} Todos los derechos reservados</p>
      <p style="color:#333">Si no solicitaste este email, ignóralo.</p>
    </div>
  </div>
</body>
</html>`;
  }

  async sendWelcome(user: EmailUser): Promise<void> {
    const html = this.baseTemplate(`
      <div class="card">
        <h1 style="color:#ffa500;margin-top:0">¡Bienvenido/a, ${user.firstName}! 🎨</h1>
        <p>Nos alegra tenerte en la familia de <strong>O'nel Artesanías</strong>, tu destino para descubrir y adquirir las más hermosas artesanías del Putumayo.</p>
        <p>En nuestra tienda encontrarás:</p>
        <ul style="color:#ccc;line-height:1.8">
          <li>Tejidos a mano por artesanas Wayuu y locales</li>
          <li>Cerámicas y tallas en madera únicas</li>
          <li>Joyería artesanal con materiales naturales</li>
          <li>Y mucho más...</li>
        </ul>
        <hr class="divider" />
        <p style="color:#999;font-size:14px">Cada compra apoya directamente a los artesanos de Puerto Caicedo y sus familias.</p>
      </div>
    `);

    await this.send(user.email, "¡Bienvenido/a a O'nel Artesanías!", html);
  }

  async sendOrderConfirmation(order: EmailOrder, user: EmailUser): Promise<void> {
    const itemsHtml = order.items
      ? order.items
          .map(
            (item) => `
        <tr>
          <td>${item.product.name}</td>
          <td style="text-align:center">${item.quantity}</td>
          <td style="text-align:right">$${Number(item.unitPrice).toLocaleString('es-CO')} COP</td>
          <td style="text-align:right">$${Number(item.subtotal).toLocaleString('es-CO')} COP</td>
        </tr>`,
          )
          .join('')
      : '';

    const html = this.baseTemplate(`
      <div class="card">
        <h1 style="color:#7fff00;margin-top:0">Orden Confirmada ✓</h1>
        <p>Hola <strong>${user.firstName}</strong>, hemos recibido tu pedido.</p>

        <div style="background:#111;border-radius:8px;padding:16px;margin:16px 0">
          <span style="color:#999;font-size:12px">NÚMERO DE ORDEN</span>
          <div style="font-size:20px;font-weight:700;color:#ffa500;letter-spacing:2px">${order.orderNumber}</div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Producto</th>
              <th style="text-align:center">Cant.</th>
              <th style="text-align:right">Precio unit.</th>
              <th style="text-align:right">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
          <tfoot>
            <tr class="total-row">
              <td colspan="3">Total</td>
              <td style="text-align:right">$${Number(order.total).toLocaleString('es-CO')} COP</td>
            </tr>
          </tfoot>
        </table>

        <hr class="divider" />
        <p style="color:#999;font-size:13px">Te notificaremos cuando tu pedido esté en camino.</p>
      </div>
    `);

    await this.send(
      user.email,
      `Confirmación de orden ${order.orderNumber} — O'nel Artesanías`,
      html,
    );
  }

  async sendPasswordReset(user: EmailUser, resetUrl: string): Promise<void> {
    const html = this.baseTemplate(`
      <div class="card">
        <h1 style="color:#00bfff;margin-top:0">Restablecer contraseña</h1>
        <p>Hola <strong>${user.firstName}</strong>, recibimos una solicitud para restablecer la contraseña de tu cuenta.</p>
        <p>Haz clic en el siguiente botón para crear una nueva contraseña:</p>
        <div style="text-align:center">
          <a href="${resetUrl}" class="btn">Restablecer contraseña</a>
        </div>
        <hr class="divider" />
        <p style="color:#999;font-size:13px">
          Este enlace expira en <strong>1 hora</strong>. Si no solicitaste este cambio, puedes ignorar este correo de forma segura — tu contraseña permanecerá igual.
        </p>
        <p style="color:#555;font-size:12px;word-break:break-all">
          Si el botón no funciona, copia y pega este enlace en tu navegador:<br/>
          <a href="${resetUrl}" style="color:#00bfff">${resetUrl}</a>
        </p>
      </div>
    `);

    await this.send(user.email, "Restablecimiento de contraseña — O'nel Artesanías", html);
  }

  async sendOrderStatusUpdate(order: EmailOrder, user: EmailUser): Promise<void> {
    const statusMessages: Record<string, string> = {
      CONFIRMADO: 'Tu pedido ha sido confirmado y está siendo preparado.',
      PREPARANDO: 'Los artesanos están preparando tu pedido con cariño.',
      ENVIADO: '¡Tu pedido está en camino! Pronto llegará a tus manos.',
      ENTREGADO: '¡Tu pedido fue entregado! Esperamos que lo disfrutes.',
      CANCELADO: 'Tu pedido ha sido cancelado.',
    };

    const statusColors: Record<string, string> = {
      CONFIRMADO: 'status-confirmado',
      PREPARANDO: 'status-pendiente',
      ENVIADO: 'status-enviado',
      ENTREGADO: 'status-entregado',
      CANCELADO: 'status-cancelado',
    };

    const status = order.status || 'PENDIENTE';
    const message = statusMessages[status] || 'El estado de tu pedido ha cambiado.';
    const badgeClass = statusColors[status] || 'status-pendiente';

    const html = this.baseTemplate(`
      <div class="card">
        <h1 style="color:#ffa500;margin-top:0">Actualización de tu pedido</h1>
        <p>Hola <strong>${user.firstName}</strong>, el estado de tu pedido cambió.</p>

        <div style="background:#111;border-radius:8px;padding:16px;margin:16px 0">
          <span style="color:#999;font-size:12px">ORDEN</span>
          <div style="font-size:18px;font-weight:700;color:#ffa500">${order.orderNumber}</div>
          <div style="margin-top:8px">
            <span class="status-badge ${badgeClass}">${status}</span>
          </div>
        </div>

        <p>${message}</p>
        <hr class="divider" />
        <p style="color:#999;font-size:13px">Gracias por comprar en O'nel Artesanías.</p>
      </div>
    `);

    await this.send(
      user.email,
      `Actualización de orden ${order.orderNumber} — O'nel Artesanías`,
      html,
    );
  }
}
