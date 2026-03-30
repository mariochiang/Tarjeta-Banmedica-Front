export interface PermisoDto {
  token: string;
  nombre: string;
  descripcion: string;
  estado?: 'autorizado' | 'rechazado' | 'revocado' | null;
  version?: string;
}