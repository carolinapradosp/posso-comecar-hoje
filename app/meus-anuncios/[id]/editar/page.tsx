"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
    useEffect,
    useState,
    useSyncExternalStore,
} from "react";
import type { FormEvent } from "react";
import mockData from "../../../../mock/data.json";

type Status = "open" | "filled" | "cancelled" | "expired";
type PaymentUnit = "por hora" | "pela diária" | "pelo serviço";

type Opportunity = {
    id: string;
    title: string;
    category: string;
    date: string;
    startTime: string;
    endTime: string;
    value: number;
    unit: PaymentUnit;
    city: string;
    neighborhood: string;
    description: string;
    advertiser: string;
    whatsapp: string;
    status: Status;
    isDemo: true;
    createdAt: string;
    updatedAt?: string;
};

type FormValues = {
    title: string;
    category: string;
    date: string;
    startTime: string;
    endTime: string;
    value: string;
    unit: PaymentUnit;
    city: string;
    neighborhood: string;
    description: string;
};

type Errors = Partial<Record<keyof FormValues, string>>;

type LoadResult =
    | { kind: "ready"; opportunity: Opportunity; phone: string }
    | { kind: "login" }
    | { kind: "missing" }
    | { kind: "closed" }
    | { kind: "error" };

const SESSION_KEY = "posso-comecar-hoje:advertiser-session";
const OPPORTUNITIES_KEY = "posso-comecar-hoje:local-opportunities";

const UNITS: PaymentUnit[] = [
    "por hora",
    "pela diária",
    "pelo serviço",
];

const PRIMARY_BUTTON =
    "inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50";

const INPUT_CLASS =
    "w-full rounded-xl border bg-white px-4 py-3 text-base text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10 sm:text-sm";

function subscribeToHydration() {
    return () => { };
}

function getClientSnapshot() {
    return true;
}

function getServerSnapshot() {
    return false;
}

function normalizePhone(value: string) {
    return value.replace(/\D/g, "");
}

function getToday() {
    const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/Sao_Paulo",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).formatToParts(new Date());

    const get = (type: string) =>
        parts.find((part) => part.type === type)?.value ?? "";

    return `${get("year")}-${get("month")}-${get("day")}`;
}

function isValidDate(value: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

    const date = new Date(`${value}T12:00:00Z`);

    return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
    );
}

