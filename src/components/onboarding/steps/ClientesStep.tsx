"use client";

import type { ClientVolume } from "../types";

type Props = {
  value: ClientVolume | null;
  onChange: (v: ClientVolume) => void;
  onClearError: () => void;
};

const OPTIONS: { id: ClientVolume; label: string }[] = [
  { id: "none", label: "Eu não tenho clientes" },
  { id: "up_to_5", label: "Até 5" },
  { id: "6_to_25", label: "6 a 25" },
  { id: "25_plus", label: "25 ou mais" },
];

export function ClientesStep({ value, onChange, onClearError }: Props) {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="onboard-title text-[1.55rem] leading-tight sm:text-[1.7rem]">
          Quantos clientes você tem atualmente?
        </h1>
      </div>

      <div className="space-y-1" role="radiogroup" aria-label="Quantidade de clientes">
        {OPTIONS.map((opt) => {
          const active = value === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => {
                onChange(opt.id);
                onClearError();
              }}
              className="flex w-full items-center gap-3.5 rounded-xl px-2 py-3.5 text-left transition hover:bg-[#faf7f1]"
            >
              <span
                className={`onboard-radio-circle ${active ? "is-checked" : ""}`}
                aria-hidden
              />
              <span className="text-[0.95rem] text-[#101820]">{opt.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
