"use client";

import Link from "next/link";
import {
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import mockData from "@/mock/data.json";

type DateFilter = "all" | "today" | "tomorrow" | "custom";

type Filters = {
  search: string;
  city: string;
  category: string;
  dateFilter: DateFilter;
  customDate: string;
};

type Opportunity = {
  id: string;
  title: string;
  category: string;
  description: string;
  value: number;
  unit: "por hora" | "pela diária" | "pelo serviço";
  date: string;
  startTime: string;
  endTime: string;
  neighborhood: string;
  city: string;
  advertiser: string;
};

type IconName = "search" | "pin" | "clock" | "arrow" | "plus" | "calendar";

const INITIAL_FILTERS: Filters = {
  search: "",
  city: "",
  category: "",
  dateFilter: "all",
  customDate: "",
};

const STORAGE_KEY = "posso-comecar-hoje:filters";

const CITIES = mockData.cities;
const CATEGORIES = mockData.categories;
const OPPORTUNITIES = mockData.opportunities as Opportunity[];

const DATE_FILTERS: { value: DateFilter; label: string }[] = [
  { value: "all", label: "Todos" },
  { value: "today", label: "Hoje" },
  { value: "tomorrow", label: "Amanhã" },
  { value: "custom", label: "Escolher data" },
];

const CURRENCY_FORMATTER = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 0,
});

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function getToday() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? "";

  return `${get("year")}-${get("month")}-${get("day")}`;
}

function addDays(date: string, days: number) {
  const result = new Date(`${date}T12:00:00Z`);

  result.setUTCDate(result.getUTCDate() + days);

  return result.toISOString().slice(0, 10);
}

function formatDate(date: string, today: string, tomorrow: string) {
  if (date === today) return "Hoje";
  if (date === tomorrow) return "Amanhã";

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(`${date}T12:00:00Z`));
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

function subscribeToHydration() {
  return () => { };
}

function getClientSnapshot() {
  return true;
}

function getServerSnapshot() {
  return false;
}

function Icon({
  name,
  className = "h-5 w-5",
}: {
  name: IconName;
  className?: string;
}) {
  const paths = {
    search: (
      <>
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="m16 16 4 4" />
      </>
    ),
    pin: (
      <>
        <path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
    plus: <path d="M12 5v14M5 12h14" />,
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 11h18" />
      </>
    ),
  };

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {paths[name]}
    </svg>
  );
}

function SiteHeader() {
  return (
    <>
      <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs leading-relaxed text-amber-900">
        <strong>Versão demonstrativa.</strong> Todos os anúncios abaixo são
        exemplos para testar a navegação.
      </div>

      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6">
          <Link
            href="/"
            aria-label="Posso Começar Hoje — início"
            className="flex items-center gap-2.5"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-white">
              <Icon name="arrow" className="h-6 w-6 -rotate-45" />
            </span>

            <span className="text-sm font-extrabold leading-tight tracking-tight sm:text-base">
              Posso Começar
              <span className="block text-emerald-700">Hoje</span>
            </span>
          </Link>

          <nav
            aria-label="Navegação principal"
            className="flex items-center gap-3 sm:gap-6"
          >
            <Link
              href="/meus-anuncios"
              className="inline-flex min-h-11 items-center text-xs font-semibold text-slate-600 transition hover:text-emerald-700 sm:text-sm"
            >
              Meus anúncios
            </Link>

            <Link
              href="/publicar"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-800 sm:px-5 sm:text-sm"
            >
              <Icon name="plus" className="h-4 w-4" />
              Publicar um bico
            </Link>
          </nav>
        </div>
      </header>
    </>
  );
}

function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 px-4 py-6 sm:flex-row sm:items-center sm:px-6">
        <p className="text-sm font-semibold text-slate-500">
          Posso Começar Hoje
        </p>

        <nav
          aria-label="Informações legais"
          className="flex gap-5 text-sm text-slate-500"
        >
          <Link href="/termos" className="hover:text-emerald-700">
            Termos de uso
          </Link>

          <Link href="/privacidade" className="hover:text-emerald-700">
            Privacidade
          </Link>
        </nav>
      </div>
    </footer>
  );
}

function LoadingContent() {
  return (
    <main
      id="oportunidades"
      aria-busy="true"
      className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6"
    >
      <p role="status" className="text-sm text-slate-600">
        Carregando oportunidades...
      </p>

      <div
        aria-hidden="true"
        className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3"
      >
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 motion-reduce:animate-none"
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
    <div className="flex min-h-screen flex-col bg-[#f7f8fa] font-sans text-slate-900">
      <a
        href="#oportunidades"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:p-4"
      >
        Pular para oportunidades
      </a>

      <SiteHeader />

      {hydrated ? <HomeContent /> : <LoadingContent />}

      <SiteFooter />
    </div>
  );
}

