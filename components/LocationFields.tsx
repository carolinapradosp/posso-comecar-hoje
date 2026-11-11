// components\LocationFields.tsx
"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { useCities, useStates } from "@/hooks/useLocations";

type Props = {
    state: string;
    city: string;
    onStateChange: (state: string) => void;
    onCityChange: (city: string) => void;
    inputClass: string;
    required?: boolean;
    stateError?: string;
    cityError?: string;
};

export default function LocationFields({
    state, city, onStateChange, onCityChange, inputClass,
    required = false, stateError, cityError,
}: Props) {
    const states = useStates();
    const retryClass = "mt-2 min-h-11 text-sm font-semibold text-primary underline focus-visible:outline-focus";
    return <>
        <div>
            <label htmlFor="state" className="mb-2 block text-sm font-semibold">Estado</label>
            <select id="state" name="state" required={required} value={state}
                disabled={states.loading || Boolean(states.error)}
                aria-busy={states.loading} aria-invalid={Boolean(stateError)}
                aria-describedby="state-help" className={inputClass}
                onChange={(event) => onStateChange(event.target.value)}>
                <option value="">{states.loading ? "Carregando estados..." : required ? "Selecione o estado" : "Todos os estados"}</option>
                {state && !states.data?.some((item) => item.sigla === state) && <option value={state}>{state}</option>}
                {states.data?.map((item) => <option key={item.id} value={item.sigla}>{item.nome} ({item.sigla})</option>)}
            </select>
            <p id="state-help" role={stateError || states.error ? "alert" : "status"} className="mt-2 text-xs text-foreground-secondary">
                {stateError || states.error}
            </p>
            {states.error && <button type="button" className={retryClass} onClick={states.retry}>Tentar carregar estados novamente</button>}
        </div>
        <CityAutocomplete key={state} state={state} city={city}
            onCityChange={onCityChange} inputClass={inputClass}
            required={required} cityError={cityError} />
    </>;
}


function normalize(value: string) {
    return value.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");
}

function Pin() {
    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 shrink-0">
            <path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z" />
            <circle cx="12" cy="10" r="2.5" />
        </svg>
    );
}

