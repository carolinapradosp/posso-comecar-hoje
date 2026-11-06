// components\Header.tsx
import Link from "next/link";
import Icon from "./Icon";

export default function Header() {
    return (
        <header className="border-b border-border bg-surface text-foreground">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6">
                <Link href="/" aria-label="Posso Começar Hoje — início"
                    className="flex items-center gap-2.5 focus-visible:outline-focus"
                >
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                        <Icon name="arrow" className="h-6 w-6 -rotate-45" />
                    </span>
                    <span className="text-sm font-extrabold leading-tight tracking-tight sm:text-base">
                        Posso Começar
                        <span className="block text-primary">Hoje</span>
                    </span>
                </Link>

                <nav aria-label="Navegação principal" className="flex items-center gap-3 sm:gap-6">
                    <Link href="/meus-anuncios"
                        className="inline-flex min-h-11 items-center text-xs font-semibold text-foreground-secondary transition hover:text-primary focus-visible:outline-focus sm:text-sm"
                    >
                        Meus anúncios
                    </Link>

                    <Link href="/publicar"
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-3 py-2.5 text-xs font-bold text-primary-foreground transition hover:bg-primary-hover focus-visible:outline-focus sm:px-5 sm:text-sm"
                    >
                        <Icon name="plus" className="h-4 w-4" />
                        Publicar um bico
                    </Link>
                </nav>
            </div>
        </header>
    );
}
