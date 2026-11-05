"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    useEffect,
    useState,
    useSyncExternalStore,
} from "react";
import type { FormEvent } from "react";
import mockData from "../../mock/data.json";

type PaymentUnit = "por hora" | "pela diária" | "pelo serviço";
type DateOption = "today" | "tomorrow" | "custom";

type Draft = {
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
    advertiser: string;
    whatsapp: string;
};

type Errors = Partial<Record<keyof Draft, string>>;

const DRAFT_STORAGE_KEY = "posso-comecar-hoje:publication-draft";

const EMPTY_DRAFT: Draft = {
    title: "",
    category: "",
    date: "",
    startTime: "",
    endTime: "",
    value: "",
    unit: "pelo serviço",
    city: "",
    neighborhood: "",
    description: "",
    advertiser: "",
    whatsapp: "",
};

const PAYMENT_UNITS: PaymentUnit[] = [
    "por hora",
    "pela diária",
    "pelo serviço",
];

const INPUT_CLASS =
    "w-full rounded-xl border bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10";

const BUTTON_CLASS =
    "inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700";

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

function addDays(date: string, days: number) {
    const result = new Date(`${date}T12:00:00Z`);

    result.setUTCDate(result.getUTCDate() + days);

    return result.toISOString().slice(0, 10);
}

function isValidDate(value: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

    const parsed = new Date(`${value}T12:00:00Z`);

    return (
        !Number.isNaN(parsed.getTime()) &&
        parsed.toISOString().slice(0, 10) === value
    );
}

function isValidTime(value: string) {
    return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

function formatPhone(value: string) {
    const digits = value.replace(/\D/g, "").slice(0, 11);

    if (!digits) return "";
    if (digits.length <= 2) return `(${digits}`;
    if (digits.length <= 6) {
        return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    }

    const split = digits.length > 10 ? 7 : 6;

    return `(${digits.slice(0, 2)}) ${digits.slice(2, split)}-${digits.slice(split)}`;
}

function readDraft(): Draft {
    const initial = {
        ...EMPTY_DRAFT,
        date: getToday(),
    };

    try {
        const saved = localStorage.getItem(DRAFT_STORAGE_KEY);

        if (!saved) return initial;

        const parsed: unknown = JSON.parse(saved);

        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
            return initial;
        }

        const data = parsed as Record<string, unknown>;

        const stringValue = (key: keyof Draft) =>
            typeof data[key] === "string" ? data[key] : "";

        const unit = PAYMENT_UNITS.find((item) => item === data.unit);

        return {
            title: stringValue("title"),
            category: mockData.categories.includes(stringValue("category"))
                ? stringValue("category")
                : "",
            date: isValidDate(stringValue("date"))
                ? stringValue("date")
                : initial.date,
            startTime: stringValue("startTime"),
            endTime: stringValue("endTime"),
            value: stringValue("value"),
            unit: unit ?? "pelo serviço",
            city: mockData.cities.includes(stringValue("city"))
                ? stringValue("city")
                : "",
            neighborhood: stringValue("neighborhood"),
            description: stringValue("description"),
            advertiser: stringValue("advertiser"),
            whatsapp: formatPhone(stringValue("whatsapp")),
        };
    } catch {
        return initial;
    }
}

function subscribeToHydration() {
    return () => { };
}

function getClientSnapshot() {
    return true;
}

function getServerSnapshot() {
    return false;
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
    id,
    message,
}: {
    id: string;
    message?: string;
}) {
    if (!message) return null;

    return (
        <p id={id} className="mt-2 text-sm text-red-700">
            {message}
        </p>
    );
}

export default function PublishPage() {
    const hydrated = useSyncExternalStore(
        subscribeToHydration,
        getClientSnapshot,
        getServerSnapshot,
    );

    return (
        <div className="min-h-screen bg-[#f7f8fa] font-sans text-slate-900">
            <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs leading-relaxed text-amber-900">
                <strong>Versão demonstrativa.</strong> Nenhum anúncio será publicado
                e nenhum código será enviado nesta etapa.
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

            {hydrated ? (
                <PublishForm />
            ) : (
                <main
                    aria-busy="true"
                    className="mx-auto max-w-3xl px-4 py-12 sm:px-6"
                >
                    <p role="status" className="text-sm text-slate-600">
                        Carregando formulário...
                    </p>

                    <div
                        aria-hidden="true"
                        className="mt-6 h-96 animate-pulse rounded-2xl bg-slate-100 motion-reduce:animate-none"
                    />
                </main>
            )}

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
                        <Link href="/privacidade" className="hover:text-emerald-700">
                            Privacidade
                        </Link>
                    </nav>
                </div>
            </footer>
        </div>
    );
}

