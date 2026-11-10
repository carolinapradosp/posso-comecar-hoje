// app\privacidade\page.tsx
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Icon from "@/components/Icon";
import Link from "next/link";

const SECTIONS = [
    {
        id: "sobre",
        title: "1. Sobre este aviso",
        paragraphs: [
            "Este Aviso de Privacidade explica como o Posso Começar Hoje coleta, utiliza, armazena e protege os dados pessoais dos usuários da plataforma, em conformidade com a Lei Geral de Proteção de Dados (LGPD - Lei nº 13.709/2018).",
            "Ao utilizar nossa plataforma para anunciar ou buscar oportunidades de trabalho pontual, você concorda com as práticas descritas neste documento.",
        ],
    },
    {
        id: "informacoes",
        title: "2. Dados pessoais coletados",
        paragraphs: [
            "Coletamos apenas os dados necessários para o funcionamento e a segurança do serviço, divididos por perfil de uso:",
        ],
        items: [
            "Dados de Anunciantes: Nome completo ou nome do estabelecimento, número de telefone com DDD (WhatsApp) e dados da vaga (Estado, cidade, bairro, CEP, data, horários, valor e descrição da atividade).",
            "Dados de Interessados/Candidatos: Nome pelo qual deseja ser chamado ao iniciar o contato direto com o anunciante.",
            "Dados de Navegação e Dispositivo: Endereço IP, registros de acesso (logs com data e hora), tipo de navegador, sistema operacional e preferências de busca armazenadas localmente no seu dispositivo.",
            "Dados de Denúncias: Informações fornecidas no formulário de denúncia, como motivo, detalhes da ocorrência e número de telefone/e-mail do denunciante, se informado.",
        ],
    },
    {
        id: "finalidades",
        title: "3. Finalidade e bases legais do tratamento",
        paragraphs: [
            "Seus dados pessoais são tratados para finalidades específicas e fundamentados nas bases legais da LGPD:",
        ],
        items: [
            "Publicação e aproximação: Exibir anúncios e disponibilizar o número de WhatsApp do anunciante aos interessados (Execução de contrato / Procedimentos preliminares).",
            "Verificação de segurança: Validar a posse do número de telefone informado pelo anunciante via código de verificação para prevenir fraudes e spams (Legítimo interesse e Proteção ao crédito/segurança).",
            "Atendimento a denúncias e moderação: Analisar relatos de maus usos, fraudes ou infrações aos Termos de Uso (Cumprimento de obrigação legal e Legítimo interesse).",
            "Registros de acesso: Guardar logs de conexão para cumprir exigências do Marco Civil da Internet (Lei nº 12.965/2014) (Cumprimento de obrigação legal).",
            "Melhoria da experiência: Salvar suas preferências de pesquisa (filtros, cidade e categoria) no navegador para facilitações técnicas de navegação.",
        ],
    },
    {
        id: "armazenamento",
        title: "4. Armazenamento, segurança e retenção de dados",
        paragraphs: [
            "Os dados pessoais necessários para o funcionamento da plataforma são armazenados em servidores seguros, com controle de acesso estrito e medidas técnicas adequadas de proteção.",
            "Utilizamos também o armazenamento local do navegador (localStorage) exclusivamente para guardar preferências funcionais do usuário, tais como filtros de pesquisa recente e rascunhos de formulários.",
            "Os dados de anúncios permanecem ativos até o preenchimento ou encerramento da oportunidade. Registros de acesso (IP, data e hora) são retidos pelo prazo legal mínimo de 6 (seis) meses, conforme exige o Marco Civil da Internet.",
        ],
    },
    {
        id: "visibilidade",
        title: "5. Compartilhamento e visibilidade dos dados",
        paragraphs: [
            "Visibilidade pública no anúncio: Título, descrição, valor, data, horários, cidade, bairro, nome do anunciante e seu número de telefone comercial/WhatsApp ficam visíveis aos usuários para possibilitar o contato sobre o bico.",
            "Mensagem do candidato: O nome informado pelo interessado é utilizado para montar a mensagem enviada diretamente ao anunciante via WhatsApp. A plataforma não cria perfis públicos para candidatos.",
            "Serviços de terceiros: Para viabilizar a comunicação e o envio de mensagens (como o WhatsApp), aplicam-se também os termos e políticas de privacidade dessas plataformas externas.",
            "Autoridades públicas: Seus dados poderão ser compartilhados com autoridades judiciais ou administrativas caso haja determinação legal, ordem judicial ou requisição formal respaldada por lei.",
        ],
    },
    {
        id: "direitos",
        title: "6. Direitos do titular dos dados (LGPD)",
        paragraphs: [
            "Nos termos do artigo 18 da LGPD, você possui os seguintes direitos em relação aos seus dados pessoais:",
        ],
        items: [
            "Confirmar a existência de tratamento de dados pessoais.",
            "Acessar seus dados e solicitar a correção de dados incompletos, inexatos ou desatualizados.",
            "Solicitar a exclusão ou anonimização de dados desnecessários ou tratados em desconformidade com a lei.",
            "Revogar o consentimento fornecido a qualquer momento, quando aplicável.",
            "Solicitar o encerramento do seu anúncio e a remoção dos seus dados de contato públicos da plataforma.",
        ],
    },
    {
        id: "cuidados",
        title: "7. Recomendações de segurança para os usuários",
        paragraphs: [
            "Não inclua números de CPF, RG, dados bancários, senhas nas descrições públicas dos anúncios.",
            "Ao publicar um anúncio, informe apenas o estado, cidade, CEP e o bairro. O endereço residencial exato deve ser combinado de forma privada e direta com o prestador contratado.",
            "A plataforma nunca solicitará senhas, códigos de confirmação recebidos por SMS ou depósitos bancários para liberar acesso aos bicos.",
        ],
    },
    {
        id: "contato",
        title: "8. Contato e Encarregado de Dados (DPO)",
        paragraphs: [
            "Para exercer seus direitos de titular de dados, tirar dúvidas sobre este Aviso de Privacidade ou enviar solicitações relacionadas à LGPD, entre em contato com a nossa equipe pelo e-mail: privacidade@possocomecarhoje.com.br.",
        ],
    },
    {
        id: "atualizacoes",
        title: "9. Atualizações deste aviso",
        paragraphs: [
            "Este Aviso de Privacidade poderá ser atualizado periodicamente para refletir alterações nas funcionalidades da plataforma, melhorias de segurança ou novas exigências legais.",
            "A versão mais recente estará sempre disponível nesta página, indicando a data da última revisão.",
        ],
    },
];

