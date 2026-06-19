import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

/** Convierte todos los campos Decimal de Prisma a number en la respuesta JSON */
function transformDecimals(value: any): any {
  if (value === null || value === undefined) return value;

  // Decimal de Prisma tiene constructor.name === 'Decimal' y método toFixed()
  if (
    typeof value === 'object' &&
    value.constructor?.name === 'Decimal' &&
    typeof value.toFixed === 'function'
  ) {
    return parseFloat(value.toString());
  }

  if (Array.isArray(value)) {
    return value.map(transformDecimals);
  }

  if (typeof value === 'object') {
    const result: Record<string, any> = {};
    for (const key of Object.keys(value)) {
      result[key] = transformDecimals(value[key]);
    }
    return result;
  }

  return value;
}

@Injectable()
export class DecimalTransformInterceptor implements NestInterceptor {
  intercept(_ctx: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(map(transformDecimals));
  }
}
