// Siglas usadas para validar dados salvos. Os nomes exibidos vêm da API.
export const STATE_CODES = [
    "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA",
    "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN",
    "RS", "RO", "RR", "SC", "SP", "SE", "TO",
] as const;

export function isStateCode(value: unknown): value is string {
    return typeof value === "string" && STATE_CODES.some((code) => code === value);
}

// Compatibilidade restrita aos dados antigos deste protótipo.
export function getOpportunityState(item: { state?: unknown; city?: unknown }): string {
    if (isStateCode(item.state)) return item.state;
    if (item.state !== undefined) return "";
    return ["Itaquaquecetuba", "Poá", "Suzano", "Mogi das Cruzes"].includes(
        typeof item.city === "string" ? item.city : "",
    ) ? "SP" : "";
}