const STORAGE_ITEMS = [
    {
        information: "Filtros e preferências de busca",
        location: "localStorage",
        purpose: "Recuperar suas preferências de pesquisa entre acessos.",
    },
    {
        information: "Rascunho de anúncio",
        location: "localStorage",
        purpose: "Permitir que o anunciante continue o preenchimento da vaga sem perder informações.",
    },
    {
        information: "Nome do interessado",
        location: "sessionStorage",
        purpose: "Preencher a prévia da mensagem de contato para envio via WhatsApp durante a sessão.",
    },
    {
        information: "Sessão de autenticação do anunciante",
        location: "Servidor / Cookie seguro",
        purpose: "Manter o anunciante autenticado para gerenciar, editar ou encerrar seus anúncios.",
    },
    {
        information: "Registros de acesso (Logs / IP)",
        location: "Banco de Dados do Servidor",
        purpose: "Cumprimento de obrigação legal prevista no Marco Civil da Internet e segurança da plataforma.",
    },
];


export default function PrivacyPage() {
    return (
        <div className="flex min-h-screen flex-col bg-background font-sans text-foreground">
            <a
                href="#aviso"
                className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-surface focus:p-4"
            >
                Pular para o aviso de privacidade
            </a>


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
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
                        Suas informações
                    </p>

                    <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                        Aviso de privacidade
                    </h1>

                    <p className="mt-4 max-w-2xl text-sm leading-7 text-foreground-secondary sm:text-base">
                        Veja quais informações são utilizadas, onde ficam guardadas
                        e como controlar os dados durante os testes.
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

                    <article
                        id="aviso"
                        aria-label="Conteúdo do aviso de privacidade"
                        className="min-w-0 scroll-mt-6 rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-8"
                    >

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

                                    {section.items && (
                                        <ul className="mt-4 mb-7 list-disc space-y-3 pl-5 text-sm leading-7 text-foreground-secondary marker:text-primary">
                                            {section.items.map((item) => (
                                                <li key={item}>{item}</li>
                                            ))}
                                        </ul>
                                    )}

                                    {section.id === "armazenamento" && (
                                        <div
                                            role="region"
                                            aria-label="Resumo do armazenamento de informações"
                                            tabIndex={0}
                                            className="mt-5 mb-7 overflow-x-auto rounded-xl border border-border focus-visible:outline-2 focus-visible:outline-focus"
                                        >
                                            <table className="w-full min-w-130 border-collapse text-left text-sm">
                                                <caption className="sr-only">
                                                    Informações armazenadas no projeto, local e
                                                    finalidade.
                                                </caption>

                                                <thead className="bg-surface-subtle">
                                                    <tr>
                                                        <th
                                                            scope="col"
                                                            className="px-4 py-3 font-semibold text-foreground-secondary"
                                                        >
                                                            Informação
                                                        </th>
                                                        <th
                                                            scope="col"
                                                            className="px-4 py-3 font-semibold text-foreground-secondary"
                                                        >
                                                            Local
                                                        </th>
                                                        <th
                                                            scope="col"
                                                            className="px-4 py-3 font-semibold text-foreground-secondary"
                                                        >
                                                            Finalidade
                                                        </th>
                                                    </tr>
                                                </thead>

                                                <tbody className="">
                                                    {STORAGE_ITEMS.map((item) => (
                                                        <tr key={item.information}>
                                                            <th
                                                                scope="row"
                                                                className="px-4 py-4 align-top font-medium leading-6 text-foreground-secondary"
                                                            >
                                                                {item.information}
                                                            </th>
                                                            <td className="px-4 py-4 align-top leading-6 text-foreground-muted">
                                                                {item.location}
                                                            </td>
                                                            <td className="px-4 py-4 align-top leading-6 text-foreground-secondary">
                                                                {item.purpose}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </section>
                            ))}

                        </div>

                        <div className="mt-8 flex flex-wrap gap-3">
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

                            <a
                                href="#aviso"
                                className="inline-flex min-h-11 items-center justify-center px-3 py-3 text-sm font-semibold text-primary hover:underline focus-visible:outline-focus"
                            >
                                Voltar ao início do aviso
                            </a>
                        </div>
                    </article>
                </div>
            </main>

            <Footer />
        </div>
    );
}