function isValidTime(value: string) {
    return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

function getStartTime(opportunity: Opportunity) {
    return new Date(
        `${opportunity.date}T${opportunity.startTime}:00-03:00`,
    ).getTime();
}

function readSessionPhone() {
    try {
        const saved = sessionStorage.getItem(SESSION_KEY);

        if (!saved) return null;

        const session = JSON.parse(saved);

        if (
            !session ||
            session.isDemo !== true ||
            typeof session.phone !== "string"
        ) {
            return null;
        }

        const phone = normalizePhone(session.phone);

        return /^[1-9]\d{9,10}$/.test(phone) ? phone : null;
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

    return (
        stringFields.every((field) => typeof item[field] === "string") &&
        isValidDate(item.date as string) &&
        isValidTime(item.startTime as string) &&
        isValidTime(item.endTime as string) &&
        typeof item.value === "number" &&
        Number.isFinite(item.value) &&
        item.value > 0 &&
        UNITS.includes(item.unit as PaymentUnit) &&
        ["open", "filled", "cancelled", "expired"].includes(
            item.status as string,
        ) &&
        item.isDemo === true &&
        (item.updatedAt === undefined || typeof item.updatedAt === "string")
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

function loadOpportunity(id: string): LoadResult {
    const phone = readSessionPhone();

    if (!phone) return { kind: "login" };

    try {
        const opportunity = readOpportunities().find(
            (item) =>
                item.id === id &&
                normalizePhone(item.whatsapp) === phone,
        );

        if (!opportunity) return { kind: "missing" };

        if (
            opportunity.status !== "open" ||
            getStartTime(opportunity) <= Date.now()
        ) {
            return { kind: "closed" };
        }

        return {
            kind: "ready",
            opportunity,
            phone,
        };
    } catch {
        return { kind: "error" };
    }
}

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

function FieldError({
    field,
    message,
}: {
    field: string;
    message?: string;
}) {
    if (!message) return null;

    return (
        <p id={`${field}-error`} className="mt-2 text-sm text-red-700">
            {message}
        </p>
    );
}

export default function EditOpportunityPage() {
    const params = useParams<{ id: string }>();

    const hydrated = useSyncExternalStore(
        subscribeToHydration,
        getClientSnapshot,
        getServerSnapshot,
    );

    return (
        <div className="flex min-h-screen flex-col bg-[#f7f8fa] font-sans text-slate-900">
            <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs leading-relaxed text-amber-900">
                <strong>Versão demonstrativa.</strong> As alterações são salvas
                somente neste navegador.
            </div>

            <header className="border-b border-slate-200 bg-white">
                <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-5 sm:px-6">
                    <Link href="/" className="flex items-center gap-2.5">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-white">
                            <Arrow className="h-6 w-6 -rotate-45" />
                        </span>

                        <span className="text-sm font-extrabold leading-tight tracking-tight sm:text-base">
                            Posso Começar
                            <span className="block text-emerald-700">Hoje</span>
                        </span>
                    </Link>

                    <Link
                        href="/meus-anuncios"
                        className="inline-flex min-h-11 items-center text-sm font-semibold text-slate-600 hover:text-emerald-700"
                    >
                        Meus anúncios
                    </Link>
                </div>
            </header>

            <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6">
                {hydrated ? (
                    <EditLoader key={params.id} id={params.id} />
                ) : (
                    <div aria-busy="true">
                        <p role="status" className="text-sm text-slate-600">
                            Carregando anúncio...
                        </p>
                        <div
                            aria-hidden="true"
                            className="mt-6 h-96 animate-pulse rounded-2xl bg-slate-100 motion-reduce:animate-none"
                        />
                    </div>
                )}
            </main>

            <footer className="border-t border-slate-200 bg-white">
                <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 px-4 py-6 sm:px-6">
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
                        <Link href="/privacidade" className="hover:text-emerald-700">
                            Privacidade
                        </Link>
                    </nav>
                </div>
            </footer>
        </div>
    );
}

function EditLoader({ id }: { id: string }) {
    const [result, setResult] = useState(() => loadOpportunity(id));

    if (result.kind === "ready") {
        return (
            <EditForm
                initialOpportunity={result.opportunity}
                phone={result.phone}
            />
        );
    }

    const messages = {
        login: {
            title: "Acesse sua conta para editar.",
            text: "Use o telefone informado na publicação deste anúncio.",
        },
        missing: {
            title: "Anúncio não encontrado.",
            text: "Não encontramos esse anúncio entre os bicos do telefone conectado.",
        },
        closed: {
            title: "Este anúncio já foi encerrado.",
            text: "Somente anúncios abertos podem ser editados. Você pode duplicá-lo em Meus anúncios para escolher uma nova data.",
        },
        error: {
            title: "Não foi possível carregar o anúncio.",
            text: "Os dados deste navegador não puderam ser lidos. Nenhuma alteração foi realizada.",
        },
    };

    const message = messages[result.kind];

    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8">
            <h1 className="text-2xl font-extrabold tracking-tight">
                {message.title}
            </h1>

            <p className="mt-4 text-sm leading-7 text-slate-600">
                {message.text}
            </p>

            {result.kind === "error" && (
                <button
                    type="button"
                    onClick={() => setResult(loadOpportunity(id))}
                    className={`${PRIMARY_BUTTON} mt-6`}
                >
                    Tentar novamente
                </button>
            )}

            <Link
                href={result.kind === "login" ? "/acessar" : "/meus-anuncios"}
                className="mt-5 flex min-h-11 items-center justify-center text-sm font-semibold text-emerald-700 hover:underline"
            >
                {result.kind === "login" ? "Acessar com meu telefone" : "Meus anúncios"}
            </Link>
        </section>
    );
}

function EditForm({
    initialOpportunity,
    phone,
}: {
    initialOpportunity: Opportunity;
    phone: string;
}) {
    const router = useRouter();

    const [form, setForm] = useState<FormValues>(() => ({
        title: initialOpportunity.title,
        category: initialOpportunity.category,
        date: initialOpportunity.date,
        startTime: initialOpportunity.startTime,
        endTime: initialOpportunity.endTime,
        value: String(initialOpportunity.value),
        unit: initialOpportunity.unit,
        city: initialOpportunity.city,
        neighborhood: initialOpportunity.neighborhood,
        description: initialOpportunity.description,
    }));

    const [errors, setErrors] = useState<Errors>({});
    const [saveError, setSaveError] = useState("");
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [now, setNow] = useState(() => Date.now());
    const [today] = useState(getToday);

    useEffect(() => {
        const interval = window.setInterval(() => {
            setNow(Date.now());
        }, 1000);

        return () => window.clearInterval(interval);
    }, []);

    const expired = getStartTime(initialOpportunity) <= now;

    const endsNextDay =
        isValidTime(form.startTime) &&
        isValidTime(form.endTime) &&
        form.endTime < form.startTime;

    function updateField<K extends keyof FormValues>(
        field: K,
        value: FormValues[K],
    ) {
        setForm((current) => ({ ...current, [field]: value }));
        setErrors((current) => ({ ...current, [field]: undefined }));
        setSaveError("");
    }

    function fieldProps(field: keyof FormValues) {
        return {
            id: field,
            "aria-invalid": Boolean(errors[field]),
            "aria-describedby": errors[field] ? `${field}-error` : undefined,
            className: `${INPUT_CLASS} ${errors[field] ? "border-red-400" : "border-slate-200"
                }`,
        };
    }

    function validate(): Errors {
        const next: Errors = {};

        if (!form.title.trim()) {
            next.title = "Informe o que você precisa.";
        } else if (form.title.trim().length > 100) {
            next.title = "Use até 100 caracteres.";
        }

        if (form.category && !mockData.categories.includes(form.category)) {
            next.category = "Selecione uma categoria válida.";
        }

        if (!isValidDate(form.date)) {
            next.date = "Escolha uma data válida.";
        } else if (form.date < getToday()) {
            next.date = "Escolha hoje ou uma data futura.";
        }

        if (!isValidTime(form.startTime)) {
            next.startTime = "Informe o horário de início.";
        }

        if (!isValidTime(form.endTime)) {
            next.endTime = "Informe o horário de término.";
        }

        if (
            isValidTime(form.startTime) &&
            isValidTime(form.endTime) &&
            form.startTime === form.endTime
        ) {
            next.endTime = "O término deve ser diferente do início.";
        }

        if (
            !next.date &&
            !next.startTime &&
            new Date(`${form.date}T${form.startTime}:00-03:00`).getTime() <=
            Date.now()
        ) {
            next.startTime = "Escolha um horário de início que ainda não passou.";
        }

        const value = Number(form.value);

        if (!form.value || !Number.isFinite(value) || value <= 0) {
            next.value = "Informe um valor maior que zero.";
        } else if (
            Math.abs(value * 100 - Math.round(value * 100)) > 0.000001
        ) {
            next.value = "Use no máximo duas casas decimais.";
        }

        if (!UNITS.includes(form.unit)) {
            next.unit = "Selecione uma unidade de pagamento.";
        }

        if (!mockData.cities.includes(form.city)) {
            next.city = "Selecione a cidade.";
        }

        if (!form.neighborhood.trim()) {
            next.neighborhood = "Informe o bairro.";
        } else if (form.neighborhood.trim().length > 100) {
            next.neighborhood = "Use até 100 caracteres.";
        }

        if (form.description.length > 2000) {
            next.description = "Use até 2.000 caracteres.";
        }

        return next;
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (saving || saved) return;

        setSaveError("");

        const nextErrors = validate();
        setErrors(nextErrors);

        const firstError = Object.keys(nextErrors)[0];

        if (firstError) {
            document.getElementById(firstError)?.focus();
            return;
        }

        setSaving(true);

        try {
            const currentPhone = readSessionPhone();

            if (!currentPhone || currentPhone !== phone) {
                setSaveError(
                    "Seu acesso mudou ou foi encerrado. Acesse novamente com o telefone deste anúncio.",
                );
                return;
            }

            // Relê a lista antes de salvar para preservar os demais anúncios.
            const latest = readOpportunities();

            const current = latest.find(
                (item) =>
                    item.id === initialOpportunity.id &&
                    normalizePhone(item.whatsapp) === currentPhone,
            );

            if (!current) {
                setSaveError("Este anúncio não está mais disponível nesta conta.");
                return;
            }

            if (
                current.status !== "open" ||
                getStartTime(current) <= Date.now()
            ) {
                setSaveError(
                    "Este anúncio foi encerrado ou expirou e não pode mais ser editado.",
                );
                return;
            }

            // Evita sobrescrever uma edição feita em outra aba.
            if (
                JSON.stringify(current) !== JSON.stringify(initialOpportunity)
            ) {
                setSaveError(
                    "Este anúncio foi alterado em outra aba. Copie os ajustes que deseja manter e recarregue a página para ver a versão atual.",
                );
                return;
            }

            const updated: Opportunity = {
                ...current,
                title: form.title.trim(),
                category: form.category || "Serviços gerais",
                date: form.date,
                startTime: form.startTime,
                endTime: form.endTime,
                value: Number(form.value),
                unit: form.unit,
                city: form.city,
                neighborhood: form.neighborhood.trim(),
                description: form.description.trim(),
                updatedAt: new Date().toISOString(),
            };

            localStorage.setItem(
                OPPORTUNITIES_KEY,
                JSON.stringify(
                    latest.map((item) => (item.id === updated.id ? updated : item)),
                ),
            );

            setSaved(true);
        } catch {
            setSaveError(
                "Não foi possível salvar as alterações. Seus ajustes continuam no formulário. Tente novamente.",
            );
        } finally {
            setSaving(false);
        }
    }

    if (saved) {
        return (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8">
                <span
                    aria-hidden="true"
                    className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-3xl text-emerald-700"
                >
                    ✓
                </span>

                <h1 className="mt-5 text-2xl font-extrabold tracking-tight">
                    Alterações salvas!
                </h1>

                <p role="status" className="mt-3 text-sm leading-7 text-slate-600">
                    O anúncio “{form.title.trim()}” foi atualizado neste navegador.
                </p>

                <button
                    type="button"
                    onClick={() => router.push("/meus-anuncios")}
                    className={`${PRIMARY_BUTTON} mt-6 w-full sm:w-auto`}
                >
                    Voltar para meus anúncios
                    <Arrow />
                </button>
            </section>
        );
    }

    return (
        <>
            <Link
                href="/meus-anuncios"
                className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-600 hover:text-emerald-700"
            >
                <Arrow className="h-4 w-4 rotate-180" />
                Voltar para meus anúncios
            </Link>

            <div className="mb-7 mt-5">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                    Gerenciar bico
                </p>

                <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                    Editar anúncio
                </h1>

                <p className="mt-3 text-sm leading-7 text-slate-600">
                    Atualize as informações e salve quando terminar.
                </p>
            </div>

            {expired && (
                <p
                    role="alert"
                    className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-amber-950"
                >
                    O horário de início deste anúncio passou enquanto a página estava
                    aberta. Volte para Meus anúncios e use “Duplicar” para criar um
                    novo bico.
                </p>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <fieldset
                    disabled={saving || expired}
                    className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm disabled:opacity-60 sm:p-7"
                >
                    <legend className="sr-only">Dados do anúncio</legend>

                    <h2 className="text-lg font-bold">Sobre o trabalho</h2>

                    <div className="mt-6">
                        <label htmlFor="title" className="mb-2 block text-sm font-semibold">
                            O que você precisa?
                        </label>
                        <input
                            {...fieldProps("title")}
                            type="text"
                            required
                            maxLength={100}
                            value={form.title}
                            onChange={(event) => updateField("title", event.target.value)}
                        />
                        <FieldError field="title" message={errors.title} />
                    </div>

                    <div className="mt-5">
                        <label
                            htmlFor="category"
                            className="mb-2 block text-sm font-semibold"
                        >
                            Categoria{" "}
                            <span className="font-normal text-slate-500">(opcional)</span>
                        </label>

                        <select
                            {...fieldProps("category")}
                            value={form.category}
                            onChange={(event) =>
                                updateField("category", event.target.value)
                            }
                        >
                            <option value="">Selecione uma categoria</option>
                            {mockData.categories.map((category) => (
                                <option key={category} value={category}>
                                    {category}
                                </option>
                            ))}
                        </select>
                        <FieldError field="category" message={errors.category} />
                    </div>

                    <div className="mt-6 border-t border-slate-100 pt-6">
                        <h3 className="text-sm font-semibold">Quando será?</h3>

                        <label
                            htmlFor="date"
                            className="mb-2 mt-4 block text-sm text-slate-600"
                        >
                            Data do bico
                        </label>

                        <input
                            {...fieldProps("date")}
                            type="date"
                            required
                            min={today}
                            value={form.date}
                            onChange={(event) => updateField("date", event.target.value)}
                        />
                        <FieldError field="date" message={errors.date} />

                        <div className="mt-5 grid grid-cols-2 gap-4">
                            <div>
                                <label
                                    htmlFor="startTime"
                                    className="mb-2 block text-sm font-semibold"
                                >
                                    Início
                                </label>
                                <input
                                    {...fieldProps("startTime")}
                                    type="time"
                                    required
                                    value={form.startTime}
                                    onChange={(event) =>
                                        updateField("startTime", event.target.value)
                                    }
                                />
                                <FieldError field="startTime" message={errors.startTime} />
                            </div>

                            <div>
                                <label
                                    htmlFor="endTime"
                                    className="mb-2 block text-sm font-semibold"
                                >
                                    Término
                                </label>
                                <input
                                    {...fieldProps("endTime")}
                                    type="time"
                                    required
                                    value={form.endTime}
                                    onChange={(event) =>
                                        updateField("endTime", event.target.value)
                                    }
                                />
                                <FieldError field="endTime" message={errors.endTime} />
                            </div>
                        </div>

                        {endsNextDay && (
                            <p className="mt-3 rounded-lg bg-emerald-50 p-3 text-sm leading-6 text-emerald-800">
                                O término será às {form.endTime} do dia seguinte.
                            </p>
                        )}
                    </div>

                    <div className="mt-6 border-t border-slate-100 pt-6">
                        <h3 className="text-sm font-semibold">Quanto vai pagar?</h3>

                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                            <div>
                                <label
                                    htmlFor="value"
                                    className="mb-2 block text-sm text-slate-600"
                                >
                                    Valor em reais
                                </label>

                                <div className="relative">
                                    <span className="pointer-events-none absolute left-4 top-3 text-sm text-slate-500">
                                        R$
                                    </span>
                                    <input
                                        {...fieldProps("value")}
                                        className={`${fieldProps("value").className} pl-11`}
                                        type="number"
                                        inputMode="decimal"
                                        min="0.01"
                                        step="0.01"
                                        required
                                        value={form.value}
                                        onChange={(event) =>
                                            updateField("value", event.target.value)
                                        }
                                    />
                                </div>
                                <FieldError field="value" message={errors.value} />
                            </div>

                            <div>
                                <label
                                    htmlFor="unit"
                                    className="mb-2 block text-sm text-slate-600"
                                >
                                    Esse valor é
                                </label>
                                <select
                                    {...fieldProps("unit")}
                                    value={form.unit}
                                    onChange={(event) =>
                                        updateField("unit", event.target.value as PaymentUnit)
                                    }
                                >
                                    <option value="pelo serviço">Pelo serviço</option>
                                    <option value="pela diária">Pela diária</option>
                                    <option value="por hora">Por hora</option>
                                </select>
                                <FieldError field="unit" message={errors.unit} />
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 border-t border-slate-100 pt-6">
                        <h3 className="text-sm font-semibold">Onde será?</h3>

                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                            <div>
                                <label
                                    htmlFor="city"
                                    className="mb-2 block text-sm text-slate-600"
                                >
                                    Cidade
                                </label>
                                <select
                                    {...fieldProps("city")}
                                    required
                                    value={form.city}
                                    onChange={(event) => updateField("city", event.target.value)}
                                >
                                    <option value="">Selecione a cidade</option>
                                    {mockData.cities.map((city) => (
                                        <option key={city} value={city}>
                                            {city}
                                        </option>
                                    ))}
                                </select>
                                <FieldError field="city" message={errors.city} />
                            </div>

                            <div>
                                <label
                                    htmlFor="neighborhood"
                                    className="mb-2 block text-sm text-slate-600"
                                >
                                    Bairro
                                </label>
                                <input
                                    {...fieldProps("neighborhood")}
                                    type="text"
                                    required
                                    maxLength={100}
                                    value={form.neighborhood}
                                    onChange={(event) =>
                                        updateField("neighborhood", event.target.value)
                                    }
                                />
                                <FieldError
                                    field="neighborhood"
                                    message={errors.neighborhood}
                                />
                            </div>
                        </div>

                        <p className="mt-3 text-xs leading-6 text-slate-500">
                            Combine o endereço exato diretamente com a pessoa escolhida.
                        </p>
                    </div>

                    <div className="mt-6">
                        <label
                            htmlFor="description"
                            className="mb-2 block text-sm font-semibold"
                        >
                            Detalhes adicionais{" "}
                            <span className="font-normal text-slate-500">(opcional)</span>
                        </label>

                        <textarea
                            {...fieldProps("description")}
                            rows={5}
                            maxLength={2000}
                            value={form.description}
                            onChange={(event) =>
                                updateField("description", event.target.value)
                            }
                            placeholder="Atividades, experiência necessária, alimentação..."
                        />
                        <FieldError field="description" message={errors.description} />
                    </div>
                </fieldset>

                <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
                    <h2 className="text-lg font-bold">Anunciante</h2>
                    <p className="mt-3 text-sm font-semibold">
                        {initialOpportunity.advertiser}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-500">
                        O contato permanece vinculado ao telefone usado na publicação.
                    </p>
                </section>

                {Object.values(errors).some(Boolean) && (
                    <p role="alert" className="text-sm font-medium text-red-700">
                        Confira os campos destacados antes de salvar.
                    </p>
                )}

                {saveError && (
                    <p
                        role="alert"
                        className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-7 text-red-800"
                    >
                        {saveError}
                    </p>
                )}

                <div className="flex flex-col-reverse gap-3 pb-5 sm:flex-row sm:justify-end">
                    <Link
                        href="/meus-anuncios"
                        className="inline-flex min-h-12 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                    >
                        Voltar sem salvar
                    </Link>

                    <button
                        type="submit"
                        disabled={saving || expired}
                        className={PRIMARY_BUTTON}
                    >
                        {saving ? "Salvando..." : "Salvar alterações"}
                        <Arrow />
                    </button>
                </div>
            </form>
        </>
    );
}