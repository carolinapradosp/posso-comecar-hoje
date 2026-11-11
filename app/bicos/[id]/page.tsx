// app\bicos\[id]\page.tsx
"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { FormEvent } from "react";
import { createLocalReport, REPORT_REASONS } from "@/lib/reports";

import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { NAME_STORAGE_KEY, OPPORTUNITIES_KEY } from "@/lib/constants";
import Icon from "@/components/Icon";
import ModalStructure from "@/components/ModalStructure";
import { formatCurrency, formatDate, getClientSnapshot, getServerSnapshot, subscribeToHydration } from "@/lib/utils";

import { ADMIN_DATA_EVENT, ADMIN_REMOVALS_KEY, getAdminStatus, readAdminOpportunities } from "@/lib/admin-opportunities";
import type { AdminOpportunity as Opportunity, AdminStatus } from "@/lib/admin-opportunities";
type OpportunityStatus = AdminStatus | "unavailable";

function getStatus(opportunity: Opportunity, now = Date.now()): OpportunityStatus {
    return getAdminStatus(opportunity, now);
}

function findOpportunity(id: string): Opportunity | undefined {
    const data = readAdminOpportunities();
    if (data.error) throw new Error("Não foi possível conferir a disponibilidade do anúncio.");
    return data.items.find((item) => item.id === id);
}

function loadOpportunity(id: string) {
    try {
        return { opportunity: findOpportunity(id), error: false };
    } catch {
        return { opportunity: undefined, error: true };
    }
}

const STATUS_LABELS: Record<OpportunityStatus, string> = {
    open: "Aberto para interessados",
    filled: "Vaga preenchida",
    cancelled: "Anúncio cancelado",
    expired: "Anúncio expirado",
    removed: "Anúncio removido",
    unavailable: "Disponibilidade não confirmada",
};

const CLOSED_MESSAGES: Record<
    Exclude<OpportunityStatus, "open">,
    string
> = {
    filled: "O anunciante já encontrou alguém para este bico.",
    cancelled: "Este bico foi cancelado pelo anunciante.",
    expired: "O prazo para demonstrar interesse neste bico terminou.",
    removed: "Este anúncio foi removido pela administração e não está disponível para contato.",
    unavailable: "Não foi possível conferir a disponibilidade deste anúncio. Tente novamente mais tarde.",
};



function normalizeWhatsApp(value?: string): string | null {
    if (!value) return null;

    const trimmed = value.trim();

    // Aceita dígitos e os caracteres comuns de formatação de telefone.
    if (!/^[+\d\s().-]+$/.test(trimmed)) return null;

    let digits = trimmed.replace(/\D/g, "");

    // Número brasileiro com DDD, ainda sem o código do país.
    if (digits.length === 10 || digits.length === 11) {
        digits = `55${digits}`;
    }

    // Neste projeto, os contatos são brasileiros.
    if (!/^55[1-9]\d{9,10}$/.test(digits)) return null;

    const nationalNumber = digits.slice(2);

    if (/^(\d)\1+$/.test(nationalNumber)) return null;

    // Valida apenas o formato. Não confirma se a conta existe no WhatsApp.
    return digits;
}



export default function OpportunityPage() {
    return (
        <Suspense
            fallback={
                <main
                    aria-busy="true"
                    className="mx-auto max-w-6xl px-4 py-12 sm:px-6"
                >
                    <p role="status" className="text-sm text-foreground-secondary">
                        Carregando anúncio...
                    </p>

                    <div
                        aria-hidden="true"
                        className="mt-6 h-80 animate-pulse rounded-2xl bg-surface-muted motion-reduce:animate-none"
                    />
                </main>
            }
        >
            <OpportunityPageContent />
        </Suspense>
    );
}

function OpportunityPageContent() {
    const params = useParams<{ id: string }>();

    const hydrated = useSyncExternalStore(
        subscribeToHydration, getClientSnapshot, getServerSnapshot,
    );
    if (!hydrated) {
        return <main aria-busy="true" className="mx-auto max-w-6xl px-4 py-12 text-foreground-secondary">
            <p role="status">Carregando anúncio...</p>
        </main>;
    }
    return <OpportunityLoader key={params.id} id={params.id} />;
}

