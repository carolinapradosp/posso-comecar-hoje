"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useRef, useState } from "react";
import type { FormEvent } from "react";

import mockData from "../../../mock/data.json";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { NAME_STORAGE_KEY } from "@/lib/constants";
import Icon from "@/components/Icon";

type OpportunityStatus = "open" | "filled" | "cancelled" | "expired";

type Opportunity = {
    id: string;
    title: string;
    category: string;
    description: string;
    value: number;
    unit: "por hora" | "pela diária" | "pelo serviço";
    date: string;
    startTime: string;
    endTime: string;
    neighborhood: string;
    city: string;
    advertiser: string;
    whatsapp?: string;
    status?: OpportunityStatus;
};



const OPPORTUNITIES = mockData.opportunities as Opportunity[];

const STATUS_LABELS: Record<OpportunityStatus, string> = {
    open: "Aberto para interessados",
    filled: "Vaga preenchida",
    cancelled: "Anúncio cancelado",
    expired: "Anúncio expirado",
};

const CLOSED_MESSAGES: Record<
    Exclude<OpportunityStatus, "open">,
    string
> = {
    filled: "O anunciante já encontrou alguém para este bico.",
    cancelled: "Este bico foi cancelado pelo anunciante.",
    expired: "O prazo para demonstrar interesse neste bico terminou.",
};

const REPORT_REASONS = [
    "Suspeita de golpe",
    "Cobrança para se candidatar",
    "Informações incorretas",
    "Conteúdo inadequado",
    "Outro motivo",
];

function formatDate(date: string) {
    return new Intl.DateTimeFormat("pt-BR", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
    }).format(new Date(`${date}T12:00:00Z`));
}

