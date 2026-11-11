// components\FormAnuncio.tsx
"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { addDays, formatPhone, getToday } from "@/lib/utils";
import Icon from "./Icon";
import { loadCities } from "@/lib/locations";
import { isStateCode } from "@/lib/location-state";

import { PAYMENT_UNITS } from "@/types/Opportunity";
import type { AnuncioFormValues, PaymentUnit } from "@/types/Opportunity";
import LocationFields from "./LocationFields";
export { PAYMENT_UNITS } from "@/types/Opportunity";
export type { PaymentUnit, AnuncioFormValues } from "@/types/Opportunity";

type Errors = Partial<Record<keyof AnuncioFormValues, string>>;

type FormAnuncioProps = {
    mode: "create" | "edit";
    values: AnuncioFormValues;
    categories: readonly string[];
    cities?: readonly string[]; // Compatibilidade com chamadas antigas; as cidades vêm da API.
    onChange: (values: AnuncioFormValues) => void;
    onSubmit: (values: AnuncioFormValues) => void;
    submitting?: boolean;
    disabled?: boolean;
    error?: string;
    whatsappReadOnly?: boolean;
    cancelHref?: string;
    onCancel?: () => void;
};

export const EMPTY_ANUNCIO: AnuncioFormValues = {
    title: "",
    category: "",
    date: "",
    startTime: "",
    endTime: "",
    value: "",
    unit: "pelo serviço",
    state: "",
    city: "",
    neighborhood: "",
    description: "",
    advertiser: "",
    whatsapp: "",
};

