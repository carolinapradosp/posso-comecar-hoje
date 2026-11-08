"use client";

import { useSyncExternalStore } from "react";
import { SESSION_KEY } from "@/lib/constants";

export function getAdvertiserPhone(): string | null {
    try {
        const raw = sessionStorage.getItem(SESSION_KEY);
        const parsed: unknown = raw ? JSON.parse(raw) : null;
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
        const session = parsed as Record<string, unknown>;
        if (session.isDemo !== true || typeof session.phone !== "string") return null;
        const phone = session.phone.replace(/\D/g, "");
        return /^[1-9]\d{9,10}$/.test(phone) && !/^(\d)\1+$/.test(phone) ? phone : null;
    } catch {
        return null;
    }
}

function getServerPhone(): null { return null; }

function subscribe(callback: () => void) {
    // O login atual grava sessionStorage diretamente. A verificação periódica
    // também cobre mudanças na mesma aba e páginas preservadas pelo Next.
    const timer = window.setInterval(callback, 1000);
    window.addEventListener("storage", callback);
    window.addEventListener("focus", callback);
    window.addEventListener("pageshow", callback);
    return () => {
        window.clearInterval(timer);
        window.removeEventListener("storage", callback);
        window.removeEventListener("focus", callback);
        window.removeEventListener("pageshow", callback);
    };
}

export function useAdvertiserPhone() {
    return useSyncExternalStore(subscribe, getAdvertiserPhone, getServerPhone);
}
