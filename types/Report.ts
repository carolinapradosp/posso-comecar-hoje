// types\Report.ts
export type Report = {
    id: string;
    opportunityId: string;
    opportunitySource: "mock" | "local";
    opportunityTitle: string;
    reason: string;
    observation: string;
    createdAt: string;
};

export type ReportReview = {
    reportId: string;
    note: string;
    reviewedAt: string;
    adminId: string;
    adminName: string;
};

export type AdminReport = Report & { review?: ReportReview };
