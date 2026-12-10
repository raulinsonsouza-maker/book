"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type TrialState = {
  daysLeft: number;
  trialEndsAt: string;
};

export function TrialBanner({ isTemark }: { isTemark: boolean }) {
  const [trial, setTrial] = useState<TrialState | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/billing/status")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data) return;
        if (!data.billingEnabled || data.status !== "TRIALING" || !data.trialEndsAt) {
          return;
        }
        const end = new Date(data.trialEndsAt).getTime();
        const diff = end - Date.now();
        if (diff <= 0) return;
        const daysLeft = Math.max(1, Math.ceil(diff / 86_400_000));
        setTrial({ daysLeft, trialEndsAt: data.trialEndsAt });
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  if (!trial) return null;

  const label =
    trial.daysLeft === 1
      ? "Último dia do seu teste grátis"
      : `Teste grátis: faltam ${trial.daysLeft} dias`;

  return (
    <div
      className={
        isTemark
          ? "flex flex-wrap items-center justify-between gap-2 border-b border-[#eeece8] bg-[#101820] px-4 py-2 text-[11px] leading-snug text-white sm:px-5 sm:py-2.5 sm:text-xs"
          : "flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-950 md:px-6 lg:px-8"
      }
      role="status"
    >
      <p className="font-medium">
        <span
          className={
            isTemark
              ? "mr-2 inline-block h-2 w-2 rounded-full bg-[#ffbf19]"
              : "mr-2 inline-block h-2 w-2 rounded-full bg-amber-500"
          }
          aria-hidden
        />
        {label} — aproveite todos os recursos e ative sua assinatura quando quiser.
      </p>
      <Link
        href="/onboarding/pagamento"
        className={
          isTemark
            ? "inline-flex shrink-0 items-center rounded-full bg-[#ffbf19] px-3.5 py-1 text-xs font-semibold text-[#101820] transition hover:bg-[#ffd15c]"
            : "inline-flex shrink-0 items-center rounded-md bg-foreground px-3 py-1 text-xs font-semibold text-white transition hover:opacity-90"
        }
      >
        Ativar assinatura
      </Link>
    </div>
  );
}
