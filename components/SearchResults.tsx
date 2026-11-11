// components\SearchResults.tsx
"use client";
import { ADMIN_DATA_EVENT, ADMIN_REMOVALS_KEY, getAdminStatus, readAdminOpportunities } from "@/lib/admin-opportunities";
import { OPPORTUNITIES_KEY, STORAGE_KEY } from "@/lib/constants";
import { addDays } from "@/lib/utils";
import { getOpportunityState } from "@/lib/location-state";
import type { DateFilter, Filters } from "@/types/Filters";
import { useEffect, useMemo, useState } from "react";
import SearchFilters from "./SearchFilters";
import Icon from "./Icon";
import CardBico from "./CardBico";
import mockData from "@/mock/data.json";



const INITIAL_FILTERS: Filters = {
    search: "",
    state: "",
    city: "",
    category: "",
    dateFilter: "all",
    customDate: "",
};

const CARDS_PER_PAGE = 12;
const PAGE_BUTTON_CLASS =
    "min-h-11 min-w-11 rounded-xl border px-3 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";
const PAGE_CONTROL_CLASS =
    PAGE_BUTTON_CLASS + " border-border bg-surface text-foreground-secondary enabled:hover:border-primary disabled:cursor-not-allowed disabled:opacity-50";

const CATEGORIES = mockData.categories;

// Compartilha a leitura dos exemplos, anúncios locais e remoções com o admin.
function readHomeSnapshot() {
    const data = readAdminOpportunities();
    return { data, now: Date.now() };
}

const DAY_FORMATTER = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit",
});

function getDayInSaoPaulo(now: number) {
    const parts = DAY_FORMATTER.formatToParts(new Date(now));
    const part = (type: string) => parts.find((item) => item.type === type)?.value ?? "";
    return `${part("year")}-${part("month")}-${part("day")}`;
}

const DATE_FILTERS: { value: DateFilter; label: string }[] = [
    { value: "all", label: "Todos" },
    { value: "today", label: "Hoje" },
    { value: "tomorrow", label: "Amanhã" },
    { value: "custom", label: "Escolher data" },
];


function normalize(value: string) {
    return value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
}

function readSavedFilters(): Filters {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (!saved) return { ...INITIAL_FILTERS };

        const parsed: unknown = JSON.parse(saved);

        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
            return { ...INITIAL_FILTERS };
        }

        const data = parsed as Record<string, unknown>;

        const dateFilter = DATE_FILTERS.find(
            (filter) => filter.value === data.dateFilter,
        );

        return {
            search: typeof data.search === "string" ? data.search : "",

            state: getOpportunityState(data),
            city: getOpportunityState(data) && typeof data.city === "string" ? data.city : "",

            category:
                typeof data.category === "string" &&
                    CATEGORIES.includes(data.category)
                    ? data.category
                    : "",

            dateFilter: dateFilter?.value ?? "all",

            customDate:
                typeof data.customDate === "string" &&
                    /^\d{4}-\d{2}-\d{2}$/.test(data.customDate)
                    ? data.customDate
                    : "",
        };
    } catch {
        return { ...INITIAL_FILTERS };
    }
}

