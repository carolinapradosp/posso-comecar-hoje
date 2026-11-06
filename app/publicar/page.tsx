"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";

import mockData from "../../mock/data.json";
import Footer from "@/components/Footer";
import Header from "@/components/Header";


import { getToday } from "@/lib/utils";
import { DRAFT_STORAGE_KEY } from "@/lib/constants";
import FormAnuncio, { AnuncioFormValues, EMPTY_ANUNCIO, formatPhone, isValidDate, PAYMENT_UNITS } from "@/components/FormAnuncio";
import Icon from "@/components/Icon";

function readDraft(): AnuncioFormValues {
    const initial: AnuncioFormValues = {
        ...EMPTY_ANUNCIO,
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

        function stringValue(key: keyof AnuncioFormValues): string {
            const value = data[key];
            return typeof value === "string" ? value : "";
        }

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

export default function PublishPage() {
    const hydrated = useSyncExternalStore(
        subscribeToHydration,
        getClientSnapshot,
        getServerSnapshot,
    );

    return (
        <div className="min-h-screen bg-[#f7f8fa] font-sans text-slate-900">
            <Header />

            {hydrated ? (
                <PublishContent />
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

            <Footer />
        </div>
    );
}

function PublishContent() {
    const router = useRouter();

    const [draft, setDraft] = useState<AnuncioFormValues>(readDraft);
    const [storageError, setStorageError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        try {
            localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
        } catch {
            // Uma falha de armazenamento também será verificada no envio.
        }
    }, [draft]);

    function handleChange(values: AnuncioFormValues) {
        setDraft(values);
        setStorageError("");
    }

    function handleSubmit(values: AnuncioFormValues) {
        if (submitting) return;

        setStorageError("");

        try {
            // O componente entrega os valores validados e os textos tratados.
            localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(values));
        } catch {
            setStorageError(
                "Não foi possível guardar o rascunho neste navegador. Seus dados continuam no formulário. Habilite o armazenamento local para continuar.",
            );
            return;
        }

        setSubmitting(true);
        router.push("/verificar-telefone?origem=publicar");
    }

    return (
        <main className="mx-auto max-w-3xl px-4 pb-14 pt-6 sm:px-6 sm:pt-8">
            <Link
                href="/"
                className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-600 hover:text-emerald-700"
            >
                <Icon name="arrow" className="h-4 w-4 rotate-180" />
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

            <FormAnuncio
                mode="create"
                values={draft}
                categories={mockData.categories}
                cities={mockData.cities}
                onChange={handleChange}
                onSubmit={handleSubmit}
                submitting={submitting}
                error={storageError}
            />
        </main>
    );
}