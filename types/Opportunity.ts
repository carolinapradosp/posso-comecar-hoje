// types\Opportunity.ts
import { isStateCode } from "@/lib/location-state";
// Campos presentes tanto nos exemplos do JSON quanto nos anúncios publicados.
export const PAYMENT_UNITS = ["por hora", "pela diária", "pelo serviço"] as const;
export type PaymentUnit = (typeof PAYMENT_UNITS)[number];

export const OPPORTUNITY_STATUSES = ["open", "filled", "cancelled", "expired"] as const;
export type OpportunityStatus = (typeof OPPORTUNITY_STATUSES)[number];

export type Opportunity = {
  id: string;
  title: string;
  category: string;
  description: string;
  value: number;
  unit: PaymentUnit;
  date: string;
  startTime: string;
  endTime: string;
  neighborhood: string;
  city: string;
  // Opcional apenas para ler anúncios anteriores ao campo Estado.
  state?: string;
  advertiser: string;
  whatsapp?: string;
  status?: OpportunityStatus;
};

// Anúncios criados no navegador têm contato, situação e data de publicação.
export type LocalOpportunity = Opportunity & {
  whatsapp: string;
  status: OpportunityStatus;
  isDemo: true;
  createdAt: string;
  updatedAt?: string;
};

// O formulário trabalha com texto até que o anúncio seja salvo.
export type AnuncioFormValues = Omit<Opportunity, "id" | "status" | "value" | "whatsapp"> & {
  value: string;
  state: string;
  whatsapp: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isPaymentUnit(value: unknown): value is PaymentUnit {
  return PAYMENT_UNITS.some((unit) => unit === value);
}

function isStatus(value: unknown): value is OpportunityStatus {
  return OPPORTUNITY_STATUSES.some((status) => status === value);
}

function isValidDate(value: unknown): boolean {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T12:00:00Z");
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function isValidTime(value: unknown): boolean {
  return typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

const TEXT_FIELDS = [
  "title", "category", "description", "date", "startTime", "endTime",
  "neighborhood", "city", "advertiser",
] as const;

function hasTextFields(item: Record<string, unknown>) {
  return TEXT_FIELDS.every((key) => typeof item[key] === "string");
}

function isOpportunity(value: unknown): value is Opportunity {
  return isRecord(value) && hasTextFields(value) &&
    (value.state === undefined || isStateCode(value.state)) &&
    typeof value.id === "string" && isPaymentUnit(value.unit) &&
    typeof value.value === "number" && Number.isFinite(value.value) && value.value > 0 &&
    isValidDate(value.date) && isValidTime(value.startTime) && isValidTime(value.endTime) &&
    (value.whatsapp === undefined || typeof value.whatsapp === "string") &&
    (value.status === undefined || isStatus(value.status));
}

// Lê o formato existente sem alterar nem preencher os objetos do JSON.
export function readOpportunityList(value: unknown): Opportunity[] {
  if (!Array.isArray(value) || !value.every(isOpportunity)) {
    throw new Error("Há um anúncio inválido na lista de oportunidades.");
  }
  return value;
}

export function isLocalOpportunity(value: unknown): value is LocalOpportunity {
  return isRecord(value) &&
    typeof value.whatsapp === "string" && isStatus(value.status) &&
    value.isDemo === true && typeof value.createdAt === "string" &&
    (value.updatedAt === undefined || typeof value.updatedAt === "string") &&
    isOpportunity(value);
}

export function isAnuncioFormValues(value: unknown): value is AnuncioFormValues {
  return isRecord(value) && hasTextFields(value) && isStateCode(value.state) && isPaymentUnit(value.unit) &&
    typeof value.value === "string" && typeof value.whatsapp === "string";
}
