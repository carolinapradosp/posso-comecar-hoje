// app\publicar\page.tsx
// app/publicar/page.tsx
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import mockData from "../../mock/data.json";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { formatPhone, getClientSnapshot, getServerSnapshot, getToday, subscribeToHydration } from "@/lib/utils";
import { DRAFT_STORAGE_KEY } from "@/lib/constants";
import FormAnuncio, { type AnuncioFormValues, EMPTY_ANUNCIO, isValidDate, PAYMENT_UNITS } from "@/components/FormAnuncio";
import { getOpportunityState } from "@/lib/location-state";
import Icon from "@/components/Icon";
import { getAdvertiserPhone, useAdvertiserPhone } from "@/lib/advertiser-session";

function readDraft(): AnuncioFormValues {
    const initial: AnuncioFormValues = { ...EMPTY_ANUNCIO, date: getToday() };

    try {
        const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
        if (!saved) return initial;

        const parsed: unknown = JSON.parse(saved);
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return initial;

        const data = parsed as Record<string, unknown>;
        function stringValue(key: keyof AnuncioFormValues): string {
            const value = data[key];
            return typeof value === "string" ? value : "";
        }

        const unit = PAYMENT_UNITS.find((item) => item === data.unit);
        return {
            title: stringValue("title"),
            category: mockData.categories.includes(stringValue("category")) ? stringValue("category") : "",
            date: isValidDate(stringValue("date")) ? stringValue("date") : initial.date,
            startTime: stringValue("startTime"),
            endTime: stringValue("endTime"),
            value: stringValue("value"),
            unit: unit ?? "pelo serviço",
            state: getOpportunityState(data),
            city: getOpportunityState(data) ? stringValue("city") : "",
            neighborhood: stringValue("neighborhood"),
            description: stringValue("description"),
            advertiser: stringValue("advertiser"),
            whatsapp: formatPhone(stringValue("whatsapp")),
        };
    } catch {
        return initial;
    }
}

export default function PublishPage() {
    const hydrated = useSyncExternalStore(subscribeToHydration, getClientSnapshot, getServerSnapshot);
    return (
        <div className="min-h-screen bg-background font-sans text-foreground">
            <Header />
            {hydrated ? <PublishContent /> : (
                <main aria-busy="true" className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
                    <p role="status" className="text-sm text-foreground-secondary">Carregando formulário...</p>
                    <div aria-hidden="true" className="mt-6 h-96 animate-pulse rounded-2xl bg-surface-muted motion-reduce:animate-none" />
                </main>
            )}
            <Footer />
        </div>
    );
}

function PublishContent() {
    const router = useRouter();
    const sessionPhone = useAdvertiserPhone();
    const [draft, setDraft] = useState<AnuncioFormValues>(readDraft);
    const formValues = useMemo(() => sessionPhone
        ? { ...draft, whatsapp: formatPhone(sessionPhone) }
        : draft, [draft, sessionPhone]);
    const [storageError, setStorageError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        try {
            localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(formValues));
        } catch {
            // Uma falha de armazenamento também será verificada no envio.
        }
    }, [formValues]);

    function handleChange(values: AnuncioFormValues) {
        setDraft(sessionPhone ? { ...values, whatsapp: formatPhone(sessionPhone) } : values);
        setStorageError("");
    }

    function handleSubmit(values: AnuncioFormValues) {
        if (submitting) return;
        setStorageError("");
        const currentPhone = getAdvertiserPhone();
        if (currentPhone !== sessionPhone) {
            setStorageError("Seu acesso mudou. Confira o telefone exibido e tente continuar novamente.");
            return;
        }
        const submission = currentPhone
            ? { ...values, whatsapp: formatPhone(currentPhone) }
            : values;
        try {
            localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(submission));
        } catch {
            setStorageError("Não foi possível guardar o rascunho neste navegador. Seus dados continuam no formulário. Habilite o armazenamento local para continuar.");
            return;
        }
        setSubmitting(true);
        router.push("/verificar-telefone?origem=publicar");
    }

    return (
        <main className="mx-auto max-w-3xl px-4 pb-14 pt-6 sm:px-6 sm:pt-8">
            <Link href="/" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-foreground-secondary hover:text-primary focus-visible:outline-focus">
                <Icon name="arrow" className="h-4 w-4 rotate-180" />
                Voltar para os bicos
            </Link>
            <div className="mb-7 mt-5">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Precisa de uma mão?</p>
                <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Publique seu bico.</h1>
                <p className="mt-3 text-sm leading-7 text-foreground-secondary sm:text-base">
                    Conte o que precisa, quando e quanto vai pagar. Os interessados poderão falar com você pelo WhatsApp.
                </p>
            </div>
            <ol aria-label="Etapas da publicação" className="mb-6 grid grid-cols-2 gap-3">
                <li aria-current="step" className="flex items-center gap-3 rounded-xl border border-primary-border bg-primary-soft p-3 text-sm font-semibold text-primary-soft-foreground">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">1</span>
                    Detalhes do bico
                </li>
                <li className="flex items-center gap-3 rounded-xl border border-border bg-surface p-3 text-sm font-medium text-foreground-muted">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-muted text-xs">2</span>
                    Verificar telefone
                </li>
            </ol>
            <FormAnuncio
                mode="create"
                values={formValues}
                whatsappReadOnly={Boolean(sessionPhone)}
                categories={mockData.categories}
                onChange={handleChange}
                onSubmit={handleSubmit}
                submitting={submitting}
                error={storageError}
            />
        </main>
    );
}
