// types\Filters.ts
export type DateFilter = "all" | "today" | "tomorrow" | "custom";

export type Filters = {
    search: string;
    state: string;
    city: string;
    category: string;
    dateFilter: DateFilter;
    customDate: string;
};
