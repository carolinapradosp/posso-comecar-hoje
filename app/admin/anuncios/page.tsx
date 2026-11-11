// app\admin\anuncios\page.tsx
"use client";

import Link from "next/link";
import mockData from "@/mock/data.json";
import LocationFields from "@/components/LocationFields";
import { getOpportunityState } from "@/lib/location-state";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import AdminShell from "@/components/admin/AdminShell";
import ModalStructure from "@/components/ModalStructure";
import { OPPORTUNITIES_KEY } from "@/lib/constants";
import { formatCurrency, formatDate } from "@/lib/utils";
import { ADMIN_DATA_EVENT, ADMIN_REMOVALS_KEY, ADMIN_STATUS_LABELS, ADMIN_STATUS_STYLES, getAdminStatus, readAdminOpportunities, removeAdminOpportunity } from "@/lib/admin-opportunities";
import type { AdminOpportunity, AdminStatus } from "@/lib/admin-opportunities";

const PAGE_SIZE = 12;
const INPUT = "min-h-12 w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none placeholder:text-foreground-muted focus:border-focus focus:ring-4 focus:ring-focus/10";
const SECONDARY = "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-border px-4 py-2 text-sm font-semibold text-foreground-secondary hover:bg-surface-subtle focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50";
function normalize(value: string) { return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); }

export default function AdminAnnouncementsPage() {
    return <AdminShell activePage="announcements"><Announcements /></AdminShell>;
}

