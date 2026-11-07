"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import AdminShell from "@/components/admin/AdminShell";
import mockData from "@/mock/data.json";
import { OPPORTUNITIES_KEY } from "@/lib/constants";
import { formatCurrency, formatDate } from "@/lib/utils";
import { isLocalOpportunity, readOpportunityList } from "@/types/Opportunity";
import type { Opportunity, OpportunityStatus } from "@/types/Opportunity";

type AdminOpportunity = Opportunity & { source: "mock" | "local" };
const MOCKS = readOpportunityList(mockData.opportunities);
const PAGE_SIZE = 12;
const STATUS_LABELS: Record<OpportunityStatus, string> = {
    open: "Abertos", filled: "Preenchidos", cancelled: "Cancelados", expired: "Expirados",
};
const STATUS_STYLES: Record<OpportunityStatus, string> = {
    open: "border-success-border bg-success-soft text-success-foreground",
    filled: "border-info-border bg-info-soft text-info-foreground",
    cancelled: "border-danger-border bg-danger-soft text-danger-soft-foreground",
    expired: "border-border bg-surface-muted text-foreground-secondary",
};

function effectiveStatus(item: Opportunity, now: number): OpportunityStatus {
    if (item.status && item.status !== "open") return item.status;
    return new Date(`${item.date}T${item.startTime}:00-03:00`).getTime() <= now ? "expired" : "open";
}

function readDashboard() {
    const records = new Map<string, AdminOpportunity>(MOCKS.map((item) => [item.id, { ...item, source: "mock" }]));
    let error = "";
    try {
        const raw = localStorage.getItem(OPPORTUNITIES_KEY);
        const parsed: unknown = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(parsed) || !parsed.every(isLocalOpportunity)) throw new Error("Dados inválidos");
        for (const item of parsed) records.set(item.id, { ...item, source: "local" });
    } catch {
        error = "Não foi possível ler os anúncios deste navegador. Os totais abaixo incluem apenas os exemplos do JSON.";
    }
    return { items: Array.from(records.values()), error };
}

