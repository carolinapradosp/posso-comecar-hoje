// app\meus-anuncios\page.tsx
"use client";

import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Icon from "@/components/Icon";
import ModalStructure from "@/components/ModalStructure";
import { ACCESS_PHONE_KEY, DRAFT_KEY, OPPORTUNITIES_KEY, SESSION_KEY } from "@/lib/constants";
import { formatCurrency, formatDate, formatPhone, getClientSnapshot, getServerSnapshot, normalizePhone, subscribeToHydration } from "@/lib/utils";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    useEffect,
    useState,
    useSyncExternalStore,
} from "react";

import { isLocalOpportunity, type LocalOpportunity, type OpportunityStatus } from "@/types/Opportunity";

import { ADMIN_DATA_EVENT, ADMIN_REMOVALS_KEY, readRemovals, type Removal } from "@/lib/admin-opportunities";

type DisplayStatus = OpportunityStatus | "removed";
type ManagedOpportunity = LocalOpportunity & { removal?: Removal };
type Filter = "all" | DisplayStatus;

type AdvertiserSession = {
    phone: string;
    isDemo: true;
};

type PendingAction = {
    type: "filled" | "cancelled" | "duplicate" | "delete";
    opportunity: LocalOpportunity;
};

const STATUS_LABELS: Record<DisplayStatus, string> = {
    open: "Aberto",
    filled: "Preenchido",
    cancelled: "Cancelado",
    expired: "Expirado",
    removed: "Removido pelo admin",
};

const STATUS_CLASSES: Record<DisplayStatus, string> = {
    open: "bg-success-soft text-success-foreground",
    filled: "bg-info-soft text-info-foreground",
    cancelled: "bg-danger-soft text-danger-soft-foreground",
    expired: "bg-surface-muted text-foreground-secondary",
    removed: "bg-danger-soft text-danger-soft-foreground",
};

const FILTERS: { value: Filter; label: string }[] = [
    { value: "all", label: "Todos" },
    { value: "open", label: "Abertos" },
    { value: "filled", label: "Preenchidos" },
    { value: "cancelled", label: "Cancelados" },
    { value: "expired", label: "Expirados" },
    { value: "removed", label: "Removidos" },
];

const PRIMARY_BUTTON =
    "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground transition hover:bg-primary-hover focus-visible:outline-focus";

const SECONDARY_BUTTON =
    "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 py-2 text-sm font-semibold text-foreground-secondary transition hover:border-border-strong hover:bg-surface-subtle focus-visible:outline-focus";

const DANGER_BUTTON =
    "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-danger px-4 py-3 text-sm font-bold text-danger-foreground transition hover:bg-danger-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus";

const ACTION_CONTENT: Record<
    PendingAction["type"],
    {
        title: string;
        description: string;
        confirmLabel: string;
    }
> = {
    filled: {
        title: "Já encontrou alguém?",
        description:
            "O anúncio será marcado como preenchido e não aceitará novos interessados.",
        confirmLabel: "Marcar como preenchido",
    },
    cancelled: {
        title: "Cancelar este anúncio?",
        description:
            "O anúncio será encerrado como cancelado. Ele continuará no seu histórico.",
        confirmLabel: "Confirmar cancelamento",
    },
    duplicate: {
        title: "Duplicar este bico?",
        description:
            "Vamos copiar os dados para o formulário. Confira a nova data antes de continuar. Se houver outro rascunho, ele será substituído.",
        confirmLabel: "Duplicar e revisar",
    },
    delete: {
        title: "Excluir este anúncio?",
        description:
            "Este anúncio será removido permanentemente dos dados deste navegador, inclusive do seu histórico. Essa ação não pode ser desfeita.",
        confirmLabel: "Excluir definitivamente",
    },
};

function readSession(): AdvertiserSession | null {
    try {
        const saved = sessionStorage.getItem(SESSION_KEY);

        if (!saved) return null;

        const parsed = JSON.parse(saved);

        if (
            !parsed ||
            typeof parsed.phone !== "string" ||
            parsed.isDemo !== true
        ) {
            return null;
        }

        const phone = normalizePhone(parsed.phone);

        if (!/^[1-9]\d{9,10}$/.test(phone)) return null;

        return { phone, isDemo: true };
    } catch {
        return null;
    }
}

