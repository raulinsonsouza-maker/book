"use client";

import { formatPhone } from "@/lib/utils";

type Props = {
  businessName: string;
  accountName: string;
  phone: string;
  referralCode: string;
  onBusinessNameChange: (v: string) => void;
  onAccountNameChange: (v: string) => void;
  onPhoneChange: (v: string) => void;
  onReferralCodeChange: (v: string) => void;
  onClearError: () => void;
};

export function SobreVoceStep({
  businessName,
  accountName,
  phone,
  referralCode,
  onBusinessNameChange,
  onAccountNameChange,
  onPhoneChange,
  onReferralCodeChange,
  onClearError,
}: Props) {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="onboard-title text-[1.6rem] leading-tight sm:text-[1.75rem]">
          Sobre você
        </h1>
        <p className="onboard-lead mx-auto mt-2 max-w-xs text-center text-sm">
          Conte-nos mais sobre você e sua empresa.
        </p>
      </div>

      <div className="space-y-3.5">
        <input
          className="onboard-clean-input"
          value={businessName}
          onChange={(e) => {
            onBusinessNameChange(e.target.value);
            onClearError();
          }}
          placeholder="Nome da empresa"
          autoComplete="organization"
        />

        <input
          className="onboard-clean-input"
          value={accountName}
          onChange={(e) => {
            onAccountNameChange(e.target.value);
            onClearError();
          }}
          placeholder="Nome e sobrenome"
          autoComplete="name"
        />

        <div className="grid grid-cols-[108px_1fr] gap-2.5">
          <div className="onboard-ddi-box" aria-label="Código do país Brasil +55">
            <span className="onboard-ddi-label">Code</span>
            <span className="flex items-center gap-1.5 text-sm font-semibold text-[#101820]">
              <span aria-hidden>🇧🇷</span> +55
            </span>
          </div>
          <input
            type="tel"
            inputMode="numeric"
            className="onboard-clean-input"
            value={phone}
            onChange={(e) => {
              onPhoneChange(formatPhone(e.target.value));
              onClearError();
            }}
            placeholder="Número de telefone"
            autoComplete="tel"
          />
        </div>

        <div className="pt-2">
          <input
            className="onboard-underline-input"
            value={referralCode}
            onChange={(e) => {
              onReferralCodeChange(e.target.value);
              onClearError();
            }}
            placeholder="Possui código de indicação? (opcional)"
          />
        </div>
      </div>
    </div>
  );
}
