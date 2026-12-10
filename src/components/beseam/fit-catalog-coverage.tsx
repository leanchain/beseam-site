"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/i18n/locale-rules.mjs";

const copy = {
  en: ["Footwear brands", "Shoe models", "Find your fit using shoes you already own."],
  de: ["Schuhmarken", "Schuhmodelle", "Finde deine Grösse mit Schuhen, die du bereits besitzt."],
  fr: ["Marques de chaussures", "Modèles de chaussures", "Trouvez votre pointure à partir de chaussures que vous possédez déjà."],
  it: ["Marchi di calzature", "Modelli di scarpe", "Trova la tua misura usando le scarpe che possiedi già."],
  es: ["Marcas de calzado", "Modelos de calzado", "Encuentra tu talla con zapatos que ya tienes."],
  nl: ["Schoenenmerken", "Schoenmodellen", "Vind je maat met schoenen die je al hebt."],
} as const;

type Coverage = { brands: number; models: number };

export default function FitCatalogCoverage({ locale }: { locale: Locale }) {
  const [counts, setCounts] = useState<Coverage | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 5000);
    const base = (process.env.NEXT_PUBLIC_FIT_API_BASE_URL || "https://app-fit.beseam.com/api").replace(/\/+$/, "");
    void fetch(`${base}/fit/catalog-coverage/public`, {
      credentials: "omit",
      signal: controller.signal,
    }).then(async (response) => {
      if (!response.ok) return;
      const data = await response.json();
      if (Number.isSafeInteger(data.brands) && data.brands > 0 &&
          Number.isSafeInteger(data.models) && data.models > 0 &&
          !controller.signal.aborted) setCounts(data);
    }).catch(() => {}).finally(() => window.clearTimeout(timeout));
    return () => { window.clearTimeout(timeout); controller.abort(); };
  }, []);
  if (!counts) return null;
  const labels = copy[locale as keyof typeof copy] ?? copy.en;
  const rounded = (value: number) => {
    const step = value >= 10000 ? 1000 : value >= 1000 ? 100 : value >= 100 ? 10 : 1;
    return `${new Intl.NumberFormat(locale).format(Math.floor(value / step) * step)}${step > 1 ? "+" : ""}`;
  };
  return (
    <div className="mx-auto mt-9 max-w-[32rem] text-center">
      <dl className="grid grid-cols-2 divide-x divide-black/10">
        {([counts.brands, counts.models] as const).map((value, index) => (
          <div key={index} className="px-3">
            <dt className="mt-1 text-[13px] font-medium text-black/60 sm:text-[15px]">{labels[index]}</dt>
            <dd className="font-display text-[clamp(1.75rem,4vw,3rem)] font-semibold leading-tight tracking-[-0.04em] text-ink-deep">{rounded(value)}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-sm text-black/60">{labels[2]}</p>
    </div>
  );
}
