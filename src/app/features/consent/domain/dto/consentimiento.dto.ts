export interface AutorizarRequestDto {
  token: string;
  rutBeneficiario?: string;
}

export interface RevocarRequestDto {
  token: string;
  rutBeneficiario?: string;
}

export interface ConsentimientoResponseDto {
  status: number;
}
