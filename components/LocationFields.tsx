// components\LocationFields.tsx
"use client";

import { useCities, useStates } from "@/hooks/useLocations";

type Props = {
    state: string;
    city: string;
    onStateChange: (state: string) => void;
    onCityChange: (city: string) => void;
    inputClass: string;
    required?: boolean;
    stateError?: string;
    cityError?: string;
};

export default function LocationFields({
    state, city, onStateChange, onCityChange, inputClass,
    required = false, stateError, cityError,
}: Props) {
    const states = useStates();
    const cities = useCities(state);
    const retryClass = "mt-2 min-h-11 text-sm font-semibold text-primary underline focus-visible:outline-focus";
    return <>
        <div>
            <label htmlFor="state" className="mb-2 block text-sm font-semibold">Estado</label>
            <select id="state" name="state" required={required} value={state}
                disabled={states.loading || Boolean(states.error)}
                aria-busy={states.loading} aria-invalid={Boolean(stateError)}
                aria-describedby="state-help" className={inputClass}
                onChange={(event) => onStateChange(event.target.value)}>
                <option value="">{states.loading ? "Carregando estados..." : required ? "Selecione o estado" : "Todos os estados"}</option>
                {state && !states.data?.some((item) => item.sigla === state) && <option value={state}>{state}</option>}
                {states.data?.map((item) => <option key={item.id} value={item.sigla}>{item.nome} ({item.sigla})</option>)}
            </select>
            <p id="state-help" role={stateError || states.error ? "alert" : "status"} className="mt-2 text-xs text-foreground-secondary">
                {stateError || states.error}
            </p>
            {states.error && <button type="button" className={retryClass} onClick={states.retry}>Tentar carregar estados novamente</button>}
        </div>
        <div>
            <label htmlFor="city" className="mb-2 block text-sm font-semibold">Cidade</label>
            <select id="city" name="city" required={required} value={city}
                disabled={!state || cities.loading || Boolean(cities.error)}
                aria-busy={cities.loading} aria-invalid={Boolean(cityError)}
                aria-describedby="city-help" className={inputClass}
                onChange={(event) => onCityChange(event.target.value)}>
                <option value="">{!state ? "Selecione um estado primeiro" : cities.loading ? "Carregando cidades..." : required ? "Selecione a cidade" : "Todas as cidades do estado"}</option>
                {city && !cities.data?.some((item) => item.nome === city) && <option value={city}>{city}</option>}
                {cities.data?.map((item) => <option key={item.id} value={item.nome}>{item.nome}</option>)}
            </select>
            <p id="city-help" role={cityError || cities.error ? "alert" : "status"} className="mt-2 text-xs text-foreground-secondary">
                {cityError || cities.error || (!state ? "Escolha o estado para carregar as cidades." : "")}
            </p>
            {cities.error && <button type="button" className={retryClass} onClick={cities.retry}>Tentar carregar cidades novamente</button>}
        </div>
    </>;
}
