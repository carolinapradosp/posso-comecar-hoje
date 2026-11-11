// app\termos\page.tsx
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Icon from "@/components/Icon";
import { LEGAL } from "@/lib/legal-config";
import Link from "next/link";

const SECTIONS = [
    { id: "responsavel", title: "Responsável pela plataforma", paragraphs: [`O Posso Começar Hoje é operado por ${LEGAL.controller}. Contato: ${LEGAL.email}. O acesso, a busca de bicos e a publicação de anúncios são gratuitos. Não cobramos taxas para candidatura ou contratação. Eventuais formas futuras de financiamento não alteram automaticamente esta condição nem autorizam novos usos dos dados pessoais.`] },
    {
        id: "sobre",
        title: "1. Sobre a plataforma",
        paragraphs: [
            "O Posso Começar Hoje é uma plataforma digital desenvolvida para aproximar pessoas e estabelecimentos que precisam de ajuda pontual de pessoas interessadas em realizar esses trabalhos.",
            "A proposta é permitir a busca de oportunidades e facilitar o contato direto entre as partes. A plataforma não realiza a seleção de trabalhadores, não recebe pagamentos pelos bicos e não garante contratação ou pagamento.",
        ],
    },
    {
        id: "buscar",
        title: "2. Busca e demonstração de interesse",
        paragraphs: [
            "Não é necessário criar uma conta para pesquisar ou visualizar os bicos. Para preparar a mensagem de interesse, o candidato informa o nome pelo qual deseja ser chamado.",
            "Informar o nome ou clicar em “Tenho interesse” não representa candidatura enviada, reserva da oportunidade ou contratação confirmada.",
            "As conversas e negociações acontecem pelo WhatsApp. A mensagem somente será enviada quando o próprio usuário confirmar o envio nesse aplicativo.",
            "Antes de assumir um compromisso, confirme as atividades, o local, os horários, o valor e as condições de pagamento diretamente com o anunciante.",
        ],
    },
    {
        id: "publicar",
        title: "3. Publicação de anúncios",
        paragraphs: [
            "O anunciante deve informar de maneira clara e verdadeira o trabalho solicitado, a data, os horários, o valor, a unidade de pagamento, estado, cidade e o bairro.",
            "O nome da pessoa ou do estabelecimento será exibido no anúncio, e o telefone informado será disponibilizado aos interessados para iniciar o contato.",
            "O anunciante deve utilizar um número sob seu controle e ter autorização para agir em nome do estabelecimento, quando aplicável.",
            "Não inclua documentos pessoais, dados sensíveis ou endereço residencial completo na descrição pública. O endereço exato deve ser combinado diretamente entre as partes.",
            "A verificação do número de telefone confirma apenas o controle da linha, não constituindo certificação oficial de identidade, antecedentes, qualificação ou confiabilidade do usuário.",
        ],
    },
    {
        id: "gerenciar",
        title: "4. Edição e encerramento",
        paragraphs: [
            "O anunciante pode editar uma oportunidade enquanto ela estiver aberta e antes do horário de início. Quando encontrar alguém, deve marcar o anúncio como preenchido. Se o trabalho não for mais necessário, deve cancelá-lo.",
            "As oportunidades são encerradas automaticamente no horário de início programado. Se ainda precisar de ajuda, o anunciante deve atualizar esse horário antes do encerramento.",
            "Anúncios encerrados não devem aceitar novos contatos de interesse. A duplicação abusiva de anúncios é proibida e sujeita a remoção. O encerramento não equivale à exclusão de todos os registros; a retenção é explicada no Aviso de Privacidade.",
        ],
    },
    {
        id: "conduta",
        title: "5. Condutas não permitidas",
        paragraphs: [
            "O uso da plataforma deve respeitar as pessoas, seus direitos e a legislação aplicável. Não é permitido:",
        ],
        items: [
            "Publicar anúncios falsos, enganosos ou referentes a atividades ilícitas.",
            "Cobrar taxas, valores para cadastro, depósitos antecipados ou compra de materiais como condição para uma pessoa se candidatar.",
            "Praticar discriminação ilícita, assédio, ameaça, exploração ou violência.",
            "Usar o nome, o telefone ou outros dados de terceiros sem autorização.",
            "Enviar spam, repetir anúncios de forma abusiva ou tentar contornar restrições de acesso.",
            "Coletar contatos para publicidade não solicitada ou para finalidades diferentes do contato sobre o bico.",
            "Publicar atividades em condições ilegais ou inseguras, inclusive em desacordo com as regras de proteção de trabalho infantil e de adolescentes.",
        ],
    },
    {
        id: "combinados",
        title: "6. Combinados e responsabilidades",
        paragraphs: [
            "Anunciante e interessado devem esclarecer e cumprir os compromissos que assumirem, incluindo atividades, horários, remuneração, materiais e condições de segurança.",
            "Cada parte deve observar as obrigações legais aplicáveis à atividade e à relação efetivamente estabelecida. Chamar uma oportunidade de “bico” não define, por si só, a natureza jurídica dessa relação nem afasta direitos previstos em lei.",
            "O Posso Começar Hoje não acompanha as conversas privadas e não garante que todo anúncio resultará em contratação ou que todo contato terá resposta.",
            "Estas condições não afastam as responsabilidades legais da própria plataforma nem restringem direitos dos usuários que não possam ser limitados por contrato.",
        ],
    },
    {
        id: "seguranca",
        title: "7. Segurança e denúncias",
        paragraphs: [
            "Não faça pagamentos para se candidatar. Desconfie de pedidos de documentos, senhas, códigos de acesso ou transferências financeiras sem justificativa.",
            "A plataforma disponibiliza um canal de denúncia para sinalizar anúncios suspeitos, fraudulentos ou incompatíveis com estas regras.",
            "A equipe de moderação poderá adotar medidas proporcionais a cada caso, incluindo análise de conteúdos, remoção de anúncios e bloqueio ou restrição de acesso de usuários infratores. A pessoa afetada poderá solicitar esclarecimentos e revisão pelo canal de contato da plataforma, sem prejuízo de medidas urgentes ou das obrigações legais aplicáveis.",
        ],
    },
    {
        id: "privacidade",
        title: "8. Privacidade e serviços externos",
        paragraphs: [
            "O tratamento de informações pessoais e dados de navegação é regido pelo nosso Aviso de Privacidade, que detalha finalidades, armazenamento, compartilhamento e formas de exercício de direitos.",
            "Ao interagir com serviços externos, como o WhatsApp, aplicam-se também os termos de uso e políticas de privacidade dessas plataformas terceiras.",
        ],
    },
    {
        id: "atualizacoes",
        title: "9. Atualizações destes termos",
        paragraphs: [
            "Estes termos poderão ser atualizados periodicamente para refletir melhorias no produto, mudanças operacionais ou exigências legais.",
            "A versão vigente e a data da última atualização estarão sempre disponíveis nesta página. Alterações relevantes serão comunicadas de forma clara aos usuários.",
        ],
    },
];

