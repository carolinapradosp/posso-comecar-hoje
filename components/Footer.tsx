// components\Footer.tsx
import Link from "next/link";

export default function Footer() {
    return (
        <footer className="border-t border-border bg-surface text-foreground">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 sm:px-6">
                <p className="text-sm font-semibold text-foreground-muted">
                    Posso Começar Hoje
                </p>

                <nav aria-label="Informações legais" className="flex gap-5 text-sm text-foreground-muted">
                    <Link href="/como-funciona" aria-current="page"
                        className="hover:text-primary focus-visible:outline-focus"
                    >
                        Como funciona
                    </Link>
                    <Link href="/termos" aria-current="page"
                        className="hover:text-primary focus-visible:outline-focus"
                    >
                        Termos de uso
                    </Link>
                    <Link href="/privacidade" className="hover:text-primary focus-visible:outline-focus">
                        Privacidade
                    </Link>
                </nav>
            </div>
        </footer>
    );
}
