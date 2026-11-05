"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
    useEffect,
    useState,
    useSyncExternalStore,
    Suspense
} from "react";
import type { FormEvent } from "react";
import mockData from "../../../../mock/data.json";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { getToday } from "@/lib/utils";
import { OPPORTUNITIES_KEY, SESSION_KEY } from "@/lib/constants";
import Arrow from "@/components/Arrow";
import FormAnuncio from "@/components/FormAnuncio";
import type { AnuncioFormValues } from "@/components/FormAnuncio";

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
    return (
        <Suspense
            fallback={
                <main
                    aria-busy="true"
                    className="mx-auto max-w-3xl px-4 py-12 sm:px-6"
                >
                    <p role="status" className="text-sm text-slate-600">
                        Carregando edição do anúncio...
                    </p>

                    <div
                        aria-hidden="true"
                        className="mt-6 h-96 animate-pulse rounded-2xl bg-slate-100 motion-reduce:animate-none"
                    />
                </main>
            }
        >
            <EditOpportunityPageContent />
        </Suspense>
    );
}

function EditOpportunityPageContent() {
    const params = useParams<{ id: string }>();

    const hydrated = useSyncExternalStore(
        subscribeToHydration,
        getClientSnapshot,
        getServerSnapshot,
    );

    return (
        <div className="flex min-h-screen flex-col bg-[#f7f8fa] font-sans text-slate-900">

            <Header />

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

            <Footer />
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

    const [form, setForm] = useState<AnuncioFormValues>(() => ({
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
        advertiser: initialOpportunity.advertiser,
        whatsapp: initialOpportunity.whatsapp,
    }));

    const [saveError, setSaveError] = useState("");
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        const interval = window.setInterval(() => {
            setNow(Date.now());
        }, 1000);

        return () => window.clearInterval(interval);
    }, []);

    const expired = getStartTime(initialOpportunity) <= now;

    function handleChange(values: AnuncioFormValues) {
        setForm(values);
        setSaveError("");
    }

    function handleSave(values: AnuncioFormValues) {
        if (saving || saved) return;

        setSaveError("");
        setSaving(true);

        try {
            const currentPhone = readSessionPhone();

            if (!currentPhone || currentPhone !== phone) {
                setSaveError(
                    "Seu acesso mudou ou foi encerrado. Acesse novamente com o telefone deste anúncio.",
                );
                return;
            }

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
                title: values.title,
                category: values.category || "Serviços gerais",
                date: values.date,
                startTime: values.startTime,
                endTime: values.endTime,
                value: Number(values.value),
                unit: values.unit,
                city: values.city,
                neighborhood: values.neighborhood,
                description: values.description,
                updatedAt: new Date().toISOString(),

                // Identidade e contato são preservados a partir do registro atual.
                advertiser: current.advertiser,
                whatsapp: current.whatsapp,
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
                <h1 className="text-2xl font-extrabold tracking-tight">
                    Alterações salvas!
                </h1>

                <p role="status" className="mt-3 text-sm leading-7 text-slate-600">
                    O anúncio “{form.title.trim()}” foi atualizado neste navegador.
                </p>

                <button
                    type="button"
                    onClick={() => router.push("/meus-anuncios")}
                    className="mt-6 inline-flex min-h-12 cursor-pointer items-center justify-center rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-800"
                >
                    Voltar para meus anúncios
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
                    O horário de início deste anúncio passou. Volte para Meus
                    anúncios e use “Duplicar” para criar um novo bico.
                </p>
            )}

            <FormAnuncio
                mode="edit"
                values={form}
                categories={mockData.categories}
                cities={mockData.cities}
                onChange={handleChange}
                onSubmit={handleSave}
                submitting={saving}
                disabled={expired}
                error={saveError}
                cancelHref="/meus-anuncios"
            />
        </>
    );
}