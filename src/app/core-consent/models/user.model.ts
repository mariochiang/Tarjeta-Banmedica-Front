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


export interface IBeneficiarioSession {
  username: number;
  rut: number;
  dv: string;
  nombres: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  fechaNacimiento: string; // ISO string
  edad: number;
  telefono?: number;
  genero: string;
  email?: string;
  parentesco?: string;
  tipo: "Afiliado" | "Carga";
}

export interface IAfiliateSession {
  username: number;
  rut: number;
  dv: string;
  nombres: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  fechaNacimiento: string; // ISO string
  edad: number;
  telefono?: number;
  genero: string;
  email?: string;
  tipo: "Afiliado";
  planBeneficio: string;
  isapre: string;
  beneficiarios: IBeneficiarioSession[];
  plan: string;
  origin:string | undefined
}

export interface IExcecutive {
  rut: string;
  dv: string;
  username: string;
  email: string;
  nombre: string;
  apellidos: string;
  telefono: unknown;
  cargo: string;
  area: string;
  empresa: string;
  mailPersonal: unknown;
  movil: unknown;
  context: string;
}

