// app\admin\denuncias\page.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import AdminShell from "@/components/admin/AdminShell";
import ModalStructure from "@/components/ModalStructure";
import { OPPORTUNITIES_KEY } from "@/lib/constants";
import { formatCurrency, formatDate } from "@/lib/utils";
import { ADMIN_DATA_EVENT, ADMIN_REMOVALS_KEY, ADMIN_STATUS_LABELS, getAdminStatus, readAdminOpportunities, removeAdminOpportunity } from "@/lib/admin-opportunities";
import { ADMIN_REVIEWS_KEY, archiveAdminReport, readAdminReports } from "@/lib/admin-reports";
import { LOCAL_REPORTS_KEY } from "@/lib/reports";
import type { AdminReport } from "@/types/Report";
import { AdminOpportunity } from "@/lib/admin-opportunities";

const INPUT = "min-h-12 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none placeholder:text-foreground-muted focus:border-focus focus:ring-4 focus:ring-focus/10";
const BUTTON = "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-border px-4 py-2 text-sm font-semibold text-foreground-secondary hover:bg-surface-subtle focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50";
const PRIMARY = "inline-flex min-h-12 cursor-pointer items-center justify-center rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground hover:bg-primary-hover focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50";
const DANGER = "inline-flex min-h-12 cursor-pointer items-center justify-center rounded-xl bg-danger px-5 py-3 text-sm font-bold text-danger-foreground hover:bg-danger-hover focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50";
const DATE = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" });
function normalize(text: string) { return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); }
function loadData() { return { reports: readAdminReports(), opportunities: readAdminOpportunities() }; }
type Confirmation = { kind: "archive"; report: AdminReport } | { kind: "remove"; opportunity: AdminOpportunity };

