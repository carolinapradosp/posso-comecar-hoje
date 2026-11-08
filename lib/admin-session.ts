export const ADMIN_SESSION_KEY = "posso-comecar-hoje:admin-session";
export const ADMIN_SESSION_EVENT = "posso-comecar-hoje:admin-session-change";

export type AdminSession = {
    id: string;
    name: string;
    email: string;
    role: "admin";
    isDemo: true;
    signedInAt: string;
};

export function parseAdminSession(raw: string | null): AdminSession | null {
    if (!raw) return null;
    try {
        const value: unknown = JSON.parse(raw);
        if (!value || typeof value !== "object" || Array.isArray(value)) return null;
        const item = value as Record<string, unknown>;
        if (typeof item.id !== "string" || !item.id ||
            typeof item.name !== "string" || !item.name ||
            typeof item.email !== "string" || !item.email ||
            item.role !== "admin" || item.isDemo !== true ||
            typeof item.signedInAt !== "string" || !Number.isFinite(Date.parse(item.signedInAt))) return null;
        return item as AdminSession;
    } catch {
        return null;
    }
}

export function getAdminSnapshot(): string | null {
    try { return sessionStorage.getItem(ADMIN_SESSION_KEY); }
    catch { return null; }
}

export function getAdminServerSnapshot(): null { return null; }

export function subscribeAdminSession(callback: () => void) {
    window.addEventListener("storage", callback);
    window.addEventListener("focus", callback);
    window.addEventListener(ADMIN_SESSION_EVENT, callback);
    return () => {
        window.removeEventListener("storage", callback);
        window.removeEventListener("focus", callback);
        window.removeEventListener(ADMIN_SESSION_EVENT, callback);
    };
}

export function saveAdminSession(session: AdminSession) {
    sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(session));
    window.dispatchEvent(new Event(ADMIN_SESSION_EVENT));
}

export function clearAdminSession() {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    window.dispatchEvent(new Event(ADMIN_SESSION_EVENT));
}