export function isValidDate(value: string) {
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



function validate(
    values: AnuncioFormValues,
    mode: FormAnuncioProps["mode"],
    cities: readonly string[],
    categories: readonly string[],
): Errors {
    const errors: Errors = {};

    if (!values.title.trim()) {
        errors.title = "Informe o que você precisa.";
    } else if (values.title.trim().length > 100) {
        errors.title = "Use até 100 caracteres.";
    }

    if (values.category && !categories.includes(values.category)) {
        errors.category = "Selecione uma categoria válida.";
    }

    if (!isValidDate(values.date)) {
        errors.date = "Escolha uma data válida.";
    } else if (values.date < getToday()) {
        errors.date = "Escolha hoje ou uma data futura.";
    }

    if (!isValidTime(values.startTime)) {
        errors.startTime = "Informe o horário de início.";
    }

    if (!isValidTime(values.endTime)) {
        errors.endTime = "Informe o horário de término.";
    }

    if (
        isValidTime(values.startTime) &&
        isValidTime(values.endTime) &&
        values.startTime === values.endTime
    ) {
        errors.endTime = "O término deve ser diferente do início.";
    }

    if (
        !errors.date &&
        !errors.startTime &&
        new Date(`${values.date}T${values.startTime}:00-03:00`).getTime() <=
        Date.now()
    ) {
        errors.startTime = "Escolha um horário de início que ainda não passou.";
    }

    const amount = Number(values.value);

    if (!values.value.trim() || !Number.isFinite(amount) || amount <= 0) {
        errors.value = "Informe um valor maior que zero.";
    } else if (
        Math.abs(amount * 100 - Math.round(amount * 100)) > 0.000001
    ) {
        errors.value = "Use no máximo duas casas decimais.";
    }

    if (!PAYMENT_UNITS.includes(values.unit)) {
        errors.unit = "Selecione uma unidade de pagamento.";
    }

    if (!isStateCode(values.state)) errors.state = "Selecione o estado.";

    if (!cities.includes(values.city)) {
        errors.city = "Selecione a cidade.";
    }

    if (!values.neighborhood.trim()) {
        errors.neighborhood = "Informe o bairro.";
    } else if (values.neighborhood.trim().length > 100) {
        errors.neighborhood = "Use até 100 caracteres.";
    }

    if (values.description.length > 2000) {
        errors.description = "Use até 2.000 caracteres.";
    }

    // Na edição, os dados do anunciante são preservados pela página.
    if (mode === "create") {
        if (!values.advertiser.trim()) {
            errors.advertiser = "Informe seu nome ou o nome do estabelecimento.";
        } else if (values.advertiser.trim().length > 100) {
            errors.advertiser = "Use até 100 caracteres.";
        }

        const phone = values.whatsapp.replace(/\D/g, "");

        if (
            !/^[1-9]\d{9,10}$/.test(phone) ||
            /^(\d)\1+$/.test(phone)
        ) {
            errors.whatsapp =
                "Informe um telefone com DDD, usando 10 ou 11 dígitos.";
        }
    }

    return errors;
}

function Field({
    name,
    label,
    error,
    help,
    optional,
    children,
}: {
    name: keyof AnuncioFormValues;
    label: string;
    error?: string;
    help?: string;
    optional?: boolean;
    children: ReactNode;
}) {
    return (
        <div>
            <label
                htmlFor={name}
                className="mb-2 block text-sm font-semibold"
            >
                {label}{" "}
                {optional && (
                    <span className="font-normal text-foreground-muted">(opcional)</span>
                )}
            </label>

            {children}

            {help && (
                <p
                    id={`${name}-help`}
                    className="mt-2 text-xs leading-6 text-foreground-muted"
                >
                    {help}
                </p>
            )}

            {error && (
                <p id={`${name}-error`} className="mt-2 text-sm text-danger-soft-foreground">
                    {error}
                </p>
            )}
        </div>
    );
}

export default function FormAnuncio({
    mode,
    values,
    categories,
    onChange,
    onSubmit,
    submitting = false,
    disabled = false,
    error = "",
    whatsappReadOnly = false,
    cancelHref,
    onCancel,
}: FormAnuncioProps) {
    const [errors, setErrors] = useState<Errors>({});
    const dateInput = useRef<HTMLInputElement>(null);

    const isCreate = mode === "create";
    const [checkingLocation, setCheckingLocation] = useState(false);
    const checking = useRef(false);
    const blocked = submitting || disabled || checkingLocation;

    const today = getToday();
    const tomorrow = addDays(today, 1);

    const endsNextDay =
        isValidTime(values.startTime) &&
        isValidTime(values.endTime) &&
        values.endTime < values.startTime;

    function updateField<K extends keyof AnuncioFormValues>(
        key: K,
        value: AnuncioFormValues[K],
    ) {
        if (blocked || (key === "whatsapp" && whatsappReadOnly)) return;

        if (!isCreate && (key === "advertiser" || key === "whatsapp")) {
            return;
        }

        onChange({
            ...values,
            [key]: value,
            ...(key === "state" ? { city: "" } : {}),
        });

        setErrors((current) => ({
            ...current,
            [key]: undefined,
            ...(key === "state" ? { city: undefined } : {}),
            // Esses campos possuem validações relacionadas.
            ...(key === "date" || key === "startTime"
                ? { startTime: undefined, endTime: undefined }
                : {}),
        }));
    }

    function inputProps(
        key: keyof AnuncioFormValues,
        hasHelp = false,
    ) {
        const describedBy = [
            hasHelp ? `${key}-help` : "",
            errors[key] ? `${key}-error` : "",
        ]
            .filter(Boolean)
            .join(" ");

        return {
            id: key,
            name: key,
            "aria-invalid": Boolean(errors[key]),
            "aria-describedby": describedBy || undefined,
            className:
                "w-full rounded-xl border bg-surface px-4 py-3 text-base text-foreground outline-none transition placeholder:text-foreground-muted focus:ring-4 sm:text-sm " +
                (errors[key] ? "border-danger focus:border-danger focus:ring-danger/10" : "border-border focus:border-focus focus:ring-focus/10"),
        };
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (blocked || checking.current) return;
        const formElement = event.currentTarget;
        checking.current = true;
        setCheckingLocation(true);
        let cities: string[] = [];
        let locationError = "";
        if (isStateCode(values.state)) {
            try {
                cities = (await loadCities(values.state)).map((item) => item.nome);
            } catch {
                locationError = "Não foi possível validar a cidade. Tente enviar novamente.";
            }
        }
        const nextErrors = validate(values, mode, cities, categories);
        if (locationError) nextErrors.city = locationError;
        setErrors(nextErrors);
        checking.current = false;
        setCheckingLocation(false);
        const firstError = Object.keys(nextErrors)[0];
        if (firstError) {
            requestAnimationFrame(() => {
                const field = formElement.elements.namedItem(firstError);
                if (field instanceof HTMLElement) field.focus();
            });
            return;
        }
        onSubmit({
            ...values,
            title: values.title.trim(),
            neighborhood: values.neighborhood.trim(),
            description: values.description.trim(),
            advertiser: isCreate ? values.advertiser.trim() : values.advertiser,
        });
    }

    return (
        <form onSubmit={handleSubmit} noValidate className="space-y-5 text-foreground">
            <fieldset disabled={blocked} className="min-w-0 space-y-5">
                <legend className="sr-only">
                    {isCreate ? "Criar anúncio" : "Editar anúncio"}
                </legend>

                <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-7">
                    <h2 className="text-lg font-bold">Sobre o trabalho</h2>

                    <p className="mt-1 text-sm leading-6 text-foreground-muted">
                        Os campos opcionais estão identificados.
                    </p>

                    <div className="mt-6 space-y-5">
                        <Field
                            name="title"
                            label="O que você precisa?"
                            error={errors.title}
                        >
                            <input
                                {...inputProps("title")}
                                type="text"
                                required
                                maxLength={100}
                                value={values.title}
                                onChange={(event) =>
                                    updateField("title", event.target.value)
                                }
                                placeholder="Ex.: Preciso de alguém para atender no bar"
                            />
                        </Field>

                        <Field
                            name="category"
                            label="Categoria"
                            optional
                            error={errors.category}
                        >
                            <select
                                {...inputProps("category")}
                                value={values.category}
                                onChange={(event) =>
                                    updateField("category", event.target.value)
                                }
                            >
                                <option value="">Selecione uma categoria</option>
                                {categories.map((category) => (
                                    <option key={category} value={category}>
                                        {category}
                                    </option>
                                ))}
                            </select>
                        </Field>
                    </div>

                    <div className="mt-6">
                        <p className="mb-3 text-sm font-semibold">Quando?</p>

                        <div className="mb-4 flex flex-wrap gap-2">
                            {[
                                { date: today, label: "Hoje" },
                                { date: tomorrow, label: "Amanhã" },
                            ].map((option) => (
                                <button
                                    key={option.label}
                                    type="button"
                                    aria-pressed={values.date === option.date}
                                    onClick={() => {
                                        const currentToday = getToday();

                                        updateField(
                                            "date",
                                            option.label === "Hoje"
                                                ? currentToday
                                                : addDays(currentToday, 1),
                                        );
                                    }}
                                    className={`min-h-11 cursor-pointer focus-visible:outline-focus rounded-full border px-4 py-2 text-sm font-semibold transition ${values.date === option.date
                                        ? "border-primary bg-primary text-primary-foreground"
                                        : "border-border text-foreground-secondary hover:bg-primary-soft"
                                        }`}
                                >
                                    {option.label}
                                </button>
                            ))}

                            <button
                                type="button"
                                onClick={() => dateInput.current?.focus()}
                                className="min-h-11 cursor-pointer focus-visible:outline-focus rounded-full border border-border px-4 py-2 text-sm font-semibold text-foreground-secondary hover:bg-primary-soft"
                            >
                                Escolher data
                            </button>
                        </div>

                        <Field name="date" label="Data do bico" error={errors.date}>
                            <input
                                {...inputProps("date")}
                                ref={dateInput}
                                type="date"
                                required
                                min={today}
                                value={values.date}
                                onChange={(event) =>
                                    updateField("date", event.target.value)
                                }
                            />
                        </Field>

                        <div className="mt-5 grid grid-cols-2 gap-4">
                            <Field
                                name="startTime"
                                label="Início"
                                error={errors.startTime}
                            >
                                <input
                                    {...inputProps("startTime")}
                                    type="time"
                                    required
                                    value={values.startTime}
                                    onChange={(event) =>
                                        updateField("startTime", event.target.value)
                                    }
                                />
                            </Field>

                            <Field
                                name="endTime"
                                label="Término"
                                error={errors.endTime}
                            >
                                <input
                                    {...inputProps("endTime")}
                                    type="time"
                                    required
                                    value={values.endTime}
                                    onChange={(event) =>
                                        updateField("endTime", event.target.value)
                                    }
                                />
                            </Field>
                        </div>

                        {endsNextDay && (
                            <p className="mt-3 rounded-lg bg-primary-soft p-3 text-sm leading-6 text-primary-soft-foreground">
                                O término será às {values.endTime} do dia seguinte.
                            </p>
                        )}
                    </div>

                    <div className="mt-6 border-t border-border-subtle pt-6">
                        <h3 className="text-sm font-semibold">Quanto vai pagar?</h3>

                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                            <Field
                                name="value"
                                label="Valor em reais"
                                error={errors.value}
                            >
                                <div className="relative">
                                    <span className="pointer-events-none absolute left-4 top-3 text-sm text-foreground-muted">
                                        R$
                                    </span>

                                    <input
                                        {...inputProps("value")}
                                        className={`${inputProps("value").className} pl-11`}
                                        type="number"
                                        inputMode="decimal"
                                        required
                                        min="0.01"
                                        step="0.01"
                                        value={values.value}
                                        onChange={(event) =>
                                            updateField("value", event.target.value)
                                        }
                                        placeholder="120,00"
                                    />
                                </div>
                            </Field>

                            <Field
                                name="unit"
                                label="Esse valor é"
                                error={errors.unit}
                            >
                                <select
                                    {...inputProps("unit")}
                                    value={values.unit}
                                    onChange={(event) =>
                                        updateField("unit", event.target.value as PaymentUnit)
                                    }
                                >
                                    <option value="pelo serviço">Pelo serviço</option>
                                    <option value="pela diária">Pela diária</option>
                                    <option value="por hora">Por hora</option>
                                </select>
                            </Field>
                        </div>
                    </div>

                    <div className="mt-6 border-t border-border-subtle pt-6">
                        <h3 className="text-sm font-semibold">Onde será?</h3>

                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                            <LocationFields
                                required
                                state={values.state}
                                city={values.city}
                                onStateChange={(state) => updateField("state", state)}
                                onCityChange={(city) => updateField("city", city)}
                                inputClass={inputProps("city").className}
                                stateError={errors.state}
                                cityError={errors.city}
                            />

                            <Field
                                name="neighborhood"
                                label="Bairro"
                                error={errors.neighborhood}
                            >
                                <input
                                    {...inputProps("neighborhood")}
                                    type="text"
                                    required
                                    maxLength={100}
                                    value={values.neighborhood}
                                    onChange={(event) =>
                                        updateField("neighborhood", event.target.value)
                                    }
                                    placeholder="Ex.: Centro"
                                />
                            </Field>
                        </div>

                        <p className="mt-3 text-xs leading-6 text-foreground-muted">
                            Não informe o endereço completo. Combine o local exato
                            diretamente com a pessoa escolhida.
                        </p>
                    </div>

                    <div className="mt-6">
                        <Field
                            name="description"
                            label="Detalhes adicionais"
                            optional
                            error={errors.description}
                            help="Você pode mencionar atividades, experiência necessária, alimentação e quando o pagamento será feito."
                        >
                            <textarea
                                {...inputProps("description", true)}
                                rows={5}
                                maxLength={2000}
                                value={values.description}
                                onChange={(event) =>
                                    updateField("description", event.target.value)
                                }
                                placeholder="Conte um pouco mais sobre as atividades..."
                            />
                        </Field>
                    </div>
                </section>

                <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-7">
                    <h2 className="text-lg font-bold">
                        {isCreate ? "Como podem falar com você?" : "Anunciante"}
                    </h2>

                    {isCreate ? (
                        <div className="mt-5 space-y-5">
                            <Field
                                name="advertiser"
                                label="Nome da pessoa ou estabelecimento"
                                error={errors.advertiser}
                                help="Esse nome aparecerá publicamente no anúncio."
                            >
                                <input
                                    {...inputProps("advertiser", true)}
                                    type="text"
                                    required
                                    maxLength={100}
                                    value={values.advertiser}
                                    onChange={(event) =>
                                        updateField("advertiser", event.target.value)
                                    }
                                    placeholder="Ex.: João ou Bar do João"
                                />
                            </Field>

                            <Field
                                name="whatsapp"
                                label="WhatsApp com DDD"
                                error={errors.whatsapp}
                                help={whatsappReadOnly
                                    ? "Este é o telefone usado no seu acesso. O anúncio ficará vinculado a esse número e o contato não pode ser alterado aqui."
                                    : "No anúncio publicado, esse contato será disponibilizado aos interessados. Antes da publicação, será necessário verificar o telefone."}
                            >
                                <input
                                    {...inputProps("whatsapp", true)}
                                    readOnly={whatsappReadOnly}
                                    className={`${inputProps("whatsapp", true).className} read-only:cursor-default read-only:bg-surface-muted`}
                                    type="tel"
                                    inputMode="tel"
                                    autoComplete="tel-national"
                                    required
                                    value={values.whatsapp}
                                    onChange={(event) =>
                                        updateField("whatsapp", formatPhone(event.target.value))
                                    }
                                    placeholder="(11) 99999-9999"
                                />
                            </Field>
                        </div>
                    ) : (
                        <div className="mt-4">
                            <p className="text-sm font-semibold">{values.advertiser}</p>
                            <p className="mt-2 text-sm text-foreground-secondary">
                                {formatPhone(values.whatsapp)}
                            </p>
                            <p className="mt-3 text-xs leading-6 text-foreground-muted">
                                O contato permanece vinculado ao telefone utilizado na
                                publicação.
                            </p>
                        </div>
                    )}
                </section>
            </fieldset>

            {isCreate && (
                <div className="rounded-xl border border-primary-border bg-primary-soft/70 p-4">
                    <p className="text-sm leading-6 text-primary-soft-foreground">
                        <strong>Você combina os detalhes diretamente.</strong> A
                        plataforma não recebe pagamentos pelos bicos e não garante
                        contratação ou pagamento.
                    </p>
                </div>
            )}

            {Object.values(errors).some(Boolean) && (
                <p role="alert" className="text-sm font-medium text-danger-soft-foreground">
                    Confira os campos destacados antes de continuar.
                </p>
            )}

            {error && (
                <p
                    role="alert"
                    className="rounded-xl border border-danger-border bg-danger-soft p-4 text-sm leading-6 text-danger-soft-foreground"
                >
                    {error}
                </p>
            )}

            <div className="rounded-2xl border border-border bg-surface p-5 sm:p-7">
                {isCreate && (
                    <p className="mb-5 text-sm leading-6 text-foreground-muted">
                        Ao continuar, você concorda com os{" "}
                        <Link
                            href="/termos"
                            className="font-semibold text-primary underline focus-visible:outline-focus"
                        >
                            Termos de uso
                        </Link>{" "}
                        e declara ter lido o{" "}
                        <Link
                            href="/privacidade"
                            className="font-semibold text-primary underline focus-visible:outline-focus"
                        >
                            Aviso de privacidade
                        </Link>
                        .
                    </p>
                )}

                <div className="flex flex-col-reverse gap-3 sm:flex-row">
                    {onCancel && !blocked ? (
                        <button
                            type="button"
                            onClick={onCancel}
                            className="inline-flex min-h-12 cursor-pointer items-center justify-center rounded-xl border border-border px-5 py-3 text-sm font-semibold text-foreground-secondary hover:bg-surface-subtle focus-visible:outline-focus"
                        >
                            Voltar sem salvar
                        </button>
                    ) : cancelHref && !blocked && (
                        <Link
                            href={cancelHref}
                            className="inline-flex min-h-12 items-center justify-center rounded-xl border border-border px-5 py-3 text-sm font-semibold text-foreground-secondary hover:bg-surface-subtle"
                        >
                            Voltar sem salvar
                        </Link>
                    )}

                    <button
                        type="submit"
                        disabled={blocked}
                        className="inline-flex min-h-12 flex-1 cursor-pointer focus-visible:outline-focus items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {checkingLocation ? "Conferindo localização..." : submitting
                            ? isCreate
                                ? "Continuando..."
                                : "Salvando..."
                            : isCreate
                                ? "Continuar para verificação"
                                : "Salvar alterações"}
                        <Icon name="arrow" className="h-4 w-4" />
                    </button>
                </div>

                {isCreate && (
                    <p className="mt-3 text-center text-xs leading-6 text-foreground-muted">
                        Seu anúncio ainda não será publicado.
                    </p>
                )}
            </div>
        </form>
    );
}