function Announcements() {
    const [data, setData] = useState(readAdminOpportunities);
    const [now, setNow] = useState(() => Date.now());
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState<AdminStatus | "all">("all");
    const [state, setState] = useState("");
    const [city, setCity] = useState("");
    const [category, setCategory] = useState("");
    const [source, setSource] = useState<"all" | "mock" | "local">("all");
    const [page, setPage] = useState(1);
    const [previewId, setPreviewId] = useState<string | null>(null);
    const [pending, setPending] = useState<AdminOpportunity | null>(null);
    const [reason, setReason] = useState("");
    const [actionError, setActionError] = useState("");
    const [notice, setNotice] = useState("");
    const [saving, setSaving] = useState(false);
    const submitting = useRef(false);
    const reasonRef = useRef<HTMLTextAreaElement>(null);
    const resultsRef = useRef<HTMLHeadingElement>(null);

    useEffect(() => {
        function refresh() { setData(readAdminOpportunities()); setNow(Date.now()); }
        function handleStorage(event: StorageEvent) {
            if (event.key === null || event.key === OPPORTUNITIES_KEY || event.key === ADMIN_REMOVALS_KEY) refresh();
        }
        const timer = window.setInterval(() => setNow(Date.now()), 1000);
        window.addEventListener("storage", handleStorage);
        window.addEventListener("focus", refresh);
        window.addEventListener(ADMIN_DATA_EVENT, refresh);
        return () => {
            window.clearInterval(timer);
            window.removeEventListener("storage", handleStorage);
            window.removeEventListener("focus", refresh);
            window.removeEventListener(ADMIN_DATA_EVENT, refresh);
        };
    }, []);

    // A lista principal acompanha o mesmo JSON usado no formulário e na home.
    const categories = Array.from(new Set(mockData.categories)).sort((a, b) => a.localeCompare(b, "pt-BR"));
    // Mantém os registros antigos pesquisáveis sem recolocar categorias antigas no cadastro.
    const legacyCategories = Array.from(new Set(data.items.map((item) => item.category)))
        .filter((value) => value && !categories.includes(value))
        .sort((a, b) => a.localeCompare(b, "pt-BR"));
    const query = normalize(search.trim());
    const filtered = data.items.filter((item) =>
        (status === "all" || getAdminStatus(item, now) === status) &&
        (!state || getOpportunityState(item) === state) &&
        (!city || item.city === city) && (!category || item.category === category) &&
        (source === "all" || item.source === source) &&
        normalize(`${item.id} ${item.title} ${item.advertiser} ${getOpportunityState(item)} ${item.city} ${item.category}`).includes(query),
    ).sort((a, b) => `${b.date}T${b.startTime}`.localeCompare(`${a.date}T${a.startTime}`) || a.id.localeCompare(b.id));
    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const currentPage = Math.min(page, totalPages);
    const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
    const preview = data.items.find((item) => item.id === previewId);

    function clearFilters() { setSearch(""); setStatus("all"); setState(""); setCity(""); setCategory(""); setSource("all"); setPage(1); }
    function refresh() { setData(readAdminOpportunities()); setNow(Date.now()); }
    function startRemoval(item: AdminOpportunity) {
        setPreviewId(null); setPending(item); setReason(""); setActionError(""); setNotice("");
    }
    function closeRemoval() { if (!submitting.current) setPending(null); }
    function confirmRemoval(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!pending || submitting.current) return;
        if (reason.trim().length < 10 || reason.trim().length > 1000) {
            setActionError("Informe uma justificativa entre 10 e 1.000 caracteres."); reasonRef.current?.focus(); return;
        }
        submitting.current = true; setSaving(true); setActionError("");
        try {
            removeAdminOpportunity(pending, reason);
            setNotice(`Remoção simulada registrada para “${pending.title}”.`);
            setPending(null); refresh();
        } catch (error) {
            setActionError(error instanceof Error ? error.message : "Não foi possível registrar a remoção. Tente novamente.");
            refresh();
        } finally { submitting.current = false; setSaving(false); }
    }

    return <>
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
            <div><p className="text-xs font-bold uppercase tracking-wider text-primary">Administração</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight">Gerenciar anúncios</h1><p className="mt-3 text-sm leading-7 text-foreground-secondary">Encontre oportunidades, confira os dados e teste as ações de moderação.</p></div>
            <button type="button" onClick={refresh} className={SECONDARY}>Atualizar</button>
        </div>
        {data.error && <p role="alert" className="mb-5 rounded-xl border border-warning-border bg-warning-soft p-4 text-sm leading-6 text-warning-foreground">{data.error} As ações de remoção estão desabilitadas.</p>}
        <p role="status" className="mb-4 text-sm font-semibold text-success-foreground">{notice}</p>

        <section className="rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-6">
            <h2 ref={resultsRef} tabIndex={-1} className="text-xl font-bold focus-visible:outline-focus">Todos os anúncios</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <div className="sm:col-span-2"><label htmlFor="ads-search" className="mb-2 block text-sm font-semibold">Buscar</label><input id="ads-search" type="search" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className={INPUT} placeholder="Título, anunciante, UF, cidade, categoria ou ID" /></div>
                <div><label htmlFor="ads-status" className="mb-2 block text-sm font-semibold">Situação</label><select id="ads-status" value={status} onChange={(e) => { setStatus(e.target.value as AdminStatus | "all"); setPage(1); }} className={INPUT}><option value="all">Todas</option>{Object.entries(ADMIN_STATUS_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></div>
                <LocationFields
                    state={state}
                    city={city}
                    onStateChange={(value) => { setState(value); setCity(""); setPage(1); }}
                    onCityChange={(value) => { setCity(value); setPage(1); }}
                    inputClass={INPUT}
                />
                <div><label htmlFor="ads-category" className="mb-2 block text-sm font-semibold">Categoria</label><select id="ads-category" value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} className={INPUT}><option value="">Todas</option>{categories.map((value) => <option key={value} value={value}>{value}</option>)}{legacyCategories.length > 0 && <optgroup label="Categorias de anúncios antigos">{legacyCategories.map((value) => <option key={value} value={value}>{value}</option>)}</optgroup>}</select></div>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><p role="status" className="text-sm text-foreground-muted">{filtered.length} anúncio(s) encontrado(s)</p><button type="button" onClick={clearFilters} className={SECONDARY}>Limpar filtros</button></div>
            {visible.length > 0 ? <>
                <div className="mt-4 overflow-x-auto rounded-xl border border-border"><table className="w-full min-w-[760px] text-left text-sm">
                    <caption className="sr-only">Anúncios ordenados pela data do bico, da mais distante para a mais próxima.</caption>
                    <thead className="bg-surface-subtle text-xs text-foreground-secondary"><tr>{["Anúncio", "Data e valor", "Situação", "Ações"].map((label) => <th key={label} scope="col" className="p-4">{label}</th>)}</tr></thead>
                    <tbody className="divide-y divide-border-subtle">{visible.map((item) => {
                        const currentStatus = getAdminStatus(item, now);
                        return <tr key={item.id}><td className="p-4"><p className="font-bold">{item.title}</p><p className="mt-1 text-xs text-foreground-secondary">Anunciante: {item.advertiser}</p><p className="mt-1 text-xs text-foreground-secondary">Local: {getOpportunityState(item) || "UF não informada"} · {item.city} · {item.neighborhood}</p><p className="mt-1 text-xs text-foreground-muted">Categoria: {item.category}</p></td>
                            <td className="p-4"><p>{formatDate(item.date)} · {item.startTime}</p><p className="mt-1 text-xs text-foreground-secondary">{formatCurrency(item.value)} {item.unit}</p></td>
                            <td className="p-4"><span className={`inline-flex rounded-lg border px-2.5 py-1 text-xs font-semibold ${ADMIN_STATUS_STYLES[currentStatus]}`}>{ADMIN_STATUS_LABELS[currentStatus]}</span></td>
                            <td className="p-4"><div className="flex flex-col gap-2"><button type="button" onClick={() => setPreviewId(item.id)} aria-label={`Conferir anúncio: ${item.title}`} className={SECONDARY}>Conferir</button>{!item.removal && <button type="button" disabled={!data.canModerate} onClick={() => startRemoval(item)} aria-label={`Remover anúncio: ${item.title}`} className="min-h-11 cursor-pointer rounded-xl px-3 text-sm font-semibold text-danger-soft-foreground hover:bg-danger-soft focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50">Remover</button>}</div></td></tr>;
                    })}</tbody>
                </table></div>
                {totalPages > 1 && <nav aria-label="Paginação dos anúncios" className="mt-5 flex flex-wrap items-center justify-between gap-3"><button type="button" disabled={currentPage === 1} onClick={() => { setPage(currentPage - 1); resultsRef.current?.focus(); }} className={SECONDARY}>Anterior</button><span className="text-sm text-foreground-secondary">Página {currentPage} de {totalPages}</span><button type="button" disabled={currentPage === totalPages} onClick={() => { setPage(currentPage + 1); resultsRef.current?.focus(); }} className={SECONDARY}>Próxima</button></nav>}
            </> : <div className="py-12 text-center"><p className="font-bold">Nenhum anúncio encontrado.</p><p className="mt-2 text-sm text-foreground-secondary">Altere a busca ou limpe os filtros para tentar novamente.</p></div>}
        </section>

        <ModalStructure open={previewId !== null} onClose={() => setPreviewId(null)} title={preview?.title ?? "Anúncio indisponível"}>
            {preview ? <>
                <dl className="space-y-4 text-sm">
                    <div><dt className="font-bold">Anunciante</dt><dd className="mt-1 text-foreground-secondary">{preview.advertiser}</dd></div>
                    <div><dt className="font-bold">WhatsApp</dt><dd className="mt-1 text-foreground-secondary">{preview.whatsapp || "Não informado"}</dd></div>
                    <div><dt className="font-bold">Categoria</dt><dd className="mt-1 text-foreground-secondary">{preview.category}</dd></div>
                    <div><dt className="font-bold">Local</dt><dd className="mt-1 text-foreground-secondary">{getOpportunityState(preview) || "UF não informada"} · {preview.city} · {preview.neighborhood}</dd></div>
                    <div><dt className="font-bold">Data e horário</dt><dd className="mt-1 text-foreground-secondary">{formatDate(preview.date)} · {preview.startTime} às {preview.endTime}{preview.endTime < preview.startTime ? " (término no dia seguinte)" : ""}</dd></div>
                    <div><dt className="font-bold">Valor</dt><dd className="mt-1 text-primary">{formatCurrency(preview.value)} {preview.unit}</dd></div>
                    <div><dt className="font-bold">Descrição</dt><dd className="mt-1 whitespace-pre-line break-words leading-7 text-foreground-secondary">{preview.description}</dd></div>
                    <div><dt className="font-bold">Situação</dt><dd className="mt-1 text-foreground-secondary">{ADMIN_STATUS_LABELS[getAdminStatus(preview, now)]}</dd></div>
                </dl>
                {preview.removal && <div className="mt-5 rounded-xl border border-danger-border bg-danger-soft p-4 text-sm text-danger-soft-foreground"><p className="font-bold">Remoção simulada</p><p className="mt-2 whitespace-pre-line break-words leading-6">{preview.removal.reason}</p><p className="mt-3 text-xs">Por {preview.removal.adminName} em {new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" }).format(new Date(preview.removal.removedAt))}</p></div>}
                <div className="mt-6 flex flex-col gap-3"><button type="button" data-modal-focus onClick={() => setPreviewId(null)} className={SECONDARY}>Fechar prévia</button>{!preview.removal && <Link href={`/bicos/${encodeURIComponent(preview.id)}`} className="inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground hover:bg-primary-hover focus-visible:outline-focus">Abrir página pública</Link>}</div>
            </> : <p role="status" className="text-sm text-foreground-secondary">Este anúncio não está mais na lista. Feche a prévia e atualize os dados.</p>}
        </ModalStructure>

        <ModalStructure open={pending !== null} onClose={closeRemoval} title="Remover anúncio?" description={`Registre o motivo da remoção simulada de “${pending?.title ?? ""}”.`}>
            <form onSubmit={confirmRemoval} noValidate>
                <label htmlFor="removal-reason" className="mb-2 block text-sm font-semibold">Justificativa</label>
                <textarea ref={reasonRef} id="removal-reason" rows={4} maxLength={1000} required disabled={saving} value={reason} onChange={(event) => { setReason(event.target.value); setActionError(""); }} aria-invalid={Boolean(actionError)} aria-describedby={actionError ? "reason-help reason-error" : "reason-help"} className={`${INPUT} resize-y`} />
                <p id="reason-help" className="mt-2 text-xs text-foreground-muted">Entre 10 e 1.000 caracteres. A justificativa ficará registrada no painel.</p>
                {actionError && <p id="reason-error" role="alert" className="mt-3 text-sm leading-6 text-danger-soft-foreground">{actionError}</p>}
                <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row"><button type="button" data-modal-focus disabled={saving} onClick={closeRemoval} className={`${SECONDARY} flex-1`}>Manter anúncio</button><button type="submit" disabled={saving || !data.canModerate} className="min-h-12 flex-1 cursor-pointer rounded-xl bg-danger px-5 py-3 text-sm font-bold text-danger-foreground hover:bg-danger-hover focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50">{saving ? "Registrando..." : "Confirmar remoção"}</button></div>
            </form>
        </ModalStructure>
    </>;
}
