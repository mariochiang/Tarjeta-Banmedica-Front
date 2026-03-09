/**
 * Environment configuration for development
 * ASA 28-02-2026 - Todos los valores deben venir de variables de entorno o secrets
 * 
 * IMPORTANTE: Estos valores deben ser configurados mediante:
 * 1. File replacement en angular.json para diferentes entornos
 * 2. Scripts de build que generen este archivo desde variables de entorno
 * 3. Secrets management en CI/CD
 * 
 * NO hardcodear valores sensibles o específicos de entorno aquí.
 */
export const environment = {
  production: false,
  
  // API Configuration - DEBE venir de variables de entorno
  apiUrl: 'http://localhost:3000/api', // Reemplazar con NG_APP_API_URL en build
  
  // Application Info
  appName: 'Wallet Consent',
  version: '1.0.0',
  
  // Feature Flags
  enableLogging: true,
  enableMockData: true,
  
  // Timeouts (en milisegundos) - Configurables por entorno
  apiTimeout: 20000,
  mandateTimeout: 15000,
  cleanupTimeout: 25000,
  
  // Configuración PDF - Configurable por entorno
  pdfViewerParams: '#toolbar=1&navpanes=0&scrollbar=1',
  pdfDefaultMimeType: 'application/pdf',
  
  // Límites de seguridad - Configurable por entorno
  maxPayloadSizeKB: 10,
  
  // Puerto del servidor de desarrollo - Configurable en angular.json
  devServerPort: 51400
};
