import {
  Consent,
  ConsentCatalogStatus,
  ConsentRegistryStatus,
  ConsentStatus,
  ConsentType
} from '../../consent/domain/consent.model';

// ASA 23-03-2026
// Factory del Consent de Tarjeta Digital (token mock alineado a consentimientos) para abrir mandato sin listar permisos.
export function createDigitalBenefitsCardConsent(): Consent {
  return new Consent({
    token: 'token-1',
    id: '1',
    idTipoConsentimiento: 1,
    type: ConsentType.DIGITAL_BENEFITS_CARD,
    nombre: 'Tarjeta Digital de Beneficios',
    descripcion:
      'Te permite acceder a beneficios y descuentos en establecimientos en convenio con Isapre Banmédica. No tiene costo, no requiere tarjeta física y puedes eliminarla cuando quieras.',
    estado_cons: ConsentCatalogStatus.ACTIVO,
    estado_registro: ConsentRegistryStatus.NO_AUTORIZADO,
    status: ConsentStatus.NOT_AUTHORIZED,
    icon: 'card',
    mandateText: '',
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15')
  });
}
