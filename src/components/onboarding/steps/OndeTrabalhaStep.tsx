"use client";

import type { WorkplaceMode } from "../types";

type Props = {
  firstName: string;
  modes: WorkplaceMode[];
  onChange: (next: WorkplaceMode[]) => void;
  onClearError: () => void;
};

const OPTIONS: { id: WorkplaceMode; title: string; desc: string }[] = [
  {
    id: "establishment",
    title: "No meu estabelecimento",
    desc: "Os clientes vão até o estabelecimento, que pode ser o seu próprio local, um salão ou uma sala onde outros profissionais trabalham.",
  },
  {
    id: "client_home",
    title: "Na casa do cliente",
    desc: "Os serviços são feitos diretamente na casa do cliente.",
  },
];

export function OndeTrabalhaStep({
  firstName,
  modes,
  onChange,
  onClearError,
}: Props) {
  function toggle(id: WorkplaceMode) {
    const exists = modes.includes(id);
    const next = exists ? modes.filter((m) => m !== id) : [...modes, id];
    onChange(next);
    onClearError();
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="onboard-title text-[1.55rem] leading-tight sm:text-[1.7rem]">
          Onde você trabalha{firstName ? `, ${firstName}` : ""}?
        </h1>
      </div>

      <div className="divide-y divide-[#eeece8]">
        {OPTIONS.map((opt) => {
          const checked = modes.includes(opt.id);
          return (
            <button
              key={opt.id}
              type="button"
              role="checkbox"
              aria-checked={checked}
              onClick={() => toggle(opt.id)}
              className="flex w-full items-start gap-3.5 py-5 text-left transition hover:opacity-90"
            >
              <span
                className={`onboard-check-box mt-0.5 ${checked ? "is-checked" : ""}`}
                aria-hidden
              >
                {checked ? "✓" : ""}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[0.95rem] font-semibold text-[#101820]">
                  {opt.title}
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-[#75808f]">
                  {opt.desc}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
