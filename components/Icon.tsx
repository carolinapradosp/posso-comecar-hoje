type IconName = "search" | "pin" | "clock" | "arrow" | "plus" | "calendar" | "flag" | "share" | "message" | "close" | "check" | "delete";

export default function Icon({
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
        flag: (
            <path d="M5 21V4m0 0c5-4 9 4 14 0v10c-5 4-9-4-14 0" />
        ),
        share: (
            <>
                <circle cx="18" cy="5" r="3" />
                <circle cx="6" cy="12" r="3" />
                <circle cx="18" cy="19" r="3" />
                <path d="m8.6 10.5 6.8-4m-6.8 7 6.8 4" />
            </>
        ),
        message: (
            <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l-2 2v-9.5A8.5 8.5 0 0 1 10.5 4h2a8.5 8.5 0 0 1 8.5 7.5Z" />
        ),
        close: (
            <path d="m6 6 12 12M18 6 6 18" />
        ),
        check: (
            <path d="m5 12 4 4L19 6" />
        ),
        delete: (
            <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
            >
                <path d="M3 6h18M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                <path d="m5 6 1 14a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1l1-14" />
                <path d="M10 10v7M14 10v7" />
            </svg>
        )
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