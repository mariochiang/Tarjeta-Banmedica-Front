export class SecurityUtil {
  static sanitizeUrlParam(param: string | number | boolean): string {
    if (typeof param === 'number' || typeof param === 'boolean') {
      return String(param);
    }
    if (!param || typeof param !== 'string') {
      return '';
    }
    return encodeURIComponent(param.trim());
  }

  static validatePayloadSize(data: unknown, maxSizeKB: number = 100): { valid: boolean; error?: string } {
    try {
      const json = JSON.stringify(data);
      const sizeKB = new Blob([json]).size / 1024;
      if (sizeKB > maxSizeKB) {
        return { valid: false, error: `Payload excede tamaño máximo de ${maxSizeKB}KB` };
      }
      return { valid: true };
    } catch {
      return { valid: false, error: 'Error al validar tamaño del payload' };
    }
  }
}