export default function SearchResults() {
    const [filters, setFilters] = useState<Filters>(readSavedFilters);

    const [page, setPage] = useState(1);

    const [{ data, now }, setSnapshot] = useState(readHomeSnapshot);
    const today = getDayInSaoPaulo(now);
    const tomorrow = addDays(today, 1);
    const opportunities = data.items;
    const loadError = Boolean(data.error);

    useEffect(() => {
        function refresh() { setSnapshot(readHomeSnapshot()); }
        function handleStorage(event: StorageEvent) {
            if (event.key === null || event.key === OPPORTUNITIES_KEY || event.key === ADMIN_REMOVALS_KEY) refresh();
        }
        function handleVisibility() {
            if (document.visibilityState === "visible") refresh();
        }

        const interval = window.setInterval(refresh, 1000);
        window.addEventListener("storage", handleStorage);
        window.addEventListener(ADMIN_DATA_EVENT, refresh);
        window.addEventListener("focus", refresh);
        window.addEventListener("pageshow", refresh);
        document.addEventListener("visibilitychange", handleVisibility);
        return () => {
            window.clearInterval(interval);
            window.removeEventListener("storage", handleStorage);
            window.removeEventListener(ADMIN_DATA_EVENT, refresh);
            window.removeEventListener("focus", refresh);
            window.removeEventListener("pageshow", refresh);
            document.removeEventListener("visibilitychange", handleVisibility);
        };
    }, []);

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(filters));
        } catch {
            // A busca continua funcionando se o armazenamento estiver indisponível.
        }
    }, [filters]);

    function updateFilter<K extends keyof Filters>(key: K, value: Filters[K]) {
        setPage(1);
        setFilters((current) => ({
            ...current,
            [key]: value,
            ...(key === "state" ? { city: "" } : {}),
        }));
    }

    function clearFilters() {
        setPage(1);
        setFilters({ ...INITIAL_FILTERS });
    }

    const results = useMemo(() => {
        if (loadError) return [];
        const search = normalize(filters.search.trim());

        const selectedDate =
            filters.dateFilter === "today"
                ? today
                : filters.dateFilter === "tomorrow"
                    ? tomorrow
                    : filters.dateFilter === "custom"
                        ? filters.customDate
                        : "";

        return opportunities
            .filter((opportunity) => getAdminStatus(opportunity, now) === "open")
            .filter((opportunity) => {
                const searchableText = normalize(
                    [
                        opportunity.title,
                        opportunity.description,
                        opportunity.category,
                        opportunity.neighborhood,
                        opportunity.city,
                        opportunity.advertiser,
                    ].join(" "),
                );

                return (
                    (!search || searchableText.includes(search)) &&
                    (!filters.state || getOpportunityState(opportunity) === filters.state) &&
                    (!filters.city || opportunity.city === filters.city) &&
                    (!filters.category || opportunity.category === filters.category) &&
                    (!selectedDate || opportunity.date === selectedDate)
                );
            })
            .sort((a, b) =>
                `${a.date}T${a.startTime}`.localeCompare(
                    `${b.date}T${b.startTime}`,
                ),
            );
    }, [opportunities, filters, today, tomorrow, now, loadError]);

    const totalPages = Math.ceil(results.length / CARDS_PER_PAGE);
    const currentPage = Math.min(page, Math.max(1, totalPages));
    const startIndex = (currentPage - 1) * CARDS_PER_PAGE;
    const pageResults = results.slice(startIndex, startIndex + CARDS_PER_PAGE);

    function goToPage(nextPage: number) {
        if (nextPage < 1 || nextPage > totalPages || nextPage === currentPage) return;

        setPage(nextPage);
        const heading = document.getElementById("opportunities-title");
        heading?.focus({ preventScroll: true });
        heading?.scrollIntoView({ block: "start" });
    }

    const hasFilters =
        filters.search !== "" ||
        filters.state !== "" ||
        filters.city !== "" ||
        filters.category !== "" ||
        filters.dateFilter !== "all";

    const inputClass =
        "w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-foreground outline-none transition focus:border-focus focus:ring-4 focus:ring-focus/10";

    return (
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 pt-8 sm:px-6 sm:pt-12">
            <section aria-labelledby="page-title">
                <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-primary">
                    Trabalho pontual. Contato direto.
                </p>

                <h1
                    id="page-title"
                    className="max-w-2xl text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl"
                >
                    Seu próximo bico
                    <span className="text-primary"> começa aqui.</span>
                </h1>

                <p className="mt-4 max-w-xl text-sm leading-6 text-foreground-secondary sm:text-base">
                    Encontre oportunidades na sua região e combine os detalhes com quem
                    precisa de ajuda. Sem currículo e sem cadastro.
                </p>

                <SearchFilters
                    filters={filters}
                    updateFilter={updateFilter}
                    clearFilters={clearFilters}
                    hasFilters={hasFilters}
                    categories={CATEGORIES}
                    dateFilters={DATE_FILTERS}
                    inputClass={inputClass}
                />
            </section>

            <section
                id="oportunidades"
                aria-labelledby="opportunities-title"
                className="mt-9 scroll-mt-6"
            >
                <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <h2
                            id="opportunities-title"
                            tabIndex={-1}
                            className="text-xl font-bold tracking-tight sm:text-2xl"
                        >
                            {filters.city
                                ? `Bicos em ${filters.city} / ${filters.state}`
                                : filters.state ? `Bicos em ${filters.state}` : "Encontre uma oportunidade"}
                        </h2>

                        <p
                            role="status"
                            aria-live="polite"
                            className="mt-1 text-sm text-foreground-muted"
                        >
                            {loadError ? "Lista temporariamente indisponível" : (
                                <>
                                    {totalPages > 1 && `Exibindo ${startIndex + 1} a ${startIndex + pageResults.length} de `}
                                    {results.length}{" "}
                                    {results.length === 1 ? "bico disponível" : "bicos disponíveis"}
                                </>
                            )}
                        </p>
                    </div>

                    <span className="text-xs text-foreground-muted">
                        Ordenados por data e horário
                    </span>
                </div>

                {loadError ? (
                    <div role="alert" className="rounded-2xl border border-warning-border bg-warning-soft px-6 py-10 text-center text-warning-foreground">
                        <h3 className="text-lg font-bold">Não foi possível conferir os bicos disponíveis.</h3>
                        <p className="mt-3 text-sm leading-6">Tente carregar a lista novamente.</p>
                        <button type="button" onClick={() => setSnapshot(readHomeSnapshot())}
                            className="mt-5 min-h-11 cursor-pointer rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground hover:bg-primary-hover focus-visible:outline-focus">
                            Tentar novamente
                        </button>
                    </div>
                ) : results.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-border-strong bg-surface px-6 py-14 text-center">
                        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary-soft text-primary">
                            <Icon name="search" className="h-6 w-6" />
                        </span>

                        <h3 className="mt-4 text-lg font-bold">
                            Nenhum bico disponível por aqui
                        </h3>

                        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-foreground-muted">
                            Tente outra cidade, altere a data ou use uma busca mais ampla.
                        </p>

                        <button
                            type="button"
                            onClick={clearFilters}
                            className="mt-5 min-h-11 cursor-pointer rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground transition hover:bg-primary-hover focus-visible:outline-focus"
                        >
                            Ver bicos disponíveis
                        </button>
                    </div>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {pageResults.map((opportunity) => (
                            <CardBico
                                key={opportunity.id}
                                opportunity={opportunity}
                                today={today}
                                tomorrow={tomorrow}
                            />
                        ))}
                    </div>
                )}
                {totalPages > 1 && (
                    <nav
                        aria-label="Paginação das oportunidades"
                        className="mt-7 flex flex-wrap items-center justify-center gap-2"
                    >
                        <button
                            type="button"
                            onClick={() => goToPage(currentPage - 1)}
                            disabled={currentPage === 1}
                            className={PAGE_CONTROL_CLASS}
                        >
                            Anterior
                        </button>

                        {Array.from({ length: totalPages }, (_, index) => {
                            const number = index + 1;
                            const active = number === currentPage;

                            return (
                                <button
                                    key={number}
                                    type="button"
                                    aria-label={`Página ${number}`}
                                    aria-current={active ? "page" : undefined}
                                    onClick={() => goToPage(number)}
                                    className={active
                                        ? `${PAGE_BUTTON_CLASS} border-primary bg-primary text-primary-foreground`
                                        : PAGE_CONTROL_CLASS}
                                >
                                    {number}
                                </button>
                            );
                        })}

                        <button
                            type="button"
                            onClick={() => goToPage(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            className={PAGE_CONTROL_CLASS}
                        >
                            Próxima
                        </button>
                    </nav>
                )}
            </section>

            <aside className="mt-8 flex items-start gap-3 rounded-xl border border-primary-border bg-primary-soft/70 p-4">
                <span
                    aria-hidden="true"
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-soft-hover text-sm font-bold text-primary-soft-foreground"
                >
                    !
                </span>

                <p className="text-sm leading-6 text-primary-soft-foreground">
                    <strong>Não faça pagamentos para se candidatar.</strong> Combine
                    atividades, horários e pagamento diretamente com o anunciante.
                </p>
            </aside>
        </main>
    );
}