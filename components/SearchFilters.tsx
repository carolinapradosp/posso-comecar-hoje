// components/SearchFilters.tsx
"use client";

import Icon from "@/components/Icon";
import { DateFilter, Filters } from "@/types/Filters";

interface SearchFiltersProps {
    filters: Filters;
    updateFilter: <K extends keyof Filters>(key: K, value: Filters[K]) => void;
    clearFilters: () => void;
    hasFilters: boolean;
    cities: string[];
    categories: string[];
    dateFilters: { value: DateFilter; label: string }[];
    inputClass: string;
}

export default function SearchFilters({
    filters,
    updateFilter,
    clearFilters,
    hasFilters,
    cities,
    categories,
    dateFilters,
    inputClass,
}: SearchFiltersProps) {
    return (
        <div className="mt-7 rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5">
            <div className="grid gap-4 md:grid-cols-[1.5fr_1fr_1fr]">
                <div>
                    <label htmlFor="search" className="mb-2 block text-sm font-semibold">
                        Que bico você procura?
                    </label>

                    <div className="relative">
                        <span className="pointer-events-none absolute left-3.5 top-3.5 text-foreground-muted">
                            <Icon name="search" />
                        </span>

                        <input
                            id="search"
                            type="search"
                            placeholder="Ex.: atendimento, limpeza..."
                            value={filters.search}
                            onChange={(event) => updateFilter("search", event.target.value)}
                            className={`${inputClass} pl-11`}
                        />
                    </div>
                </div>

                <div>
                    <label htmlFor="city" className="mb-2 block text-sm font-semibold">
                        Em qual cidade?
                    </label>

                    <select
                        id="city"
                        value={filters.city}
                        onChange={(event) => updateFilter("city", event.target.value)}
                        className={inputClass}
                    >
                        <option value="">Todas as cidades</option>
                        {cities.map((city) => (
                            <option key={city} value={city}>
                                {city}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label htmlFor="category" className="mb-2 block text-sm font-semibold">
                        Categoria
                    </label>

                    <select
                        id="category"
                        value={filters.category}
                        onChange={(event) => updateFilter("category", event.target.value)}
                        className={inputClass}
                    >
                        <option value="">Todas as categorias</option>
                        {categories.map((category) => (
                            <option key={category} value={category}>
                                {category}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border-subtle pt-4">
                <span className="mr-1 text-sm font-medium text-foreground-muted">
                    Quando?
                </span>

                {dateFilters.map(({ value, label }) => (
                    <button
                        key={value}
                        type="button"
                        aria-pressed={filters.dateFilter === value}
                        onClick={() => updateFilter("dateFilter", value)}
                        className={`min-h-11 cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold transition ${filters.dateFilter === value
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-border bg-surface text-foreground-secondary hover:border-primary-border hover:bg-primary-soft"
                            }`}
                    >
                        {label}
                    </button>
                ))}

                {filters.dateFilter === "custom" && (
                    <div className="w-full pt-2 sm:w-auto sm:pt-0">
                        <label htmlFor="custom-date" className="sr-only">
                            Data do bico
                        </label>

                        <input
                            id="custom-date"
                            type="date"
                            value={filters.customDate}
                            onChange={(event) => updateFilter("customDate", event.target.value)}
                            className={inputClass}
                        />
                    </div>
                )}

                {hasFilters && (
                    <button
                        type="button"
                        onClick={clearFilters}
                        className="min-h-11 cursor-pointer px-2 text-sm font-semibold text-primary hover:underline sm:ml-auto focus-visible:outline-focus"
                    >
                        Limpar filtros
                    </button>
                )}
            </div>
        </div>
    );
}