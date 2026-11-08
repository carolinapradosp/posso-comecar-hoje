// app\verificar-telefone\page.tsx
"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
    Suspense,
    useEffect,
    useRef,
    useState,
    useSyncExternalStore,
} from "react";
import type { FormEvent } from "react";
import AccessVerification from "./access-verification";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { DEMO_CODE, DRAFT_STORAGE_KEY, OPPORTUNITIES_STORAGE_KEY, SESSION_KEY } from "@/lib/constants";
import Icon from "@/components/Icon";
import { getAdvertiserPhone, useAdvertiserPhone } from "@/lib/advertiser-session";
import { formatPhone, getClientSnapshot, getServerSnapshot, subscribeToHydration } from "@/lib/utils";

import { isAnuncioFormValues, type AnuncioFormValues, type LocalOpportunity } from "@/types/Opportunity";

const RESEND_SECONDS = 30;

const PRIMARY_BUTTON =
    "inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50";

function readDraft(): AnuncioFormValues | null {
    try {
        const saved = localStorage.getItem(DRAFT_STORAGE_KEY);

        if (!saved) return null;

        const parsed: unknown = JSON.parse(saved);

        if (!isAnuncioFormValues(parsed)) return null;
        const sessionPhone = getAdvertiserPhone();
        const data = sessionPhone ? { ...parsed, whatsapp: sessionPhone } : parsed;

        if (
            !data.title.trim() ||
            !data.advertiser.trim() ||
            !data.city.trim() ||
            !data.neighborhood.trim() ||
            !Number.isFinite(Number(data.value)) ||
            Number(data.value) <= 0
        ) {
            return null;
        }

        const date = data.date;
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
            !timePattern.test(data.startTime) ||
            !timePattern.test(data.endTime) ||
            data.startTime === data.endTime
        ) {
            return null;
        }

        const phone = data.whatsapp.replace(/\D/g, "");

        if (!/^[1-9]\d{9,10}$/.test(phone)) {
            return null;
        }

        return data;
    } catch {
        return null;
    }
}

