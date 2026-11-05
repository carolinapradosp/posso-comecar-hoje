"use client";

import Link from "next/link";
import {
    useEffect,
    useRef,
    useState,
    useSyncExternalStore,
} from "react";
import type { FormEvent } from "react";
import AccessVerification from "./access-verification";

type Draft = {
    title: string;
    category: string;
    date: string;
    startTime: string;
    endTime: string;
    value: string;
    unit: "por hora" | "pela diária" | "pelo serviço";
    city: string;
    neighborhood: string;
    description: string;
    advertiser: string;
    whatsapp: string;
};

type LocalOpportunity = {
    id: string;
    title: string;
    category: string;
    date: string;
    startTime: string;
    endTime: string;
    value: number;
    unit: Draft["unit"];
    city: string;
    neighborhood: string;
    description: string;
    advertiser: string;
    whatsapp: string;
    status: "open";
    isDemo: true;
    createdAt: string;
};

const DRAFT_STORAGE_KEY = "posso-comecar-hoje:publication-draft";
const OPPORTUNITIES_STORAGE_KEY = "posso-comecar-hoje:local-opportunities";

const DEMO_CODE = "123456";
const RESEND_SECONDS = 30;

const PRIMARY_BUTTON =
    "inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700 disabled:cursor-not-allowed disabled:opacity-50";

function subscribeToHydration() {
    return () => { };
}

function getClientSnapshot() {
    return true;
}

function getServerSnapshot() {
    return false;
}

function readDraft(): Draft | null {
    try {
        const saved = localStorage.getItem(DRAFT_STORAGE_KEY);

        if (!saved) return null;

        const parsed: unknown = JSON.parse(saved);

        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
            return null;
        }

        const data = parsed as Record<string, unknown>;

        const requiredFields = [
            "title",
            "category",
            "date",
            "startTime",
            "endTime",
            "value",
            "unit",
            "city",
            "neighborhood",
            "description",
            "advertiser",
            "whatsapp",
        ];

        if (requiredFields.some((field) => typeof data[field] !== "string")) {
            return null;
        }

        if (
            !["por hora", "pela diária", "pelo serviço"].includes(
                data.unit as string,
            )
        ) {
            return null;
        }

        if (
            !(data.title as string).trim() ||
            !(data.advertiser as string).trim() ||
            !(data.city as string).trim() ||
            !(data.neighborhood as string).trim() ||
            !Number.isFinite(Number(data.value)) ||
            Number(data.value) <= 0
        ) {
            return null;
        }

        const date = data.date as string;
        const parsedDate = new Date(`${date}T12:00:00Z`);

        if (
            !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
            Number.isNaN(parsedDate.getTime()) ||
            parsedDate.toISOString().slice(0, 10) !== date
        ) {
            return null;
        }

        const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

        if (
            !timePattern.test(data.startTime as string) ||
            !timePattern.test(data.endTime as string) ||
            data.startTime === data.endTime
        ) {
            return null;
        }

        const phone = (data.whatsapp as string).replace(/\D/g, "");

        if (!/^[1-9]\d{9,10}$/.test(phone)) {
            return null;
        }

        return data as unknown as Draft;
    } catch {
        return null;
    }
}

function Arrow({
    className = "h-4 w-4",
}: {
    className?: string;
}) {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
        >
            <path d="M5 12h14m-6-6 6 6-6 6" />
        </svg>
    );
}

function StatusIcon({ success = false }: { success?: boolean }) {
    return (
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-8 w-8"
            >
                {success ? (
                    <path d="m5 12 4 4L19 6" />
                ) : (
                    <>
                        <rect x="6" y="2" width="12" height="20" rx="3" />
                        <path d="M10 5h4M11 18h2" />
                    </>
                )}
            </svg>
        </span>
    );
}

