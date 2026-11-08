// app\meus-anuncios\[id]\editar\page.tsx
"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
    useEffect,
    useState,
    useSyncExternalStore,
    Suspense
} from "react";
import mockData from "../../../../mock/data.json";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { OPPORTUNITIES_KEY, SESSION_KEY } from "@/lib/constants";
import ModalStructure from "@/components/ModalStructure";
import FormAnuncio from "@/components/FormAnuncio";
import { isLocalOpportunity, type AnuncioFormValues, type LocalOpportunity } from "@/types/Opportunity";
import Icon from "@/components/Icon";
import { getClientSnapshot, getServerSnapshot, normalizePhone, subscribeToHydration } from "@/lib/utils";

import { ADMIN_DATA_EVENT, ADMIN_REMOVALS_KEY, readRemovals, type Removal } from "@/lib/admin-opportunities";

function readModeration(id: string) {
    try {
        return { removal: readRemovals().find((record) => record.id === id && record.source === "local"), error: "" };
    } catch {
        return { removal: undefined, error: "Não foi possível conferir a situação deste anúncio. Tente novamente antes de salvar." };
    }
}

type LoadResult =
    | { kind: "ready"; opportunity: LocalOpportunity; phone: string }
    | { kind: "login" }
    | { kind: "missing" }
    | { kind: "closed" }
    | { kind: "removed"; reason: string }
    | { kind: "error" };

const PRIMARY_BUTTON =
    "inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-focus";


