export type DateFilter = "all" | "today" | "tomorrow" | "custom";

export type Filters = {
  search: string;
  city: string;
  category: string;
  dateFilter: DateFilter;
  customDate: string;
};