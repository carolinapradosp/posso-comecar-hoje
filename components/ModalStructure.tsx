// components\ModalStructure.tsx
"use client";

import { useEffect, useId, useRef } from "react";
import type { ReactNode } from "react";

type ModalStructureProps = {
    open: boolean;
    onClose: () => void;
    title: string;
    description?: string;
    children?: ReactNode;
    footer?: ReactNode;
};

export default function ModalStructure({
    open, onClose, title, description, children, footer,
}: ModalStructureProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const titleId = useId();
    const descriptionId = useId();

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (open && !dialog.open) {
            dialog.showModal();
            dialog.querySelector<HTMLElement>("[data-modal-focus]")?.focus();
            return;
        }

        if (!open && dialog.open) dialog.close();
    }, [open]);

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby={titleId}
            aria-describedby={description ? descriptionId : undefined}
            onCancel={(event) => {
                event.preventDefault();
                onClose();
            }}
            onClose={(event) => {
                if (open && !event.currentTarget.open) onClose();
            }}
            className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%_-_2rem)] max-w-lg overflow-y-auto rounded-2xl border-0 bg-surface p-0 text-foreground shadow-2xl backdrop:bg-overlay"
        >
            <div className="p-5 sm:p-7">
                <div className="flex items-start justify-between gap-4">
                    <h2 id={titleId} className="text-2xl font-extrabold tracking-tight">
                        {title}
                    </h2>

                    <button
                        type="button"
                        aria-label="Fechar modal"
                        onClick={onClose}
                        className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-foreground-muted transition hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                    >
                        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none"
                            stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="h-5 w-5"
                        >
                            <path d="m6 6 12 12M18 6 6 18" />
                        </svg>
                    </button>
                </div>

                {description && (
                    <p id={descriptionId} className="mt-3 text-sm leading-7 text-foreground-secondary">
                        {description}
                    </p>
                )}

                {children && <div className="mt-5">{children}</div>}
                {footer && (
                    <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
                        {footer}
                    </div>
                )}
            </div>
        </dialog>
    );
}