export default function AdminReportsPage() {
    return <AdminShell activePage="reports"><Reports /></AdminShell>;
}
function Reports() {
    const [data, setData] = useState(loadData);
    const [now, setNow] = useState(() => Date.now());
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("pending");
    const [reason, setReason] = useState("");
    const [page, setPage] = useState(1);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
    const [note, setNote] = useState("");
    const [actionError, setActionError] = useState("");
    const [notice, setNotice] = useState("");
    const [saving, setSaving] = useState(false);
    const busy = useRef(false);
    const noteRef = useRef<HTMLTextAreaElement>(null);
    const headingRef = useRef<HTMLHeadingElement>(null);

    useEffect(() => {
        function refresh() { setData(loadData()); setNow(Date.now()); }
        function storage(event: StorageEvent) {
            if (event.key === null || [LOCAL_REPORTS_KEY, ADMIN_REVIEWS_KEY, ADMIN_REMOVALS_KEY, OPPORTUNITIES_KEY].includes(event.key)) refresh();
        }
        const timer = window.setInterval(() => setNow(Date.now()), 1000);
        window.addEventListener("storage", storage);
        window.addEventListener("focus", refresh);
        window.addEventListener(ADMIN_DATA_EVENT, refresh);
        return () => { window.clearInterval(timer); window.removeEventListener("storage", storage); window.removeEventListener("focus", refresh); window.removeEventListener(ADMIN_DATA_EVENT, refresh); };
    }, []);

    const reports = data.reports.items;
    const pending = reports.filter((item) => !item.review).length;
    const reasons = Array.from(new Set(reports.map((item) => item.reason))).sort((a, b) => a.localeCompare(b, "pt-BR"));
    const query = normalize(search.trim());
    const filtered = reports.filter((item) => (status === "all" || (status === "pending" ? !item.review : Boolean(item.review))) &&
        (!reason || item.reason === reason) && normalize(`${item.id} ${item.opportunityTitle} ${item.reason} ${item.observation}`).includes(query),
    ).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt) || a.id.localeCompare(b.id));
    const totalPages = Math.max(1, Math.ceil(filtered.length / 12));
    const currentPage = Math.min(page, totalPages);
    const visible = filtered.slice((currentPage - 1) * 12, currentPage * 12);
    const selected = reports.find((item) => item.id === selectedId);
    const opportunity = selected ? data.opportunities.items.find((item) => item.id === selected.opportunityId && item.source === selected.opportunitySource) : undefined;

    function close() { if (!busy.current) { setSelectedId(null); setConfirmation(null); setActionError(""); } }
    function open(id: string) { setSelectedId(id); setConfirmation(null); setActionError(""); setNotice(""); }
    function begin(value: Confirmation) { setConfirmation(value); setNote(""); setActionError(""); setNotice(""); }
    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!confirmation || busy.current) return;
        if (note.trim().length < 10 || note.trim().length > 1000) { setActionError("Escreva entre 10 e 1.000 caracteres."); noteRef.current?.focus(); return; }
        busy.current = true; setSaving(true); setActionError("");
        try {
            if (confirmation.kind === "archive") {
                archiveAdminReport(confirmation.report, note);
                setNotice("Denúncia arquivada. A conclusão ficou registrada.");
            } else {
                removeAdminOpportunity(confirmation.opportunity, note);
                setNotice("Remoção simulada registrada. Você pode agora arquivar a denúncia com a conclusão da análise.");
            }
            setConfirmation(null); setData(loadData());
        } catch (error) {
            setActionError(error instanceof Error ? error.message : "Não foi possível salvar. Tente novamente."); setData(loadData());
        } finally { busy.current = false; setSaving(false); }
    }

    return <>
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-wider text-primary">Administração</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight">Denúncias</h1><p className="mt-3 text-sm leading-7 text-foreground-secondary">Confira os relatos e registre a conclusão da análise.</p></div><button type="button" className={BUTTON} onClick={() => { setData(loadData()); setNow(Date.now()); }}>Atualizar</button></div>
        {data.reports.error && <p role="alert" className="mb-5 rounded-xl border border-danger-border bg-danger-soft p-4 text-sm text-danger-soft-foreground">{data.reports.error} Tente atualizar os dados.</p>}
        {data.opportunities.error && <p role="alert" className="mb-5 rounded-xl border border-warning-border bg-warning-soft p-4 text-sm text-warning-foreground">{data.opportunities.error} A remoção está desabilitada.</p>}
        <div className="mb-6 grid grid-cols-3 gap-3">{[{ key: "all", label: "Total", value: reports.length }, { key: "pending", label: "Pendentes", value: pending }, { key: "archived", label: "Arquivadas", value: reports.length - pending }].map((item) => <button key={item.key} type="button" aria-pressed={status === item.key} onClick={() => { setStatus(item.key); setPage(1); }} className={`cursor-pointer rounded-2xl border bg-surface p-4 text-left focus-visible:outline-focus ${status === item.key ? "border-primary" : "border-border"}`}><span className="text-xs font-semibold text-foreground-secondary">{item.label}</span><span className="mt-2 block text-2xl font-extrabold text-primary">{item.value}</span></button>)}</div>
        <section className="rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-6">
            <h2 ref={headingRef} tabIndex={-1} className="text-xl font-bold focus-visible:outline-focus">Relatos recebidos</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2"><div><label htmlFor="report-search" className="mb-2 block text-sm font-semibold">Buscar denúncia</label><input id="report-search" type="search" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className={INPUT} placeholder="Anúncio, motivo, observação ou ID" /></div><div><label htmlFor="reason-filter" className="mb-2 block text-sm font-semibold">Motivo</label><select id="reason-filter" value={reason} onChange={(e) => { setReason(e.target.value); setPage(1); }} className={INPUT}><option value="">Todos</option>{reasons.map((item) => <option key={item}>{item}</option>)}</select></div></div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><p role="status" className="text-sm text-foreground-muted">{filtered.length} denúncia(s) encontrada(s)</p><button type="button" onClick={() => { setSearch(""); setReason(""); setStatus("all"); setPage(1); }} className={BUTTON}>Limpar filtros</button></div>
            {visible.length ? <div className="mt-4 overflow-x-auto rounded-xl border border-border"><table className="w-full min-w-[640px] text-left text-sm"><caption className="sr-only">Denúncias da mais recente para a mais antiga</caption><thead className="bg-surface-subtle text-xs text-foreground-secondary"><tr>{["Anúncio e motivo", "Recebida em", "Situação", "Ação"].map((label) => <th key={label} scope="col" className="p-4">{label}</th>)}</tr></thead><tbody className="divide-y divide-border-subtle">{visible.map((item) => <tr key={item.id}><td className="p-4"><p className="font-bold">{item.opportunityTitle}</p><p className="mt-1 text-xs text-foreground-secondary">{item.reason}</p></td><td className="p-4 text-xs">{DATE.format(new Date(item.createdAt))}</td><td className="p-4"><span className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${item.review ? "bg-success-soft text-success-foreground" : "bg-warning-soft text-warning-foreground"}`}>{item.review ? "Arquivada" : "Pendente"}</span></td><td className="p-4"><button type="button" onClick={() => open(item.id)} className={BUTTON} aria-label={`Analisar denúncia ${item.id}`}>{item.review ? "Consultar" : "Analisar"}</button></td></tr>)}</tbody></table></div> : <p className="py-12 text-center text-sm text-foreground-secondary">{data.reports.error ? "A lista não pôde ser carregada." : "Nenhuma denúncia encontrada com esses filtros."}</p>}
            {totalPages > 1 && <nav aria-label="Paginação das denúncias" className="mt-5 flex items-center justify-between gap-3"><button type="button" disabled={currentPage === 1} onClick={() => { setPage(currentPage - 1); headingRef.current?.focus(); }} className={BUTTON}>Anterior</button><span className="text-sm">{currentPage} de {totalPages}</span><button type="button" disabled={currentPage === totalPages} onClick={() => { setPage(currentPage + 1); headingRef.current?.focus(); }} className={BUTTON}>Próxima</button></nav>}
        </section>

        <ModalStructure key={confirmation?.kind ?? "analysis"} open={selectedId !== null} onClose={close} title={confirmation ? (confirmation.kind === "archive" ? "Arquivar denúncia?" : "Remover anúncio?") : "Analisar denúncia"}>
            <p role="status" className="mb-3 text-sm leading-6 text-success-foreground">{notice}</p>
            {confirmation ? <form onSubmit={submit} noValidate>
                <p className="mb-4 text-sm leading-7 text-foreground-secondary">{confirmation.kind === "archive" ? "Registre sua conclusão. Arquivar encerra esta denúncia e mantém a situação atual do anúncio." : `Justifique a remoção simulada de “${confirmation.opportunity.title}”. Após remover, a denúncia continuará pendente até você arquivá-la.`}</p>
                <label htmlFor="review-note" className="mb-2 block text-sm font-semibold">{confirmation.kind === "archive" ? "Conclusão da análise" : "Justificativa da remoção"}</label>
                <textarea ref={noteRef} id="review-note" rows={4} maxLength={1000} required disabled={saving} value={note} onChange={(e) => { setNote(e.target.value); setActionError(""); }} className={`${INPUT} resize-y`} aria-invalid={Boolean(actionError)} aria-describedby={actionError ? "review-help review-error" : "review-help"} />
                <p id="review-help" className="mt-2 text-xs text-foreground-muted">Entre 10 e 1.000 caracteres.</p>
                {actionError && <p id="review-error" role="alert" className="mt-3 text-sm text-danger-soft-foreground">{actionError}</p>}
                <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row"><button type="button" data-modal-focus disabled={saving} onClick={() => { setConfirmation(null); setActionError(""); }} className={`${BUTTON} flex-1`}>Voltar à análise</button><button type="submit" disabled={saving} className={`${confirmation.kind === "archive" ? PRIMARY : DANGER} flex-1`}>{saving ? "Salvando..." : confirmation.kind === "archive" ? "Confirmar arquivamento" : "Confirmar remoção"}</button></div>
            </form> : selected ? <>
                <p className="text-xs text-foreground-muted">{selected.id} · {DATE.format(new Date(selected.createdAt))}</p>
                <h3 className="mt-3 font-bold">{selected.reason}</h3>
                <p className="mt-3 whitespace-pre-line break-words text-sm leading-7 text-foreground-secondary">{selected.observation || "Nenhuma observação adicional."}</p>
                <details className="mt-5 rounded-xl border border-border p-4">
                    <summary className="min-h-8 cursor-pointer text-sm font-bold focus-visible:outline-focus">Conferir anúncio · {selected.opportunityTitle}</summary>
                    {opportunity ? <div className="mt-4 space-y-3 text-sm leading-6 text-foreground-secondary">
                        <p className="font-bold text-foreground">{opportunity.title}</p>
                        <p>Anunciante: {opportunity.advertiser}</p>
                        <p>WhatsApp: {opportunity.whatsapp || "Não informado"}</p>
                        <p>Categoria: {opportunity.category}</p>
                        <p>Local: {opportunity.state} · {opportunity.city} · {opportunity.neighborhood}</p>
                        <p>{formatDate(opportunity.date)} · {opportunity.startTime} às {opportunity.endTime}{opportunity.endTime < opportunity.startTime ? " (término no dia seguinte)" : ""}</p>
                        <p>{formatCurrency(opportunity.value)} {opportunity.unit}</p>
                        <p className="whitespace-pre-line break-words">{opportunity.description}</p>
                        <p>Situação: {ADMIN_STATUS_LABELS[getAdminStatus(opportunity, now)]}</p>
                    </div> : <p className="mt-3 text-sm text-foreground-secondary">Não foi possível localizar o anúncio nos dados disponíveis. Você ainda pode registrar a conclusão da denúncia.</p>}</details>
                {opportunity?.removal && <div className="mt-4 rounded-xl border border-danger-border bg-danger-soft p-4 text-sm text-danger-soft-foreground"><p className="font-bold">Anúncio removido na simulação</p><p className="mt-2 whitespace-pre-line break-words">{opportunity.removal.reason}</p><p className="mt-2 text-xs">{opportunity.removal.adminName} · {DATE.format(new Date(opportunity.removal.removedAt))}</p></div>}
                {selected.review ? <div className="mt-4 rounded-xl border border-success-border bg-success-soft p-4 text-sm text-success-foreground"><p className="font-bold">Denúncia arquivada</p><p className="mt-2 whitespace-pre-line break-words leading-6">{selected.review.note}</p><p className="mt-3 text-xs">{selected.review.adminName} · {DATE.format(new Date(selected.review.reviewedAt))}</p></div> : <div className="mt-6 flex flex-col gap-3"><button type="button" onClick={() => begin({ kind: "archive", report: selected })} className={PRIMARY}>Arquivar denúncia</button>{opportunity && !opportunity.removal && <button type="button" disabled={!data.opportunities.canModerate} onClick={() => begin({ kind: "remove", opportunity })} className={DANGER}>Remover anúncio</button>}</div>}
                <button type="button" data-modal-focus onClick={close} className={`${BUTTON} mt-4 w-full`}>Fechar</button>
            </> : <p role="alert" className="text-sm text-foreground-secondary">Não foi possível carregar a denúncia. Feche o modal e atualize a lista.</p>}
        </ModalStructure>
    </>;
}
