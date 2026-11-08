// lib\admin-opportunities.ts

import mockData from "@/mock/data.json";
import { OPPORTUNITIES_KEY } from "@/lib/constants";
import { getAdminSnapshot, parseAdminSession } from "@/lib/admin-session";
import { isLocalOpportunity, readOpportunityList } from "@/types/Opportunity";
import type { Opportunity, OpportunityStatus } from "@/types/Opportunity";

export const ADMIN_REMOVALS_KEY = "posso-comecar-hoje:admin-removals";
export const ADMIN_DATA_EVENT = "posso-comecar-hoje:admin-data-change";
export type Removal = { id: string; source: "mock" | "local"; reason: string; removedAt: string; adminId: string; adminName: string };
export type AdminOpportunity = Opportunity & { source: "mock" | "local"; removal?: Removal };
export type AdminStatus = OpportunityStatus | "removed";
export const ADMIN_STATUS_LABELS: Record<AdminStatus, string> = {
    open: "Aberto", filled: "Preenchido", cancelled: "Cancelado", expired: "Expirado", removed: "Removido",
};
export const ADMIN_STATUS_STYLES: Record<AdminStatus, string> = {
    open: "border-success-border bg-success-soft text-success-foreground",
    filled: "border-info-border bg-info-soft text-info-foreground",
    cancelled: "border-warning-border bg-warning-soft text-warning-foreground",
    expired: "border-border bg-surface-muted text-foreground-secondary",
    removed: "border-danger-border bg-danger-soft text-danger-soft-foreground",
};

const MOCKS = readOpportunityList(mockData.opportunities);

export function getAdminStatus(item: AdminOpportunity, now: number): AdminStatus {
    if (item.removal) return "removed";
    if (item.status && item.status !== "open") return item.status;
    return new Date(`${item.date}T${item.startTime}:00-03:00`).getTime() <= now ? "expired" : "open";
}

function readRemovals(): Removal[] {
    const raw = localStorage.getItem(ADMIN_REMOVALS_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed) || !parsed.every((item: unknown) => {
        if (!item || typeof item !== "object" || Array.isArray(item)) return false;
        const v = item as Record<string, unknown>;
        return typeof v.id === "string" && (v.source === "mock" || v.source === "local") &&
            typeof v.reason === "string" && v.reason.trim().length >= 10 &&
            typeof v.removedAt === "string" && Number.isFinite(Date.parse(v.removedAt)) &&
            typeof v.adminId === "string" && typeof v.adminName === "string";
    })) throw new Error("Não foi possível ler as remoções simuladas. As ações foram desabilitadas para preservar os dados.");
    return parsed as Removal[];
}

export function readAdminOpportunities() {
    const records = new Map<string, AdminOpportunity>(MOCKS.map((item) => [item.id, { ...item, source: "mock" }]));
    const errors: string[] = [];
    try {
        const raw = localStorage.getItem(OPPORTUNITIES_KEY);
        const parsed: unknown = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(parsed) || !parsed.every(isLocalOpportunity)) throw new Error();
        for (const item of parsed) records.set(item.id, { ...item, source: "local" });
    } catch {
        errors.push("Não foi possível ler os anúncios locais. A lista exibe apenas os exemplos do JSON.");
    }
    let removals: Removal[] = [];
    try { removals = readRemovals(); }
    catch (error) { errors.push(error instanceof Error ? error.message : "Falha ao ler as remoções."); }
    const items = Array.from(records.values()).map((item) => ({
        ...item, removal: removals.find((record) => record.id === item.id && record.source === item.source),
    }));
    return { items, error: errors.join(" "), canModerate: errors.length === 0 };
}

export function removeAdminOpportunity(expected: AdminOpportunity, reason: string) {
    const session = parseAdminSession(getAdminSnapshot());
    if (!session) throw new Error("Sua sessão terminou. Acesse novamente para continuar.");
    const normalized = reason.trim();
    if (normalized.length < 10 || normalized.length > 1000) throw new Error("Informe uma justificativa entre 10 e 1.000 caracteres.");
    const currentData = readAdminOpportunities();
    if (!currentData.canModerate) throw new Error(currentData.error);
    const current = currentData.items.find((item) => item.id === expected.id && item.source === expected.source);
    if (!current) throw new Error("Este anúncio não está mais disponível. Atualize a lista.");
    if (current.removal) throw new Error("Este anúncio já foi removido. Atualize a lista.");
    if (JSON.stringify(current) !== JSON.stringify(expected)) throw new Error("O anúncio foi alterado. Feche a confirmação e revise a versão atual antes de remover.");
    const removals = readRemovals();
    removals.push({ id: current.id, source: current.source, reason: normalized,
        removedAt: new Date().toISOString(), adminId: session.id, adminName: session.name });
    // Sobreposição exclusiva da simulação administrativa. Preserva os anúncios originais.
    localStorage.setItem(ADMIN_REMOVALS_KEY, JSON.stringify(removals));
    window.dispatchEvent(new Event(ADMIN_DATA_EVENT));
}