function normalize(value: string) {
    return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export default function AdminPage() {
    return <AdminShell><Dashboard /></AdminShell>;
}

function Dashboard() {
    const [data, setData] = useState(readDashboard);
    const [now, setNow] = useState(() => Date.now());
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState<OpportunityStatus | "all">("all");
    const [page, setPage] = useState(1);
    const resultsRef = useRef<HTMLHeadingElement>(null);

    useEffect(() => {
        function refresh() { setData(readDashboard()); setNow(Date.now()); }
        function handleStorage(event: StorageEvent) {
            if (event.key === OPPORTUNITIES_KEY || event.key === null) refresh();
        }
        const timer = window.setInterval(() => setNow(Date.now()), 1000);
        window.addEventListener("storage", handleStorage);
        window.addEventListener("focus", refresh);
        return () => {
            window.clearInterval(timer);
            window.removeEventListener("storage", handleStorage);
            window.removeEventListener("focus", refresh);
        };
    }, []);

    const counts: Record<OpportunityStatus, number> = { open: 0, filled: 0, cancelled: 0, expired: 0 };
    for (const item of data.items) counts[effectiveStatus(item, now)]++;
    const query = normalize(search.trim());
    const filtered = data.items.filter((item) =>
        (status === "all" || effectiveStatus(item, now) === status) &&
        normalize(`${item.title} ${item.advertiser} ${item.city} ${item.category}`).includes(query),
    ).sort((a, b) => `${b.date}T${b.startTime}`.localeCompare(`${a.date}T${a.startTime}`) || a.id.localeCompare(b.id));
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const currentPage = Math.min(page, totalPages);
    const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

    function changePage(next: number) {
        setPage(next);
        resultsRef.current?.focus();
    }

    return (
        <>
            <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
                <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-primary">Administração</p>
                    <h1 className="mt-2 text-3xl font-extrabold tracking-tight">Visão geral</h1>
                    <p className="mt-3 text-sm leading-7 text-foreground-secondary">Acompanhe os anúncios e a situação das oportunidades.</p>
                </div>
                <button type="button" onClick={() => { setData(readDashboard()); setNow(Date.now()); }} className="min-h-11 cursor-pointer rounded-xl border border-border bg-surface px-4 text-sm font-semibold hover:bg-surface-subtle focus-visible:outline-focus">Atualizar dados</button>
            </div>

            {data.error && <p role="alert" className="mb-5 rounded-xl border border-warning-border bg-warning-soft p-4 text-sm leading-6 text-warning-foreground">{data.error}</p>}

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
                {[{ label: "Total de anúncios", value: data.items.length, key: "all" as const },
                ...Object.entries(STATUS_LABELS).map(([key, label]) => ({ label, value: counts[key as OpportunityStatus], key: key as OpportunityStatus })),
                ].map((item) => (
                    <button key={item.key} type="button" aria-pressed={status === item.key} onClick={() => { setStatus(item.key); setPage(1); }}
                        className={`min-h-28 cursor-pointer rounded-2xl border bg-surface p-4 text-left shadow-sm transition focus-visible:outline-focus ${status === item.key ? "border-primary" : "border-border hover:border-primary-border"}`}>
                        <span className="block text-xs font-semibold text-foreground-secondary">{item.label}</span>
                        <span className="mt-3 block text-3xl font-extrabold text-primary">{item.value}</span>
                    </button>
                ))}
            </div>
            <p className="mt-3 text-xs leading-6 text-foreground-muted">Totais gerais dos exemplos e anúncios deste navegador. Os bicos expiram no horário de início em São Paulo.</p>

            <section className="mt-7 rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-6">
                <h2 ref={resultsRef} tabIndex={-1} className="text-xl font-bold focus-visible:outline-focus">Anúncios</h2>
                <div className="mt-5 grid gap-4 sm:grid-cols-[minmax(0,1fr)_180px]">
                    <div>
                        <label htmlFor="admin-search" className="mb-2 block text-sm font-semibold">Buscar anúncio</label>
                        <input id="admin-search" type="search" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Título, anunciante, cidade ou categoria"
                            className="min-h-12 w-full rounded-xl border border-border bg-surface px-4 text-sm text-foreground outline-none placeholder:text-foreground-muted focus:border-focus focus:ring-4 focus:ring-focus/10" />
                    </div>
                    <div>
                        <label htmlFor="admin-status" className="mb-2 block text-sm font-semibold">Situação</label>
                        <select id="admin-status" value={status} onChange={(event) => { setStatus(event.target.value as OpportunityStatus | "all"); setPage(1); }} className="min-h-12 w-full rounded-xl border border-border bg-surface px-3 text-sm text-foreground outline-none focus:border-focus focus:ring-4 focus:ring-focus/10">
                            <option value="all">Todas</option>
                            {Object.entries(STATUS_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                        </select>
                    </div>
                </div>
                <p role="status" className="mt-4 text-sm text-foreground-muted">{filtered.length} anúncio(s) encontrado(s)</p>
                {visible.length ? (
                    <>
                        <div className="mt-4 overflow-x-auto rounded-xl border border-border">
                            <table className="w-full min-w-[680px] text-left text-sm">
                                <caption className="sr-only">Anúncios ordenados pela data do bico, da mais distante para a mais próxima.</caption>
                                <thead className="bg-surface-subtle text-xs text-foreground-secondary"><tr>
                                    <th scope="col" className="p-4">Anúncio</th><th scope="col" className="p-4">Data e valor</th><th scope="col" className="p-4">Situação</th><th scope="col" className="p-4">Ação</th>
                                </tr></thead>
                                <tbody className="divide-y divide-border-subtle">
                                    {visible.map((item) => {
                                        const itemStatus = effectiveStatus(item, now);
                                        return <tr key={item.id}>
                                            <td className="p-4"><p className="font-bold">{item.title}</p><p className="mt-1 text-xs text-foreground-secondary">{item.advertiser} · {item.city}</p><p className="mt-1 text-xs text-foreground-muted">{item.source === "local" ? "Publicado neste navegador" : "Exemplo do JSON"}</p></td>
                                            <td className="p-4"><p>{formatDate(item.date)} · {item.startTime}</p><p className="mt-1 text-xs text-foreground-secondary">{formatCurrency(item.value)} {item.unit}</p></td>
                                            <td className="p-4"><span className={`inline-flex rounded-lg border px-2.5 py-1 text-xs font-semibold ${STATUS_STYLES[itemStatus]}`}>{({ open: "Aberto", filled: "Preenchido", cancelled: "Cancelado", expired: "Expirado" })[itemStatus]}</span></td>
                                            <td className="p-4"><Link href={`/bicos/${encodeURIComponent(item.id)}`} aria-label={`Ver anúncio: ${item.title}`} className="inline-flex min-h-11 items-center whitespace-nowrap rounded-lg px-3 font-semibold text-primary hover:bg-primary-soft focus-visible:outline-focus">Ver anúncio</Link></td>
                                        </tr>;
                                    })}
                                </tbody>
                            </table>
                        </div>
                        {totalPages > 1 && <nav aria-label="Paginação dos anúncios" className="mt-5 flex flex-wrap items-center justify-between gap-3">
                            <button type="button" disabled={currentPage === 1} onClick={() => changePage(currentPage - 1)} className="min-h-11 cursor-pointer rounded-xl border border-border px-4 text-sm font-semibold hover:bg-surface-subtle focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-40">Anterior</button>
                            <span className="text-sm text-foreground-secondary">Página {currentPage} de {totalPages}</span>
                            <button type="button" disabled={currentPage === totalPages} onClick={() => changePage(currentPage + 1)} className="min-h-11 cursor-pointer rounded-xl border border-border px-4 text-sm font-semibold hover:bg-surface-subtle focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-40">Próxima</button>
                        </nav>}
                    </>
                ) : <div className="py-12 text-center"><p className="font-bold">Nenhum anúncio encontrado.</p><p className="mt-2 text-sm text-foreground-secondary">Tente outra busca ou altere a situação selecionada.</p><button type="button" onClick={() => { setSearch(""); setStatus("all"); setPage(1); }} className="mt-4 min-h-11 cursor-pointer px-4 text-sm font-semibold text-primary hover:underline focus-visible:outline-focus">Limpar filtros</button></div>}
            </section>
        </>
    );
}
