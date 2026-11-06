"use client";

import Arrow from "@/components/Arrow";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Icon from "@/components/Icon";
import { ACCESS_PHONE_KEY, DRAFT_KEY, OPPORTUNITIES_KEY, SESSION_KEY } from "@/lib/constants";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    useEffect,
    useRef,
    useState,
    useSyncExternalStore,
} from "react";

type Status = "open" | "filled" | "cancelled" | "expired";
type Filter = "all" | Status;

type Opportunity = {
    id: string;
    title: string;
    category: string;
    date: string;
    startTime: string;
    endTime: string;
    value: number;
    unit: "por hora" | "pela diária" | "pelo serviço";
    city: string;
    neighborhood: string;
    description: string;
    advertiser: string;
    whatsapp: string;
    status: Status;
    isDemo: true;
    createdAt: string;
};

type AdvertiserSession = {
    phone: string;
    isDemo: true;
};

type PendingAction = {
    type: "filled" | "cancelled" | "duplicate" | "delete";
    opportunity: Opportunity;
};

const STATUSES: Status[] = ["open", "filled", "cancelled", "expired"];

const STATUS_LABELS: Record<Status, string> = {
    open: "Aberto",
    filled: "Preenchido",
    cancelled: "Cancelado",
    expired: "Expirado",
};

const STATUS_CLASSES: Record<Status, string> = {
    open: "bg-emerald-50 text-emerald-800",
    filled: "bg-blue-50 text-blue-800",
    cancelled: "bg-rose-50 text-rose-800",
    expired: "bg-slate-100 text-slate-600",
};

const FILTERS: { value: Filter; label: string }[] = [
    { value: "all", label: "Todos" },
    { value: "open", label: "Abertos" },
    { value: "filled", label: "Preenchidos" },
    { value: "cancelled", label: "Cancelados" },
    { value: "expired", label: "Expirados" },
];

const PRIMARY_BUTTON =
    "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-800";

const SECONDARY_BUTTON =
    "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50";

const DANGER_BUTTON =
    "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-red-700 px-4 py-3 text-sm font-bold text-white transition hover:bg-red-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-red-700";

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
function subscribeToHydration() {
    return () => { };
}

function getClientSnapshot() {
    return true;
}

function getServerSnapshot() {
    return false;
}

function normalizePhone(phone: string) {
    return phone.replace(/\D/g, "");
}

function formatPhone(phone: string) {
    const digits = normalizePhone(phone);
    const split = digits.length === 11 ? 7 : 6;

    return `(${digits.slice(0, 2)}) ${digits.slice(2, split)}-${digits.slice(split)}`;
}

function formatDate(date: string) {
    return new Intl.DateTimeFormat("pt-BR", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
    }).format(new Date(`${date}T12:00:00Z`));
}

function formatCurrency(value: number) {
    return new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
    }).format(value);
}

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

function isOpportunity(value: unknown): value is Opportunity {
    if (!value || typeof value !== "object") return false;

    const item = value as Record<string, unknown>;

    const stringFields = [
        "id",
        "title",
        "category",
        "date",
        "startTime",
        "endTime",
        "city",
        "neighborhood",
        "description",
        "advertiser",
        "whatsapp",
        "createdAt",
    ];

    if (stringFields.some((field) => typeof item[field] !== "string")) {
        return false;
    }

    const date = item.date as string;
    const parsedDate = new Date(`${date}T12:00:00Z`);

    return (
        /^\d{4}-\d{2}-\d{2}$/.test(date) &&
        !Number.isNaN(parsedDate.getTime()) &&
        parsedDate.toISOString().slice(0, 10) === date &&
        /^([01]\d|2[0-3]):[0-5]\d$/.test(item.startTime as string) &&
        /^([01]\d|2[0-3]):[0-5]\d$/.test(item.endTime as string) &&
        typeof item.value === "number" &&
        Number.isFinite(item.value) &&
        item.value > 0 &&
        ["por hora", "pela diária", "pelo serviço"].includes(
            item.unit as string,
        ) &&
        STATUSES.includes(item.status as Status) &&
        item.isDemo === true
    );
}

function readOpportunities(): Opportunity[] {
    const saved = localStorage.getItem(OPPORTUNITIES_KEY);

    if (!saved) return [];

    const parsed: unknown = JSON.parse(saved);

    if (!Array.isArray(parsed) || !parsed.every(isOpportunity)) {
        throw new Error("Dados locais inválidos.");
    }

    return parsed;
}

