import Link from "next/link";
import Icon from "./Icon";

export default function Header() {
    return (
        <header className="border-b border-slate-200 bg-white">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6">
                <Link
                    href="/"
                    aria-label="Posso Começar Hoje — início"
                    className="flex items-center gap-2.5"
                >
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-white">
                        <Icon name="arrow" className="h-6 w-6 -rotate-45" />
                    </span>

                    <span className="text-sm font-extrabold leading-tight tracking-tight sm:text-base">
                        Posso Começar
                        <span className="block text-emerald-700">Hoje</span>
                    </span>
                </Link>

                <nav
                    aria-label="Navegação principal"
                    className="flex items-center gap-3 sm:gap-6"
                >
                    <Link
                        href="/meus-anuncios"
                        className="inline-flex min-h-11 items-center text-xs font-semibold text-slate-600 transition hover:text-emerald-700 sm:text-sm"
                    >
                        Meus anúncios
                    </Link>

                    <Link
                        href="/publicar"
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-800 sm:px-5 sm:text-sm"
                    >
                        <Icon name="plus" className="h-4 w-4" />
                        Publicar um bico
                    </Link>
                </nav>
            </div>
        </header>
    )
}