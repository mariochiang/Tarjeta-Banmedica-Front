export interface PermisoResponse {
  token: string;
  nombre: string;
  code:string;
  descripcion: string;
  estado: 'AUTORIZADO' | 'SIN_AUTORIZACION' ;
  version?: string;
}
export interface PermisoDto extends PermisoResponse {
  image:string;
}