function loadData() {
    try {
        return {
            opportunities: readOpportunities(),
            error: "",
        };
    } catch {
        return {
            opportunities: [] as Opportunity[],
            error:
                "Não foi possível ler os anúncios deste navegador. Nenhum dado foi alterado.",
        };
    }
}

function effectiveStatus(opportunity: Opportunity, now: number): Status {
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
        <div className="flex min-h-screen flex-col bg-[#f7f8fa] font-sans text-slate-900">

            <Header />

            <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
                {hydrated ? (
                    <MyAdvertisementsContent />
                ) : (
                    <div aria-busy="true">
                        <p role="status" className="text-sm text-slate-600">
                            Carregando seus anúncios...
                        </p>
                        <div
                            aria-hidden="true"
                            className="mt-6 h-64 animate-pulse rounded-2xl bg-slate-100 motion-reduce:animate-none"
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
    const dialog = useRef<HTMLDialogElement>(null);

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
            if (event.key === OPPORTUNITIES_KEY || event.key === null) {
                refresh();
            }
        }

        const timer = window.setInterval(() => {
            setNow(Date.now());
        }, 1000);

        window.addEventListener("storage", onStorage);
        window.addEventListener("focus", refresh);

        return () => {
            window.clearInterval(timer);
            window.removeEventListener("storage", onStorage);
            window.removeEventListener("focus", refresh);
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
        opportunity: Opportunity,
    ) {
        setPending({ type, opportunity });
        setActionError("");
        setNotice("");
        dialog.current?.showModal();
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

                setData({
                    opportunities: updated,
                    error: "",
                });

                setNotice("Anúncio excluído.");
                dialog.current?.close();
                setPending(null);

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
                dialog.current?.close();
                router.push("/publicar");
                return;
            }

            if (effectiveStatus(opportunity, Date.now()) !== "open") {
                setActionError(
                    "Este anúncio já foi encerrado ou expirou. Feche esta janela para consultar a situação atual.",
                );
                setData({ opportunities: latest, error: "" });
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

            setData({ opportunities: updated, error: "" });
            setNotice(
                nextStatus === "filled"
                    ? "Anúncio marcado como preenchido."
                    : "Anúncio cancelado.",
            );

            dialog.current?.close();
            setPending(null);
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
            <section className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                    Área do anunciante
                </p>

                <h1 className="mt-3 text-3xl font-extrabold tracking-tight">
                    Acesse seus anúncios.
                </h1>

                <p className="mt-4 text-sm leading-7 text-slate-600">
                    Informe o WhatsApp usado na publicação para consultar e gerenciar
                    seus bicos.
                </p>

                <Link href="/acessar" className={`${PRIMARY_BUTTON} mt-6 w-full`}>
                    Acessar com meu telefone
                    <Arrow />
                </Link>

                <Link
                    href="/"
                    className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-slate-600 hover:text-emerald-700"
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
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                        Área do anunciante
                    </p>

                    <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
                        Meus anúncios
                    </h1>

                    <p className="mt-3 text-sm leading-6 text-slate-600">
                        Acompanhe seus bicos e avise quando encontrar alguém.
                    </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
                    <p className="text-xs text-slate-500">Acesso demonstrativo</p>
                    <p className="mt-1 text-sm font-semibold">
                        {formatPhone(session.phone)}
                    </p>

                    <button
                        type="button"
                        onClick={signOut}
                        className="mt-1 min-h-11 cursor-pointer text-sm font-semibold text-slate-500 hover:text-red-700"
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
                        className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"
                    >
                        <p className="text-xs font-medium text-slate-500 sm:text-sm">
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
                            ? "border-emerald-700 bg-emerald-700 text-white"
                            : "border-slate-200 bg-white text-slate-600 hover:border-emerald-300"
                            }`}
                    >
                        {item.label}
                        <span className="ml-2 opacity-70">
                            {countByStatus(item.value)}
                        </span>
                    </button>
                ))}
            </div>

            <p role="status" className="mt-4 text-sm leading-6 text-emerald-800">
                {notice}
            </p>

            {data.error ? (
                <div
                    role="alert"
                    className="mt-4 rounded-xl border border-red-200 bg-red-50 p-5 text-sm leading-6 text-red-800"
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
                <section className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
                    <h2 className="text-xl font-bold">
                        {myOpportunities.length === 0
                            ? "Seu primeiro bico começa aqui."
                            : "Nenhum anúncio com esse filtro."}
                    </h2>

                    <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-slate-500">
                        {myOpportunities.length === 0
                            ? "Ainda não há anúncios locais para esse telefone. Publique um bico usando o mesmo número deste acesso."
                            : "Escolha outra situação para consultar seus anúncios."}
                    </p>

                    {myOpportunities.length === 0 ? (
                        <Link href="/publicar" className={`${PRIMARY_BUTTON} mt-6`}>
                            Publicar um bico
                            <Arrow />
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
                                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
                            >
                                <div className="flex flex-wrap items-start justify-between gap-4">
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span
                                                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${STATUS_CLASSES[status]}`}
                                            >
                                                {STATUS_LABELS[status]}
                                            </span>

                                            <span className="text-xs text-slate-500">
                                                {opportunity.category}
                                            </span>
                                        </div>

                                        <h2 className="mt-3 text-xl font-bold tracking-tight">
                                            {opportunity.title}
                                        </h2>

                                        <p className="mt-2 text-sm text-slate-500">
                                            {opportunity.neighborhood} · {opportunity.city}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xl font-extrabold text-emerald-800">
                                            {formatCurrency(opportunity.value)}
                                        </p>
                                        <p className="mt-1 text-xs text-slate-500">
                                            {opportunity.unit}
                                        </p>
                                    </div>
                                </div>

                                <p className="mt-4 text-sm leading-6 text-slate-600">
                                    <span className="font-semibold">
                                        {formatDate(opportunity.date)}
                                    </span>
                                    {" · "}
                                    {opportunity.startTime} às {opportunity.endTime}
                                    {endsNextDay ? " do dia seguinte" : ""}
                                </p>

                                {opportunity.description && (
                                    <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-500">
                                        {opportunity.description}
                                    </p>
                                )}

                                {status === "expired" && (
                                    <p className="mt-4 rounded-lg bg-slate-50 p-3 text-xs leading-6 text-slate-600">
                                        O horário de início já passou. Você pode duplicar este
                                        anúncio para uma nova data.
                                    </p>
                                )}

                                <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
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

                                    <button
                                        type="button"
                                        onClick={() => openAction("duplicate", opportunity)}
                                        className={SECONDARY_BUTTON}
                                    >
                                        Duplicar
                                    </button>

                                    {isOpen && (
                                        <button
                                            type="button"
                                            onClick={() => openAction("cancelled", opportunity)}
                                            className="min-h-11 cursor-pointer rounded-xl px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 sm:ml-auto"
                                        >
                                            Cancelar anúncio
                                        </button>
                                    )}

                                    <button
                                        type="button"
                                        onClick={() => openAction("delete", opportunity)}
                                        aria-label={`Excluir anúncio: ${opportunity.title}`}
                                        className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 transition hover:border-red-300 hover:bg-red-50"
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

            <dialog
                ref={dialog}
                aria-labelledby="action-title"
                aria-describedby="action-description"
                className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl border-0 bg-white p-6 text-slate-900 shadow-2xl backdrop:bg-slate-950/50 sm:p-7"
            >
                {pending && (
                    <>
                        <h2
                            id="action-title"
                            className="text-2xl font-extrabold tracking-tight"
                        >
                            {ACTION_CONTENT[pending.type].title}
                        </h2>

                        <p className="mt-3 font-semibold">
                            {pending.opportunity.title}
                        </p>

                        <p
                            id="action-description"
                            className={`mt-3 text-sm leading-7 ${pending.type === "delete"
                                    ? "text-red-800"
                                    : "text-slate-600"
                                }`}
                        >
                            {ACTION_CONTENT[pending.type].description}
                        </p>

                        {actionError && (
                            <p
                                role="alert"
                                className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm leading-6 text-red-800"
                            >
                                {actionError}
                            </p>
                        )}

                        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
                            <button
                                type="button"
                                onClick={() => dialog.current?.close()}
                                className={`${SECONDARY_BUTTON} flex-1`}
                            >
                                {pending.type === "delete" ? "Manter anúncio" : "Voltar"}
                            </button>

                            <button
                                type="button"
                                onClick={confirmAction}
                                className={`${pending.type === "delete"
                                        ? DANGER_BUTTON
                                        : PRIMARY_BUTTON
                                    } flex-1`}
                            >
                                {ACTION_CONTENT[pending.type].confirmLabel}
                            </button>
                        </div>
                    </>
                )}
            </dialog>
        </>
    );
}