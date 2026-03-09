export interface ErrorCodeConfig {
  message: string;
  logLevel: 'warn' | 'error';
  shouldNotify: boolean;
}

export const ERROR_CODE_MAP: Record<number, ErrorCodeConfig> = {
  400: {
    message: 'Solicitud inválida',
    logLevel: 'warn',
    shouldNotify: true
  },
  401: {
    message: 'Sesión expirada. Por favor, inicia sesión nuevamente',
    logLevel: 'warn',
    shouldNotify: true
  },
  403: {
    message: 'No tienes permisos para realizar esta acción',
    logLevel: 'warn',
    shouldNotify: true
  },
  404: {
    message: 'Recurso no encontrado',
    logLevel: 'warn',
    shouldNotify: true
  },
  409: {
    message: 'Conflicto con el estado actual del recurso',
    logLevel: 'warn',
    shouldNotify: true
  },
  422: {
    message: 'Error de validación',
    logLevel: 'warn',
    shouldNotify: true
  },
  429: {
    message: 'Demasiadas solicitudes. Por favor, intenta más tarde',
    logLevel: 'warn',
    shouldNotify: true
  },
  500: {
    message: 'Error del servidor. Por favor, intenta más tarde',
    logLevel: 'error',
    shouldNotify: true
  },
  502: {
    message: 'Error de conexión con el servidor',
    logLevel: 'error',
    shouldNotify: true
  },
  503: {
    message: 'Servicio no disponible temporalmente',
    logLevel: 'error',
    shouldNotify: true
  },
  504: {
    message: 'Tiempo de espera agotado',
    logLevel: 'error',
    shouldNotify: true
  }
};

export function getErrorConfig(status: number): ErrorCodeConfig | null {
  return ERROR_CODE_MAP[status] || null;
}
