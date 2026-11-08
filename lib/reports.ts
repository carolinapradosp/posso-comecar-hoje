import { ADMIN_DATA_EVENT, readAdminOpportunities } from "@/lib/admin-opportunities";
import type { Report } from "@/types/Report";

export const LOCAL_REPORTS_KEY = "posso-comecar-hoje:local-reports";
export const REPORT_REASONS = [
    "Suspeita de golpe",
    "Cobrança para se candidatar",
    "Informações incorretas",
    "Conteúdo inadequado",
    "Outro motivo",
] as const;

export function isReport(value: unknown): value is Report {
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    const item = value as Record<string, unknown>;
    return ["id", "opportunityId", "opportunityTitle", "reason"].every(
        (key) => typeof item[key] === "string" && item[key].trim().length > 0,
    ) && typeof item.observation === "string" && item.observation.length <= 1000 &&
        (item.opportunitySource === "mock" || item.opportunitySource === "local") &&
        typeof item.createdAt === "string" && Number.isFinite(Date.parse(item.createdAt));
}

export function readLocalReports(): Report[] {
    try {
        const raw = localStorage.getItem(LOCAL_REPORTS_KEY);
        const parsed: unknown = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(parsed) || !parsed.every(isReport) ||
            new Set(parsed.map((item) => item.id)).size !== parsed.length) throw new Error();
        return parsed;
    } catch {
        throw new Error("Não foi possível ler as denúncias salvas neste navegador. Os dados existentes foram preservados.");
    }
}

export function createLocalReport(input: {
    opportunityId: string;
    opportunitySource: Report["opportunitySource"];
    reason: string;
    observation: string;
}): Report {
    const reason = input.reason.trim();
    const observation = input.observation.trim();
    if (!REPORT_REASONS.some((item) => item === reason)) {
        throw new Error("Selecione um motivo válido.");
    }
    if (observation.length > 1000) throw new Error("A observação deve ter até 1.000 caracteres.");

    const data = readAdminOpportunities();
    if (data.error) throw new Error("Não foi possível conferir o anúncio. Tente novamente.");
    const opportunity = data.items.find((item) =>
        item.id === input.opportunityId && item.source === input.opportunitySource,
    );
    if (!opportunity) throw new Error("Este anúncio não está mais disponível para receber denúncias.");
    // Também permite relatar anúncios preenchidos, expirados ou removidos.
    const reports = readLocalReports();
    const report: Report = {
        id: `local-report-${crypto.randomUUID()}`,
        opportunityId: opportunity.id,
        opportunitySource: opportunity.source,
        opportunityTitle: opportunity.title,
        reason,
        observation,
        createdAt: new Date().toISOString(),
    };
    if (reports.some((item) => item.id === report.id)) throw new Error("Tente enviar a denúncia novamente.");
    try {
        localStorage.setItem(LOCAL_REPORTS_KEY, JSON.stringify([...reports, report]));
    } catch {
        throw new Error("Não foi possível salvar a denúncia. Verifique o armazenamento do navegador e tente novamente.");
    }
    window.dispatchEvent(new Event(ADMIN_DATA_EVENT));
    return report;
}