function readOpportunities(): LocalOpportunity[] {
    const saved = localStorage.getItem(OPPORTUNITIES_KEY);

    if (!saved) return [];

    const parsed: unknown = JSON.parse(saved);

    if (!Array.isArray(parsed) || !parsed.every(isLocalOpportunity)) {
        throw new Error("Dados locais inválidos.");
    }

    return parsed;
}

function loadData() {
    try {
        const removals = readRemovals();
        return {
            opportunities: readOpportunities().map((item) => ({
                ...item, removal: removals.find((record) => record.id === item.id && record.source === "local"),
            })),
            error: "",
        };
    } catch {
        return {
            opportunities: [] as ManagedOpportunity[],
            error:
                "Não foi possível ler os anúncios deste navegador. Nenhum dado foi alterado.",
        };
    }
}

function effectiveStatus(opportunity: ManagedOpportunity, now: number): DisplayStatus {
    if (opportunity.removal) return "removed";
    if (opportunity.status !== "open") return opportunity.status;

    const start = new Date(
        `${opportunity.date}T${opportunity.startTime}:00-03:00`,
    ).getTime();

    return start <= now ? "expired" : "open";
}


export default function MyAdvertisementsPage() {
    const hydrated = useSyncExternalStore(
        subscribeToHydration,
        getClientSnapshot,
        getServerSnapshot,
    );

    return (
        <div className="flex min-h-screen flex-col bg-background font-sans text-foreground">

            <Header />

            <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
                {hydrated ? (
                    <MyAdvertisementsContent />
                ) : (
                    <div aria-busy="true">
                        <p role="status" className="text-sm text-foreground-secondary">
                            Carregando seus anúncios...
                        </p>
                        <div
                            aria-hidden="true"
                            className="mt-6 h-64 animate-pulse rounded-2xl bg-surface-muted motion-reduce:animate-none"
                        />
                    </div>
                )}
            </main>

            <Footer />
        </div>
    );
}