export default function TermsPage() {
    return (
        <div className="flex min-h-screen flex-col bg-background font-sans text-foreground">
            <a
                href="#termos"
                className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-surface focus:p-4"
            >
                Pular para os termos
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
                        Regras da plataforma
                    </p>

                    <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                        Termos de uso
                    </h1>

                    <p className="mt-4 max-w-2xl text-sm leading-7 text-foreground-secondary sm:text-base">
                        Entenda a proposta do Posso Começar Hoje, os cuidados ao utilizar
                        a plataforma e as responsabilidades de cada pessoa.
                    </p>

                    <p className="mt-4 text-xs text-foreground-muted">
                        Versão 1.0 — Atualização:{" "}
                        <time dateTime="2026-11-11">11 de novembro de 2026</time>
                    </p>
                </div>

                <div className="grid items-start gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
                    <aside className="rounded-2xl border border-border bg-surface p-5 lg:sticky lg:top-6">
                        <h2 className="text-sm font-bold">Nesta página</h2>

                        <nav aria-label="Índice dos termos" className="mt-3">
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
                        id="termos"
                        aria-label="Conteúdo dos termos de uso"
                        className="scroll-mt-6 rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-8"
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

                            <a
                                href="#termos"
                                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-border px-5 py-3 text-sm font-semibold text-foreground-secondary hover:bg-surface-subtle focus-visible:outline-focus"
                            >
                                Voltar ao início dos termos
                            </a>
                        </div>
                    </article>
                </div>
            </main>

            <Footer />
        </div>
    );
}