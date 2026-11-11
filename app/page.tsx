// app/page.tsx
"use client";

import {
  useSyncExternalStore,
} from "react";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { getClientSnapshot, getServerSnapshot, subscribeToHydration } from "@/lib/utils";
import SearchResults from "@/components/SearchResults";

function LoadingContent() {
  return (
    <main
      id="oportunidades"
      aria-busy="true"
      className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6"
    >
      <p role="status" className="text-sm text-foreground-secondary">
        Carregando oportunidades...
      </p>

      <div
        aria-hidden="true"
        className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3"
      >
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-80 animate-pulse rounded-2xl border border-border bg-surface-muted motion-reduce:animate-none"
          />
        ))}
      </div>
    </main>
  );
}

export default function HomePage() {
  const hydrated = useSyncExternalStore(
    subscribeToHydration,
    getClientSnapshot,
    getServerSnapshot,
  );

  return (
    <div className="flex min-h-screen flex-col bg-background font-sans text-foreground">
      <a
        href="#oportunidades"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-surface focus:p-4"
      >
        Pular para oportunidades
      </a>

      <Header />

      {hydrated ? <SearchResults /> : <LoadingContent />}

      <Footer />
    </div>
  );
}

