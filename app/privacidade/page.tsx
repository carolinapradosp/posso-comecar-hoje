// app\privacidade\page.tsx
import { LEGAL } from "@/lib/legal-config";
// app\privacidade\page.tsx
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Icon from "@/components/Icon";
import Link from "next/link";

const SECTIONS: { id: string; title: string; paragraphs: string[]; items?: string[] }[] = [
    {
        "id": "sobre",
        "title": "1. Responsável e alcance deste aviso",
        "paragraphs": [
            "Este aviso explica o tratamento de dados pessoais no Posso Começar Hoje, plataforma gratuita para divulgação de trabalhos pontuais e contato direto entre anunciantes e interessados.",
            `O responsável pelo tratamento é ${LEGAL.controller}. Contato: ${LEGAL.email}.`,
            "Este documento presta informações sobre o tratamento de dados. Sua leitura ou o uso do site não representa consentimento genérico para qualquer finalidade. Quando necessário, o consentimento será solicitado separadamente, de forma específica."
        ]
    },
    {
        "id": "informacoes",
        "title": "2. Informações utilizadas",
        "paragraphs": [],
        "items": [
            "Anunciantes: nome informado ou nome do estabelecimento, telefone com DDD, dados de acesso à conta e informações do anúncio, incluindo estado, cidade, bairro, atividade, data, horários e remuneração.",
            "Interessados: nome pelo qual desejam ser chamados, utilizado para preparar a mensagem de contato com o anunciante. Não é necessário criar conta para pesquisar bicos.",
            "Denúncias: motivo, observação, identificação do anúncio, data e hora do registro e informações da análise administrativa. O formulário não exige telefone ou e-mail do denunciante. Evite inserir dados pessoais desnecessários, documentos ou informações sensíveis na observação.",
            "Solicitações de privacidade e suporte: informações fornecidas ao entrar em contato e dados estritamente necessários para verificar a identidade do solicitante e atender ao pedido.",
            "Dados técnicos: endereço IP e data e hora de acesso para registros da aplicação; metadados das requisições, como informações do navegador, podem ser processados pela infraestrutura para entregar e proteger o serviço. Não utilizamos esses registros para traçar perfis publicitários.",
            "Armazenamento no dispositivo: filtros de pesquisa, rascunhos de anúncios e nome informado para a mensagem de interesse. Os rascunhos podem conter telefone e demais dados preenchidos no formulário."
        ]
    },
    {
        "id": "finalidades",
        "title": "3. Finalidades e bases legais",
        "paragraphs": [
            "Cada operação deve estar vinculada a uma finalidade específica. O tratamento é limitado às informações necessárias para essa finalidade."
        ],
        "items": [
            "Prestação do serviço: publicar e gerenciar anúncios, autenticar anunciantes e facilitar o contato solicitado pelo usuário, com fundamento na execução do contrato de uso ou de procedimentos preliminares a pedido do titular.",
            "Segurança e moderação: prevenir abusos, verificar ocorrências e analisar denúncias, com fundamento no legítimo interesse, mediante avaliação da necessidade, das expectativas dos titulares e das salvaguardas aplicáveis. Obrigações específicas ou processos podem justificar, respectivamente, obrigação legal ou exercício regular de direitos.",
            "Registros de acesso à aplicação: cumprir as obrigações de guarda aplicáveis, inclusive o art. 15 do Marco Civil da Internet, quando a operação estiver enquadrada em seus requisitos. Esses registros não se confundem com registros de conexão de provedores de internet.",
            "Preferências e continuidade do preenchimento: recuperar escolhas e rascunhos para facilitar o uso do serviço, com fundamento no legítimo interesse, limitado a funcionalidades esperadas pelo usuário.",
            "Solicitações de titulares: atender direitos e deveres previstos na LGPD, com fundamento no cumprimento de obrigação legal."
        ]
    },
    {
        "id": "armazenamento",
        "title": "4. Armazenamento e segurança",
        "paragraphs": [
            "Os dados necessários à operação são armazenados pela plataforma com apoio de prestadores de hospedagem e armazenamento. Algumas informações de preferência e preenchimento permanecem também no seu navegador.",
            "O acesso administrativo deve ser limitado às pessoas autorizadas e às suas funções. A proteção dos dados envolve controles de autenticação e autorização, proteção das comunicações, gestão de credenciais e acompanhamento de incidentes. Nenhum sistema oferece garantia absoluta de invulnerabilidade.",
            "Em dispositivos compartilhados, encerre sua sessão e evite deixar rascunhos com dados pessoais. A limpeza dos dados do site no navegador remove informações locais, mas não elimina automaticamente os registros mantidos no servidor.",
            "Incidentes de segurança serão avaliados e, quando exigido pela legislação, comunicados à ANPD e aos titulares afetados."
        ]
    },
    {
        "id": "retencao",
        "title": "5. Prazos de conservação e exclusão",
        "paragraphs": [
            "O preenchimento, cancelamento ou vencimento de um anúncio encerra sua disponibilidade para novos contatos, mas não significa a exclusão imediata de todos os registros. O histórico, a apuração de denúncias e obrigações específicas podem justificar conservação restrita.",
            "Quando aplicável a obrigação do art. 15 do Marco Civil da Internet, os registros de acesso à aplicação são conservados por seis meses, sob sigilo. A conservação poderá ser estendida nas hipóteses legalmente previstas, inclusive em razão de requisição de preservação ou ordem judicial.",
            // LEGAL.retention,
            "Ao término da finalidade e do prazo aplicável, os dados devem ser eliminados ou anonimizados, ressalvadas as hipóteses de conservação autorizadas pela LGPD. Solicitações de exclusão são avaliadas considerando essas exceções, com informação ao titular sobre eventual retenção necessária."
        ]
    },
    {
        "id": "visibilidade",
        "title": "6. Visibilidade e compartilhamento",
        "paragraphs": [],
        "items": [
            "Anúncios: título, descrição, remuneração, datas, horários, estado, cidade, bairro e nome do anunciante são apresentados aos usuários. O WhatsApp informado fica acessível para permitir o contato, mesmo quando disponibilizado por um botão. Não utilize telefone de terceiros sem autorização.",
            "WhatsApp: o nome do interessado e os dados necessários do bico compõem uma mensagem preparada para envio. Abrir o aplicativo não envia a mensagem automaticamente; o próprio usuário confirma o envio. A plataforma não acompanha o conteúdo das conversas privadas.",
            "Prestadores de serviço: dados necessários podem ser tratados por fornecedores de hospedagem, armazenamento e envio de códigos de verificação, para executar essas funções e proteger o serviço. O compartilhamento deve ser limitado à finalidade contratada.",
            "IBGE: a consulta de estados e cidades é realizada pelo navegador à API de Localidades. O serviço externo recebe a requisição e informações técnicas de conexão, como IP, mas essa consulta não envia os dados do anúncio ou o telefone preenchido.",

            "Autoridades: pedidos serão avaliados quanto à competência, fundamento legal e alcance. A preservação de registros não equivale à entrega de seu conteúdo. A disponibilização de registros de acesso observará a exigência de autorização judicial prevista no Marco Civil da Internet.",
            "As informações fornecidas em denúncias não são publicadas como parte do anúncio. O tratamento é restrito à análise e às providências cabíveis, observadas as hipóteses legais de compartilhamento."
        ]
    },
    {
        "id": "transferencias",
        "title": "7. Tratamento em outros países",
        "paragraphs": [
            // LEGAL.transfers,
            "Quando houver transferência internacional, sua realização depende de mecanismo válido nos termos da LGPD e da regulamentação da ANPD. O uso de um fornecedor estrangeiro, por si só, não dispensa a avaliação e as garantias exigidas. Pelo canal de privacidade, o titular pode solicitar informações sobre as transferências e as garantias utilizadas, resguardados os segredos comercial e industrial."
        ]
    },
    {
        "id": "tecnologias",
        "title": "8. Armazenamento no navegador e publicidade",
        "paragraphs": [
            "Preferências e rascunhos podem permanecer no armazenamento local até serem substituídos ou removidos. O nome usado para contato é guardado durante a sessão do navegador. Essas informações podem ser removidas pelas configurações do navegador.",
            "O serviço é gratuito para os usuários. Uma eventual fonte futura de receita será avaliada separadamente e não autoriza automaticamente novas finalidades de uso ou compartilhamento de dados.",
            "Caso sejam introduzidos publicidade, medição de audiência ou rastreadores adicionais, este aviso deverá informar previamente as respectivas finalidades, fornecedores e bases legais. Tecnologias que dependam de consentimento somente poderão ser ativadas após a escolha válida do usuário, com possibilidade de recusa e revogação."
        ]
    },
    {
        "id": "direitos",
        "title": "9. Direitos e atendimento ao titular",
        "paragraphs": [
            "Você pode exercer seus direitos gratuitamente pelo canal de privacidade. Poderemos solicitar informações proporcionais para confirmar sua identidade e evitar a divulgação de dados a terceiros. A resposta observará os prazos legais aplicáveis, e eventual impossibilidade de atendimento será explicada."
        ],
        "items": [
            "Confirmar a existência de tratamento, acessar os dados e corrigir informações incompletas, inexatas ou desatualizadas.",
            "Solicitar anonimização, bloqueio ou eliminação de dados desnecessários, excessivos ou tratados em desconformidade com a LGPD.",
            "Solicitar portabilidade, observada a regulamentação aplicável e os segredos comercial e industrial.",
            "Obter informações sobre compartilhamento e, quando o tratamento depender de consentimento, sobre a possibilidade de recusá-lo e suas consequências; revogar o consentimento e solicitar a eliminação dos dados tratados com esse fundamento, ressalvadas as exceções legais.",
            "Opor-se ao tratamento realizado sem consentimento quando houver descumprimento da LGPD e solicitar revisão de decisões tomadas unicamente com base em tratamento automatizado que afetem seus interesses, quando aplicável.",
            "Peticionar à ANPD e aos órgãos de defesa do consumidor, quando cabível."
        ]
    },
    {
        "id": "cuidados",
        "title": "10. Cuidados com informações pessoais",
        "paragraphs": [
            "Não inclua CPF, RG, dados bancários, senhas, dados sensíveis ou endereço residencial completo em anúncios ou denúncias. Combine o endereço exato diretamente com a outra parte quando necessário.",
            "Digite códigos de verificação apenas no fluxo oficial que você iniciou. Não compartilhe códigos com anunciantes, interessados ou pessoas que se apresentem como atendimento. Não faça pagamentos para se candidatar."
        ]
    },
    {
        "id": "contato",
        "title": "11. Canal de privacidade",
        "paragraphs": [
            `Para dúvidas e solicitações sobre seus dados: ${LEGAL.email}.`,
            "Ao escrever, descreva sua solicitação e indique apenas os dados necessários para localizar a conta ou o anúncio. Não envie senhas ou códigos de autenticação."
        ]
    },
    {
        "id": "atualizacoes",
        "title": "12. Atualizações",
        "paragraphs": [
            "Mudanças relevantes neste aviso serão informadas de forma clara. Uma nova versão não substitui o consentimento quando ele for exigido para uma nova finalidade. A data de atualização aparece no início desta página."
        ]
    }
];

const STORAGE_ITEMS = [
    {
        "information": "Filtros e preferências",
        "location": "Seu navegador",
        "purpose": "Recuperar escolhas de pesquisa."
    },
    {
        "information": "Rascunho de anúncio",
        "location": "Seu navegador",
        "purpose": "Continuar o preenchimento; pode incluir dados pessoais."
    },
    {
        "information": "Nome do interessado",
        "location": "Seu navegador, durante a sessão",
        "purpose": "Preparar a mensagem para o WhatsApp."
    },
    {
        "information": "Anúncios e denúncias",
        "location": "Armazenamento da plataforma",
        "purpose": "Operar o serviço e analisar ocorrências."
    },
    {
        "information": "Registros de acesso",
        "location": "Armazenamento restrito da plataforma",
        "purpose": "Guarda legal quando aplicável e proteção do serviço."
    }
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
                        Versão 1.0 — Atualização:{" "}
                        <time dateTime="2026-11-11">11 de novembro de 2026</time>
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