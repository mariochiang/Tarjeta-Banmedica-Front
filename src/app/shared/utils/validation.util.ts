export class ValidationUtil {
  private static readonly TOKEN_PATTERN = /^[a-zA-Z0-9\-_]+$/;
  private static readonly RUT_PATTERN = /^[0-9]{7,8}-[0-9kK]{1}$/;
  private static readonly MAX_TOKEN_LENGTH = 200;
  private static readonly MAX_RUT_LENGTH = 12;

  static validateToken(token: string): { valid: boolean; error?: string } {
    if (!token || typeof token !== 'string') {
      return { valid: false, error: 'Token es requerido' };
    }

    const trimmed = token.trim();
    if (trimmed.length === 0) {
      return { valid: false, error: 'Token no puede estar vacío' };
    }

    if (trimmed.length > this.MAX_TOKEN_LENGTH) {
      return { valid: false, error: `Token excede longitud máxima de ${this.MAX_TOKEN_LENGTH} caracteres` };
    }

    if (!this.TOKEN_PATTERN.test(trimmed)) {
      return { valid: false, error: 'Token contiene caracteres inválidos' };
    }

    return { valid: true };
  }

  static validateRut(rut: string): { valid: boolean; error?: string } {
    if (!rut || typeof rut !== 'string') {
      return { valid: false, error: 'RUT es requerido' };
    }

    const trimmed = rut.trim();
    if (trimmed.length === 0) {
      return { valid: false, error: 'RUT no puede estar vacío' };
    }

    if (trimmed.length > this.MAX_RUT_LENGTH) {
      return { valid: false, error: `RUT excede longitud máxima de ${this.MAX_RUT_LENGTH} caracteres` };
    }

    if (!this.RUT_PATTERN.test(trimmed)) {
      return { valid: false, error: 'RUT tiene formato inválido' };
    }

    return { valid: true };
  }

  static sanitizeString(input: string): string {
    if (!input || typeof input !== 'string') {
      return '';
    }

    try {
      return input
        .trim()
        .replace(/[<>]/g, '')
        .replace(/javascript:/gi, '')
        .replace(/on\w+=/gi, '')
        .replace(/data:/gi, '')
        .replace(/vbscript:/gi, '')
        .replace(/&#/g, '')
        .replace(/&lt;/g, '')
        .replace(/&gt;/g, '')
        .replace(/&amp;/g, '')
        .replace(/&quot;/g, '')
        .replace(/&apos;/g, '');
    } catch {
      return '';
    }
  }

  static validateObject(obj: unknown): { valid: boolean; error?: string } {
    if (!obj || typeof obj !== 'object') {
      return { valid: false, error: 'Objeto inválido' };
    }

    try {
      const str = JSON.stringify(obj);
      if (str.length > 10000) {
        return { valid: false, error: 'Objeto excede tamaño máximo permitido' };
      }
      return { valid: true };
    } catch {
      return { valid: false, error: 'Objeto no es serializable' };
    }
  }
}