export default function VerifyPhonePage() {
    const hydrated = useSyncExternalStore(
        subscribeToHydration,
        getClientSnapshot,
        getServerSnapshot,
    );

    return (
        <div className="flex min-h-screen flex-col bg-[#f7f8fa] font-sans text-slate-900">
            <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs leading-relaxed text-amber-900">
                <strong>Versão demonstrativa.</strong> Nenhum código será enviado.
                A verificação é simulada.
            </div>

            <header className="border-b border-slate-200 bg-white">
                <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-5 sm:px-6">
                    <Link href="/" className="flex items-center gap-2.5">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-white">
                            <Arrow className="h-6 w-6 -rotate-45" />
                        </span>

                        <span className="text-sm font-extrabold leading-tight tracking-tight sm:text-base">
                            Posso Começar
                            <span className="block text-emerald-700">Hoje</span>
                        </span>
                    </Link>

                    <Link
                        href="/meus-anuncios"
                        className="inline-flex min-h-11 items-center text-sm font-semibold text-slate-600 hover:text-emerald-700"
                    >
                        Meus anúncios
                    </Link>
                </div>
            </header>

            <main className="mx-auto w-full max-w-xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
                {hydrated ? (
                    <VerificationFlow />
                ) : (
                    <div
                        aria-busy="true"
                        className="rounded-2xl border border-slate-200 bg-white p-7"
                    >
                        <p role="status" className="text-sm text-slate-600">
                            Carregando verificação...
                        </p>

                        <div
                            aria-hidden="true"
                            className="mt-6 h-56 animate-pulse rounded-xl bg-slate-100 motion-reduce:animate-none"
                        />
                    </div>
                )}
            </main>

            <footer className="border-t border-slate-200 bg-white">
                <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 sm:px-6">
                    <p className="text-sm font-semibold text-slate-500">
                        Posso Começar Hoje
                    </p>

                    <nav
                        aria-label="Informações legais"
                        className="flex gap-5 text-sm text-slate-500"
                    >
                        <Link href="/termos" className="hover:text-emerald-700">
                            Termos de uso
                        </Link>

                        <Link href="/privacidade" className="hover:text-emerald-700">
                            Privacidade
                        </Link>
                    </nav>
                </div>
            </footer>
        </div>
    );
}

function VerificationFlow() {
    // Esse componente só é montado após a hidratação,
    // conforme a estrutura existente desta página.
    const [origin] = useState(() =>
        new URLSearchParams(window.location.search).get("origem"),
    );

    if (origin === "acessar") {
        return <AccessVerification />;
    }

    return <PublicationVerificationFlow />;
}

