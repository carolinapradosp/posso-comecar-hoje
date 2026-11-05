import Link from "next/link";

export default function Footer() {
    return (
        <footer className="border-t border-slate-200 bg-white">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 sm:px-6">
                <p className="text-sm font-semibold text-slate-500">
                    Posso Começar Hoje
                </p>

                <nav
                    aria-label="Informações legais"
                    className="flex gap-5 text-sm text-slate-500"
                >
                    <Link
                        href="/termos"
                        aria-current="page"
                        className="font-semibold text-emerald-700"
                    >
                        Termos de uso
                    </Link>

                    <Link href="/privacidade" className="hover:text-emerald-700">
                        Privacidade
                    </Link>
                </nav>
            </div>
        </footer>
    )
}