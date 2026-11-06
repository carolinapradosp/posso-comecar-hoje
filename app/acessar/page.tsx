"use client";

import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Icon from "@/components/Icon";
import { ACCESS_PHONE_KEY } from "@/lib/constants";
import { formatPhone } from "@/lib/utils";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";


export default function AdvertiserAccessPage() {
    const router = useRouter();

    const [phone, setPhone] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (submitting) return;

        const digits = phone.replace(/\D/g, "");

        setError("");

        if (
            !/^[1-9]\d{9,10}$/.test(digits) ||
            /^(\d)\1+$/.test(digits)
        ) {
            setError("Informe um telefone com DDD, usando 10 ou 11 números.");
            document.getElementById("phone")?.focus();
            return;
        }

        try {
            sessionStorage.setItem(ACCESS_PHONE_KEY, digits);
        } catch {
            setError(
                "Não foi possível continuar neste navegador. Habilite o armazenamento da sessão e tente novamente.",
            );
            return;
        }

        setSubmitting(true);

        router.push("/verificar-telefone?origem=acessar");
    }

    return (
        <div className="flex min-h-screen flex-col bg-[#f7f8fa] font-sans text-slate-900">
            <Header />

            <main className="mx-auto w-full max-w-lg flex-1 px-4 py-8 sm:px-6 sm:py-12">
                <Link
                    href="/"
                    className="mb-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-600 hover:text-emerald-700"
                >
                    <Icon name="arrow" className="h-4 w-4 rotate-180" />
                    Voltar para os bicos
                </Link>

                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                        <svg
                            aria-hidden="true"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-7 w-7"
                        >
                            <rect x="6" y="2" width="12" height="20" rx="3" />
                            <path d="M10 5h4M11 18h2" />
                        </svg>
                    </span>

                    <p className="mt-6 text-xs font-bold uppercase tracking-wider text-emerald-700">
                        Área do anunciante
                    </p>

                    <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
                        Acesse seus anúncios.
                    </h1>

                    <p className="mt-3 text-sm leading-7 text-slate-600">
                        Informe o WhatsApp usado para publicar seus bicos. Você acessa
                        com um código, sem precisar de senha.
                    </p>

                    <form onSubmit={handleSubmit} noValidate className="mt-7">
                        <label
                            htmlFor="phone"
                            className="mb-2 block text-sm font-semibold"
                        >
                            WhatsApp com DDD
                        </label>

                        <input
                            id="phone"
                            name="phone"
                            type="tel"
                            inputMode="tel"
                            autoComplete="tel-national"
                            required
                            disabled={submitting}
                            value={phone}
                            onChange={(event) => {
                                setPhone(formatPhone(event.target.value));
                                setError("");
                            }}
                            placeholder="(11) 99999-9999"
                            aria-invalid={Boolean(error)}
                            aria-describedby={
                                error ? "phone-help phone-error" : "phone-help"
                            }
                            className={`w-full rounded-xl border bg-white px-4 py-3 text-base text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10 ${error ? "border-red-400" : "border-slate-200"
                                }`}
                        />

                        <p
                            id="phone-help"
                            className="mt-2 text-xs leading-6 text-slate-500"
                        >
                            Use o mesmo número informado nos seus anúncios.
                        </p>

                        {error && (
                            <p
                                id="phone-error"
                                role="alert"
                                className="mt-3 text-sm leading-6 text-red-700"
                            >
                                {error}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={submitting}
                            className="mt-6 inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:cursor-wait disabled:opacity-60"
                        >
                            {submitting ? "Continuando..." : "Continuar"}
                            <Icon name="arrow" className="h-4 w-4" />
                        </button>

                        <p className="mt-3 text-center text-xs leading-6 text-slate-500">
                            Na próxima tela, você usará um código de demonstração.
                        </p>
                    </form>

                    <div className="mt-6 border-t border-slate-100 pt-6">
                        <p className="text-sm text-slate-600">
                            Ainda não publicou um bico?
                        </p>

                        <Link
                            href="/publicar"
                            className="mt-1 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-emerald-700 hover:underline"
                        >
                            Criar meu primeiro anúncio
                            <Icon name="arrow" className="h-4 w-4" />
                        </Link>
                    </div>
                </section>

                <p className="mt-5 px-2 text-center text-sm leading-6 text-slate-500">
                    Está procurando trabalho?{" "}
                    <Link href="/" className="font-semibold text-emerald-700 hover:underline">
                        Veja os bicos sem precisar entrar.
                    </Link>
                </p>
            </main>

            <Footer />
        </div>
    );
}