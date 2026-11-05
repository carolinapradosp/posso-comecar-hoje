import Link from "next/link";

const SECTIONS = [
    {
        id: "sobre",
        title: "1. Sobre este aviso",
        paragraphs: [
            "Este aviso explica como as informações são utilizadas no protótipo do Posso Começar Hoje, uma plataforma em desenvolvimento para conectar anunciantes de trabalhos pontuais a pessoas interessadas.",
            "Esta versão utiliza anúncios de exemplo e armazenamento no navegador. A verificação de telefone, o acesso do anunciante e o envio de denúncias são simulados.",
            "Utilize informações de teste. Evite inserir dados pessoais reais, dados sensíveis ou informações de outras pessoas.",
        ],
    },
    {
        id: "informacoes",
        title: "2. Informações utilizadas",
        paragraphs: [
            "Conforme as funcionalidades utilizadas, o protótipo pode guardar as seguintes informações no navegador:",
        ],
        items: [
            "Preferências de busca: texto pesquisado, cidade, categoria e filtros de data.",
            "Nome informado pelo interessado para preparar a mensagem de contato.",
            "Rascunho do anúncio: título, categoria, data, horários, valor, cidade, bairro, descrição, nome do anunciante e telefone.",
            "Anúncios de teste criados, incluindo situação, identificador e datas de criação ou atualização.",
            "Telefone utilizado no acesso demonstrativo e horário de início dessa sessão.",
        ],
    },
    {
        id: "finalidades",
        title: "3. Para que essas informações são usadas",
        paragraphs: [
            "As preferências de busca permitem recuperar os filtros escolhidos. O nome do interessado é usado para preencher a prévia da mensagem de contato.",
            "O rascunho permite continuar o preenchimento sem perder os dados ao navegar para a verificação. Os anúncios locais permitem testar publicação, edição, duplicação e encerramento.",
            "O telefone da sessão demonstrativa é utilizado para selecionar os anúncios associados ao mesmo número na tela Meus anúncios. Isso não representa autenticação real nem comprovação de identidade.",
            "O código fornecido para estas telas não inclui ferramentas de publicidade ou analytics. Caso esses serviços sejam adicionados posteriormente, este aviso deverá ser atualizado para refletir seu funcionamento.",
        ],
    },
    {
        id: "armazenamento",
        title: "4. Onde os dados ficam armazenados",
        paragraphs: [
            "As funcionalidades demonstrativas utilizam localStorage e sessionStorage, recursos de armazenamento do próprio navegador. Eles não são cookies.",
            "O localStorage guarda filtros, rascunhos e anúncios locais entre acessos. Esses dados podem permanecer até serem substituídos, removidos pelo fluxo do aplicativo ou apagados nas configurações do navegador.",
            "O sessionStorage guarda o nome do interessado, o telefone de acesso e a sessão demonstrativa. Sua duração está vinculada à sessão da aba e pode variar conforme o comportamento de restauração do navegador.",
            "Outras pessoas que utilizem o mesmo perfil do navegador podem acessar informações armazenadas nele. Evite usar dados pessoais em dispositivos compartilhados.",
            "O protótipo não oferece sincronização entre dispositivos nem recuperação dos dados apagados.",
        ],
    },
    {
        id: "envio",
        title: "5. Envio de informações e serviços externos",
        paragraphs: [
            "Nos componentes deste protótipo, os formulários não enviam seus dados a um banco de dados ou a um serviço de verificação. A confirmação de telefone não envia SMS nem mensagem pelo WhatsApp.",
            "O botão de interesse prepara uma prévia da mensagem. Copiar essa mensagem coloca seu conteúdo, incluindo o nome informado, na área de transferência do dispositivo. A colagem ou o envio em outro aplicativo depende de uma ação sua.",
            "A função Compartilhar pode abrir o compartilhamento do dispositivo ou copiar o link. Se você concluir o compartilhamento, o conteúdo escolhido será encaminhado ao aplicativo ou destinatário selecionado.",
            "Quando o contato real pelo WhatsApp for implementado, o uso desse serviço também estará sujeito às condições e à política de privacidade do WhatsApp.",
            "Se o site estiver hospedado na internet, a entrega das páginas pode envolver dados técnicos, como endereço IP e registros de acesso, conforme a infraestrutura utilizada. O provedor e as configurações dessa infraestrutura deverão ser identificados antes da operação pública.",
        ],
    },
    {
        id: "visibilidade",
        title: "6. Quem pode visualizar as informações",
        paragraphs: [
            "Os anúncios do arquivo de exemplos são fictícios. Os anúncios criados durante os testes ficam no navegador utilizado e não são publicados automaticamente para outras pessoas.",
            "Na operação prevista, título, descrição, valor, data, horários, cidade, bairro e nome do anunciante serão exibidos no anúncio. O contato do anunciante será disponibilizado aos interessados.",
            "O nome do interessado será incluído na mensagem que ele decidir enviar ao anunciante. Não há necessidade de criar um perfil público de candidato.",
            "A versão demonstrativa não implementa controle de acesso seguro. A seleção por telefone existe apenas para testar a navegação e não deve ser utilizada para proteger informações reais.",
        ],
    },
    {
        id: "denuncias",
        title: "7. Denúncias no protótipo",
        paragraphs: [
            "O formulário de denúncia permite escolher um motivo e preencher uma observação para testar a interface.",
            "Na implementação atual, essas informações permanecem temporariamente na memória da tela. Não são enviadas a uma equipe de moderação nem gravadas no armazenamento local pelo formulário.",
            "A confirmação exibida indica somente a conclusão da simulação. Não utilize esse formulário para relatar uma situação real ou solicitar atendimento.",
        ],
    },
    {
        id: "controle",
        title: "8. Como controlar e apagar os dados do teste",
        paragraphs: [
            "Você pode alterar os filtros na página inicial, corrigir o nome antes de preparar uma mensagem e editar os anúncios abertos na área Meus anúncios.",
            "O botão Sair remove os dados do acesso demonstrativo utilizados por esse fluxo. Ele não apaga automaticamente os anúncios, os rascunhos, os filtros ou o nome informado como interessado.",
            "Para remover os dados locais de forma abrangente, utilize as configurações do navegador para apagar os dados deste site. Essa ação pode remover anúncios e rascunhos sem possibilidade de recuperação pelo protótipo.",
            "Apagar dados do site não remove mensagens que você tenha enviado por outros aplicativos, conteúdos compartilhados ou textos que ainda estejam na área de transferência.",
        ],
    },
    {
        id: "cuidados",
        title: "9. Cuidados com suas informações",
        paragraphs: [
            "Não inclua documentos pessoais, senhas, códigos de acesso, dados bancários ou informações de saúde nos campos do protótipo.",
            "Ao descrever um bico, informe apenas cidade e bairro. O endereço exato pode ser combinado diretamente entre as partes na futura operação do serviço.",
            "Não utilize o nome ou o telefone de terceiros sem autorização. Para testar o projeto, prefira dados fictícios.",
        ],
    },
    {
        id: "operacao",
        title: "10. Antes da operação pública",
        paragraphs: [
            "Este aviso deverá ser revisto antes de o serviço receber dados reais. A versão operacional deverá identificar o responsável pelo tratamento e explicar os serviços utilizados, as finalidades, as bases legais aplicáveis, os prazos de retenção e os compartilhamentos efetivos.",
            "Também deverão ser informados os canais para solicitações relacionadas a dados pessoais, os procedimentos de atendimento e, quando aplicável, o tratamento de dados por fornecedores em outros países.",
            "As informações desta página descrevem o protótipo atual e não substituem essas definições para a versão operacional.",
        ],
    },
    {
        id: "atualizacoes",
        title: "11. Atualizações deste aviso",
        paragraphs: [
            "Este documento poderá mudar conforme novas funcionalidades forem implementadas. A versão e a data de atualização serão apresentadas nesta página.",
            "A inclusão de banco de dados, verificação real de telefone, ferramentas de analytics, publicidade ou outros serviços externos deverá ser refletida neste aviso antes de sua utilização com dados reais.",
        ],
    },
];