function OpportunityLoader({ id }: { id: string }) {
    const [result, setResult] = useState(() => loadOpportunity(id));
    const { opportunity } = result;
    if (result.error) {
        return (
            <div className="min-h-screen bg-background text-foreground">
                <Header />
                <main className="mx-auto max-w-xl px-4 py-20 text-center">
                    <h1 className="text-2xl font-bold">Não foi possível carregar este bico.</h1>
                    <p role="alert" className="mt-4 text-foreground-secondary">
                        Não conseguimos ler os anúncios deste navegador. Tente novamente.
                    </p>
                    <button type="button" onClick={() => setResult(loadOpportunity(id))}
                        className="mt-6 min-h-12 cursor-pointer rounded-xl bg-primary px-5 text-primary-foreground hover:bg-primary-hover">
                        Tentar novamente
                    </button>
                    <Link href="/" className="mt-4 block text-primary hover:underline">Buscar outros bicos</Link>
                </main>
                <Footer />
            </div>
        );
    }

    if (!opportunity) {
        return (
            <div className="min-h-screen bg-background font-sans text-foreground">
                <Header />

                <main className="mx-auto max-w-xl px-4 py-20 text-center">
                    <p className="text-sm font-bold text-primary">
                        Anúncio não encontrado
                    </p>

                    <h1 className="mt-3 text-3xl font-extrabold tracking-tight">
                        Não encontramos esse bico.
                    </h1>

                    <p className="mt-4 leading-7 text-foreground-secondary">
                        Confira o link ou volte para a lista de oportunidades.
                    </p>

                    <Link
                        href="/"
                        className="mt-7 inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground hover:bg-primary-hover focus-visible:outline-focus"
                    >
                        Buscar outros bicos
                    </Link>
                </main>

                <Footer />
            </div>
        );
    }

    return (
        <OpportunityDetails
            key={opportunity.id}
            opportunity={opportunity}
        />
    );
}

