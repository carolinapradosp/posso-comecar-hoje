import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Icon from "@/components/Icon";
import Link from "next/link";

const SECTIONS = [
    {
        id: "proposta",
        title: "1. O propósito do Posso Começar Hoje",
        paragraphs: [
            "O Posso Começar Hoje é uma plataforma rápida e sem burocracia para conectar pessoas e empresas que precisam de ajuda pontual a quem está disponível para trabalhar imediatamente.",
            "Sem cadastro de candidatos, sem currículos e sem burocracia: você encontra uma oportunidade, informa seu nome e inicia a conversa diretamente pelo WhatsApp com o anunciante.",
        ],
    },
    {
        id: "candidatos",
        title: "2. Para quem procura bicos",
        paragraphs: [
            "Encontrar e se candidatar a uma oportunidade é totalmente livre e direto.",
            "• Navegue pela lista inicial ou utilize os filtros por cidade, categoria e data (Hoje, Amanhã ou data específica).",
            "• Abra o anúncio para conferir os detalhes, valores, horários e o bairro do serviço.",
            "• Toque em \"Tenho interesse\", digite apenas o seu primeiro nome e clique em \"Continuar no WhatsApp\".",
            "Sua conversa com o anunciante já abre com uma mensagem preenchida contendo os dados do bico. Você pode editá-la antes de enviar no próprio aplicativo do WhatsApp.",
        ],
    },
    {
        id: "anunciantes",
        title: "3. Para quem precisa publicar um bico",
        paragraphs: [
            "Empresas e pessoas físicas podem divulgar oportunidades de forma simples e ágil:",
            "• Clique em \"Publicar um bico\" e preencha as informações básicas: o que precisa, quando, horários, valor, cidade, bairro e detalhes opcionais.",
            "• Informe seu nome ou o do estabelecimento e o seu WhatsApp para contato.",
            "• Faça a verificação rápida do número de telefone para garantir a segurança da plataforma e reduzir spam.",
        ],
    },
    {
        id: "gerenciamento",
        title: "4. Gerenciamento de anúncios",
        paragraphs: [
            "Na área \"Meus anúncios\", o anunciante pode acompanhar o status das oportunidades publicadas.",
            "É possível editar um anúncio aberto, duplicá-lo para outra data, cancelá-lo ou marcá-lo como \"Já encontrei alguém\" assim que o profissional for contratado.",
            "Os anúncios são encerrados automaticamente no horário de início programado ou podem ser desativados manualmente a qualquer momento.",
        ],
    },
    {
        id: "seguranca",
        title: "5. Confiança, regras e moderação",
        paragraphs: [
            "A plataforma preza pela transparência e segurança na comunidade:",
            "• A verificação de telefone confirma apenas o controle do número pelo anunciante.",
            "• O Posso Começar Hoje não intermedeia pagamentos, não cobra comissões e não garante contratações.",
            "• Nunca faça pagamentos antecipados para conseguir um bico. Em caso de irregularidades, utilize o botão de denúncia disponível em cada anúncio.",
        ],
    },
    {
        id: "tecnologia",
        title: "6. Armazenamento e dados locais",
        paragraphs: [
            "Para facilitar a navegação e permitir o funcionamento, o sistema utiliza o armazenamento do seu navegador (localStorage e sessionStorage).",
            "Isso permite salvar suas preferências de busca, rascunhos de anúncios e o nome informado para contato, sem exigir a criação de contas ou senhas.",
        ],
    },
];

const STORAGE_ITEMS = [
    {
        information: "Filtros de busca",
        location: "localStorage",
        purpose: "Lembrar a cidade e os filtros escolhidos na última pesquisa.",
    },
    {
        information: "Rascunho de anúncios",
        location: "localStorage",
        purpose: "Evitar a perda de dados durante o preenchimento ou verificação.",
    },
    {
        information: "Nome do interessado",
        location: "sessionStorage",
        purpose: "Preencher automaticamente a mensagem de contato no WhatsApp.",
    },
    {
        information: "Acesso do anunciante",
        location: "sessionStorage",
        purpose: "Manter a sessão ativa para gerenciar os anúncios publicados.",
    },
];

export default function ComoFunciona() {
    return (
        <div className="flex min-h-screen flex-col bg-background font-sans text-foreground">
            <Header />
            <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-14 pt-6 sm:px-6 sm:pt-8">
                <Link
                    href="/"
                    className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-foreground-secondary hover:text-primary focus-visible:outline-focus"
                >
                    <Icon name="arrow" className="h-4 w-4 rotate-180" />
                    Voltar para os bicos
                </Link>

                <div className="mb-8 mt-5">
                    <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                        Como funciona
                    </h1>

                    <p className="mt-4 max-w-2xl text-sm leading-7 text-foreground-secondary sm:text-base">
                        Veja como usar a plataforma e tire suas dúvidas.
                    </p>

                    <p className="mt-4 text-xs text-foreground-muted">
                        Versão 0.1 — Atualização:{" "}
                        <time dateTime="2026-11-05">5 de novembro de 2026</time>
                    </p>
                </div>

                <div className="grid items-start gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
                    <aside className="rounded-2xl border border-border bg-surface p-5 lg:sticky lg:top-6">
                        <h2 className="text-sm font-bold">Nesta página</h2>
                        <nav aria-label="Índice do aviso de privacidade" className="mt-3">
                            <ul className="space-y-1">
                                {SECTIONS.map((section) => (
                                    <li key={section.id}>
                                        <a
                                            href={`#${section.id}`}
                                            className="block rounded-lg px-3 py-2.5 text-sm leading-5 text-foreground-secondary transition hover:bg-primary-soft hover:text-primary-soft-foreground focus-visible:outline-focus"
                                        >
                                            {section.title}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </nav>
                    </aside>

                    <article className="min-w-0 scroll-mt-6 rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-8">
                        <div className="">
                            {SECTIONS.map((section) => (
                                <section
                                    key={section.id}
                                    id={section.id}
                                    aria-labelledby={`${section.id}-title`}
                                    className="scroll-mt-8"
                                >
                                    <h2
                                        id={`${section.id}-title`}
                                        className="text-lg font-bold tracking-tight sm:text-xl"
                                    >
                                        {section.title}
                                    </h2>

                                    <div className="mt-4 mb-7 space-y-4">
                                        {section.paragraphs.map((paragraph) => (
                                            <p
                                                key={paragraph}
                                                className="text-sm leading-7 text-foreground-secondary"
                                            >
                                                {paragraph}
                                            </p>
                                        ))}
                                    </div>
                                </section>
                            ))}
                        </div>

                        <div className="mt-4 flex flex-wrap gap-3">
                            <Link
                                href="/"
                                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground transition hover:bg-primary-hover focus-visible:outline-focus"
                            >
                                Voltar para os bicos
                                <Icon name="arrow" className="h-4 w-4" />
                            </Link>

                            <Link
                                href="/termos"
                                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-border px-5 py-3 text-sm font-semibold text-foreground-secondary hover:bg-surface-subtle focus-visible:outline-focus"
                            >
                                Consultar termos de uso
                            </Link>
                        </div>
                    </article>
                </div>
            </main>
            <Footer />
        </div>
    )
}