function MyAdvertisementsContent() {
    const router = useRouter();

    const [session, setSession] = useState(readSession);
    const [data, setData] = useState(loadData);
    const [filter, setFilter] = useState<Filter>("all");
    const [now, setNow] = useState(() => Date.now());
    const [notice, setNotice] = useState("");
    const [actionError, setActionError] = useState("");
    const [pending, setPending] = useState<PendingAction | null>(null);

    useEffect(() => {
        function refresh() {
            setData(loadData());
            setSession(readSession());
            setNow(Date.now());
        }

        function onStorage(event: StorageEvent) {
            if (event.key === OPPORTUNITIES_KEY || event.key === ADMIN_REMOVALS_KEY || event.key === null) {
                refresh();
            }
        }

        const timer = window.setInterval(refresh, 1000);

        window.addEventListener("storage", onStorage);
        window.addEventListener("focus", refresh);
        window.addEventListener(ADMIN_DATA_EVENT, refresh);

        return () => {
            window.clearInterval(timer);
            window.removeEventListener("storage", onStorage);
            window.removeEventListener("focus", refresh);
            window.removeEventListener(ADMIN_DATA_EVENT, refresh);
        };
    }, []);

    const myOpportunities = session
        ? data.opportunities
            .filter(
                (item) => normalizePhone(item.whatsapp) === session.phone,
            )
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        : [];

    const visibleOpportunities = myOpportunities.filter(
        (item) => filter === "all" || effectiveStatus(item, now) === filter,
    );

    function countByStatus(status: Filter) {
        if (status === "all") return myOpportunities.length;

        return myOpportunities.filter(
            (item) => effectiveStatus(item, now) === status,
        ).length;
    }

    function openAction(
        type: PendingAction["type"],
        opportunity: LocalOpportunity,
    ) {
        setActionError("");
        setNotice("");
        setPending({ type, opportunity });
    }

    function closeAction() {
        setPending(null);
        setActionError("");
    }

    function confirmAction() {
        if (!pending || !session) return;



        try {
            const currentSession = readSession();

            if (!currentSession || currentSession.phone !== session.phone) {
                setActionError("Acesse novamente para continuar.");
                return;
            }

            // Relê antes de salvar para preservar alterações de outras abas.
            const latest = readOpportunities();

            const opportunity = latest.find(
                (item) =>
                    item.id === pending.opportunity.id &&
                    normalizePhone(item.whatsapp) === currentSession.phone,
            );

            if (!opportunity) {
                setActionError("Este anúncio não está mais disponível nesta conta.");
                return;
            }

            const removal = readRemovals().find((record) => record.id === opportunity.id && record.source === "local");
            if (removal && pending.type !== "delete") {
                setActionError("Este anúncio foi removido pela administração. Não é possível editar, duplicar ou alterar sua situação.");
                setData(loadData());
                return;
            }

            if (pending.type === "delete") {
                const updated = latest.filter(
                    (item) =>
                        !(
                            item.id === opportunity.id &&
                            normalizePhone(item.whatsapp) === currentSession.phone
                        ),
                );

                // Só atualiza a interface depois que a gravação tiver sucesso.
                localStorage.setItem(
                    OPPORTUNITIES_KEY,
                    JSON.stringify(updated),
                );

                setData(loadData());

                setNotice("Anúncio excluído.");
                closeAction();
                // setPending(null);

                return;
            }

            if (pending.type === "duplicate") {
                const draft = {
                    title: opportunity.title,
                    category: opportunity.category,
                    date: "",
                    startTime: opportunity.startTime,
                    endTime: opportunity.endTime,
                    value: String(opportunity.value),
                    unit: opportunity.unit,
                    city: opportunity.city,
                    neighborhood: opportunity.neighborhood,
                    description: opportunity.description,
                    advertiser: opportunity.advertiser,
                    whatsapp: formatPhone(opportunity.whatsapp),
                };

                localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
                closeAction()
                router.push("/publicar");
                return;
            }

            if (effectiveStatus(opportunity, Date.now()) !== "open") {
                setActionError(
                    "Este anúncio já foi encerrado ou expirou. Feche esta janela para consultar a situação atual.",
                );
                setData(loadData());
                setNow(Date.now());
                return;
            }

            const nextStatus = pending.type;

            const updated = latest.map((item) =>
                item.id === opportunity.id
                    ? { ...item, status: nextStatus }
                    : item,
            );

            localStorage.setItem(OPPORTUNITIES_KEY, JSON.stringify(updated));

            setData(loadData());
            setNotice(
                nextStatus === "filled"
                    ? "Anúncio marcado como preenchido."
                    : "Anúncio cancelado.",
            );

            closeAction()
            // setPending(null);
        } catch {
            setActionError(
                "Não foi possível salvar a alteração. Tente novamente; os dados anteriores foram preservados.",
            );
        }
    }

    function signOut() {
        try {
            sessionStorage.removeItem(SESSION_KEY);
            sessionStorage.removeItem(ACCESS_PHONE_KEY);
        } catch {
            setNotice("Não foi possível encerrar a sessão. Tente novamente.");
            return;
        }

        setSession(null);
        router.replace("/acessar");
    }

    if (!session) {
        return (
            <section className="mx-auto max-w-lg rounded-2xl border border-border bg-surface p-6 text-center shadow-sm sm:p-8">
                <p className="text-xs font-bold uppercase tracking-wider text-primary">
                    Área do anunciante
                </p>

                <h1 className="mt-3 text-3xl font-extrabold tracking-tight">
                    Acesse seus anúncios.
                </h1>

                <p className="mt-4 text-sm leading-7 text-foreground-secondary">
                    Informe o WhatsApp usado na publicação para consultar e gerenciar
                    seus bicos.
                </p>

                <Link href="/acessar" className={`${PRIMARY_BUTTON} mt-6 w-full`}>
                    Acessar com meu telefone
                    <Icon name="arrow" className="h-4 w-4" />
                </Link>

                <Link
                    href="/"
                    className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-foreground-secondary hover:text-primary focus-visible:outline-focus"
                >
                    Voltar para os bicos
                </Link>
            </section>
        );
    }

    return (
        <>
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-primary">
                        Área do anunciante
                    </p>

                    <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
                        Meus anúncios
                    </h1>

                    <p className="mt-3 text-sm leading-6 text-foreground-secondary">
                        Acompanhe seus bicos e avise quando encontrar alguém.
                    </p>
                </div>

                <div className="rounded-xl border border-border bg-surface px-4 py-3">
                    <p className="text-xs text-foreground-muted">Acesso demonstrativo</p>
                    <p className="mt-1 text-sm font-semibold">
                        {formatPhone(session.phone)}
                    </p>

                    <button
                        type="button"
                        onClick={signOut}
                        className="mt-1 min-h-11 cursor-pointer text-sm font-semibold text-foreground-muted hover:text-danger-soft-foreground focus-visible:outline-focus"
                    >
                        Sair
                    </button>
                </div>
            </div>

            <div className="mt-7 grid grid-cols-3 gap-3">
                {[
                    { label: "Total", value: countByStatus("all") },
                    { label: "Abertos", value: countByStatus("open") },
                    { label: "Preenchidos", value: countByStatus("filled") },
                ].map((item) => (
                    <div
                        key={item.label}
                        className="rounded-2xl border border-border bg-surface p-4 sm:p-5"
                    >
                        <p className="text-xs font-medium text-foreground-muted sm:text-sm">
                            {item.label}
                        </p>
                        <p className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
                            {item.value}
                        </p>
                    </div>
                ))}
            </div>

            <div
                aria-label="Filtrar anúncios por situação"
                className="mt-7 flex flex-wrap gap-2"
            >
                {FILTERS.map((item) => (
                    <button
                        key={item.value}
                        type="button"
                        aria-pressed={filter === item.value}
                        onClick={() => setFilter(item.value)}
                        className={`min-h-11 cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold transition ${filter === item.value
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-surface text-foreground-secondary hover:border-primary-border focus-visible:outline-focus"
                            }`}
                    >
                        {item.label}
                        <span className="ml-2 opacity-70">
                            {countByStatus(item.value)}
                        </span>
                    </button>
                ))}
            </div>

            <p role="status" className="mt-4 text-sm leading-6 text-success-foreground">
                {notice}
            </p>

            {data.error ? (
                <div
                    role="alert"
                    className="mt-4 rounded-xl border border-danger-border bg-danger-soft p-5 text-sm leading-6 text-danger-soft-foreground"
                >
                    <p>{data.error}</p>
                    <button
                        type="button"
                        onClick={() => setData(loadData())}
                        className="mt-2 min-h-11 cursor-pointer font-bold underline"
                    >
                        Tentar novamente
                    </button>
                </div>
            ) : visibleOpportunities.length === 0 ? (
                <section className="mt-4 rounded-2xl border border-dashed border-border-strong bg-surface px-6 py-14 text-center">
                    <h2 className="text-xl font-bold">
                        {myOpportunities.length === 0
                            ? "Seu primeiro bico começa aqui."
                            : "Nenhum anúncio com esse filtro."}
                    </h2>

                    <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-foreground-muted">
                        {myOpportunities.length === 0
                            ? "Ainda não há anúncios locais para esse telefone. Publique um bico usando o mesmo número deste acesso."
                            : "Escolha outra situação para consultar seus anúncios."}
                    </p>

                    {myOpportunities.length === 0 ? (
                        <Link href="/publicar" className={`${PRIMARY_BUTTON} mt-6`}>
                            Publicar um bico
                            <Icon name="arrow" className="h-4 w-4" />
                        </Link>
                    ) : (
                        <button
                            type="button"
                            onClick={() => setFilter("all")}
                            className={`${PRIMARY_BUTTON} mt-6`}
                        >
                            Ver todos os anúncios
                        </button>
                    )}
                </section>
            ) : (
                <div className="mt-4 space-y-4">
                    {visibleOpportunities.map((opportunity) => {
                        const status = effectiveStatus(opportunity, now);
                        const isOpen = status === "open";
                        const endsNextDay =
                            opportunity.endTime < opportunity.startTime;

                        return (
                            <article
                                key={opportunity.id}
                                className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6"
                            >
                                <div className="flex flex-wrap items-start justify-between gap-4">
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span
                                                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${STATUS_CLASSES[status]}`}
                                            >
                                                {STATUS_LABELS[status]}
                                            </span>

                                            <span className="text-xs text-foreground-muted">
                                                {opportunity.category}
                                            </span>
                                        </div>

                                        <h2 className="mt-3 text-xl font-bold tracking-tight">
                                            {opportunity.title}
                                        </h2>

                                        <p className="mt-2 text-sm text-foreground-muted">
                                            {opportunity.neighborhood} · {opportunity.city}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xl font-extrabold text-primary-soft-foreground">
                                            {formatCurrency(opportunity.value)}
                                        </p>
                                        <p className="mt-1 text-xs text-foreground-muted">
                                            {opportunity.unit}
                                        </p>
                                    </div>
                                </div>

                                <p className="mt-4 text-sm leading-6 text-foreground-secondary">
                                    <span className="font-semibold">
                                        {formatDate(opportunity.date)}
                                    </span>
                                    {" · "}
                                    {opportunity.startTime} às {opportunity.endTime}
                                    {endsNextDay ? " do dia seguinte" : ""}
                                </p>

                                {opportunity.description && (
                                    <p className="mt-3 line-clamp-2 text-sm leading-6 text-foreground-muted">
                                        {opportunity.description}
                                    </p>
                                )}

                                {opportunity.removal && (
                                    <div className="mt-4 rounded-lg border border-danger-border bg-danger-soft p-4 text-sm text-danger-soft-foreground">
                                        <p className="font-bold">Removido pela administração</p>
                                        <p className="mt-2 whitespace-pre-line break-words leading-6">{opportunity.removal.reason}</p>
                                        <p className="mt-2 text-xs">Este anúncio não aceita contatos e não pode ser editado ou duplicado.</p>
                                    </div>
                                )}
                                {status === "expired" && (
                                    <p className="mt-4 rounded-lg bg-surface-subtle p-3 text-xs leading-6 text-foreground-secondary">
                                        O horário de início já passou. Você pode duplicar este
                                        anúncio para uma nova data.
                                    </p>
                                )}

                                <div className="mt-5 flex flex-wrap gap-2 border-t border-border-subtle pt-4">
                                    {isOpen && (
                                        <>
                                            <Link
                                                href={`/meus-anuncios/${opportunity.id}/editar`}
                                                className={SECONDARY_BUTTON}
                                            >
                                                Editar
                                            </Link>

                                            <button
                                                type="button"
                                                onClick={() => openAction("filled", opportunity)}
                                                className={PRIMARY_BUTTON}
                                            >
                                                Já encontrei alguém
                                            </button>
                                        </>
                                    )}

                                    {status !== "removed" && (
                                        <button
                                            type="button"
                                            onClick={() => openAction("duplicate", opportunity)}
                                            className={SECONDARY_BUTTON}
                                        >
                                            Duplicar
                                        </button>
                                    )}

                                    {isOpen && (
                                        <button
                                            type="button"
                                            onClick={() => openAction("cancelled", opportunity)}
                                            className="min-h-11 cursor-pointer rounded-xl px-4 py-2 text-sm font-semibold text-danger-soft-foreground transition hover:bg-danger-soft sm:ml-auto focus-visible:outline-focus"
                                        >
                                            Cancelar anúncio
                                        </button>
                                    )}

                                    <button
                                        type="button"
                                        onClick={() => openAction("delete", opportunity)}
                                        aria-label={`Excluir anúncio: ${opportunity.title}`}
                                        className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-danger-border px-4 py-2 text-sm font-semibold text-danger-soft-foreground transition hover:border-danger hover:bg-danger-soft focus-visible:outline-focus"
                                    >
                                        <Icon name="delete" />
                                        Excluir
                                    </button>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}

            <ModalStructure
                open={pending !== null}
                onClose={closeAction}
                title={pending ? ACTION_CONTENT[pending.type].title : ""}
                description={
                    pending ? ACTION_CONTENT[pending.type].description : undefined
                }
                footer={
                    pending && (
                        <>
                            <button
                                type="button"
                                data-modal-focus
                                onClick={closeAction}
                                className={`${SECONDARY_BUTTON} flex-1`}
                            >
                                {pending.type === "delete" ? "Manter anúncio" : "Voltar"}
                            </button>

                            <button
                                type="button"
                                onClick={confirmAction}
                                className={`${pending.type === "delete" ? DANGER_BUTTON : PRIMARY_BUTTON
                                    } flex-1`}
                            >
                                {ACTION_CONTENT[pending.type].confirmLabel}
                            </button>
                        </>
                    )
                }
            >
                {pending && (
                    <>
                        <p className="font-semibold">{pending.opportunity.title}</p>

                        {actionError && (
                            <p
                                role="alert"
                                className="mt-4 rounded-xl border border-danger-border bg-danger-soft p-3 text-sm leading-6 text-danger-soft-foreground"
                            >
                                {actionError}
                            </p>
                        )}
                    </>
                )}
            </ModalStructure>
        </>
    );
}