export enum UserRole {
  AFILIADO = 'AFILIADO',
  CARGA = 'CARGA',
  EJECUTIVO = 'EJECUTIVO'
}

export interface UserSession {
  rutAfiliado: string;
  rutBeneficiario?: string;
  role: UserRole;
  token: string;
}

export interface DecodedToken {
  rutAfiliado?: string;
  rutBeneficiario?: string;
  role?: string;
  exp?: number;
  iat?: number;
  [key: string]: unknown;
}
