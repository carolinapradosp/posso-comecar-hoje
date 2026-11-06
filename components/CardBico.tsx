// components\CardBico.tsx
import Link from "next/link";
import Icon from "./Icon";
import { formatDateDays } from "@/lib/utils";
import { CURRENCY_FORMATTER } from "@/lib/constants";
import type { Opportunity } from "@/types/Opportunity";

type CardBicoProps = {
    opportunity: Opportunity;
    today: string;
    tomorrow: string;
};

export default function CardBico({ opportunity, today, tomorrow }: CardBicoProps) {
    return (
        <article
            className="flex flex-col rounded-2xl border border-border bg-surface p-5 text-foreground shadow-sm transition hover:border-primary-border hover:shadow-md"
        >
            <div className="flex items-center justify-between gap-2">
                <span className="rounded-lg bg-surface-muted px-2.5 py-1 text-xs font-semibold text-foreground-secondary">
                    {opportunity.category}
                </span>

                <span className="text-xs font-medium text-foreground-muted">
                    Exemplo
                </span>
            </div>

            <h3 className="mt-4 text-lg font-bold leading-snug tracking-tight">
                {opportunity.title}
            </h3>

            <p className="mt-3 text-2xl font-extrabold tracking-tight text-primary">
                {CURRENCY_FORMATTER.format(opportunity.value)}

                <span className="ml-2 text-xs font-medium tracking-normal text-foreground-muted">
                    {opportunity.unit}
                </span>
            </p>

            <div className="mt-5 space-y-2.5 text-sm text-foreground-secondary">
                <p className="flex items-center gap-2">
                    <Icon
                        name="calendar"
                        className="h-4 w-4 shrink-0 text-foreground-muted"
                    />

                    <span className="font-semibold text-foreground">
                        {formatDateDays(opportunity.date, today, tomorrow)}
                    </span>
                </p>

                <p className="flex items-center gap-2">
                    <Icon
                        name="clock"
                        className="h-4 w-4 shrink-0 text-foreground-muted"
                    />

                    {opportunity.startTime} às {opportunity.endTime}
                </p>

                <p className="flex items-start gap-2">
                    <Icon
                        name="pin"
                        className="mt-0.5 h-4 w-4 shrink-0 text-foreground-muted"
                    />

                    {opportunity.neighborhood} · {opportunity.city}
                </p>
            </div>

            <p className="mb-5 mt-4 text-sm leading-6 text-foreground-muted">
                {opportunity.description}
            </p>

            <div className="mt-auto border-t border-border-subtle pt-4">
                <p className="truncate text-sm font-semibold text-foreground">
                    {opportunity.advertiser}
                </p>

                <p className="mt-1 text-xs text-foreground-muted">
                    Anunciante fictício · anúncio demonstrativo
                </p>

                <Link
                    href={`/bicos/${opportunity.id}`}
                    aria-label={`Ver bico: ${opportunity.title}`}
                    className="mt-4 flex min-h-11 items-center justify-between rounded-xl bg-primary-soft px-4 py-3 text-sm font-bold text-primary-soft-foreground transition hover:bg-primary-soft-hover focus-visible:outline-focus"
                >
                    Ver bico
                    <Icon name="arrow" className="h-4 w-4" />
                </Link>
            </div>
        </article>
    );
}
