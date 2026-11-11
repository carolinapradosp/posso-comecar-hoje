"use client";

import { useEffect, useState } from "react";
import { loadCities, loadStates } from "@/lib/locations";
import type { BrazilianCity, BrazilianState } from "@/lib/locations";

function useRequest<T>(key: string, load: (key: string) => Promise<T>) {
    const [attempt, setAttempt] = useState(0);
    const token = `${key}:${attempt}`;
    const [result, setResult] = useState<{ token: string; data?: T; error: string }>({
        token: "", error: "",
    });
    useEffect(() => {
        if (!key) return;
        let active = true;
        load(key).then(
            (data) => { if (active) setResult({ token, data, error: "" }); },
            () => { if (active) setResult({ token, error: "Não foi possível carregar. Tente novamente." }); },
        );
        return () => { active = false; };
    }, [key, token, load]);
    const current = result.token === token ? result : undefined;
    return {
        data: key ? current?.data : undefined,
        loading: Boolean(key) && !current,
        error: key ? current?.error ?? "" : "",
        retry: () => setAttempt((value) => value + 1),
    };
}

export function useStates() {
    return useRequest<BrazilianState[]>("states", loadStates);
}

export function useCities(state: string) {
    return useRequest<BrazilianCity[]>(state, loadCities);
}
