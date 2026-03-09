export enum ConsentStatus {
  NOT_AUTHORIZED = 'NOT_AUTHORIZED',
  AUTHORIZED = 'AUTHORIZED',
  REVOKED = 'REVOKED',
  REJECTED = 'REJECTED'
}

export enum ConsentCatalogStatus {
  ACTIVO = 'ACTIVO',
  DESACTIVO = 'DESACTIVO'
}

export enum ConsentRegistryStatus {
  AUTORIZADO = 'autorizado',
  NO_AUTORIZADO = 'no autorizado',
  REVOCADO = 'revocado',
  RECHAZADO = 'rechazado'
}

export enum ConsentType {
  DIGITAL_BENEFITS_CARD = 'DIGITAL_BENEFITS_CARD',
  EASY_REIMBURSEMENT = 'EASY_REIMBURSEMENT',
  ELECTRONIC_PRESCRIPTION_GES = 'ELECTRONIC_PRESCRIPTION_GES'
}

export class Consent {
  token!: string;
  id!: string;
  version?: string;
  idTipoConsentimiento?: number;
  type!: ConsentType;
  nombre!: string;
  descripcion!: string;
  estado_cons!: ConsentCatalogStatus;
  estado_registro!: ConsentRegistryStatus | null;
  status!: ConsentStatus;
  icon?: string;
  mandateText?: string;
  authorizedAt?: Date;
  revokedAt?: Date;
  createdAt!: Date;
  updatedAt!: Date;

  constructor(data: Omit<Consent, 'title' | 'description'>) {
    Object.assign(this, data);
  }

  get title(): string {
    return this.nombre;
  }

  get description(): string {
    return this.descripcion;
  }
}

export interface ConsentRequest {
  token: string;
  rutBeneficiario?: string;
  accepted: boolean;
}

export interface PermisoListResponse {
  token: string;
  nombre: string;
  descripcion: string;
  estado: ConsentRegistryStatus | null;
}

export interface ConsentResponse {
  success: boolean;
  message: string;
  data?: Consent;
  error?: string;
}
