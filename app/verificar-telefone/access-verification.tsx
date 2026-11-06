// app\verificar-telefone\access-verification.tsx
"use client";

import { ACCESS_PHONE_KEY, DEMO_CODE, SESSION_KEY } from "@/lib/constants";
import { formatPhone } from "@/lib/utils";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

function readAccessPhone() {
    try {
        const phone = sessionStorage.getItem(ACCESS_PHONE_KEY) ?? "";
        return /^[1-9]\d{9,10}$/.test(phone) ? phone : "";
    } catch {
        return "";
    }
}

export default function AccessVerification() {
    const router = useRouter();
    const inputRef = useRef<HTMLInputElement>(null);
    const [phone] = useState(readAccessPhone);
    const [code, setCode] = useState("");
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [countdown, setCountdown] = useState(30);
    const [submitting, setSubmitting] = useState(false);
    const timerActive = Boolean(phone) && countdown > 0 && !submitting;

    useEffect(() => {
        if (!timerActive) return;
        const interval = window.setInterval(() => {
            setCountdown((current) => Math.max(0, current - 1));
        }, 1000);
        return () => window.clearInterval(interval);
    }, [timerActive]);

    function resendCode() {
        if (countdown > 0 || submitting) return;
        setCode("");
        setError("");
        setCountdown(30);
        setNotice("Reenvio simulado. Use o código 123456.");
        inputRef.current?.focus();
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!phone || submitting) return;
        setError("");
        setNotice("");

        if (!/^\d{6}$/.test(code)) {
            setError("Digite os 6 números do código.");
            inputRef.current?.focus();
            return;
        }
        if (code !== DEMO_CODE) {
            setError("Código incorreto. Neste protótipo, use 123456.");
            inputRef.current?.focus();
            return;
        }
        try {
            sessionStorage.setItem(SESSION_KEY, JSON.stringify({
                phone,
                isDemo: true,
                signedInAt: new Date().toISOString(),
            }));
        } catch {
            setError("Não foi possível guardar o acesso neste navegador. Habilite o armazenamento da sessão e tente novamente.");
            return;
        }
        setSubmitting(true);
        router.replace("/meus-anuncios");
    }

    if (!phone) {
        return (
            <section className="rounded-2xl border border-border bg-surface p-6 text-center text-foreground shadow-sm sm:p-8">
                <h1 className="text-2xl font-extrabold tracking-tight">Informe seu telefone primeiro.</h1>
                <p className="mt-3 text-sm leading-7 text-foreground-secondary">
                    Volte à tela de acesso e informe o WhatsApp usado nos anúncios.
                </p>
                <Link href="/acessar" className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground hover:bg-primary-hover focus-visible:outline-focus">
                    Voltar para o acesso
                </Link>
            </section>
        );
    }

    return (
        <>
            <Link href="/acessar" className="mb-5 inline-flex min-h-11 items-center text-sm font-semibold text-foreground-secondary hover:text-primary focus-visible:outline-focus">
                Voltar para o acesso
            </Link>
            <section className="rounded-2xl border border-border bg-surface p-6 text-foreground shadow-sm sm:p-8">
                <div className="text-center">
                    <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-soft text-primary-soft-foreground">
                        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-8 w-8">
                            <rect x="6" y="2" width="12" height="20" rx="3" />
                            <path d="M10 5h4M11 18h2" />
                        </svg>
                    </span>
                    <p className="mt-5 text-xs font-bold uppercase tracking-wider text-primary">Acesso do anunciante</p>
                    <h1 className="mt-2 text-2xl font-extrabold tracking-tight">Confirme para continuar.</h1>
                    <p className="mt-3 text-sm leading-7 text-foreground-secondary">Você está acessando com o número:</p>
                    <p className="mt-1 text-xl font-bold">{formatPhone(phone)}</p>
                    <Link href="/acessar" className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-primary hover:underline focus-visible:outline-focus">Corrigir telefone</Link>
                </div>
                <div className="mt-4 rounded-xl border border-warning-border bg-warning-soft p-4 text-center text-warning-foreground">
                    <p className="text-sm font-bold">Código de demonstração</p>
                    <p className="mt-2 font-mono text-2xl font-bold tracking-[0.3em]">{DEMO_CODE}</p>
                    <p className="mt-2 text-xs leading-6">Nenhum código foi enviado. A confirmação abaixo simula o acesso.</p>
                </div>

                <form onSubmit={handleSubmit} noValidate className="mt-6">
                    <label htmlFor="access-code" className="mb-3 block text-sm font-semibold">Código de 6 números</label>
                    <input
                        ref={inputRef}
                        id="access-code"
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={6}
                        required
                        disabled={submitting}
                        value={code}
                        onChange={(event) => {
                            setCode(event.target.value.replace(/\D/g, "").slice(0, 6));
                            setError("");
                            setNotice("");
                        }}
                        placeholder="000000"
                        aria-invalid={Boolean(error)}
                        aria-describedby={error ? "access-code-error" : undefined}
                        className={`min-h-16 w-full rounded-xl border bg-surface px-4 py-4 text-center font-mono text-2xl tracking-[0.35em] text-foreground outline-none transition placeholder:text-foreground-muted focus:ring-4 ${error ? "border-danger focus:border-danger focus:ring-danger/10" : "border-border focus:border-focus focus:ring-focus/10"}`}
                    />
                    {error && <p id="access-code-error" role="alert" className="mt-3 text-sm leading-6 text-danger-soft-foreground">{error}</p>}
                    <button type="submit" disabled={submitting} className="mt-5 inline-flex min-h-12 w-full cursor-pointer items-center justify-center rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground transition hover:bg-primary-hover focus-visible:outline-focus disabled:cursor-wait disabled:opacity-60">
                        {submitting ? "Entrando..." : "Acessar meus anúncios"}
                    </button>
                </form>
                <div className="mt-5 border-t border-border-subtle pt-5 text-center">
                    <button type="button" disabled={countdown > 0 || submitting} onClick={resendCode} className="min-h-11 cursor-pointer px-3 text-sm font-semibold text-primary hover:underline focus-visible:outline-focus disabled:cursor-not-allowed disabled:text-foreground-muted disabled:no-underline">
                        {countdown > 0 ? `Simular reenvio em ${countdown}s` : "Simular reenvio do código"}
                    </button>
                    <p role="status" className="mt-2 text-sm leading-6 text-foreground-secondary">{notice}</p>
                </div>
            </section>
        </>
    );
}
