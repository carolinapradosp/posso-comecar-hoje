import Link from "next/link";

const SECTIONS = [
    {
        id: "sobre",
        title: "1. Sobre a plataforma",
        paragraphs: [
            "O Posso Começar Hoje é uma plataforma em desenvolvimento para aproximar pessoas e estabelecimentos que precisam de ajuda pontual de pessoas interessadas em realizar esses trabalhos.",
            "A proposta é permitir a busca de oportunidades e facilitar o contato direto entre as partes. A plataforma não realiza a seleção de trabalhadores, não recebe pagamentos pelos bicos e não garante contratação ou pagamento.",
        ],
    },
    {
        id: "demonstracao",
        title: "2. Versão demonstrativa",
        paragraphs: [
            "Esta versão existe para testar as telas e a navegação. Os anúncios de exemplo são fictícios e não representam ofertas reais de trabalho.",
            "A verificação de telefone e o acesso do anunciante são simulados. Nenhum código é enviado por SMS ou WhatsApp. Informar o código de demonstração não comprova o controle de um número.",
            "Anúncios criados durante os testes são armazenados neste navegador. Eles não são publicados para outras pessoas e podem ser perdidos ao limpar os dados do navegador.",
            "O fluxo de interesse mostra uma prévia de mensagem. As denúncias também são simuladas e não são encaminhadas para uma equipe de atendimento nesta etapa.",
            "Utilize dados de teste e evite inserir informações pessoais reais ou informações de terceiros.",
        ],
    },
    {
        id: "buscar",
        title: "3. Busca e demonstração de interesse",
        paragraphs: [
            "Não é necessário criar uma conta para pesquisar ou visualizar os bicos. Para preparar a mensagem de interesse, o candidato informa somente o nome pelo qual deseja ser chamado.",
            "Informar o nome ou clicar em “Tenho interesse” não representa candidatura enviada, reserva da oportunidade ou contratação confirmada.",
            "No fluxo previsto para a versão operacional, a conversa acontecerá pelo WhatsApp. A mensagem somente será enviada quando o próprio usuário confirmar o envio nesse aplicativo.",
            "Antes de assumir um compromisso, confirme as atividades, o local, os horários, o valor e as condições de pagamento com o anunciante.",
        ],
    },
    {
        id: "publicar",
        title: "4. Publicação de anúncios",
        paragraphs: [
            "O anunciante deve informar de maneira clara e verdadeira o trabalho solicitado, a data, os horários, o valor, a unidade de pagamento, a cidade e o bairro.",
            "O nome da pessoa ou do estabelecimento será exibido no anúncio. Na versão operacional, o telefone informado será disponibilizado aos interessados para iniciar o contato.",
            "O anunciante deve utilizar um número sob seu controle e ter autorização para agir em nome do estabelecimento, quando aplicável.",
            "Não inclua documentos pessoais, dados sensíveis ou endereço residencial completo na descrição. O endereço exato pode ser combinado diretamente entre as partes.",
            "A verificação real de telefone, quando implementada, confirmará apenas o controle do número. Ela não será uma certificação de identidade, qualificação ou confiabilidade.",
        ],
    },
    {
        id: "gerenciar",
        title: "5. Edição e encerramento",
        paragraphs: [
            "O anunciante pode editar uma oportunidade enquanto ela estiver aberta e antes do horário de início. Quando encontrar alguém, deve marcar o anúncio como preenchido. Se o trabalho não for mais necessário, deve cancelá-lo.",
            "A regra prevista para a plataforma é encerrar a oportunidade no horário de início. Se ainda precisar de ajuda, o anunciante deve atualizar esse horário antes do encerramento.",
            "Anúncios encerrados não devem aceitar novos contatos de interesse. Duplicar um anúncio cria um novo preenchimento, que precisa ser revisado com a data e as demais informações corretas.",
            "No protótipo, essas operações são simulações locais. Algumas telas ainda podem apresentar apenas os exemplos do projeto.",
        ],
    },
    {
        id: "conduta",
        title: "6. Condutas não permitidas",
        paragraphs: [
            "O uso da plataforma deve respeitar as pessoas, seus direitos e a legislação aplicável. Não é permitido:",
        ],
        items: [
            "Publicar anúncios falsos, enganosos ou referentes a atividades ilícitas.",
            "Cobrar pagamentos, depósitos ou compra de materiais como condição para uma pessoa se candidatar.",
            "Praticar discriminação ilícita, assédio, ameaça, exploração ou violência.",
            "Usar o nome, o telefone ou outros dados de terceiros sem autorização.",
            "Enviar spam, repetir anúncios de forma abusiva ou tentar contornar restrições de acesso.",
            "Coletar contatos para publicidade não solicitada ou para finalidades diferentes do contato sobre o bico.",
            "Publicar atividades em condições ilegais ou inseguras, inclusive em desacordo com as regras de proteção de crianças e adolescentes.",
        ],
    },
    {
        id: "combinados",
        title: "7. Combinados e responsabilidades",
        paragraphs: [
            "Anunciante e interessado devem esclarecer e cumprir os compromissos que assumirem, incluindo atividades, horários, remuneração, materiais e condições de segurança.",
            "Cada parte deve observar as obrigações legais aplicáveis à atividade e à relação efetivamente estabelecida. Chamar uma oportunidade de “bico” não define, por si só, a natureza jurídica dessa relação nem afasta direitos previstos em lei.",
            "O Posso Começar Hoje não acompanha as conversas privadas e não promete que todo anúncio resultará em contratação ou que todo contato terá resposta.",
            "Estas condições não afastam responsabilidades legais da própria plataforma nem restringem direitos que não possam ser limitados por contrato.",
        ],
    },
    {
        id: "seguranca",
        title: "8. Segurança e denúncias",
        paragraphs: [
            "Não faça pagamentos para se candidatar. Desconfie de pedidos de documentos, senhas, códigos de acesso ou transferências sem justificativa.",
            "A plataforma prevê uma função de denúncia para sinalizar anúncios suspeitos ou incompatíveis com estas regras. No protótipo, essa função apenas demonstra o preenchimento e não envia uma denúncia real.",
            "Na versão operacional, poderão ser adotadas medidas de moderação proporcionais ao caso, incluindo análise de anúncios, remoção de conteúdo e restrições de acesso, respeitando as obrigações legais aplicáveis.",
            "Não utilize a função de denúncia demonstrativa como canal de emergência ou como atendimento a uma situação real.",
        ],
    },
    {
        id: "privacidade",
        title: "9. Privacidade e serviços externos",
        paragraphs: [
            "O tratamento de informações pessoais deverá ser explicado no Aviso de privacidade, incluindo finalidades, armazenamento, compartilhamento e formas de exercer direitos.",
            "Nesta versão, informações do teste podem permanecer no armazenamento local ou na sessão do navegador. Em dispositivos compartilhados, outras pessoas que utilizem o mesmo navegador podem ter acesso a esses dados.",
            "Ao utilizar serviços externos, como o WhatsApp, também se aplicam as condições e políticas desses serviços. A plataforma não deve solicitar senhas ou códigos de acesso dessas contas.",
        ],
    },
    {
        id: "atualizacoes",
        title: "10. Atualizações destes termos",
        paragraphs: [
            "Esta minuta poderá ser ajustada conforme o desenvolvimento do produto e a definição de sua operação.",
            "A versão dos termos e a data de atualização serão apresentadas nesta página. Na operação real, mudanças relevantes deverão ser comunicadas de maneira adequada, com novo aceite quando necessário.",
            "As regras descritas como previstas não significam que as respectivas funcionalidades já estejam disponíveis no protótipo.",
        ],
    },
];