const STORAGE_ITEMS = [
    {
        information: "Filtros de busca",
        location: "localStorage",
        purpose: "Recuperar as preferências de pesquisa.",
    },
    {
        information: "Rascunho e anúncios de teste",
        location: "localStorage",
        purpose: "Continuar o preenchimento e testar o gerenciamento.",
    },
    {
        information: "Nome do interessado",
        location: "sessionStorage",
        purpose: "Preencher a mensagem de contato durante a sessão.",
    },
    {
        information: "Telefone e acesso demonstrativo",
        location: "sessionStorage",
        purpose: "Testar o acesso à área do anunciante.",
    },
    {
        information: "Motivo e observação da denúncia",
        location: "Memória da tela",
        purpose: "Demonstrar o formulário sem enviar a denúncia.",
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

export default function PrivacyPage() {
    return (
        <div className="flex min-h-screen flex-col bg-[#f7f8fa] font-sans text-slate-900">
            <a
                href="#aviso"
                className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:p-4"
            >
                Pular para o aviso de privacidade
            </a>

            <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs leading-relaxed text-amber-900">
                <strong>Versão demonstrativa.</strong> Este aviso descreve o
                funcionamento atual do protótipo.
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
                        Suas informações
                    </p>

                    <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                        Aviso de privacidade
                    </h1>

                    <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
                        Veja quais informações são utilizadas, onde ficam guardadas
                        e como controlar os dados durante os testes.
                    </p>

                    <p className="mt-4 text-xs text-slate-500">
                        Versão 0.1 — protótipo · Atualização:{" "}
                        <time dateTime="2026-11-05">5 de novembro de 2026</time>
                    </p>
                </div>

                <div className="grid items-start gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
                    <aside className="rounded-2xl border border-slate-200 bg-white p-5 lg:sticky lg:top-6">
                        <h2 className="text-sm font-bold">Nesta página</h2>

                        <nav aria-label="Índice do aviso de privacidade" className="mt-3">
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
                                        href="#contato"
                                        className="block rounded-lg px-3 py-2.5 text-sm leading-5 text-slate-600 transition hover:bg-emerald-50 hover:text-emerald-800"
                                    >
                                        12. Responsável e contato
                                    </a>
                                </li>
                            </ul>
                        </nav>
                    </aside>

                    <article
                        id="aviso"
                        aria-label="Conteúdo do aviso de privacidade"
                        className="min-w-0 scroll-mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
                    >
                        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                            <h2 className="text-sm font-bold text-amber-950">
                                Use dados de teste
                            </h2>

                            <p className="mt-2 text-sm leading-7 text-amber-900">
                                Este protótipo ainda não possui autenticação real nem
                                infraestrutura para operar com dados pessoais reais.
                                Prefira informações fictícias ao testar os formulários.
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

                                    {section.id === "armazenamento" && (
                                        <div
                                            role="region"
                                            aria-label="Resumo do armazenamento de informações"
                                            tabIndex={0}
                                            className="mt-5 overflow-x-auto rounded-xl border border-slate-200 focus-visible:outline-2 focus-visible:outline-emerald-700"
                                        >
                                            <table className="w-full min-w-[520px] border-collapse text-left text-sm">
                                                <caption className="sr-only">
                                                    Informações armazenadas no protótipo, local e
                                                    finalidade.
                                                </caption>

                                                <thead className="bg-slate-50">
                                                    <tr>
                                                        <th
                                                            scope="col"
                                                            className="px-4 py-3 font-semibold text-slate-700"
                                                        >
                                                            Informação
                                                        </th>
                                                        <th
                                                            scope="col"
                                                            className="px-4 py-3 font-semibold text-slate-700"
                                                        >
                                                            Local
                                                        </th>
                                                        <th
                                                            scope="col"
                                                            className="px-4 py-3 font-semibold text-slate-700"
                                                        >
                                                            Finalidade
                                                        </th>
                                                    </tr>
                                                </thead>

                                                <tbody className="divide-y divide-slate-100">
                                                    {STORAGE_ITEMS.map((item) => (
                                                        <tr key={item.information}>
                                                            <th
                                                                scope="row"
                                                                className="px-4 py-4 align-top font-medium leading-6 text-slate-700"
                                                            >
                                                                {item.information}
                                                            </th>
                                                            <td className="px-4 py-4 align-top leading-6 text-slate-500">
                                                                {item.location}
                                                            </td>
                                                            <td className="px-4 py-4 align-top leading-6 text-slate-600">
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

                            <section
                                id="contato"
                                aria-labelledby="contato-title"
                                className="scroll-mt-8 pt-7"
                            >
                                <h2
                                    id="contato-title"
                                    className="text-lg font-bold tracking-tight sm:text-xl"
                                >
                                    12. Responsável e contato
                                </h2>

                                <p className="mt-4 text-sm leading-7 text-slate-600">
                                    A identificação do responsável pela plataforma e o canal
                                    para questões de privacidade ainda serão definidos para
                                    a versão operacional.
                                </p>

                                <div className="mt-4 rounded-xl bg-slate-50 p-4">
                                    <dl className="space-y-3 text-sm">
                                        <div>
                                            <dt className="font-semibold text-slate-700">
                                                Responsável pelo tratamento
                                            </dt>
                                            <dd className="mt-1 text-slate-500">
                                                A definir antes da operação pública.
                                            </dd>
                                        </div>

                                        <div>
                                            <dt className="font-semibold text-slate-700">
                                                Canal de privacidade
                                            </dt>
                                            <dd className="mt-1 text-slate-500">
                                                Ainda não disponível neste protótipo.
                                            </dd>
                                        </div>
                                    </dl>
                                </div>

                                <p className="mt-4 text-sm leading-7 text-slate-600">
                                    Enquanto a versão for demonstrativa, utilize as
                                    configurações do navegador para apagar os dados locais
                                    dos seus testes.
                                </p>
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

                            <Link
                                href="/termos"
                                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                            >
                                Consultar termos de uso
                            </Link>

                            <a
                                href="#aviso"
                                className="inline-flex min-h-11 items-center justify-center px-3 py-3 text-sm font-semibold text-emerald-700 hover:underline"
                            >
                                Voltar ao início do aviso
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
                        <Link href="/termos" className="hover:text-emerald-700">
                            Termos de uso
                        </Link>

                        <Link
                            href="/privacidade"
                            aria-current="page"
                            className="font-semibold text-emerald-700"
                        >
                            Privacidade
                        </Link>
                    </nav>
                </div>
            </footer>
        </div>
    );
}