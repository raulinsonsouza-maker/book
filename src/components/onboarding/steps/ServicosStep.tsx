"use client";

import { useState } from "react";
import { maskBRLFromDigits } from "@/lib/utils";
import type { ServiceDraft } from "../types";

type Props = {
  services: ServiceDraft[];
  onChange: (next: ServiceDraft[]) => void;
  onClearError: () => void;
};

export function ServicosStep({ services, onChange, onClearError }: Props) {
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  function updateRow(idx: number, patch: Partial<ServiceDraft>) {
    onChange(services.map((row, i) => (i === idx ? { ...row, ...patch } : row)));
    onClearError();
  }

  function addRow() {
    const nextIdx = services.length;
    onChange([
      ...services,
      { title: "Novo serviço", durationMinutes: 30, priceMask: "50,00" },
    ]);
    setEditingIndex(nextIdx);
    onClearError();
  }

  function removeRow(idx: number) {
    if (services.length <= 1) return;
    onChange(services.filter((_, i) => i !== idx));
    if (editingIndex === idx) setEditingIndex(null);
    onClearError();
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="onboard-title text-[1.55rem] leading-tight sm:text-[1.7rem]">
          Comece a adicionar serviços
        </h1>
        <p className="onboard-lead mx-auto mt-2 max-w-sm text-center text-sm">
          Adicione pelo menos um serviço agora. Mais tarde você pode adicionar mais, editar detalhes e organizar serviços em categorias.
        </p>
      </div>

      <div className="divide-y divide-[#eeece8]">
        {services.map((s, idx) => {
          const isEditing = editingIndex === idx;
          return (
            <div key={idx} className="py-3.5">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => removeRow(idx)}
                  disabled={services.length <= 1}
                  aria-label="Remover serviço"
                  className="shrink-0 rounded-lg p-1.5 text-[#8d96a3] transition hover:bg-[#f5f2ed] hover:text-[#101820] disabled:opacity-30"
                >
                  🗑
                </button>

                <button
                  type="button"
                  onClick={() => setEditingIndex(isEditing ? null : idx)}
                  className="flex min-w-0 flex-1 items-center justify-between gap-3 text-left"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-[#101820]">
                      {s.title.trim() || "Serviço sem nome"}
                    </div>
                    <div className="text-xs text-[#8d96a3]">
                      {s.durationMinutes}min
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="text-sm font-medium tabular-nums text-[#101820]">
                      R$ {s.priceMask || "0,00"}
                    </span>
                    <span
                      className={`text-base text-[#8d96a3] transition-transform ${
                        isEditing ? "rotate-90" : ""
                      }`}
                    >
                      ›
                    </span>
                  </div>
                </button>
              </div>

              {isEditing && (
                <div className="mt-3 grid grid-cols-1 gap-2.5 rounded-xl bg-[#faf7f1] p-3 sm:grid-cols-12">
                  <div className="sm:col-span-6">
                    <label className="mb-1 block text-[11px] font-medium text-[#75808f]">
                      Nome do serviço
                    </label>
                    <input
                      className="onboard-clean-input !py-2 !text-sm"
                      value={s.title}
                      onChange={(e) => updateRow(idx, { title: e.target.value })}
                      placeholder="Ex.: Corte masculino"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="mb-1 block text-[11px] font-medium text-[#75808f]">
                      Duração (min)
                    </label>
                    <input
                      type="number"
                      min={5}
                      max={480}
                      step={5}
                      className="onboard-clean-input !py-2 !text-sm"
                      value={s.durationMinutes}
                      onChange={(e) =>
                        updateRow(idx, {
                          durationMinutes: Math.max(
                            5,
                            Number(e.target.value) || 30,
                          ),
                        })
                      }
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="mb-1 block text-[11px] font-medium text-[#75808f]">
                      Preço (R$)
                    </label>
                    <input
                      inputMode="numeric"
                      className="onboard-clean-input !py-2 !text-sm"
                      value={s.priceMask}
                      onChange={(e) =>
                        updateRow(idx, {
                          priceMask: maskBRLFromDigits(e.target.value),
                        })
                      }
                      placeholder="0,00"
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="pt-1 text-center">
        <button
          type="button"
          onClick={addRow}
          className="text-sm font-semibold text-[#101820] underline-offset-4 hover:underline"
        >
          + Adicionar novo serviço
        </button>
      </div>
    </div>
  );
}
