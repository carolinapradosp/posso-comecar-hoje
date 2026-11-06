export type Opportunity = {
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