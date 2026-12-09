"use client";

import type { PlatformPlanSlug } from "@/lib/billing/plans-catalog";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { formatPhone } from "@/lib/utils";

const TRIAL_FEATURES = [
  "7 dias grátis para usar tudo sem cartão de crédito",
  "Link de agendamento pronto com a sua marca",
  "Pix e cartão integrados na reserva",
  "Agenda, clientes e equipe no mesmo painel",
  "Ative sua assinatura somente depois do teste",
];

type Props = {
  accountName: string;
  email: string;
  phone: string;
  password: string;
  planSlug: string;
  onAccountNameChange: (v: string) => void;
  onEmailChange: (v: string) => void;
  onPhoneChange: (v: string) => void;
  onPasswordChange: (v: string) => void;
  onPlanChange: (slug: PlatformPlanSlug) => void;
  onClearError: () => void;
};

export function ContaStep({
  accountName,
  email,
  phone,
  password,
  onAccountNameChange,
  onEmailChange,
  onPhoneChange,
  onPasswordChange,
  onClearError,
}: Props) {
  return (
    <div className="space-y-6">
      <div>
        <span className="inline-flex items-center rounded-full bg-[var(--lp-accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--lp-ink)]">
          Teste grátis por 7 dias · Sem cartão
        </span>
        <h1 className="onboard-title mt-3 text-2xl sm:text-[1.85rem]">
          Crie sua conta e já comece a usar
        </h1>
        <p className="onboard-lead mt-2">
          Tudo o que você configurou já entra pronto no seu painel. Teste por 7
          dias grátis e ative a assinatura depois.
        </p>
      </div>

      <ul className="onboard-plan-features">
        {TRIAL_FEATURES.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>

      <div className="space-y-3 border-t border-[rgba(12,18,34,0.08)] pt-5">
        <p className="text-sm font-semibold">Seus dados de acesso</p>
        <label className="block text-sm">
          <span className="mb-1.5 block font-medium">Seu nome</span>
          <input
            className="input-field"
            value={accountName}
            onChange={(e) => {
              onAccountNameChange(e.target.value);
              onClearError();
            }}
            placeholder="Como devemos te chamar"
            autoComplete="name"
          />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium">E-mail</span>
            <input
              type="email"
              className="input-field"
              value={email}
              onChange={(e) => {
                onEmailChange(e.target.value);
                onClearError();
              }}
              placeholder="voce@email.com"
              autoComplete="email"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium">WhatsApp</span>
            <input
              type="tel"
              inputMode="numeric"
              className="input-field"
              value={phone || ""}
              onChange={(e) => {
                onPhoneChange(formatPhone(e.target.value));
                onClearError();
              }}
              placeholder="(11) 99999-9999"
              autoComplete="tel"
            />
          </label>
        </div>
        <label className="block text-sm">
          <span className="mb-1.5 block font-medium">Senha (mín. 6)</span>
          <PasswordInput
            className="input-field"
            value={password}
            minLength={6}
            onChange={(e) => {
              onPasswordChange(e.target.value);
              onClearError();
            }}
          />
        </label>
      </div>
    </div>
  );
}
