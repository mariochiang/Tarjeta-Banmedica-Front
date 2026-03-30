import { Consent, ConsentStatus, ConsentType, ConsentCatalogStatus, ConsentRegistryStatus } from '../consent.model';
import { PermisoDto } from '../dto/permiso.dto';

export class ConsentMapper {
  private static readonly ESTADO_REGISTRO_MAP: Map<string, ConsentRegistryStatus> = new Map([
    ['autorizado', ConsentRegistryStatus.AUTORIZADO],
    ['revocado', ConsentRegistryStatus.REVOCADO],
    ['rechazado', ConsentRegistryStatus.RECHAZADO]
  ]);

  private static readonly STATUS_MAP = new Map<ConsentRegistryStatus | null, ConsentStatus>([
    [ConsentRegistryStatus.AUTORIZADO, ConsentStatus.AUTHORIZED],
    [ConsentRegistryStatus.REVOCADO, ConsentStatus.REVOKED],
    [ConsentRegistryStatus.RECHAZADO, ConsentStatus.NOT_AUTHORIZED],
    [ConsentRegistryStatus.NO_AUTORIZADO, ConsentStatus.NOT_AUTHORIZED],
    [null, ConsentStatus.NOT_AUTHORIZED]
  ]);

  private static mapStringToEstadoRegistro(estado: string | null): ConsentRegistryStatus | null {
    if (!estado) {
      return null;
    }
    return this.ESTADO_REGISTRO_MAP.get(estado.toLowerCase()) ?? null;
  }

  private static normalizeEstadoRegistro(estado: ConsentRegistryStatus | null): ConsentRegistryStatus {
    return estado ?? ConsentRegistryStatus.NO_AUTORIZADO;
  }

  private static mapEstadoRegistroToStatus(estado: ConsentRegistryStatus | null): ConsentStatus {
    const normalized = this.normalizeEstadoRegistro(estado);
    return this.STATUS_MAP.get(normalized) ?? ConsentStatus.NOT_AUTHORIZED;
  }

  private static inferTipoConsentimiento(nombre: string): ConsentType {
    const nombreLower = nombre.toLowerCase();
    if (nombreLower.includes('reembolso')) {
      return ConsentType.EASY_REIMBURSEMENT;
    }
    if (nombreLower.includes('receta') || nombreLower.includes('ges')) {
      return ConsentType.ELECTRONIC_PRESCRIPTION_GES;
    }
    return ConsentType.DIGITAL_BENEFITS_CARD;
  }

  static fromPermisoDto(dto: PermisoDto): Consent {
    const estadoRegistro = this.mapStringToEstadoRegistro(dto.estado);
    const estadoRegistroNormalizado = this.normalizeEstadoRegistro(estadoRegistro);
    const token = dto.token || '';
    
    return new Consent({
      token: token,
      id: token,
      version: dto.version?.trim() || undefined,
      idTipoConsentimiento: undefined,
      nombre: dto.nombre || '',
      descripcion: dto.descripcion || '',
      estado_cons: ConsentCatalogStatus.ACTIVO,
      estado_registro: estadoRegistroNormalizado,
      status: this.mapEstadoRegistroToStatus(estadoRegistro),
      type: this.inferTipoConsentimiento(dto.nombre),
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }
}