function Arrow({
    className = "h-4 w-4",
}: {
    className?: string;
}) {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
        >
            <path d="M5 12h14m-6-6 6 6-6 6" />
        </svg>
    );
}

export default function TermsPage() {
    return (
        <div className="flex min-h-screen flex-col bg-[#f7f8fa] font-sans text-slate-900">
            <a
                href="#termos"
                className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:p-4"
            >
                Pular para os termos
            </a>

            <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs leading-relaxed text-amber-900">
                <strong>Versão demonstrativa.</strong> Termos provisórios para
                avaliação do protótipo.
            </div>

            <header className="border-b border-slate-200 bg-white">
                <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6">
                    <Link href="/" className="flex items-center gap-2.5">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-white">
                            <Arrow className="h-6 w-6 -rotate-45" />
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
                            className="inline-flex min-h-11 items-center text-xs font-semibold text-slate-600 hover:text-emerald-700 sm:text-sm"
                        >
                            Meus anúncios
                        </Link>

                        <Link
                            href="/publicar"
                            className="inline-flex min-h-11 items-center rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-800 sm:text-sm"
                        >
                            Publicar um bico
                        </Link>
                    </nav>
                </div>
            </header>

            <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-14 pt-6 sm:px-6 sm:pt-8">
                <Link
                    href="/"
                    className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-600 hover:text-emerald-700"
                >
                    <Arrow className="h-4 w-4 rotate-180" />
                    Voltar para os bicos
                </Link>

                <div className="mb-8 mt-5">
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">
                        Regras da plataforma
                    </p>

                    <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                        Termos de uso
                    </h1>

                    <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
                        Entenda a proposta do Posso Começar Hoje, os cuidados ao utilizar
                        a plataforma e as responsabilidades de cada pessoa.
                    </p>

                    <p className="mt-4 text-xs text-slate-500">
                        Versão 0.1 — minuta do protótipo · Atualização:{" "}
                        <time dateTime="2026-11-05">5 de novembro de 2026</time>
                    </p>
                </div>

                <div className="grid items-start gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
                    <aside className="rounded-2xl border border-slate-200 bg-white p-5 lg:sticky lg:top-6">
                        <h2 className="text-sm font-bold">Nesta página</h2>

                        <nav aria-label="Índice dos termos" className="mt-3">
                            <ul className="space-y-1">
                                {SECTIONS.map((section) => (
                                    <li key={section.id}>
                                        <a
                                            href={`#${section.id}`}
                                            className="block rounded-lg px-3 py-2.5 text-sm leading-5 text-slate-600 transition hover:bg-emerald-50 hover:text-emerald-800"
                                        >
                                            {section.title}
                                        </a>
                                    </li>
                                ))}

                                <li>
                                    <a
                                        href="#responsavel"
                                        className="block rounded-lg px-3 py-2.5 text-sm leading-5 text-slate-600 transition hover:bg-emerald-50 hover:text-emerald-800"
                                    >
                                        11. Responsável e contato
                                    </a>
                                </li>
                            </ul>
                        </nav>
                    </aside>

                    <article
                        id="termos"
                        aria-label="Conteúdo dos termos de uso"
                        className="scroll-mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
                    >
                        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                            <h2 className="text-sm font-bold text-amber-950">
                                Sobre esta versão
                            </h2>

                            <p className="mt-2 text-sm leading-7 text-amber-900">
                                Este documento acompanha um protótipo em desenvolvimento.
                                Não há publicação real de oportunidades, verificação real
                                de telefone ou atendimento de denúncias nesta etapa.
                            </p>
                        </div>

                        <div className="divide-y divide-slate-100">
                            {SECTIONS.map((section) => (
                                <section
                                    key={section.id}
                                    id={section.id}
                                    aria-labelledby={`${section.id}-title`}
                                    className="scroll-mt-8 py-7"
                                >
                                    <h2
                                        id={`${section.id}-title`}
                                        className="text-lg font-bold tracking-tight sm:text-xl"
                                    >
                                        {section.title}
                                    </h2>

                                    <div className="mt-4 space-y-4">
                                        {section.paragraphs.map((paragraph) => (
                                            <p
                                                key={paragraph}
                                                className="text-sm leading-7 text-slate-600"
                                            >
                                                {paragraph}
                                            </p>
                                        ))}
                                    </div>

                                    {section.items && (
                                        <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-7 text-slate-600 marker:text-emerald-700">
                                            {section.items.map((item) => (
                                                <li key={item}>{item}</li>
                                            ))}
                                        </ul>
                                    )}

                                    {section.id === "privacidade" && (
                                        <Link
                                            href="/privacidade"
                                            className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-emerald-700 hover:underline"
                                        >
                                            Consultar aviso de privacidade
                                            <Arrow />
                                        </Link>
                                    )}
                                </section>
                            ))}

                            <section
                                id="responsavel"
                                aria-labelledby="responsavel-title"
                                className="scroll-mt-8 pt-7"
                            >
                                <h2
                                    id="responsavel-title"
                                    className="text-lg font-bold tracking-tight sm:text-xl"
                                >
                                    11. Responsável e contato
                                </h2>

                                <p className="mt-4 text-sm leading-7 text-slate-600">
                                    A identificação do responsável pela operação e o canal
                                    oficial para dúvidas, solicitações e reclamações serão
                                    informados antes da disponibilização pública do serviço.
                                </p>

                                <div className="mt-4 rounded-xl bg-slate-50 p-4">
                                    <dl className="space-y-3 text-sm">
                                        <div>
                                            <dt className="font-semibold text-slate-700">
                                                Responsável pela plataforma
                                            </dt>
                                            <dd className="mt-1 text-slate-500">
                                                A definir para a versão operacional.
                                            </dd>
                                        </div>

                                        <div>
                                            <dt className="font-semibold text-slate-700">
                                                Canal oficial de contato
                                            </dt>
                                            <dd className="mt-1 text-slate-500">
                                                Ainda não disponível neste protótipo.
                                            </dd>
                                        </div>
                                    </dl>
                                </div>
                            </section>
                        </div>

                        <div className="mt-8 flex flex-wrap gap-3 border-t border-slate-100 pt-6">
                            <Link
                                href="/"
                                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-800"
                            >
                                Voltar para os bicos
                                <Arrow />
                            </Link>

                            <a
                                href="#termos"
                                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                            >
                                Voltar ao início dos termos
                            </a>
                        </div>
                    </article>
                </div>
            </main>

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
        </div>
    );
}