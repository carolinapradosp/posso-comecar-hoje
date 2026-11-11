import { isStateCode } from "@/lib/location-state";

export type BrazilianState = { id: number; sigla: string; nome: string };
export type BrazilianCity = { id: number; nome: string };
const BASE_URL = "https://servicodados.ibge.gov.br/api/v1/localidades";
const cache = new Map<string, Promise<unknown>>();

function record(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function request<T>(path: string, parse: (data: unknown) => T): Promise<T> {
    let pending = cache.get(path);
    if (!pending) {
        pending = (async () => {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 15000);
            try {
                const response = await fetch(BASE_URL + path, { signal: controller.signal });
                if (!response.ok) throw new Error("Falha ao consultar localidades.");
                return parse(await response.json());
            } finally {
                clearTimeout(timeout);
            }
        })();
        cache.set(path, pending);
        pending.catch(() => { if (cache.get(path) === pending) cache.delete(path); });
    }
    return pending as Promise<T>;
}

export function loadStates(): Promise<BrazilianState[]> {
    return request("/estados?orderBy=nome", (data) => {
        if (!Array.isArray(data) || data.length !== 27 || !data.every((v) =>
            record(v) && Number.isInteger(v.id) && isStateCode(v.sigla) &&
            typeof v.nome === "string" && v.nome.length > 0,
        ) || new Set(data.map((v) => v.sigla)).size !== 27) throw new Error("Lista de estados inválida.");
        return data.map((v) => ({ id: v.id as number, sigla: v.sigla as string, nome: v.nome as string }))
            .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
    });
}

export async function loadCities(state: string): Promise<BrazilianCity[]> {
    if (!isStateCode(state)) throw new Error("Selecione um estado válido.");
    const states = await loadStates();
    const selected = states.find((item) => item.sigla === state);
    if (!selected) throw new Error("Estado não encontrado.");
    return request(`/estados/${selected.id}/municipios?orderBy=nome`, (data) => {
        if (!Array.isArray(data) || !data.length || !data.every((v) =>
            record(v) && Number.isInteger(v.id) && typeof v.nome === "string" && v.nome.length > 0,
        )) throw new Error("Lista de cidades inválida.");
        return data.map((v) => ({ id: v.id as number, nome: v.nome as string }))
            .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
    });
}