function formatCurrency(value: number) {
    return new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
    }).format(value);
}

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
                    <p role="status" className="text-sm text-slate-600">
                        Carregando anúncio...
                    </p>

                    <div
                        aria-hidden="true"
                        className="mt-6 h-80 animate-pulse rounded-2xl bg-slate-100 motion-reduce:animate-none"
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

    const opportunity = OPPORTUNITIES.find(
        (item) => item.id === params.id,
    );

    if (!opportunity) {
        return (
            <div className="min-h-screen bg-[#f7f8fa] font-sans text-slate-900">
                <Header />

                <main className="mx-auto max-w-xl px-4 py-20 text-center">
                    <p className="text-sm font-bold text-emerald-700">
                        Anúncio não encontrado
                    </p>

                    <h1 className="mt-3 text-3xl font-extrabold tracking-tight">
                        Não encontramos esse bico.
                    </h1>

                    <p className="mt-4 leading-7 text-slate-600">
                        Confira o link ou volte para a lista de oportunidades.
                    </p>

                    <Link
                        href="/"
                        className="mt-7 inline-flex min-h-11 items-center justify-center rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-800"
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
    const interestDialog = useRef<HTMLDialogElement>(null);
    const reportDialog = useRef<HTMLDialogElement>(null);
    const nameInput = useRef<HTMLInputElement>(null);

    const [name, setName] = useState("");
    const [nameError, setNameError] = useState("");
    const [contactError, setContactError] = useState("");

    const [shareNotice, setShareNotice] = useState("");
    const [shareFallback, setShareFallback] = useState("");

    const [reportReason, setReportReason] = useState("");
    const [reportObservation, setReportObservation] = useState("");
    const [reportSubmitted, setReportSubmitted] = useState(false);

    // Mantém a regra atual dos mocks.
    // A disponibilidade real será validada pelo backend posteriormente.
    const status = opportunity.status ?? "open";
    const isOpen = status === "open";

    const endsNextDay = opportunity.endTime < opportunity.startTime;

    const inputClass =
        "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10 sm:text-sm";

    const primaryButtonClass =
        "inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700";

    function openInterest() {
        if (!isOpen) return;

        try {
            setName(sessionStorage.getItem(NAME_STORAGE_KEY) ?? "");
        } catch {
            // Mantém o nome em memória caso o armazenamento esteja bloqueado.
        }

        setNameError("");
        setContactError("");

        interestDialog.current?.showModal();
        nameInput.current?.focus();
    }

    function continueToWhatsApp(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setNameError("");
        setContactError("");

        // Verificação limitada aos dados disponíveis no mock.
        const currentOpportunity = OPPORTUNITIES.find(
            (item) => item.id === opportunity.id,
        );

        if (
            !currentOpportunity ||
            (currentOpportunity.status ?? "open") !== "open"
        ) {
            setContactError(
                "Este bico não está mais disponível. Volte à lista para encontrar outras oportunidades.",
            );
            return;
        }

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
            interestDialog.current?.close();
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

        reportDialog.current?.showModal();
    }

    function submitReport(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!reportReason) return;

        // A denúncia continua simulada.
        setReportSubmitted(true);
    }

    return (
        <div className="min-h-screen bg-[#f7f8fa] font-sans text-slate-900">
            <Header />

            <main className="mx-auto max-w-6xl px-4 pb-10 pt-6 sm:px-6 sm:pt-8">
                <Link
                    href="/"
                    className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-emerald-700"
                >
                    <Icon name="arrow" className="h-4 w-4 rotate-180" />
                    Voltar para os bicos
                </Link>

                <div className="mt-5 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
                    <div className="space-y-5">
                        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                                    {opportunity.category}
                                </span>

                                <span
                                    className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold ${isOpen
                                        ? "bg-emerald-50 text-emerald-800"
                                        : "bg-amber-50 text-amber-900"
                                        }`}
                                >
                                    <span
                                        aria-hidden="true"
                                        className={`h-1.5 w-1.5 rounded-full ${isOpen ? "bg-emerald-600" : "bg-amber-600"
                                            }`}
                                    />
                                    {STATUS_LABELS[status]}
                                </span>
                            </div>

                            <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                                {opportunity.title}
                            </h1>

                            <p className="mt-3 flex items-start gap-2 text-sm leading-6 text-slate-500">
                                <Icon
                                    name="pin"
                                    className="mt-0.5 h-5 w-5 shrink-0"
                                />
                                {opportunity.neighborhood} · {opportunity.city}
                            </p>

                            <div className="mt-6 rounded-xl border border-emerald-100 bg-emerald-50/70 p-5">
                                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                                    Valor anunciado
                                </p>

                                <p className="mt-2 text-3xl font-extrabold tracking-tight text-emerald-800">
                                    {formatCurrency(opportunity.value)}
                                    <span className="ml-2 text-sm font-medium tracking-normal">
                                        {opportunity.unit}
                                    </span>
                                </p>
                            </div>

                            <dl className="mt-6 grid gap-5 sm:grid-cols-2">
                                <div className="flex gap-3">
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                                        <Icon name="calendar" />
                                    </span>

                                    <div>
                                        <dt className="text-xs font-medium text-slate-500">
                                            Data
                                        </dt>

                                        <dd className="mt-1 text-sm font-semibold">
                                            {formatDate(opportunity.date)}
                                        </dd>
                                    </div>
                                </div>

                                <div className="flex gap-3">
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                                        <Icon name="clock" />
                                    </span>

                                    <div>
                                        <dt className="text-xs font-medium text-slate-500">
                                            Horário
                                        </dt>

                                        <dd className="mt-1 text-sm font-semibold">
                                            {opportunity.startTime} às {opportunity.endTime}

                                            {endsNextDay && (
                                                <span className="mt-1 block text-xs font-normal text-slate-500">
                                                    Término no dia seguinte
                                                </span>
                                            )}
                                        </dd>
                                    </div>
                                </div>
                            </dl>

                            <div className="mt-7 flex flex-wrap gap-3 border-t border-slate-100 pt-5">
                                <button
                                    type="button"
                                    onClick={shareOpportunity}
                                    className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                                >
                                    <Icon name="share" className="h-4 w-4" />
                                    Compartilhar
                                </button>

                                <button
                                    type="button"
                                    onClick={openReport}
                                    className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-red-700"
                                >
                                    <Icon name="flag" className="h-4 w-4" />
                                    Denunciar
                                </button>
                            </div>

                            <p role="status" className="mt-2 text-sm text-slate-600">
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

                        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8">
                            <h2 className="text-lg font-bold">Sobre este bico</h2>

                            <p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-600">
                                {opportunity.description}
                            </p>

                            <div className="mt-7 border-t border-slate-100 pt-6">
                                <h2 className="text-lg font-bold">Onde será?</h2>

                                <p className="mt-3 flex items-start gap-2 text-sm leading-6 text-slate-600">
                                    <Icon
                                        name="pin"
                                        className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
                                    />
                                    {opportunity.neighborhood} · {opportunity.city}
                                </p>

                                <p className="mt-2 text-sm leading-6 text-slate-500">
                                    O endereço exato pode ser combinado diretamente com o
                                    anunciante.
                                </p>
                            </div>
                        </section>
                    </div>

                    <aside className="space-y-5 lg:sticky lg:top-6">
                        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                Anunciado por
                            </p>

                            <div className="mt-4 flex items-center gap-3">
                                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-lg font-bold text-emerald-800">
                                    {opportunity.advertiser.charAt(0).toUpperCase()}
                                </span>

                                <div>
                                    <h2 className="font-bold">{opportunity.advertiser}</h2>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Anunciante fictício
                                    </p>
                                </div>
                            </div>

                            <div className="mt-6 border-t border-slate-100 pt-5">
                                {isOpen ? (
                                    <>
                                        <h3 className="font-bold">
                                            Esse bico combina com você?
                                        </h3>

                                        <p className="mt-2 text-sm leading-6 text-slate-500">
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

                                        <p className="mt-3 text-center text-xs leading-5 text-slate-500">
                                            A mensagem será preenchida para você confirmar o
                                            envio no WhatsApp.
                                        </p>
                                    </>
                                ) : (
                                    <>
                                        <h3 className="font-bold">{STATUS_LABELS[status]}</h3>

                                        <p className="mt-2 text-sm leading-6 text-slate-500">
                                            {CLOSED_MESSAGES[status]}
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

                        <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
                            <h2 className="text-sm font-bold text-amber-950">
                                Combine com cuidado
                            </h2>

                            <ul className="mt-3 space-y-3 text-sm leading-6 text-amber-950">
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
                    className="mt-8 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-emerald-700 hover:underline"
                >
                    Ver outros bicos
                    <Icon name="arrow" className="h-4 w-4" />
                </Link>
            </main>

            <Footer />

            {isOpen && (
                <div className="sticky bottom-0 z-20 border-t border-slate-200 bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-lg lg:hidden">
                    <div className="mx-auto flex max-w-6xl items-center gap-4">
                        <div className="shrink-0">
                            <p className="text-lg font-extrabold text-emerald-800">
                                {formatCurrency(opportunity.value)}
                            </p>
                            <p className="text-xs text-slate-500">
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

            <dialog
                ref={interestDialog}
                aria-labelledby="interest-title"
                className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl border-0 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/50"
            >
                <div className="p-5 sm:p-7">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                                Fale com o anunciante
                            </p>

                            <h2
                                id="interest-title"
                                className="mt-2 text-2xl font-extrabold tracking-tight"
                            >
                                Como você se chama?
                            </h2>
                        </div>

                        <button
                            type="button"
                            aria-label="Fechar"
                            onClick={() => interestDialog.current?.close()}
                            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
                        >
                            <Icon name="close" />
                        </button>
                    </div>

                    <form
                        onSubmit={continueToWhatsApp}
                        noValidate
                        className="mt-6"
                    >
                        <label
                            htmlFor="candidate-name"
                            className="mb-2 block text-sm font-semibold"
                        >
                            Seu nome
                        </label>

                        <input
                            ref={nameInput}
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
                            className="mt-2 text-sm leading-6 text-slate-500"
                        >
                            Seu nome será incluído na mensagem para o anunciante.
                        </p>

                        {nameError && (
                            <p
                                id="name-error"
                                role="alert"
                                className="mt-2 text-sm text-red-700"
                            >
                                {nameError}
                            </p>
                        )}

                        {contactError && (
                            <p
                                role="alert"
                                className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm leading-6 text-red-800"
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

                        <p className="mt-3 text-center text-xs leading-5 text-slate-500">
                            O WhatsApp será aberto com a mensagem preenchida. Você
                            poderá editar o texto e confirmar o envio por lá.
                        </p>
                    </form>
                </div>
            </dialog>

            <dialog
                ref={reportDialog}
                aria-labelledby="report-title"
                className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl border-0 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/50"
            >
                <div className="p-5 sm:p-7">
                    <div className="flex items-start justify-between gap-4">
                        <h2
                            id="report-title"
                            className="text-2xl font-extrabold tracking-tight"
                        >
                            {reportSubmitted
                                ? "Simulação concluída"
                                : "Denunciar anúncio"}
                        </h2>

                        <button
                            type="button"
                            aria-label="Fechar"
                            onClick={() => reportDialog.current?.close()}
                            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
                        >
                            <Icon name="close" />
                        </button>
                    </div>

                    {reportSubmitted ? (
                        <div className="mt-5">
                            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                                <Icon name="check" className="h-6 w-6" />
                            </span>

                            <p
                                role="status"
                                className="mt-4 text-sm leading-7 text-slate-600"
                            >
                                O fluxo de denúncia foi testado. Nenhuma denúncia foi
                                enviada ou armazenada nesta versão.
                            </p>

                            <button
                                type="button"
                                onClick={() => reportDialog.current?.close()}
                                className={`${primaryButtonClass} mt-5 w-full`}
                            >
                                Voltar ao anúncio
                            </button>
                        </div>
                    ) : (
                        <form onSubmit={submitReport} className="mt-4">
                            <p className="text-sm leading-6 text-slate-500">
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
                                <span className="font-normal text-slate-500">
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

                            <button
                                type="submit"
                                className={`${primaryButtonClass} mt-5 w-full`}
                            >
                                Simular envio da denúncia
                            </button>

                            <p className="mt-3 text-center text-xs leading-5 text-slate-500">
                                Nesta etapa, as informações não serão enviadas.
                            </p>
                        </form>
                    )}
                </div>
            </dialog>
        </div>
    );
}