function OpportunityDetails({
    opportunity,
}: {
    opportunity: Opportunity;
}) {
    const [activeModal, setActiveModal] = useState<"interest" | "report" | "unavailable" | null>(null);
    const nameInput = useRef<HTMLInputElement>(null);

    const [name, setName] = useState("");
    const [nameError, setNameError] = useState("");
    const [contactError, setContactError] = useState("");

    const [shareNotice, setShareNotice] = useState("");
    const [shareFallback, setShareFallback] = useState("");

    const [reportReason, setReportReason] = useState("");
    const [reportObservation, setReportObservation] = useState("");
    const [reportSubmitted, setReportSubmitted] = useState(false);
    const [reportError, setReportError] = useState("");
    const reportSent = useRef(false);

    const [status, setStatus] = useState<OpportunityStatus>(() => getStatus(opportunity));
    const [unavailableMessage, setUnavailableMessage] = useState("");
    const isOpen = status === "open";

    // Atualiza a situação ao voltar à aba, ao mudar o armazenamento e no vencimento.
    // O envio também relê os dados, sem depender do intervalo.
    useEffect(() => {
        function refreshAvailability() {
            try {
                const current = findOpportunity(opportunity.id);
                const nextStatus = current ? getStatus(current) : "cancelled";
                setStatus(nextStatus);
                if (nextStatus !== "open") {
                    setUnavailableMessage(current
                        ? CLOSED_MESSAGES[nextStatus]
                        : "Este anúncio foi excluído e não está mais disponível.");
                    setActiveModal((active) => active === "interest" ? "unavailable" : active);
                }
            } catch {
                setStatus("unavailable");
                setUnavailableMessage(CLOSED_MESSAGES.unavailable);
                setActiveModal((active) => active === "interest" ? "unavailable" : active);
            }
        }
        function handleStorage(event: StorageEvent) {
            if (event.key === OPPORTUNITIES_KEY || event.key === ADMIN_REMOVALS_KEY || event.key === null) refreshAvailability();
        }
        const interval = window.setInterval(refreshAvailability, 1000);
        window.addEventListener("storage", handleStorage);
        window.addEventListener("focus", refreshAvailability);
        window.addEventListener(ADMIN_DATA_EVENT, refreshAvailability);
        return () => {
            window.clearInterval(interval);
            window.removeEventListener("storage", handleStorage);
            window.removeEventListener("focus", refreshAvailability);
            window.removeEventListener(ADMIN_DATA_EVENT, refreshAvailability);
        };
    }, [opportunity.id]);

    function checkAvailability(): Opportunity | null {
        try {
            const current = findOpportunity(opportunity.id);
            const currentStatus = current ? getStatus(current) : "cancelled";
            setStatus(currentStatus);
            if (!current || currentStatus !== "open") {
                setUnavailableMessage(current && currentStatus !== "open"
                    ? CLOSED_MESSAGES[currentStatus]
                    : "Este anúncio foi excluído e não está mais disponível.");
                setActiveModal("unavailable");
                return null;
            }
            return current;
        } catch {
            setStatus("unavailable");
            setUnavailableMessage("Não conseguimos conferir a disponibilidade deste bico. Tente novamente antes de entrar em contato.");
            setActiveModal("unavailable");
            return null;
        }
    }

    const endsNextDay = opportunity.endTime < opportunity.startTime;

    const inputClass =
        "w-full rounded-xl border border-border bg-surface px-4 py-3 text-base text-foreground outline-none transition focus:border-focus focus:ring-4 focus:ring-focus/10 sm:text-sm";

    const primaryButtonClass =
        "inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus";

    function openInterest() {
        if (!checkAvailability()) return;

        try {
            setName(sessionStorage.getItem(NAME_STORAGE_KEY) ?? "");
        } catch {
            // Mantém o nome em memória caso o armazenamento esteja bloqueado.
        }

        setNameError("");
        setContactError("");

        setActiveModal("interest");
    }

    function continueToWhatsApp(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setNameError("");
        setContactError("");

        const currentOpportunity = checkAvailability();
        if (!currentOpportunity) return;

        const trimmedName = name.trim();

        if (!trimmedName) {
            setNameError("Informe seu nome para continuar.");
            nameInput.current?.focus();
            return;
        }

        if (trimmedName.length > 100) {
            setNameError("Use até 100 caracteres para informar seu nome.");
            nameInput.current?.focus();
            return;
        }

        const phone = normalizeWhatsApp(currentOpportunity.whatsapp);

        if (!phone) {
            setContactError(
                "Este anúncio está sem um número de WhatsApp válido para contato.",
            );
            return;
        }

        setName(trimmedName);

        try {
            sessionStorage.setItem(NAME_STORAGE_KEY, trimmedName);
        } catch {
            // O armazenamento do nome não é obrigatório para abrir o WhatsApp.
        }

        const finishesNextDay =
            currentOpportunity.endTime < currentOpportunity.startTime;

        const endTimeDescription = finishesNextDay
            ? `${currentOpportunity.endTime} do dia seguinte`
            : currentOpportunity.endTime;

        // Usa apenas o caminho do anúncio, sem parâmetros ou fragmentos da URL.
        const announcementUrl = new URL(
            `/bicos/${encodeURIComponent(currentOpportunity.id)}`,
            window.location.origin,
        ).href;

        const message =
            `Olá! Meu nome é ${trimmedName}. ` +
            `Vi seu anúncio ‘${currentOpportunity.title}’ no Posso Começar Hoje, ` +
            `para ${formatDate(currentOpportunity.date)}, ` +
            `das ${currentOpportunity.startTime} às ${endTimeDescription}. ` +
            `Tenho interesse e gostaria de combinar os detalhes. ` +
            `Ainda está disponível? ${announcementUrl}`;

        const whatsappUrl =
            `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;

        // Abre diretamente a conversa em outra aba/janela.
        // A chamada permanece síncrona dentro do envio do formulário.
        try {
            window.open(whatsappUrl, "_blank", "noopener,noreferrer");
            setActiveModal(null);
        } catch {
            // Alternativa caso o navegador impeça a abertura de uma nova janela.
            window.location.assign(whatsappUrl);
        }
    }

    async function shareOpportunity() {
        const url = window.location.href;

        setShareNotice("");
        setShareFallback("");

        if (navigator.share) {
            try {
                await navigator.share({
                    title: opportunity.title,
                    text: `Confira este anúncio demonstrativo: ${opportunity.title}`,
                    url,
                });

                return;
            } catch (error) {
                if (error instanceof Error && error.name === "AbortError") {
                    return;
                }
            }
        }

        try {
            await navigator.clipboard.writeText(url);
            setShareNotice("Link copiado.");
        } catch {
            setShareNotice("Copie o link abaixo para compartilhar.");
            setShareFallback(url);
        }
    }

    function openReport() {
        setReportReason("");
        setReportObservation("");
        setReportSubmitted(false);
        setReportError("");
        reportSent.current = false;

        setActiveModal("report");
    }

    function submitReport(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (reportSent.current) return;
        setReportError("");
        try {
            createLocalReport({
                opportunityId: opportunity.id,
                opportunitySource: opportunity.source,
                reason: reportReason,
                observation: reportObservation,
            });
            reportSent.current = true;
            setReportSubmitted(true);
        } catch (error) {
            setReportError(error instanceof Error ? error.message : "Não foi possível salvar a denúncia. Tente novamente.");
        }
    }

    return (
        <div className="min-h-screen bg-background font-sans text-foreground">
            <Header />

            <main className="mx-auto max-w-6xl px-4 pb-10 pt-6 sm:px-6 sm:pt-8">
                <Link
                    href="/"
                    className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-foreground-secondary transition hover:text-primary focus-visible:outline-focus"
                >
                    <Icon name="arrow" className="h-4 w-4 rotate-180" />
                    Voltar para os bicos
                </Link>

                <div className="mt-5 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
                    <div className="space-y-5">
                        <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-8">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-lg bg-surface-muted px-3 py-1.5 text-xs font-semibold text-foreground-secondary">
                                    {opportunity.category}
                                </span>

                                <span
                                    className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold ${isOpen
                                        ? "bg-success-soft text-success-foreground"
                                        : "bg-warning-soft text-warning-foreground"
                                        }`}
                                >
                                    <span
                                        aria-hidden="true"
                                        className={`h-1.5 w-1.5 rounded-full ${isOpen ? "bg-success-foreground" : "bg-warning-foreground"
                                            }`}
                                    />
                                    {STATUS_LABELS[status]}
                                </span>
                            </div>

                            <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                                {opportunity.title}
                            </h1>

                            <p className="mt-3 flex items-start gap-2 text-sm leading-6 text-foreground-muted">
                                <Icon
                                    name="pin"
                                    className="mt-0.5 h-5 w-5 shrink-0"
                                />
                                Estado: {opportunity.state} - Cidade: {opportunity.city} - Bairro: {opportunity.neighborhood}
                            </p>

                            <div className="mt-6 rounded-xl border border-primary-border bg-primary-soft/70 p-5">
                                <p className="text-xs font-semibold uppercase tracking-wider text-primary-soft-foreground">
                                    Valor anunciado
                                </p>

                                <p className="mt-2 text-3xl font-extrabold tracking-tight text-primary-soft-foreground">
                                    {formatCurrency(opportunity.value)}
                                    <span className="ml-2 text-sm font-medium tracking-normal">
                                        {opportunity.unit}
                                    </span>
                                </p>
                            </div>

                            <dl className="mt-6 grid gap-5 sm:grid-cols-2">
                                <div className="flex gap-3">
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-foreground-muted">
                                        <Icon name="calendar" />
                                    </span>

                                    <div>
                                        <dt className="text-xs font-medium text-foreground-muted">
                                            Data
                                        </dt>

                                        <dd className="mt-1 text-sm font-semibold">
                                            {formatDate(opportunity.date)}
                                        </dd>
                                    </div>
                                </div>

                                <div className="flex gap-3">
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-foreground-muted">
                                        <Icon name="clock" />
                                    </span>

                                    <div>
                                        <dt className="text-xs font-medium text-foreground-muted">
                                            Horário
                                        </dt>

                                        <dd className="mt-1 text-sm font-semibold">
                                            {opportunity.startTime} às {opportunity.endTime}

                                            {endsNextDay && (
                                                <span className="mt-1 block text-xs font-normal text-foreground-muted">
                                                    Término no dia seguinte
                                                </span>
                                            )}
                                        </dd>
                                    </div>
                                </div>
                            </dl>

                            <div className="mt-7 flex flex-wrap gap-3 border-t border-border-subtle pt-5">
                                <button
                                    type="button"
                                    onClick={shareOpportunity}
                                    className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-border px-4 py-2 text-sm font-semibold text-foreground-secondary transition hover:bg-surface-subtle focus-visible:outline-focus"
                                >
                                    <Icon name="share" className="h-4 w-4" />
                                    Compartilhar
                                </button>

                                <button
                                    type="button"
                                    onClick={openReport}
                                    className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-foreground-muted transition hover:bg-surface-subtle hover:text-danger-soft-foreground focus-visible:outline-focus"
                                >
                                    <Icon name="flag" className="h-4 w-4" />
                                    Denunciar
                                </button>
                            </div>

                            <p role="status" className="mt-2 text-sm text-foreground-secondary">
                                {shareNotice}
                            </p>

                            {shareFallback && (
                                <input
                                    aria-label="Link do anúncio"
                                    readOnly
                                    value={shareFallback}
                                    onFocus={(event) => event.currentTarget.select()}
                                    className={`${inputClass} mt-2`}
                                />
                            )}
                        </section>

                        <section className="rounded-2xl border border-border bg-surface p-5 sm:p-8">
                            <h2 className="text-lg font-bold">Sobre este bico</h2>

                            <p className="mt-4 whitespace-pre-line text-sm leading-7 text-foreground-secondary">
                                {opportunity.description}
                            </p>

                            <div className="mt-7 border-t border-border-subtle pt-6">
                                <h2 className="text-lg font-bold">Onde será?</h2>

                                <p className="mt-3 flex items-start gap-2 text-sm leading-6 text-foreground-secondary">
                                    <Icon
                                        name="pin"
                                        className="mt-0.5 h-5 w-5 shrink-0 text-primary"
                                    />
                                    {opportunity.neighborhood} · {opportunity.city}
                                </p>

                                <p className="mt-2 text-sm leading-6 text-foreground-muted">
                                    O endereço exato pode ser combinado diretamente com o
                                    anunciante.
                                </p>
                            </div>
                        </section>
                    </div>

                    <aside className="space-y-5 lg:sticky lg:top-6">
                        <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6">
                            <p className="text-xs font-semibold uppercase tracking-wider text-foreground-muted">
                                Anunciado por
                            </p>

                            <div className="mt-4 flex items-center gap-3">
                                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary-soft-hover text-lg font-bold text-primary-soft-foreground">
                                    {opportunity.advertiser.charAt(0).toUpperCase()}
                                </span>

                                <div>
                                    <h2 className="font-bold">{opportunity.advertiser}</h2>
                                    {/* <p className="mt-1 text-xs text-foreground-muted">
                                        Anunciante fictício
                                    </p> */}
                                </div>
                            </div>

                            <div className="mt-6 border-t border-border-subtle pt-5">
                                {isOpen ? (
                                    <>
                                        <h3 className="font-bold">
                                            Esse bico combina com você?
                                        </h3>

                                        <p className="mt-2 text-sm leading-6 text-foreground-muted">
                                            Informe seu nome e converse com o anunciante pelo
                                            WhatsApp. Não precisa criar uma conta.
                                        </p>

                                        <button
                                            type="button"
                                            onClick={openInterest}
                                            className={`${primaryButtonClass} mt-5 w-full`}
                                        >
                                            <Icon name="message" className="h-5 w-5" />
                                            Tenho interesse
                                        </button>

                                        <p className="mt-3 text-center text-xs leading-5 text-foreground-muted">
                                            A mensagem será preenchida para você confirmar o
                                            envio no WhatsApp.
                                        </p>
                                    </>
                                ) : (
                                    <>
                                        <h3 className="font-bold">{STATUS_LABELS[status]}</h3>

                                        <p className="mt-2 text-sm leading-6 text-foreground-muted">
                                            {unavailableMessage || CLOSED_MESSAGES[status]}
                                        </p>

                                        <Link
                                            href="/"
                                            className={`${primaryButtonClass} mt-5 w-full`}
                                        >
                                            Buscar outros bicos
                                        </Link>
                                    </>
                                )}
                            </div>
                        </section>

                        <section className="rounded-2xl border border-warning-border bg-warning-soft p-5">
                            <h2 className="text-sm font-bold text-warning-foreground">
                                Combine com cuidado
                            </h2>

                            <ul className="mt-3 space-y-3 text-sm leading-6 text-warning-foreground">
                                <li>Não faça pagamentos para se candidatar.</li>
                                <li>
                                    Confirme atividades, horários, valor e forma de pagamento.
                                </li>
                                <li>
                                    A plataforma não recebe pagamentos pelos bicos e não
                                    garante contratação ou pagamento.
                                </li>
                            </ul>
                        </section>
                    </aside>
                </div>

                <Link
                    href="/"
                    className="mt-8 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline focus-visible:outline-focus"
                >
                    Ver outros bicos
                    <Icon name="arrow" className="h-4 w-4" />
                </Link>
            </main>

            <Footer />

            {isOpen && (
                <div className="sticky bottom-0 z-20 border-t border-border bg-surface p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-lg lg:hidden">
                    <div className="mx-auto flex max-w-6xl items-center gap-4">
                        <div className="shrink-0">
                            <p className="text-lg font-extrabold text-primary-soft-foreground">
                                {formatCurrency(opportunity.value)}
                            </p>
                            <p className="text-xs text-foreground-muted">
                                {opportunity.unit}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={openInterest}
                            className={`${primaryButtonClass} flex-1`}
                        >
                            Tenho interesse
                        </button>
                    </div>
                </div>
            )}

            <ModalStructure
                open={activeModal === "interest"}
                onClose={() => setActiveModal(null)}
                title="Como você se chama?"
                description="Fale com o anunciante pelo WhatsApp."
            >
                <form
                    onSubmit={continueToWhatsApp}
                    noValidate
                >
                    <label
                        htmlFor="candidate-name"
                        className="mb-2 block text-sm font-semibold"
                    >
                        Seu nome
                    </label>

                    <input
                        ref={nameInput}
                        data-modal-focus
                        id="candidate-name"
                        name="candidateName"
                        type="text"
                        autoComplete="given-name"
                        required
                        maxLength={100}
                        value={name}
                        aria-invalid={Boolean(nameError)}
                        aria-describedby={
                            nameError ? "name-help name-error" : "name-help"
                        }
                        onChange={(event) => {
                            setName(event.target.value);
                            setNameError("");
                        }}
                        placeholder="Como prefere ser chamado?"
                        className={inputClass}
                    />

                    <p
                        id="name-help"
                        className="mt-2 text-sm leading-6 text-foreground-muted"
                    >
                        Seu nome será incluído na mensagem para o anunciante.
                    </p>

                    {nameError && (
                        <p
                            id="name-error"
                            role="alert"
                            className="mt-2 text-sm text-danger-soft-foreground"
                        >
                            {nameError}
                        </p>
                    )}

                    {contactError && (
                        <p
                            role="alert"
                            className="mt-4 rounded-xl border border-danger-border bg-danger-soft p-3 text-sm leading-6 text-danger-soft-foreground"
                        >
                            {contactError}
                        </p>
                    )}

                    <button
                        type="submit"
                        className={`${primaryButtonClass} mt-6 w-full`}
                    >
                        Continuar no WhatsApp
                        <Icon name="arrow" className="h-4 w-4" />
                    </button>

                    <p className="mt-3 text-center text-xs leading-5 text-foreground-muted">
                        O WhatsApp será aberto com a mensagem preenchida. Você
                        poderá editar o texto e confirmar o envio por lá.
                    </p>
                </form>
            </ModalStructure>

            <ModalStructure
                open={activeModal === "unavailable"}
                onClose={() => setActiveModal(null)}
                title="Não é possível continuar com este bico"
                description={unavailableMessage}
                footer={
                    <>
                        <button type="button" data-modal-focus onClick={() => setActiveModal(null)}
                            className="min-h-12 flex-1 cursor-pointer rounded-xl border border-border px-5 py-3 text-sm font-semibold text-foreground-secondary hover:bg-surface-subtle focus-visible:outline-focus">
                            Fechar
                        </button>
                        <Link href="/" className={`${primaryButtonClass} flex-1`}>
                            Buscar outros bicos
                        </Link>
                    </>
                }
            />

            <ModalStructure
                open={activeModal === "report"}
                onClose={() => setActiveModal(null)}
                title={reportSubmitted ? "Denúncia registrada" : "Denunciar anúncio"}
            >
                {reportSubmitted ? (
                    <div className="mt-5">
                        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-success-soft text-success-foreground">
                            <Icon name="check" className="h-6 w-6" />
                        </span>

                        <p
                            role="status"
                            className="mt-4 text-sm leading-7 text-foreground-secondary"
                        >
                            Sua denúncia foi salva neste navegador e está disponível
                            como pendente na área administrativa deste protótipo.
                        </p>

                        <button
                            type="button"
                            onClick={() => setActiveModal(null)}
                            className={`${primaryButtonClass} mt-5 w-full`}
                        >
                            Voltar ao anúncio
                        </button>
                    </div>
                ) : (
                    <form onSubmit={submitReport} noValidate className="mt-4">
                        <p className="text-sm leading-6 text-foreground-muted">
                            Conte o que chamou sua atenção neste anúncio.
                        </p>

                        <label
                            htmlFor="report-reason"
                            className="mb-2 mt-5 block text-sm font-semibold"
                        >
                            Motivo
                        </label>

                        <select
                            id="report-reason"
                            data-modal-focus
                            required
                            value={reportReason}
                            onChange={(event) =>
                                setReportReason(event.target.value)
                            }
                            className={inputClass}
                        >
                            <option value="">Selecione um motivo</option>

                            {REPORT_REASONS.map((reason) => (
                                <option key={reason} value={reason}>
                                    {reason}
                                </option>
                            ))}
                        </select>

                        <label
                            htmlFor="report-observation"
                            className="mb-2 mt-5 block text-sm font-semibold"
                        >
                            Observação{" "}
                            <span className="font-normal text-foreground-muted">
                                (opcional)
                            </span>
                        </label>

                        <textarea
                            id="report-observation"
                            rows={4}
                            maxLength={1000}
                            value={reportObservation}
                            onChange={(event) =>
                                setReportObservation(event.target.value)
                            }
                            placeholder="Se quiser, explique um pouco mais."
                            className={`${inputClass} resize-y`}
                        />

                        {reportError && (
                            <p role="alert" className="mt-4 text-sm leading-6 text-danger-soft-foreground">
                                {reportError}
                            </p>
                        )}
                        <button
                            type="submit"
                            className={`${primaryButtonClass} mt-5 w-full`}
                        >
                            Registrar denúncia
                        </button>

                        <p className="mt-3 text-center text-xs leading-5 text-foreground-muted">
                            Neste protótipo, a denúncia fica salva somente neste navegador.
                        </p>
                    </form>
                )}
            </ModalStructure>
        </div>
    );
}