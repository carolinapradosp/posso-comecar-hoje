"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { saveAdminSession } from "@/lib/admin-session";
import { useRef, useState } from "react";
import type { FormEvent } from "react";
import adminMock from "@/mock/admin.json";

const PRIMARY_BUTTON =
    "inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-wait disabled:opacity-60";
const INPUT_CLASS =
    "min-h-12 w-full rounded-xl border bg-surface px-4 py-3 text-base text-foreground outline-none transition placeholder:text-foreground-muted disabled:opacity-60";

type FieldErrors = { email?: string; password?: string };

export default function AdminLoginPage() {
    const router = useRouter();
    const emailRef = useRef<HTMLInputElement>(null);
    const passwordRef = useRef<HTMLInputElement>(null);
    const submittingRef = useRef(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState<FieldErrors>({});
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (submittingRef.current) return;
        setError("");

        const normalizedEmail = email.trim().toLowerCase();
        const nextErrors: FieldErrors = {};
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            nextErrors.email = "Informe um e-mail válido.";
        }
        if (!password) nextErrors.password = "Informe sua senha.";
        setErrors(nextErrors);

        if (nextErrors.email || nextErrors.password) {
            (nextErrors.email ? emailRef : passwordRef).current?.focus();
            return;
        }

        if (normalizedEmail !== adminMock.email.toLowerCase() || password !== adminMock.password) {
            setError("E-mail ou senha incorretos. Use os dados de demonstração abaixo.");
            passwordRef.current?.focus();
            return;
        }

        submittingRef.current = true;
        setSubmitting(true);
        try {
            // Sessão exclusiva do protótipo. A senha não é armazenada na sessão.
            saveAdminSession({
                id: adminMock.id,
                name: adminMock.name,
                email: adminMock.email,
                role: "admin",
                isDemo: true,
                signedInAt: new Date().toISOString(),
            });
            setPassword("");
            setShowPassword(false);
            router.replace("/admin");
        } catch {
            setError("Não foi possível guardar o acesso neste navegador. Habilite o armazenamento da sessão e tente novamente.");
            submittingRef.current = false;
            setSubmitting(false);
        }
    }

    function fillDemoCredentials() {
        setEmail(adminMock.email);
        setPassword(adminMock.password);
        setErrors({});
        setError("");
        emailRef.current?.focus();
    }

    function fieldClass(invalid: boolean) {
        return `${INPUT_CLASS} ${invalid
            ? "border-danger-border focus:border-danger focus:ring-4 focus:ring-danger/10"
            : "border-border focus:border-focus focus:ring-4 focus:ring-focus/10"}`;
    }

    return (
        <div className="flex min-h-screen flex-col bg-background font-sans text-foreground">
            <header className="border-b border-border bg-surface">
                <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6">
                    <Link href="/" className="text-sm font-extrabold leading-tight focus-visible:outline-focus sm:text-base">
                        Posso Começar <span className="block text-primary">Hoje</span>
                    </Link>
                    <span className="rounded-lg bg-surface-muted px-3 py-2 text-xs font-semibold text-foreground-secondary">
                        Área administrativa
                    </span>
                </div>
            </header>

            <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-4 py-8 sm:px-6 sm:py-12">
                <Link href="/" className="mb-5 inline-flex min-h-11 self-start items-center text-sm font-semibold text-foreground-secondary hover:text-primary focus-visible:outline-focus">
                    Voltar para o site
                </Link>

                <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7">
                            <rect x="5" y="10" width="14" height="11" rx="2" />
                            <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
                        </svg>
                    </span>

                    <p className="mt-6 text-xs font-bold uppercase tracking-wider text-primary">Acesso administrativo</p>
                    <h1 className="mt-2 text-3xl font-extrabold tracking-tight">Entre no painel.</h1>
                    <p className="mt-3 text-sm leading-7 text-foreground-secondary">
                        Informe seu e-mail e senha para acessar a administração do Posso Começar Hoje.
                    </p>

                    <form onSubmit={handleSubmit} noValidate className="mt-7" aria-busy={submitting}>
                        <label htmlFor="admin-email" className="mb-2 block text-sm font-semibold">E-mail</label>
                        <input ref={emailRef} id="admin-email" name="email" type="email" inputMode="email" autoComplete="username"
                            autoCapitalize="none" spellCheck={false} required disabled={submitting} value={email}
                            onChange={(event) => { setEmail(event.target.value); setErrors((current) => ({ ...current, email: undefined })); setError(""); }}
                            placeholder="seu@email.com" aria-invalid={Boolean(errors.email)}
                            aria-describedby={errors.email ? "admin-email-error" : undefined} className={fieldClass(Boolean(errors.email))} />
                        {errors.email && <p id="admin-email-error" role="alert" className="mt-2 text-sm text-danger-soft-foreground">{errors.email}</p>}

                        <label htmlFor="admin-password" className="mb-2 mt-5 block text-sm font-semibold">Senha</label>
                        <div className="relative">
                            <input ref={passwordRef} id="admin-password" name="password" type={showPassword ? "text" : "password"}
                                autoComplete="current-password" required disabled={submitting} value={password}
                                onChange={(event) => { setPassword(event.target.value); setErrors((current) => ({ ...current, password: undefined })); setError(""); }}
                                placeholder="Digite sua senha" aria-invalid={Boolean(errors.password)}
                                aria-describedby={errors.password ? "admin-password-error" : undefined} className={`${fieldClass(Boolean(errors.password))} pr-24`} />
                            <button type="button" onClick={() => setShowPassword((current) => !current)} disabled={submitting}
                                aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"} aria-controls="admin-password"
                                className="absolute inset-y-1 right-1 min-w-20 cursor-pointer rounded-lg px-3 text-xs font-semibold text-primary hover:bg-primary-soft focus-visible:outline-focus disabled:opacity-60">
                                {showPassword ? "Ocultar" : "Mostrar"}
                            </button>
                        </div>
                        {errors.password && <p id="admin-password-error" role="alert" className="mt-2 text-sm text-danger-soft-foreground">{errors.password}</p>}
                        {error && <p role="alert" className="mt-4 rounded-xl border border-danger-border bg-danger-soft p-3 text-sm leading-6 text-danger-soft-foreground">{error}</p>}
                        <button type="submit" disabled={submitting} className={`${PRIMARY_BUTTON} mt-6`}>
                            {submitting ? "Entrando..." : "Entrar no painel"}
                        </button>
                    </form>

                    <aside aria-label="Dados de demonstração" className="mt-6 rounded-xl border border-warning-border bg-warning-soft p-4 text-warning-foreground">
                        <h2 className="text-sm font-bold">Acesso de demonstração</h2>
                        <dl className="mt-3 space-y-2 text-sm">
                            <div><dt className="font-semibold">E-mail</dt><dd className="break-all">{adminMock.email}</dd></div>
                            <div><dt className="font-semibold">Senha</dt><dd className="font-mono">{adminMock.password}</dd></div>
                        </dl>
                        <button type="button" onClick={fillDemoCredentials} disabled={submitting}
                            className="mt-3 min-h-11 cursor-pointer text-sm font-bold underline underline-offset-4 focus-visible:outline-focus disabled:opacity-60">
                            Preencher dados de demonstração
                        </button>
                        <p className="mt-2 text-xs leading-6">Protótipo com dados fictícios. O acesso é simulado neste navegador.</p>
                    </aside>
                </section>
            </main>
            <footer className="px-4 pb-6 text-center text-xs leading-6 text-foreground-muted">
                Posso Começar Hoje · Administração
            </footer>
        </div>
    );
}
