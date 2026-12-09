"use client";

import { SubscriptionSubscribeButton } from "@/components/billing/SubscriptionSubscribeButton";

export function SubscriptionBlocked({
  reason,
  supportEmail,
}: {
  reason: string;
  supportEmail?: string | null;
}) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center space-y-4 text-center">
      <div className="surface w-full space-y-5 p-8">
        <span className="inline-flex items-center rounded-full bg-[var(--muted-bg)] px-3 py-1 text-xs font-semibold text-[var(--foreground)]">
          Período de teste encerrado
        </span>
        <h1 className="text-xl font-semibold tracking-tight">
          Ative sua assinatura para continuar
        </h1>
        <p className="text-sm leading-relaxed text-muted">{reason}</p>
        <div className="flex flex-col items-center gap-2 pt-1">
          <SubscriptionSubscribeButton />
          {supportEmail && (
            <a
              href={`mailto:${supportEmail}`}
              className="btn-secondary inline-block"
            >
              Falar com suporte
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
