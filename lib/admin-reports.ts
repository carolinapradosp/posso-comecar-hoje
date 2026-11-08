import mockReports from "@/mock/reports.json";
import { getAdminSnapshot, parseAdminSession } from "@/lib/admin-session";
import { ADMIN_DATA_EVENT } from "@/lib/admin-opportunities";
import type { AdminReport, Report, ReportReview } from "@/types/Report";

export const ADMIN_REVIEWS_KEY = "posso-comecar-hoje:admin-report-reviews";
function isRecord(value: unknown): value is Record<string, unknown> {
    return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}
function isReport(value: unknown): value is Report {
    return isRecord(value) && ["id", "opportunityId", "opportunityTitle", "reason", "observation", "createdAt"].every((key) => typeof value[key] === "string") &&
        (value.opportunitySource === "mock" || value.opportunitySource === "local") && Number.isFinite(Date.parse(value.createdAt as string));
}
function readMocks(): Report[] {
    const data: unknown = mockReports;
    if (!Array.isArray(data) || !data.every(isReport) || new Set(data.map((item) => item.id)).size !== data.length) throw new Error("O arquivo mock/reports.json contém denúncias inválidas ou IDs repetidos.");
    return data;
}
function readReviews(): ReportReview[] {
    const raw = localStorage.getItem(ADMIN_REVIEWS_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed) || !parsed.every((value: unknown) => isRecord(value) &&
        typeof value.reportId === "string" && typeof value.note === "string" && value.note.trim().length >= 10 && value.note.length <= 1000 &&
        typeof value.reviewedAt === "string" && Number.isFinite(Date.parse(value.reviewedAt)) &&
        typeof value.adminId === "string" && typeof value.adminName === "string")) throw new Error("Os registros de análise não puderam ser lidos.");
    return parsed as ReportReview[];
}
export function readAdminReports(): { items: AdminReport[]; error: string } {
    try {
        const reports = readMocks();
        const reviews = readReviews();
        return { items: reports.map((report) => ({ ...report, review: reviews.find((review) => review.reportId === report.id) })), error: "" };
    } catch (error) {
        return { items: [], error: error instanceof Error ? error.message : "Não foi possível carregar as denúncias." };
    }
}
export function archiveAdminReport(expected: AdminReport, note: string) {
    const session = parseAdminSession(getAdminSnapshot());
    if (!session) throw new Error("Sua sessão terminou. Acesse novamente para continuar.");
    const text = note.trim();
    if (text.length < 10 || text.length > 1000) throw new Error("Informe uma conclusão entre 10 e 1.000 caracteres.");
    const data = readAdminReports();
    if (data.error) throw new Error(data.error);
    const current = data.items.find((item) => item.id === expected.id);
    if (!current) throw new Error("Denúncia não encontrada. Atualize a lista.");
    if (current.review) throw new Error("Esta denúncia já foi arquivada. Feche e confira a análise registrada.");
    if (JSON.stringify(current) !== JSON.stringify(expected)) throw new Error("A denúncia mudou. Feche e revise os dados antes de continuar.");
    const reviews = readReviews();
    reviews.push({ reportId: current.id, note: text, reviewedAt: new Date().toISOString(), adminId: session.id, adminName: session.name });
    localStorage.setItem(ADMIN_REVIEWS_KEY, JSON.stringify(reviews));
    window.dispatchEvent(new Event(ADMIN_DATA_EVENT));
}