function PublishForm() {
    const router = useRouter();

    const [draft, setDraft] = useState<Draft>(readDraft);
    const [errors, setErrors] = useState<Errors>({});
    const [storageError, setStorageError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const [dates] = useState(() => {
        const today = getToday();

        return {
            today,
            tomorrow: addDays(today, 1),
        };
    });

    const [dateOption, setDateOption] = useState<DateOption>(() => {
        if (draft.date === dates.today) return "today";
        if (draft.date === dates.tomorrow) return "tomorrow";
        return "custom";
    });

    useEffect(() => {
        try {
            localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
        } catch {
            // No envio, uma falha de armazenamento será exibida ao usuário.
        }
    }, [draft]);

    function updateField<K extends keyof Draft>(key: K, value: Draft[K]) {
        setDraft((current) => ({
            ...current,
            [key]: value,
        }));

        setErrors((current) => ({
            ...current,
            [key]: undefined,
        }));

        setStorageError("");
    }

    function selectDate(option: DateOption) {
        setDateOption(option);

        if (option === "today") {
            updateField("date", getToday());
        }

        if (option === "tomorrow") {
            updateField("date", addDays(getToday(), 1));
        }
    }

    function fieldClass(key: keyof Draft) {
        return `${INPUT_CLASS} ${errors[key] ? "border-red-400" : "border-slate-200"
            }`;
    }

    const endsNextDay =
        isValidTime(draft.startTime) &&
        isValidTime(draft.endTime) &&
        draft.endTime < draft.startTime;

    function validate(): Errors {
        const nextErrors: Errors = {};
        const today = getToday();

        if (!draft.title.trim()) {
            nextErrors.title = "Informe o que você precisa.";
        } else if (draft.title.trim().length > 100) {
            nextErrors.title = "Use até 100 caracteres.";
        }

        if (!isValidDate(draft.date)) {
            nextErrors.date = "Escolha uma data válida.";
        } else if (draft.date < today) {
            nextErrors.date = "Escolha hoje ou uma data futura.";
        }

        if (!isValidTime(draft.startTime)) {
            nextErrors.startTime = "Informe o horário de início.";
        }

        if (!isValidTime(draft.endTime)) {
            nextErrors.endTime = "Informe o horário de término.";
        }

        if (
            isValidTime(draft.startTime) &&
            isValidTime(draft.endTime) &&
            draft.startTime === draft.endTime
        ) {
            nextErrors.endTime = "O término deve ser diferente do início.";
        }

        if (
            !nextErrors.date &&
            !nextErrors.startTime &&
            new Date(`${draft.date}T${draft.startTime}:00-03:00`).getTime() <=
            Date.now()
        ) {
            nextErrors.startTime = "Escolha um horário de início que ainda não passou.";
        }

        const amount = Number(draft.value);

        if (!draft.value || !Number.isFinite(amount) || amount <= 0) {
            nextErrors.value = "Informe um valor maior que zero.";
        } else if (
            Math.abs(amount * 100 - Math.round(amount * 100)) > 0.000001
        ) {
            nextErrors.value = "Use no máximo duas casas decimais.";
        }

        if (!mockData.cities.includes(draft.city)) {
            nextErrors.city = "Selecione a cidade.";
        }

        if (!draft.neighborhood.trim()) {
            nextErrors.neighborhood = "Informe o bairro.";
        }

        if (!draft.advertiser.trim()) {
            nextErrors.advertiser = "Informe seu nome ou o nome do estabelecimento.";
        }

        const phone = draft.whatsapp.replace(/\D/g, "");

        if (
            !/^[1-9]\d{9,10}$/.test(phone) ||
            /^(\d)\1+$/.test(phone)
        ) {
            nextErrors.whatsapp = "Informe um telefone com DDD, usando 10 ou 11 dígitos.";
        }

        return nextErrors;
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (submitting) return;

        const nextErrors = validate();

        setErrors(nextErrors);
        setStorageError("");

        const firstError = Object.keys(nextErrors)[0] as
            | keyof Draft
            | undefined;

        if (firstError) {
            document.getElementById(firstError)?.focus();
            return;
        }

        const cleanedDraft: Draft = {
            ...draft,
            title: draft.title.trim(),
            neighborhood: draft.neighborhood.trim(),
            description: draft.description.trim(),
            advertiser: draft.advertiser.trim(),
        };

        try {
            localStorage.setItem(
                DRAFT_STORAGE_KEY,
                JSON.stringify(cleanedDraft),
            );
        } catch {
            setStorageError(
                "Não foi possível guardar o rascunho neste navegador. Seus dados continuam no formulário. Habilite o armazenamento local para continuar.",
            );
            return;
        }

        setSubmitting(true);

        // A próxima tela lerá o rascunho pela mesma chave.
        // Nenhum anúncio é publicado neste momento.
        router.push("/verificar-telefone?origem=publicar");
    }

    return (
        <main className="mx-auto max-w-3xl px-4 pb-14 pt-6 sm:px-6 sm:pt-8">
            <Link
                href="/"
                className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-600 hover:text-emerald-700"
            >
                <Arrow className="h-4 w-4 rotate-180" />
                Voltar para os bicos
            </Link>

            <div className="mb-7 mt-5">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">
                    Precisa de uma mão?
                </p>

                <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                    Publique seu bico.
                </h1>

                <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">
                    Conte o que precisa, quando e quanto vai pagar. Os interessados
                    poderão falar com você pelo WhatsApp.
                </p>
            </div>

            <ol
                aria-label="Etapas da publicação"
                className="mb-6 grid grid-cols-2 gap-3"
            >
                <li
                    aria-current="step"
                    className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-800"
                >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-xs text-white">
                        1
                    </span>
                    Detalhes do bico
                </li>

                <li className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 text-sm font-medium text-slate-500">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs">
                        2
                    </span>
                    Verificar telefone
                </li>
            </ol>

            <form
                onSubmit={handleSubmit}
                noValidate
                className="space-y-5"
            >
                <section
                    aria-labelledby="details-title"
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
                >
                    <h2 id="details-title" className="text-lg font-bold">
                        Sobre o trabalho
                    </h2>

                    <p className="mt-1 text-sm leading-6 text-slate-500">
                        Os campos opcionais estão identificados.
                    </p>

                    <div className="mt-6">
                        <label htmlFor="title" className="mb-2 block text-sm font-semibold">
                            O que você precisa?
                        </label>

                        <input
                            id="title"
                            type="text"
                            required
                            maxLength={100}
                            value={draft.title}
                            onChange={(event) => updateField("title", event.target.value)}
                            placeholder="Ex.: Preciso de alguém para atender no bar"
                            aria-invalid={Boolean(errors.title)}
                            aria-describedby={errors.title ? "title-error" : undefined}
                            className={fieldClass("title")}
                        />

                        <FieldError id="title-error" message={errors.title} />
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
                            id="category"
                            value={draft.category}
                            onChange={(event) =>
                                updateField("category", event.target.value)
                            }
                            className={fieldClass("category")}
                        >
                            <option value="">Selecione uma categoria</option>

                            {mockData.categories.map((category) => (
                                <option key={category} value={category}>
                                    {category}
                                </option>
                            ))}
                        </select>
                    </div>

                    <fieldset className="mt-6">
                        <legend className="mb-3 text-sm font-semibold">
                            Quando?
                        </legend>

                        <div className="flex flex-wrap gap-2">
                            {(
                                [
                                    ["today", "Hoje"],
                                    ["tomorrow", "Amanhã"],
                                    ["custom", "Escolher data"],
                                ] as const
                            ).map(([value, label]) => (
                                <button
                                    key={value}
                                    type="button"
                                    aria-pressed={dateOption === value}
                                    onClick={() => selectDate(value)}
                                    className={`min-h-11 cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold transition ${dateOption === value
                                            ? "border-emerald-700 bg-emerald-700 text-white"
                                            : "border-slate-200 text-slate-600 hover:border-emerald-300 hover:bg-emerald-50"
                                        }`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>

                        <label
                            htmlFor="date"
                            className="mb-2 mt-4 block text-sm font-medium text-slate-600"
                        >
                            Data do bico
                        </label>

                        <input
                            id="date"
                            type="date"
                            required
                            min={dates.today}
                            value={draft.date}
                            onChange={(event) => {
                                setDateOption("custom");
                                updateField("date", event.target.value);
                            }}
                            aria-invalid={Boolean(errors.date)}
                            aria-describedby={errors.date ? "date-error" : undefined}
                            className={fieldClass("date")}
                        />

                        <FieldError id="date-error" message={errors.date} />
                    </fieldset>

                    <div className="mt-5 grid grid-cols-2 gap-4">
                        <div>
                            <label
                                htmlFor="startTime"
                                className="mb-2 block text-sm font-semibold"
                            >
                                Início
                            </label>

                            <input
                                id="startTime"
                                type="time"
                                required
                                value={draft.startTime}
                                onChange={(event) =>
                                    updateField("startTime", event.target.value)
                                }
                                aria-invalid={Boolean(errors.startTime)}
                                aria-describedby={
                                    errors.startTime ? "startTime-error" : undefined
                                }
                                className={fieldClass("startTime")}
                            />

                            <FieldError
                                id="startTime-error"
                                message={errors.startTime}
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="endTime"
                                className="mb-2 block text-sm font-semibold"
                            >
                                Término
                            </label>

                            <input
                                id="endTime"
                                type="time"
                                required
                                value={draft.endTime}
                                onChange={(event) =>
                                    updateField("endTime", event.target.value)
                                }
                                aria-invalid={Boolean(errors.endTime)}
                                aria-describedby={
                                    errors.endTime ? "endTime-error" : undefined
                                }
                                className={fieldClass("endTime")}
                            />

                            <FieldError id="endTime-error" message={errors.endTime} />
                        </div>
                    </div>

                    {endsNextDay && (
                        <p className="mt-3 rounded-lg bg-emerald-50 p-3 text-sm leading-6 text-emerald-800">
                            O término será às {draft.endTime} do dia seguinte.
                        </p>
                    )}

                    <div className="mt-6 border-t border-slate-100 pt-6">
                        <h3 className="text-sm font-semibold">Quanto vai pagar?</h3>

                        <div className="mt-3 grid gap-4 sm:grid-cols-2">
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
                                        id="value"
                                        type="number"
                                        inputMode="decimal"
                                        required
                                        min="0.01"
                                        step="0.01"
                                        value={draft.value}
                                        onChange={(event) =>
                                            updateField("value", event.target.value)
                                        }
                                        placeholder="120,00"
                                        aria-invalid={Boolean(errors.value)}
                                        aria-describedby={errors.value ? "value-error" : undefined}
                                        className={`${fieldClass("value")} pl-11`}
                                    />
                                </div>

                                <FieldError id="value-error" message={errors.value} />
                            </div>

                            <div>
                                <label
                                    htmlFor="unit"
                                    className="mb-2 block text-sm text-slate-600"
                                >
                                    Esse valor é
                                </label>

                                <select
                                    id="unit"
                                    value={draft.unit}
                                    onChange={(event) =>
                                        updateField("unit", event.target.value as PaymentUnit)
                                    }
                                    className={fieldClass("unit")}
                                >
                                    <option value="pelo serviço">Pelo serviço</option>
                                    <option value="pela diária">Pela diária</option>
                                    <option value="por hora">Por hora</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 border-t border-slate-100 pt-6">
                        <h3 className="text-sm font-semibold">Onde será?</h3>

                        <div className="mt-3 grid gap-4 sm:grid-cols-2">
                            <div>
                                <label
                                    htmlFor="city"
                                    className="mb-2 block text-sm text-slate-600"
                                >
                                    Cidade
                                </label>

                                <select
                                    id="city"
                                    required
                                    value={draft.city}
                                    onChange={(event) =>
                                        updateField("city", event.target.value)
                                    }
                                    aria-invalid={Boolean(errors.city)}
                                    aria-describedby={errors.city ? "city-error" : undefined}
                                    className={fieldClass("city")}
                                >
                                    <option value="">Selecione a cidade</option>

                                    {mockData.cities.map((city) => (
                                        <option key={city} value={city}>
                                            {city}
                                        </option>
                                    ))}
                                </select>

                                <FieldError id="city-error" message={errors.city} />
                            </div>

                            <div>
                                <label
                                    htmlFor="neighborhood"
                                    className="mb-2 block text-sm text-slate-600"
                                >
                                    Bairro
                                </label>

                                <input
                                    id="neighborhood"
                                    type="text"
                                    required
                                    maxLength={100}
                                    value={draft.neighborhood}
                                    onChange={(event) =>
                                        updateField("neighborhood", event.target.value)
                                    }
                                    placeholder="Ex.: Centro"
                                    aria-invalid={Boolean(errors.neighborhood)}
                                    aria-describedby={
                                        errors.neighborhood ? "neighborhood-error" : undefined
                                    }
                                    className={fieldClass("neighborhood")}
                                />

                                <FieldError
                                    id="neighborhood-error"
                                    message={errors.neighborhood}
                                />
                            </div>
                        </div>

                        <p className="mt-3 text-xs leading-6 text-slate-500">
                            Não informe o endereço completo. Combine o local exato pelo
                            WhatsApp com a pessoa escolhida.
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
                            id="description"
                            rows={5}
                            maxLength={2000}
                            value={draft.description}
                            onChange={(event) =>
                                updateField("description", event.target.value)
                            }
                            placeholder="Conte um pouco mais sobre as atividades..."
                            aria-describedby="description-help"
                            className={`${fieldClass("description")} resize-y`}
                        />

                        <p
                            id="description-help"
                            className="mt-2 text-xs leading-6 text-slate-500"
                        >
                            Você pode mencionar experiência necessária, alimentação e quando
                            o pagamento será feito.
                        </p>
                    </div>
                </section>

                <section
                    aria-labelledby="contact-title"
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
                >
                    <h2 id="contact-title" className="text-lg font-bold">
                        Como podem falar com você?
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-slate-500">
                        Pode ser em seu nome ou no nome do seu estabelecimento.
                    </p>

                    <div className="mt-5">
                        <label
                            htmlFor="advertiser"
                            className="mb-2 block text-sm font-semibold"
                        >
                            Nome da pessoa ou estabelecimento
                        </label>

                        <input
                            id="advertiser"
                            type="text"
                            required
                            maxLength={100}
                            value={draft.advertiser}
                            onChange={(event) =>
                                updateField("advertiser", event.target.value)
                            }
                            placeholder="Ex.: João ou Bar do João"
                            aria-invalid={Boolean(errors.advertiser)}
                            aria-describedby={
                                errors.advertiser
                                    ? "advertiser-help advertiser-error"
                                    : "advertiser-help"
                            }
                            className={fieldClass("advertiser")}
                        />

                        <p
                            id="advertiser-help"
                            className="mt-2 text-xs text-slate-500"
                        >
                            Esse nome aparecerá publicamente no anúncio.
                        </p>

                        <FieldError
                            id="advertiser-error"
                            message={errors.advertiser}
                        />
                    </div>

                    <div className="mt-5">
                        <label
                            htmlFor="whatsapp"
                            className="mb-2 block text-sm font-semibold"
                        >
                            WhatsApp com DDD
                        </label>

                        <input
                            id="whatsapp"
                            type="tel"
                            inputMode="tel"
                            autoComplete="tel-national"
                            required
                            value={draft.whatsapp}
                            onChange={(event) =>
                                updateField("whatsapp", formatPhone(event.target.value))
                            }
                            placeholder="(11) 99999-9999"
                            aria-invalid={Boolean(errors.whatsapp)}
                            aria-describedby={
                                errors.whatsapp
                                    ? "whatsapp-help whatsapp-error"
                                    : "whatsapp-help"
                            }
                            className={fieldClass("whatsapp")}
                        />

                        <p
                            id="whatsapp-help"
                            className="mt-2 text-xs leading-6 text-slate-500"
                        >
                            No anúncio publicado, esse contato será disponibilizado aos
                            interessados. Antes da publicação, será necessário verificar
                            o telefone.
                        </p>

                        <FieldError id="whatsapp-error" message={errors.whatsapp} />
                    </div>
                </section>

                <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 p-4">
                    <p className="text-sm leading-6 text-emerald-900">
                        <strong>Você combina os detalhes diretamente.</strong> A
                        plataforma não recebe pagamentos pelos bicos e não garante
                        contratação ou pagamento.
                    </p>
                </div>

                {Object.keys(errors).some(
                    (key) => errors[key as keyof Draft],
                ) && (
                        <p role="alert" className="text-sm font-medium text-red-700">
                            Confira os campos destacados antes de continuar.
                        </p>
                    )}

                {storageError && (
                    <p
                        role="alert"
                        className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-800"
                    >
                        {storageError}
                    </p>
                )}

                <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
                    <p className="text-sm leading-6 text-slate-500">
                        Ao continuar, você concorda com os{" "}
                        <Link
                            href="/termos"
                            className="font-semibold text-emerald-700 underline"
                        >
                            Termos de uso
                        </Link>{" "}
                        e declara ter lido o{" "}
                        <Link
                            href="/privacidade"
                            className="font-semibold text-emerald-700 underline"
                        >
                            Aviso de privacidade
                        </Link>
                        .
                    </p>

                    <button
                        type="submit"
                        disabled={submitting}
                        className={`${BUTTON_CLASS} mt-5 w-full disabled:cursor-wait disabled:opacity-60`}
                    >
                        {submitting ? "Continuando..." : "Continuar para verificação"}
                        <Arrow />
                    </button>

                    <p className="mt-3 text-center text-xs leading-6 text-slate-500">
                        Seu anúncio ainda não será publicado.
                    </p>
                </div>
            </form>
        </main>
    );
}