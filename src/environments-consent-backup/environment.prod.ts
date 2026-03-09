/**
 * Environment configuration for production
 * ASA 28-02-2026 - Todos los valores deben venir de variables de entorno o secrets
 * 
 * IMPORTANTE: Estos valores DEBEN ser configurados mediante:
 * 1. File replacement en angular.json para diferentes entornos
 * 2. Scripts de build que generen este archivo desde variables de entorno
 * 3. Secrets management en CI/CD
 * 
 * NO hardcodear valores sensibles o específicos de entorno aquí.
 * Este archivo se reemplaza automáticamente durante el build de producción.
 */
export const environment = {
  production: true,
  
  // API Configuration - DEBE venir de variables de entorno/secrets
  apiUrl: 'https://api.banmedica.cl', // Reemplazar con variable de entorno en CI/CD
  
  // Application Info
  appName: 'Wallet Consent',
  version: '1.0.0',
  
  // Feature Flags
  enableLogging: false,
  enableMockData: false,
  
  // Timeouts (en milisegundos) - Configurables por entorno
  apiTimeout: 20000,
  mandateTimeout: 15000,
  cleanupTimeout: 25000,
  
  // Configuración PDF - Configurable por entorno
  pdfViewerParams: '#toolbar=1&navpanes=0&scrollbar=1',
  pdfDefaultMimeType: 'application/pdf',
  
  // Límites de seguridad - Configurable por entorno
  maxPayloadSizeKB: 10,
  
  // Puerto del servidor de desarrollo - No aplica en producción
  devServerPort: 51400
};