function CityAutocomplete({ state, city, onCityChange, inputClass, required, cityError }: Pick<
    Props, "state" | "city" | "onCityChange" | "inputClass" | "required" | "cityError"
>) {
    const cities = useCities(state);
    const listId = useId();
    const inputRef = useRef<HTMLInputElement>(null);
    const listRef = useRef<HTMLUListElement>(null);
    const [open, setOpen] = useState(false);
    const [activeId, setActiveId] = useState<number | null>(null);
    const query = normalize(city);
    const disabled = !state || cities.loading || Boolean(cities.error);
    const canSuggest = !disabled && query.length >= 3;
    const suggestions = canSuggest
        ? (cities.data ?? []).filter((item) => normalize(item.nome).startsWith(query))
        : [];
    const expanded = open && canSuggest;
    const activeIndex = suggestions.findIndex((item) => item.id === activeId);
    const activeOptionId = expanded && activeIndex >= 0 ? `${listId}-${activeId}` : undefined;

    useEffect(() => {
        if (!activeOptionId) return;
        const option = listRef.current?.querySelector<HTMLElement>("[aria-selected='true']");
        option?.scrollIntoView({ block: "nearest" });
    }, [activeOptionId]);

    function selectCity(name: string) {
        if (inputRef.current?.matches(":disabled")) return;
        onCityChange(name);
        inputRef.current?.focus();
        setOpen(false);
        setActiveId(null);
    }

    function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
        if (event.nativeEvent.isComposing) return;
        if (event.key === "Escape" && open) {
            event.preventDefault();
            event.stopPropagation();
            setOpen(false);
            setActiveId(null);
            return;
        }
        if (event.key === "Tab") {
            setOpen(false);
            setActiveId(null);
            return;
        }
        if (!canSuggest) return;
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            setOpen(true);
            if (!suggestions.length) return;
            const index = !expanded || activeIndex < 0
                ? event.key === "ArrowDown" ? 0 : suggestions.length - 1
                : (activeIndex + (event.key === "ArrowDown" ? 1 : -1) + suggestions.length) % suggestions.length;
            setActiveId(suggestions[index].id);
        } else if (event.key === "Enter" && expanded) {
            // Evita enviar o formulário enquanto o usuário consulta sugestões.
            event.preventDefault();
            if (activeIndex >= 0) selectCity(suggestions[activeIndex].nome);
        }
    }

    return (
        <div onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                setOpen(false);
                setActiveId(null);
            }
        }}>
            <label htmlFor="city" className="mb-2 block text-sm font-semibold">Cidade</label>
            <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground-muted">
                    <Pin />
                </span>
                <input
                    ref={inputRef}
                    id="city"
                    name="city"
                    type="text"
                    role="combobox"
                    aria-autocomplete="list"
                    aria-expanded={expanded}
                    aria-controls={expanded ? listId : undefined}
                    aria-activedescendant={activeOptionId}
                    aria-busy={cities.loading}
                    aria-invalid={Boolean(cityError)}
                    aria-describedby="city-help"
                    autoComplete="off"
                    spellCheck={false}
                    required={required}
                    value={city}
                    disabled={disabled}
                    placeholder={!state ? "Selecione um estado primeiro" : cities.loading ? "Carregando cidades..." : "Digite pelo menos 3 caracteres"}
                    className={`${inputClass} pl-11! pr-12!`}
                    onFocus={() => setOpen(true)}
                    onClick={() => setOpen(true)}
                    onChange={(event) => {
                        onCityChange(event.target.value);
                        setOpen(true);
                        setActiveId(null);
                    }}
                    onKeyDown={handleKeyDown}
                />
                {city && !disabled && (
                    <button type="button" aria-label="Limpar cidade"
                        className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-foreground-muted hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-focus"
                        onClick={() => {
                            onCityChange("");
                            inputRef.current?.focus();
                            setOpen(false);
                            setActiveId(null);
                        }}>
                        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="h-5 w-5">
                            <path d="m6 6 12 12M18 6 6 18" />
                        </svg>
                    </button>
                )}
                {expanded && (
                    <div className="absolute inset-x-0 top-full z-40 mt-2 overflow-hidden rounded-2xl border border-border bg-surface shadow-xl">
                        <ul ref={listRef} id={listId} role="listbox" aria-label={`Cidades de ${state}`}
                            className="max-h-72 overflow-y-auto overscroll-contain py-2">
                            {suggestions.map((item) => (
                                <li key={item.id} role="presentation">
                                    <button type="button" role="option" tabIndex={-1}
                                        id={`${listId}-${item.id}`} aria-selected={activeId === item.id}
                                        className={`flex min-h-12 w-full cursor-pointer items-center gap-3 px-4 py-3 text-left text-sm transition hover:bg-primary-soft hover:text-primary-soft-foreground ${activeId === item.id ? "bg-primary-soft text-primary-soft-foreground" : "text-foreground-secondary"}`}
                                        onMouseDown={(event) => event.preventDefault()}
                                        onClick={() => selectCity(item.nome)}>
                                        <Pin />
                                        <span>{item.nome}, {state}</span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                        {!suggestions.length && (
                            <p className="px-4 pb-4 text-sm text-foreground-muted">Nenhuma cidade encontrada.</p>
                        )}
                    </div>
                )}
            </div>
            <p id="city-help" role={cityError || cities.error ? "alert" : "status"}
                className="mt-2 text-xs text-foreground-secondary">
                {cityError || cities.error || (!state
                    ? "Escolha o estado para carregar as cidades."
                    : expanded ? `${suggestions.length} cidade(s) encontrada(s). Use as setas e Enter para selecionar.`
                        : required ? "Digite pelo menos 3 caracteres e escolha uma cidade."
                            : "Digite pelo menos 3 caracteres. Deixe vazio para buscar em todo o estado.")}
            </p>
            {cities.error && (
                <button type="button" className="mt-2 min-h-11 text-sm font-semibold text-primary underline focus-visible:outline-focus"
                    onClick={cities.retry}>Tentar carregar cidades novamente</button>
            )}
        </div>
    );
}
