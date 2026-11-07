import Link from "next/link";

export default function HeaderAdmin() {
    return (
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
    )
}