function StatusIcon({ success = false }: { success?: boolean }) {
    return (
        <span className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${success ? "bg-success-soft text-success-foreground" : "bg-primary-soft text-primary-soft-foreground"}`}>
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
        <div className="flex min-h-screen flex-col bg-background font-sans text-foreground">
            <Header />

            <main className="mx-auto w-full max-w-xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
                {hydrated ? (
                    <Suspense fallback={<VerificationLoading />}>
                        <VerificationFlow />
                    </Suspense>
                ) : (
                    <VerificationLoading />
                )}
            </main>

            <Footer />
        </div>
    );
}

function VerificationLoading() {
    return (
        <div aria-busy="true" className="rounded-2xl border border-border bg-surface p-7">
            <p role="status" className="text-sm text-foreground-secondary">
                Carregando verificação...
            </p>
            <div aria-hidden="true" className="mt-6 h-56 animate-pulse rounded-xl bg-surface-muted motion-reduce:animate-none" />
        </div>
    );
}

function VerificationFlow() {
    // Acompanha as mudanças de URL durante a navegação do Next.
    // O componente é montado após a hidratação e dentro de Suspense.
    const searchParams = useSearchParams();
    const origin = searchParams.get("origem");

    if (origin === "acessar") {
        return <AccessVerification />;
    }

    // Mantém compatibilidade com o acesso à verificação de publicação sem parâmetro.
    if (origin === "publicar" || origin === null) {
        return <PublicationVerificationFlow />;
    }

    return (
        <section className="rounded-2xl border border-border bg-surface p-6 text-center shadow-sm sm:p-8">
            <h1 className="text-2xl font-extrabold tracking-tight">Escolha como continuar.</h1>
            <p className="mt-3 text-sm leading-7 text-foreground-secondary">
                Este link de verificação não tem uma origem válida. Volte ao acesso ou à publicação.
            </p>
            <Link href="/acessar" className={`${PRIMARY_BUTTON} mt-6 w-full`}>
                Acessar meus anúncios
            </Link>
            <Link href="/publicar" className="mt-3 flex min-h-11 items-center justify-center text-sm font-semibold text-primary hover:underline focus-visible:outline-focus">
                Publicar um bico
            </Link>
        </section>
    );
}

function PublicationVerificationFlow() {
    const sessionPhone = useAdvertiserPhone();
    const [initialSessionPhone] = useState(getAdvertiserPhone);
    const sessionChanged = sessionPhone !== initialSessionPhone;
    const [draft] = useState<AnuncioFormValues | null>(readDraft);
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

        const currentSessionPhone = getAdvertiserPhone();
        if (currentSessionPhone !== initialSessionPhone) {
            setError("Seu acesso mudou durante a publicação. Volte ao anúncio e confira o telefone antes de continuar.");
            return;
        }
        // Usa a sessão atual, nunca um contato diferente vindo do rascunho.
        const publicationPhone = currentSessionPhone ?? draft.whatsapp.replace(/\D/g, "");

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
                whatsapp: publicationPhone,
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
                    SESSION_KEY,
                    JSON.stringify({
                        phone: publicationPhone,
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
            <section className="rounded-2xl border border-border bg-surface p-6 text-center shadow-sm sm:p-8">
                <StatusIcon />

                <h1 className="mt-5 text-2xl font-extrabold tracking-tight">
                    Primeiro, conte sobre o bico.
                </h1>

                <p className="mt-3 text-sm leading-7 text-foreground-secondary">
                    Não encontramos um rascunho válido neste navegador. Preencha os
                    dados do anúncio para continuar com a verificação.
                </p>

                <Link
                    href="/publicar"
                    className={`${PRIMARY_BUTTON} mt-6 w-full`}
                >
                    Preencher anúncio
                    <Icon name="arrow" className="h-4 w-4" />
                </Link>
            </section>
        );
    }

    if (completed) {
        return (
            <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
                <StatusIcon success />

                <div className="mt-5 text-center">
                    <p className="text-xs font-bold uppercase tracking-wider text-primary">
                        Fluxo concluído
                    </p>

                    <h1 className="mt-2 text-2xl font-extrabold tracking-tight">
                        Seu anúncio foi salvo no protótipo!
                    </h1>

                    <p role="status" className="mt-3 text-sm leading-7 text-foreground-secondary">
                        A verificação foi simulada. O anúncio está salvo somente neste
                        navegador e não foi publicado para outras pessoas.
                    </p>
                </div>

                <div className="mt-6 rounded-xl border border-border bg-surface-subtle p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-foreground-muted">
                        Seu bico
                    </p>

                    <h2 className="mt-2 font-bold">{draft.title}</h2>

                    <p className="mt-2 text-sm text-foreground-secondary">
                        {draft.neighborhood} · {draft.city}
                    </p>

                    <p className="mt-2 text-sm font-semibold text-primary-soft-foreground">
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
                    <Icon name="arrow" className="h-4 w-4" />
                </Link>

                <Link
                    href="/"
                    className="mt-3 flex min-h-11 items-center justify-center text-sm font-semibold text-foreground-secondary hover:text-primary focus-visible:outline-focus"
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
                className="mb-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-foreground-secondary hover:text-primary focus-visible:outline-focus"
            >
                <Icon name="arrow" className="h-4 w-4 rotate-180" />
                Voltar ao anúncio
            </Link>

            <ol
                aria-label="Etapas da publicação"
                className="mb-6 grid grid-cols-2 gap-3"
            >
                <li className="flex items-center gap-3 rounded-xl border border-border bg-surface p-3 text-sm font-medium text-foreground-secondary">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-success-soft text-xs font-bold text-success-foreground">
                        ✓
                    </span>
                    Detalhes do bico
                </li>

                <li
                    aria-current="step"
                    className="flex items-center gap-3 rounded-xl border border-primary-border bg-primary-soft p-3 text-sm font-semibold text-primary-soft-foreground"
                >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                        2
                    </span>
                    Verificar telefone
                </li>
            </ol>

            <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
                <StatusIcon />

                <div className="mt-5 text-center">
                    <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                        Confirme seu telefone
                    </h1>

                    <p className="mt-3 text-sm leading-7 text-foreground-secondary">
                        Este é o número que será usado para receber o contato dos
                        interessados:
                    </p>

                    <p className="mt-2 text-xl font-bold tracking-tight">
                        {formatPhone(draft.whatsapp)}
                    </p>

                    <Link
                        href="/publicar#whatsapp"
                        className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-primary hover:underline focus-visible:outline-focus"
                    >
                        {initialSessionPhone ? "Voltar ao anúncio" : "Corrigir telefone"}
                    </Link>
                    {initialSessionPhone && (
                        <p className="mt-2 text-xs leading-6 text-foreground-muted">
                            Este anúncio ficará vinculado ao telefone do seu acesso.
                        </p>
                    )}
                </div>

                <div className="mt-4 rounded-xl border border-warning-border bg-warning-soft p-4 text-center">
                    <p className="text-sm font-bold text-warning-foreground">
                        Código de demonstração
                    </p>

                    <p className="mt-2 font-mono text-2xl font-bold tracking-[0.3em] text-warning-foreground">
                        {DEMO_CODE}
                    </p>

                    <p className="mt-2 text-xs leading-6 text-warning-foreground">
                        Nenhum SMS ou WhatsApp foi enviado. Use esse código para testar
                        a próxima etapa.
                    </p>
                </div>

                {sessionChanged && (
                    <p role="alert" className="mt-5 rounded-xl border border-warning-border bg-warning-soft p-4 text-sm leading-6 text-warning-foreground">
                        Seu acesso mudou. Volte ao anúncio para conferir o telefone antes de continuar.
                    </p>
                )}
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
                        disabled={submitting || sessionChanged}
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
                        className={`min-h-16 w-full rounded-xl border bg-surface px-4 py-4 text-center font-mono text-2xl tracking-[0.35em] text-foreground outline-none transition placeholder:text-foreground-muted focus:ring-4 ${error ? "border-danger focus:border-danger focus:ring-danger/10" : "border-border focus:border-focus focus:ring-focus/10"
                            }`}
                    />

                    <p id="code-help" className="mt-2 text-xs leading-6 text-foreground-muted">
                        Você pode digitar ou colar o código completo.
                    </p>

                    {error && (
                        <p
                            id="code-error"
                            role="alert"
                            className="mt-3 text-sm leading-6 text-danger-soft-foreground"
                        >
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={submitting || sessionChanged}
                        className={`${PRIMARY_BUTTON} mt-5 w-full`}
                    >
                        {submitting
                            ? "Salvando anúncio..."
                            : "Confirmar e salvar anúncio de teste"}
                        <Icon name="arrow" className="h-4 w-4" />
                    </button>
                </form>

                <div className="mt-5 border-t border-border-subtle pt-5 text-center">
                    <p className="text-sm text-foreground-muted">
                        Quer testar o reenvio?
                    </p>

                    <button
                        type="button"
                        disabled={countdown > 0 || submitting || sessionChanged}
                        onClick={resendCode}
                        className="mt-1 min-h-11 cursor-pointer px-3 text-sm font-semibold text-primary hover:underline disabled:cursor-not-allowed disabled:text-foreground-muted disabled:no-underline focus-visible:outline-focus"
                    >
                        {countdown > 0
                            ? `Simular reenvio em ${countdown}s`
                            : "Simular reenvio do código"}
                    </button>

                    <p role="status" className="mt-2 text-sm leading-6 text-foreground-secondary">
                        {notice}
                    </p>
                </div>
            </section>

            <p className="mt-5 px-2 text-center text-xs leading-6 text-foreground-muted">
                Na versão real, a verificação confirma somente o controle do número,
                não a identidade ou a confiabilidade do anunciante.
            </p>
        </>
    );
}