function HomeContent() {
  const [filters, setFilters] = useState<Filters>(readSavedFilters);

  // Inicializados uma vez, após a hidratação no navegador.
  const [referenceDates] = useState(() => {
    const today = getToday();

    return {
      today,
      tomorrow: addDays(today, 1),
    };
  });

  const { today, tomorrow } = referenceDates;
  const opportunities = OPPORTUNITIES;

  // Sincroniza as preferências com o navegador, sem chamar setState.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(filters));
    } catch {
      // A busca continua funcionando se o armazenamento estiver indisponível.
    }
  }, [filters]);

  function updateFilter<K extends keyof Filters>(key: K, value: Filters[K]) {
    setFilters((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function clearFilters() {
    setFilters({ ...INITIAL_FILTERS });
  }

  const results = useMemo(() => {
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
  }, [opportunities, filters, today, tomorrow]);

  const hasFilters =
    filters.search !== "" ||
    filters.city !== "" ||
    filters.category !== "" ||
    filters.dateFilter !== "all";

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10";

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 pt-8 sm:px-6 sm:pt-12">
      <section aria-labelledby="page-title">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">
          Trabalho pontual. Contato direto.
        </p>

        <h1
          id="page-title"
          className="max-w-2xl text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl"
        >
          Seu próximo bico
          <span className="text-emerald-700"> começa aqui.</span>
        </h1>

        <p className="mt-4 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
          Encontre oportunidades na sua região e combine os detalhes com quem
          precisa de ajuda. Sem currículo e sem cadastro.
        </p>

        <div className="mt-7 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="grid gap-4 md:grid-cols-[1.5fr_1fr_1fr]">
            <div>
              <label
                htmlFor="search"
                className="mb-2 block text-sm font-semibold"
              >
                Que bico você procura?
              </label>

              <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-3.5 text-slate-400">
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

          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
            <span className="mr-1 text-sm font-medium text-slate-500">
              Quando?
            </span>

            {DATE_FILTERS.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                aria-pressed={filters.dateFilter === value}
                onClick={() => updateFilter("dateFilter", value)}
                className={`min-h-11 cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold transition ${filters.dateFilter === value
                  ? "border-emerald-700 bg-emerald-700 text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:bg-emerald-50"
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
                className="min-h-11 cursor-pointer px-2 text-sm font-semibold text-emerald-700 hover:underline sm:ml-auto"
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
              className="text-xl font-bold tracking-tight sm:text-2xl"
            >
              {filters.city
                ? `Bicos em ${filters.city}`
                : "Encontre uma oportunidade"}
            </h2>

            <p
              role="status"
              aria-live="polite"
              className="mt-1 text-sm text-slate-500"
            >
              {results.length}{" "}
              {results.length === 1
                ? "oportunidade demonstrativa"
                : "oportunidades demonstrativas"}
            </p>
          </div>

          <span className="text-xs text-slate-500">
            Ordenados por data e horário
          </span>
        </div>

        {results.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
              <Icon name="search" className="h-6 w-6" />
            </span>

            <h3 className="mt-4 text-lg font-bold">
              Nenhum bico encontrado por aqui
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
              Tente outra cidade, altere a data ou use uma busca mais ampla.
            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 min-h-11 cursor-pointer rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-800"
            >
              Ver todos os exemplos
            </button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {results.map((opportunity) => (
              <article
                key={opportunity.id}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-emerald-300 hover:shadow-md"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                    {opportunity.category}
                  </span>

                  <span className="text-xs font-medium text-slate-500">
                    Exemplo
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-bold leading-snug tracking-tight">
                  {opportunity.title}
                </h3>

                <p className="mt-3 text-2xl font-extrabold tracking-tight text-emerald-700">
                  {CURRENCY_FORMATTER.format(opportunity.value)}

                  <span className="ml-2 text-xs font-medium tracking-normal text-slate-500">
                    {opportunity.unit}
                  </span>
                </p>

                <div className="mt-5 space-y-2.5 text-sm text-slate-600">
                  <p className="flex items-center gap-2">
                    <Icon
                      name="calendar"
                      className="h-4 w-4 shrink-0 text-slate-400"
                    />

                    <span className="font-semibold text-slate-800">
                      {formatDate(opportunity.date, today, tomorrow)}
                    </span>
                  </p>

                  <p className="flex items-center gap-2">
                    <Icon
                      name="clock"
                      className="h-4 w-4 shrink-0 text-slate-400"
                    />

                    {opportunity.startTime} às {opportunity.endTime}
                  </p>

                  <p className="flex items-start gap-2">
                    <Icon
                      name="pin"
                      className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
                    />

                    {opportunity.neighborhood} · {opportunity.city}
                  </p>
                </div>

                <p className="mb-5 mt-4 text-sm leading-6 text-slate-500">
                  {opportunity.description}
                </p>

                <div className="mt-auto border-t border-slate-100 pt-4">
                  <p className="truncate text-sm font-semibold text-slate-700">
                    {opportunity.advertiser}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Anunciante fictício · anúncio demonstrativo
                  </p>

                  <Link
                    href={`/bicos/${opportunity.id}`}
                    aria-label={`Ver bico: ${opportunity.title}`}
                    className="mt-4 flex min-h-11 items-center justify-between rounded-xl bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800 transition hover:bg-emerald-100"
                  >
                    Ver bico
                    <Icon name="arrow" className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <aside className="mt-8 flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50/70 p-4">
        <span
          aria-hidden="true"
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-800"
        >
          !
        </span>

        <p className="text-sm leading-6 text-emerald-900">
          <strong>Não faça pagamentos para se candidatar.</strong> Combine
          atividades, horários e pagamento diretamente com o anunciante.
        </p>
      </aside>
    </main>
  );
}