function getStartTime(opportunity: LocalOpportunity) {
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

function readOpportunities(): LocalOpportunity[] {
    const saved = localStorage.getItem(OPPORTUNITIES_KEY);

    if (!saved) return [];

    const parsed: unknown = JSON.parse(saved);

    if (!Array.isArray(parsed) || !parsed.every(isLocalOpportunity)) {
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
        const moderation = readModeration(id);
        if (moderation.error) return { kind: "error" };
        if (moderation.removal) return { kind: "removed", reason: moderation.removal.reason };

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


export default function EditOpportunityPage() {
    return (
        <Suspense
            fallback={
                <main
                    aria-busy="true"
                    className="mx-auto max-w-3xl px-4 py-12 sm:px-6"
                >
                    <p role="status" className="text-sm text-foreground-secondary">
                        Carregando edição do anúncio...
                    </p>

                    <div
                        aria-hidden="true"
                        className="mt-6 h-96 animate-pulse rounded-2xl bg-surface-muted motion-reduce:animate-none"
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
        <div className="flex min-h-screen flex-col bg-background font-sans text-foreground">

            <Header />

            <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6">
                {hydrated ? (
                    <EditLoader key={params.id} id={params.id} />
                ) : (
                    <div aria-busy="true">
                        <p role="status" className="text-sm text-foreground-secondary">
                            Carregando anúncio...
                        </p>
                        <div
                            aria-hidden="true"
                            className="mt-6 h-96 animate-pulse rounded-2xl bg-surface-muted motion-reduce:animate-none"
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
        removed: {
            title: "Anúncio removido pela administração.",
            text: result.kind === "removed" ? result.reason : "Este anúncio não pode ser editado.",
        },
        error: {
            title: "Não foi possível carregar o anúncio.",
            text: "Os dados deste navegador não puderam ser lidos. Nenhuma alteração foi realizada.",
        },
    };

    const message = messages[result.kind];

    return (
        <section className="rounded-2xl border border-border bg-surface p-6 text-center shadow-sm sm:p-8">
            <h1 className="text-2xl font-extrabold tracking-tight">
                {message.title}
            </h1>

            <p className="mt-4 text-sm leading-7 text-foreground-secondary">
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
                className="mt-5 flex min-h-11 items-center justify-center text-sm font-semibold text-primary hover:underline focus-visible:outline-focus"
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
    initialOpportunity: LocalOpportunity;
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

    const [initialForm] = useState(() => ({ ...form }));
    const [discardOpen, setDiscardOpen] = useState(false);
    const [leaving, setLeaving] = useState(false);
    const [saveError, setSaveError] = useState("");
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [now, setNow] = useState(() => Date.now());
    const [moderation, setModeration] = useState(() => readModeration(initialOpportunity.id));
    const hasChanges = (Object.keys(initialForm) as (keyof AnuncioFormValues)[])
        .some((key) => form[key] !== initialForm[key]);
    const shouldWarn = hasChanges && !saved && !leaving;

    useEffect(() => {
        if (!shouldWarn) return;
        function handleBeforeUnload(event: BeforeUnloadEvent) {
            event.preventDefault();
            event.returnValue = "";
        }
        window.addEventListener("beforeunload", handleBeforeUnload);
        return () => window.removeEventListener("beforeunload", handleBeforeUnload);
    }, [shouldWarn]);

    function requestLeave() {
        if (saving || leaving) return;
        if (hasChanges && !saved) {
            setDiscardOpen(true);
            return;
        }
        router.push("/meus-anuncios");
    }

    function discardChanges() {
        setLeaving(true);
        setDiscardOpen(false);
        router.push("/meus-anuncios");
    }


    useEffect(() => {
        function refresh() {
            setNow(Date.now());
            setModeration(readModeration(initialOpportunity.id));
        }
        function onStorage(event: StorageEvent) {
            if (event.key === ADMIN_REMOVALS_KEY || event.key === null) refresh();
        }
        const interval = window.setInterval(refresh, 1000);
        window.addEventListener("storage", onStorage);
        window.addEventListener(ADMIN_DATA_EVENT, refresh);
        window.addEventListener("focus", refresh);
        return () => {
            window.clearInterval(interval);
            window.removeEventListener("storage", onStorage);
            window.removeEventListener(ADMIN_DATA_EVENT, refresh);
            window.removeEventListener("focus", refresh);
        };
    }, [initialOpportunity.id]);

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

            const latestModeration = readModeration(initialOpportunity.id);
            setModeration(latestModeration);
            if (latestModeration.error || latestModeration.removal) {
                setSaveError(latestModeration.error || "Este anúncio foi removido pela administração e não pode ser editado.");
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

            const updated: LocalOpportunity = {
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
            <section className="rounded-2xl border border-border bg-surface p-6 text-center shadow-sm sm:p-8">
                <h1 className="text-2xl font-extrabold tracking-tight">
                    Alterações salvas!
                </h1>

                <p role="status" className="mt-3 text-sm leading-7 text-foreground-secondary">
                    O anúncio “{form.title.trim()}” foi atualizado neste navegador.
                </p>

                <button
                    type="button"
                    onClick={() => router.push("/meus-anuncios")}
                    className="mt-6 inline-flex min-h-12 cursor-pointer items-center justify-center rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground hover:bg-primary-hover focus-visible:outline-focus"
                >
                    Voltar para meus anúncios
                </button>
            </section>
        );
    }

    return (
        <>
            <button
                type="button"
                onClick={requestLeave}
                disabled={saving || leaving}
                className="cursor-pointer disabled:opacity-60 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-foreground-secondary hover:text-primary focus-visible:outline-focus"
            >
                <Icon name="arrow" className="h-4 w-4 rotate-180" />
                Voltar para meus anúncios
            </button>

            <div className="mb-7 mt-5">
                <p className="text-xs font-bold uppercase tracking-wider text-primary">
                    Gerenciar bico
                </p>

                <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                    Editar anúncio
                </h1>

                <p className="mt-3 text-sm leading-7 text-foreground-secondary">
                    Atualize as informações e salve quando terminar.
                </p>
            </div>

            {(moderation.removal || moderation.error) && (
                <div role="alert" className="mb-5 rounded-xl border border-danger-border bg-danger-soft p-4 text-sm text-danger-soft-foreground">
                    <p className="font-bold">{moderation.removal ? "Anúncio removido pela administração" : "Não foi possível verificar o anúncio"}</p>
                    <p className="mt-2 whitespace-pre-line break-words leading-6">{moderation.removal?.reason || moderation.error}</p>
                    <p className="mt-2">O salvamento está bloqueado. Seus ajustes continuam no formulário.</p>
                </div>
            )}
            {expired && !moderation.removal && (
                <p
                    role="alert"
                    className="mb-5 rounded-xl border border-warning-border bg-warning-soft p-4 text-sm leading-7 text-warning-foreground"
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
                disabled={expired || Boolean(moderation.removal) || Boolean(moderation.error)}
                error={saveError}
                onCancel={requestLeave}
            />

            <ModalStructure
                open={discardOpen}
                onClose={() => setDiscardOpen(false)}
                title="Descartar alterações?"
                description="Você tem alterações que ainda não foram salvas. Se sair agora, esses ajustes serão perdidos."
                footer={
                    <>
                        <button
                            type="button"
                            data-modal-focus
                            onClick={() => setDiscardOpen(false)}
                            className="min-h-12 flex-1 cursor-pointer rounded-xl border border-border px-5 py-3 text-sm font-semibold text-foreground-secondary hover:bg-surface-subtle focus-visible:outline-focus"
                        >
                            Continuar editando
                        </button>
                        <button
                            type="button"
                            onClick={discardChanges}
                            className="min-h-12 flex-1 cursor-pointer rounded-xl bg-danger px-5 py-3 text-sm font-bold text-danger-foreground hover:bg-danger-hover focus-visible:outline-focus"
                        >
                            Descartar e sair
                        </button>
                    </>
                }
            />
        </>
    );
}