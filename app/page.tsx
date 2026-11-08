// app\page.tsx
"use client";

import {
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import mockData from "@/mock/data.json";
import Footer from "@/components/Footer";
import Icon from "@/components/Icon";
import Header from "@/components/Header";
import { addDays, getClientSnapshot, getServerSnapshot, subscribeToHydration } from "@/lib/utils";
import CardBico from "@/components/CardBico";
import { OPPORTUNITIES_KEY } from "@/lib/constants";
import { ADMIN_DATA_EVENT, ADMIN_REMOVALS_KEY, getAdminStatus, readAdminOpportunities } from "@/lib/admin-opportunities";

type DateFilter = "all" | "today" | "tomorrow" | "custom";

type Filters = {
  search: string;
  city: string;
  category: string;
  dateFilter: DateFilter;
  customDate: string;
};

const INITIAL_FILTERS: Filters = {
  search: "",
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

const STORAGE_KEY = "posso-comecar-hoje:filters";

const CITIES = mockData.cities;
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

      city:
        typeof data.city === "string" && CITIES.includes(data.city)
          ? data.city
          : "",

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

function LoadingContent() {
  return (
    <main
      id="oportunidades"
      aria-busy="true"
      className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6"
    >
      <p role="status" className="text-sm text-foreground-secondary">
        Carregando oportunidades...
      </p>

      <div
        aria-hidden="true"
        className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3"
      >
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-80 animate-pulse rounded-2xl border border-border bg-surface-muted motion-reduce:animate-none"
          />
        ))}
      </div>
    </main>
  );
}

export default function HomePage() {
  const hydrated = useSyncExternalStore(
    subscribeToHydration,
    getClientSnapshot,
    getServerSnapshot,
  );

  return (
    <div className="flex min-h-screen flex-col bg-background font-sans text-foreground">
      <a
        href="#oportunidades"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-surface focus:p-4"
      >
        Pular para oportunidades
      </a>

      <Header />

      {hydrated ? <HomeContent /> : <LoadingContent />}

      <Footer />
    </div>
  );
}

function HomeContent() {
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
    // Também percebe alterações na mesma aba e a passagem do horário de início.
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

  // Sincroniza as preferências com o navegador, sem chamar setState.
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
    }));
  }

  function clearFilters() {
    setPage(1);
    setFilters({ ...INITIAL_FILTERS });
  }

  const results = useMemo(() => {
    // Não exibe uma lista potencialmente desatualizada se a leitura falhar.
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

        <div className="mt-7 rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5">
          <div className="grid gap-4 md:grid-cols-[1.5fr_1fr_1fr]">
            <div>
              <label
                htmlFor="search"
                className="mb-2 block text-sm font-semibold"
              >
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
                  onChange={(event) =>
                    updateFilter("search", event.target.value)
                  }
                  className={`${inputClass} pl-11`}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="city"
                className="mb-2 block text-sm font-semibold"
              >
                Em qual cidade?
              </label>

              <select
                id="city"
                value={filters.city}
                onChange={(event) =>
                  updateFilter("city", event.target.value)
                }
                className={inputClass}
              >
                <option value="">Todas as cidades</option>

                {CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="category"
                className="mb-2 block text-sm font-semibold"
              >
                Categoria
              </label>

              <select
                id="category"
                value={filters.category}
                onChange={(event) =>
                  updateFilter("category", event.target.value)
                }
                className={inputClass}
              >
                <option value="">Todas as categorias</option>

                {CATEGORIES.map((category) => (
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

            {DATE_FILTERS.map(({ value, label }) => (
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
                  onChange={(event) =>
                    updateFilter("customDate", event.target.value)
                  }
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
                ? `Bicos em ${filters.city}`
                : "Encontre uma oportunidade"}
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