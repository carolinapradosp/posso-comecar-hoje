"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { clearAdminSession, getAdminSnapshot, getAdminServerSnapshot, parseAdminSession, subscribeAdminSession } from "@/lib/admin-session";
import { getClientSnapshot, getServerSnapshot, subscribeToHydration } from "@/lib/utils";

export default function AdminShell({ children, activePage = "overview" }: { children: ReactNode; activePage?: "overview" | "announcements" | "reports" }) {
    const router = useRouter();
    const hydrated = useSyncExternalStore(subscribeToHydration, getClientSnapshot, getServerSnapshot);
    const raw = useSyncExternalStore(subscribeAdminSession, getAdminSnapshot, getAdminServerSnapshot);
    const session = parseAdminSession(raw);
    const authorized = Boolean(session);
    const [error, setError] = useState("");

    useEffect(() => {
        if (hydrated && !authorized) router.replace("/admin/login");
    }, [hydrated, authorized, router]);

    function logout() {
        try {
            clearAdminSession();
            router.replace("/admin/login");
        } catch {
            setError("Não foi possível encerrar a sessão. Tente novamente.");
        }
    }

    if (!hydrated || !session) {
        return <main aria-busy="true" className="min-h-screen bg-background px-6 py-12 text-foreground-secondary">
            <p role="status">Verificando acesso administrativo...</p>
        </main>;
    }

    return (
        <div className="min-h-screen bg-background font-sans text-foreground">
            <header className="border-b border-border bg-surface">
                <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6">
                    <Link href="/admin" className="text-sm font-extrabold leading-tight focus-visible:outline-focus sm:text-base">
                        Posso Começar <span className="block text-primary">Hoje · Admin</span>
                    </Link>
                    <div className="flex flex-wrap items-center gap-4 text-sm">
                        <span className="text-foreground-secondary">Olá, {session.name}</span>
                        <button type="button" onClick={logout} className="min-h-11 cursor-pointer rounded-xl border border-border px-4 font-semibold hover:bg-surface-subtle focus-visible:outline-focus">Sair</button>
                    </div>
                </div>
            </header>
            <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:py-8">
                <aside>
                    <nav aria-label="Navegação administrativa" className="flex flex-wrap gap-2 rounded-2xl border border-border bg-surface p-3 lg:flex-col">
                        {[
                            { href: "/admin", label: "Visão geral", key: "overview" },
                            { href: "/admin/anuncios", label: "Anúncios", key: "announcements" },
                            { href: "/admin/denuncias", label: "Denúncias", key: "reports" },
                        ].map((item) => <Link key={item.key} href={item.href}
                            aria-current={activePage === item.key ? "page" : undefined}
                            className={`flex min-h-11 flex-1 items-center rounded-xl px-4 text-sm font-semibold focus-visible:outline-focus ${activePage === item.key ? "bg-primary-soft text-primary-soft-foreground" : "text-foreground-secondary hover:bg-surface-subtle"}`}>
                            {item.label}
                        </Link>)}
                        <Link href="/" className="flex min-h-11 flex-1 items-center rounded-xl px-4 text-sm font-semibold text-foreground-secondary hover:bg-surface-subtle focus-visible:outline-focus">Ver site</Link>
                    </nav>
                    <p className="mt-4 px-2 text-xs leading-6 text-foreground-muted">Ambiente de demonstração com dados fictícios.</p>
                </aside>
                <main className="min-w-0">
                    {error && <p role="alert" className="mb-5 rounded-xl border border-danger-border bg-danger-soft p-4 text-sm text-danger-soft-foreground">{error}</p>}
                    {children}
                </main>
            </div>
        </div>
    );
}