function PublicationVerificationFlow() {
    const [draft] = useState<Draft | null>(readDraft);
    const [code, setCode] = useState("");
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [countdown, setCountdown] = useState(RESEND_SECONDS);
    const [completed, setCompleted] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const codeInput = useRef<HTMLInputElement>(null);
    const submissionId = useRef<string | null>(null);

    const timerActive = Boolean(draft) && !completed && countdown > 0;

    useEffect(() => {
        if (!timerActive) return;

        const interval = window.setInterval(() => {
            setCountdown((current) => Math.max(0, current - 1));
        }, 1000);

        return () => window.clearInterval(interval);
    }, [timerActive]);

    function resendCode() {
        if (countdown > 0 || completed) return;

        setCode("");
        setError("");
        setCountdown(RESEND_SECONDS);
        setNotice(
            "Reenvio simulado. O código de demonstração continua sendo 123456.",
        );

        codeInput.current?.focus();
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!draft || submitting || completed) return;

        setError("");
        setNotice("");

        if (!/^\d{6}$/.test(code)) {
            setError("Digite os 6 números do código.");
            codeInput.current?.focus();
            return;
        }

        if (code !== DEMO_CODE) {
            setError("Código incorreto. Neste protótipo, use 123456.");
            codeInput.current?.focus();
            return;
        }

        const startDate = new Date(
            `${draft.date}T${draft.startTime}:00-03:00`,
        );

        if (
            Number.isNaN(startDate.getTime()) ||
            startDate.getTime() <= Date.now()
        ) {
            setError(
                "O horário de início desse bico já passou. Volte ao formulário e atualize a data ou o horário.",
            );
            return;
        }

        setSubmitting(true);

        try {
            const stored = localStorage.getItem(OPPORTUNITIES_STORAGE_KEY);
            const parsed: unknown = stored ? JSON.parse(stored) : [];

            // Evita sobrescrever registros caso o conteúdo salvo esteja inválido.
            if (
                !Array.isArray(parsed) ||
                !parsed.every(
                    (item) =>
                        item !== null &&
                        typeof item === "object" &&
                        typeof item.id === "string",
                )
            ) {
                throw new Error("Invalid local opportunities");
            }

            if (!submissionId.current) {
                submissionId.current = `local-${crypto.randomUUID()}`;
            }

            const opportunity: LocalOpportunity = {
                id: submissionId.current,
                title: draft.title.trim(),
                category: draft.category || "Serviços gerais",
                date: draft.date,
                startTime: draft.startTime,
                endTime: draft.endTime,
                value: Number(draft.value),
                unit: draft.unit,
                city: draft.city,
                neighborhood: draft.neighborhood.trim(),
                description: draft.description.trim(),
                advertiser: draft.advertiser.trim(),
                whatsapp: draft.whatsapp.replace(/\D/g, ""),
                status: "open",
                isDemo: true,
                createdAt: new Date().toISOString(),
            };

            const updated = [
                opportunity,
                ...parsed.filter((item) => item.id !== opportunity.id),
            ];

            localStorage.setItem(
                OPPORTUNITIES_STORAGE_KEY,
                JSON.stringify(updated),
            );

            // O anúncio já foi salvo. Uma falha ao limpar o rascunho
            // não deve transformar a operação em um erro de publicação.
            try {
                const currentDraft = localStorage.getItem(DRAFT_STORAGE_KEY);

                if (
                    currentDraft &&
                    JSON.stringify(readDraft()) === JSON.stringify(draft)
                ) {
                    localStorage.removeItem(DRAFT_STORAGE_KEY);
                }
            } catch {
                // Preserva a conclusão caso a limpeza não seja possível.
            }
            try {
                sessionStorage.setItem(
                    "posso-comecar-hoje:advertiser-session",
                    JSON.stringify({
                        phone: draft.whatsapp.replace(/\D/g, ""),
                        isDemo: true,
                        signedInAt: new Date().toISOString(),
                    }),
                );
            } catch {
                // O anúncio continua salvo. O usuário poderá acessar pela tela de acesso.
            }
            setCompleted(true);
        } catch {
            setError(
                "Não foi possível salvar o anúncio neste navegador. Seu rascunho foi mantido. Confira se o armazenamento local está disponível e tente novamente.",
            );
        } finally {
            setSubmitting(false);
        }
    }

    if (!draft) {
        return (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8">
                <StatusIcon />

                <h1 className="mt-5 text-2xl font-extrabold tracking-tight">
                    Primeiro, conte sobre o bico.
                </h1>

                <p className="mt-3 text-sm leading-7 text-slate-600">
                    Não encontramos um rascunho válido neste navegador. Preencha os
                    dados do anúncio para continuar com a verificação.
                </p>

                <Link
                    href="/publicar"
                    className={`${PRIMARY_BUTTON} mt-6 w-full`}
                >
                    Preencher anúncio
                    <Arrow />
                </Link>
            </section>
        );
    }

    if (completed) {
        return (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <StatusIcon success />

                <div className="mt-5 text-center">
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                        Fluxo concluído
                    </p>

                    <h1 className="mt-2 text-2xl font-extrabold tracking-tight">
                        Seu anúncio foi salvo no protótipo!
                    </h1>

                    <p role="status" className="mt-3 text-sm leading-7 text-slate-600">
                        A verificação foi simulada. O anúncio está salvo somente neste
                        navegador e não foi publicado para outras pessoas.
                    </p>
                </div>

                <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Seu bico
                    </p>

                    <h2 className="mt-2 font-bold">{draft.title}</h2>

                    <p className="mt-2 text-sm text-slate-600">
                        {draft.neighborhood} · {draft.city}
                    </p>

                    <p className="mt-2 text-sm font-semibold text-emerald-800">
                        {new Intl.NumberFormat("pt-BR", {
                            style: "currency",
                            currency: "BRL",
                        }).format(Number(draft.value))}{" "}
                        {draft.unit}
                    </p>
                </div>

                <Link
                    href="/meus-anuncios"
                    className={`${PRIMARY_BUTTON} mt-6 w-full`}
                >
                    Meus anúncios
                    <Arrow />
                </Link>

                <Link
                    href="/"
                    className="mt-3 flex min-h-11 items-center justify-center text-sm font-semibold text-slate-600 hover:text-emerald-700"
                >
                    Voltar para o início
                </Link>
            </section>
        );
    }

    return (
        <>
            <Link
                href="/publicar"
                className="mb-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-600 hover:text-emerald-700"
            >
                <Arrow className="h-4 w-4 rotate-180" />
                Voltar ao anúncio
            </Link>

            <ol
                aria-label="Etapas da publicação"
                className="mb-6 grid grid-cols-2 gap-3"
            >
                <li className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 text-sm font-medium text-slate-600">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-xs font-bold text-emerald-700">
                        ✓
                    </span>
                    Detalhes do bico
                </li>

                <li
                    aria-current="step"
                    className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-800"
                >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-xs text-white">
                        2
                    </span>
                    Verificar telefone
                </li>
            </ol>

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <StatusIcon />

                <div className="mt-5 text-center">
                    <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                        Confirme seu telefone
                    </h1>

                    <p className="mt-3 text-sm leading-7 text-slate-600">
                        Este é o número que será usado para receber o contato dos
                        interessados:
                    </p>

                    <p className="mt-2 text-xl font-bold tracking-tight">
                        {draft.whatsapp}
                    </p>

                    <Link
                        href="/publicar#whatsapp"
                        className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-emerald-700 hover:underline"
                    >
                        Corrigir telefone
                    </Link>
                </div>

                <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-center">
                    <p className="text-sm font-bold text-amber-950">
                        Código de demonstração
                    </p>

                    <p className="mt-2 font-mono text-2xl font-bold tracking-[0.3em] text-amber-950">
                        {DEMO_CODE}
                    </p>

                    <p className="mt-2 text-xs leading-6 text-amber-900">
                        Nenhum SMS ou WhatsApp foi enviado. Use esse código para testar
                        a próxima etapa.
                    </p>
                </div>

                <form onSubmit={handleSubmit} noValidate className="mt-6">
                    <label
                        htmlFor="verification-code"
                        className="mb-3 block text-sm font-semibold"
                    >
                        Código de 6 números
                    </label>

                    <input
                        ref={codeInput}
                        id="verification-code"
                        name="verificationCode"
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={6}
                        required
                        value={code}
                        disabled={submitting}
                        onChange={(event) => {
                            setCode(
                                event.target.value.replace(/\D/g, "").slice(0, 6),
                            );
                            setError("");
                            setNotice("");
                        }}
                        placeholder="000000"
                        aria-invalid={Boolean(error)}
                        aria-describedby={
                            error ? "code-help code-error" : "code-help"
                        }
                        className={`min-h-16 w-full rounded-xl border bg-white px-4 py-4 text-center font-mono text-2xl tracking-[0.35em] text-slate-900 outline-none transition placeholder:text-slate-300 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10 ${error ? "border-red-400" : "border-slate-200"
                            }`}
                    />

                    <p id="code-help" className="mt-2 text-xs leading-6 text-slate-500">
                        Você pode digitar ou colar o código completo.
                    </p>

                    {error && (
                        <p
                            id="code-error"
                            role="alert"
                            className="mt-3 text-sm leading-6 text-red-700"
                        >
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={submitting}
                        className={`${PRIMARY_BUTTON} mt-5 w-full`}
                    >
                        {submitting
                            ? "Salvando anúncio..."
                            : "Confirmar e salvar anúncio de teste"}
                        <Arrow />
                    </button>
                </form>

                <div className="mt-5 border-t border-slate-100 pt-5 text-center">
                    <p className="text-sm text-slate-500">
                        Quer testar o reenvio?
                    </p>

                    <button
                        type="button"
                        disabled={countdown > 0 || submitting}
                        onClick={resendCode}
                        className="mt-1 min-h-11 cursor-pointer px-3 text-sm font-semibold text-emerald-700 hover:underline disabled:cursor-not-allowed disabled:text-slate-400 disabled:no-underline"
                    >
                        {countdown > 0
                            ? `Simular reenvio em ${countdown}s`
                            : "Simular reenvio do código"}
                    </button>

                    <p role="status" className="mt-2 text-sm leading-6 text-slate-600">
                        {notice}
                    </p>
                </div>
            </section>

            <p className="mt-5 px-2 text-center text-xs leading-6 text-slate-500">
                Na versão real, a verificação confirma somente o controle do número,
                não a identidade ou a confiabilidade do anunciante.
            </p>
        </>
    );
}