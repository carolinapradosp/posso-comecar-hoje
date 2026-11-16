import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Icon from "@/components/Icon";

export default function NotFound() {
    return (
        <div className="flex min-h-screen flex-col bg-background font-sans text-foreground">
            <a
                href="#pagina-nao-encontrada"
                className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-surface focus:p-4"
            >
                Pular para o conteúdo
            </a>

            <Header />

            <main
                id="pagina-nao-encontrada"
                className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-4 py-12 sm:px-6 sm:py-20"
            >
                <section
                    aria-labelledby="not-found-title"
                    className="w-full max-w-2xl rounded-3xl border border-border bg-surface px-5 py-10 text-center shadow-sm sm:px-10 sm:py-14"
                >
                    <span
                        aria-hidden="true"
                        className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-soft text-primary"
                    >
                        <Icon name="search" className="h-8 w-8" />
                    </span>

                    <p className="mt-6 text-7xl font-extrabold tracking-tight text-primary sm:text-8xl">
                        <span className="sr-only">Erro </span>404
                    </p>

                    <h1
                        id="not-found-title"
                        className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl"
                    >
                        Não encontramos esta página.
                    </h1>

                    <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-foreground-secondary sm:text-base">
                        O endereço pode estar incorreto ou a página pode ter sido
                        removida. Você pode voltar ao início para encontrar os
                        bicos disponíveis.
                    </p>

                    <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                        <Link
                            href="/"
                            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                        >
                            Ver bicos disponíveis
                            <Icon name="arrow" className="h-4 w-4" />
                        </Link>

                        <Link
                            href="/meus-anuncios"
                            className="inline-flex min-h-12 items-center justify-center rounded-xl border border-border px-5 py-3 text-sm font-semibold text-foreground-secondary transition hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                        >
                            Meus anúncios
                        </Link>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}