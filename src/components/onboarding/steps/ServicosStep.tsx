"use client";

import { useState } from "react";
import { maskBRLFromDigits } from "@/lib/utils";
import type { ServiceDraft } from "../types";

type Props = {
  services: ServiceDraft[];
  onChange: (next: ServiceDraft[]) => void;
  onClearError: () => void;
};

const HOUR_OPTIONS = [0, 1, 2, 3, 4, 5, 6, 7, 8];
const MINUTE_OPTIONS = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

export function ServicosStep({ services, onChange, onClearError }: Props) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  const [draftTitle, setDraftTitle] = useState("");
  const [draftHours, setDraftHours] = useState(0);
  const [draftMinutes, setDraftMinutes] = useState(30);
  const [draftPriceMask, setDraftPriceMask] = useState("40,00");
  const [draftPriceType, setDraftPriceType] = useState<"fixed" | "from" | "free">(
    "fixed",
  );

  function openEditModal(idx: number) {
    const item = services[idx];
    if (!item) return;
    const h = Math.floor(item.durationMinutes / 60);
    const m = Math.round((item.durationMinutes % 60) / 5) * 5;
    setEditingIndex(idx);
    setDraftTitle(item.title);
    setDraftHours(Math.min(8, h));
    setDraftMinutes(m >= 60 ? 55 : m);
    setDraftPriceMask(item.priceMask || "0,00");
    setDraftPriceType(item.priceMask === "0,00" ? "free" : "fixed");
    setModalOpen(true);
  }

  function openNewModal() {
    setEditingIndex(null);
    setDraftTitle("");
    setDraftHours(0);
    setDraftMinutes(30);
    setDraftPriceMask("50,00");
    setDraftPriceType("fixed");
    setModalOpen(true);
  }

  function removeRow(idx: number) {
    if (services.length <= 1) return;
    onChange(services.filter((_, i) => i !== idx));
    onClearError();
  }

  function saveModal() {
    const totalMinutes = Math.max(5, draftHours * 60 + draftMinutes);
    const nextItem: ServiceDraft = {
      title: draftTitle.trim(),
      durationMinutes: totalMinutes,
      priceMask: draftPriceType === "free" ? "0,00" : draftPriceMask || "0,00",
    };
    if (editingIndex === null) {
      onChange([...services, nextItem]);
    } else {
      onChange(services.map((row, i) => (i === editingIndex ? nextItem : row)));
    }
    onClearError();
    setModalOpen(false);
  }

  function deleteFromModal() {
    if (editingIndex === null || services.length <= 1) return;
    removeRow(editingIndex);
    setModalOpen(false);
  }

  const canSave =
    draftTitle.trim().length >= 2 && draftHours * 60 + draftMinutes >= 5;

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="onboard-title text-[1.55rem] leading-tight sm:text-[1.7rem]">
          Comece a adicionar serviços
        </h1>
        <p className="onboard-lead mx-auto mt-2 max-w-sm text-center text-sm">
          Adicione pelo menos um serviço agora. Mais tarde você pode adicionar
          mais, editar detalhes e organizar serviços em categorias.
        </p>
      </div>

      <div className="divide-y divide-[#eeece8]">
        {services.map((s, idx) => (
          <div key={idx} className="flex items-center gap-3 py-3.5">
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
              onClick={() => openEditModal(idx)}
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
                <span className="text-base text-[#8d96a3]">›</span>
              </div>
            </button>
          </div>
        ))}
      </div>

      <div className="pt-1 text-center">
        <button
          type="button"
          onClick={openNewModal}
          className="text-sm font-semibold text-[#101820] underline-offset-4 hover:underline"
        >
          Adicionar novo serviço
        </button>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Detalhes do serviço"
        >
          <div className="max-h-[90dvh] w-full max-w-[460px] overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Fechar"
                className="rounded-lg p-1 text-xl leading-none text-[#101820] hover:bg-[#f5f2ed]"
              >
                ×
              </button>
              <h2 className="text-xl font-bold text-[#101820]">
                Detalhes do serviço
              </h2>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[#75808f]">
              Adicione as informações básicas para este serviço agora. Você
              poderá adicionar uma descrição e ajustar as configurações
              avançadas para este serviço posteriormente.
            </p>

            <div className="mt-5 space-y-4">
              <div className="relative">
                <span className="onboard-ddi-label">Nome do serviço</span>
                <input
                  className="onboard-clean-input pr-9 font-medium"
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  placeholder="Ex.: Barbear"
                  autoFocus
                />
                {draftTitle && (
                  <button
                    type="button"
                    onClick={() => setDraftTitle("")}
                    aria-label="Limpar nome"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-base text-[#8d96a3] hover:text-[#101820]"
                  >
                    ×
                  </button>
                )}
              </div>

              <div className="space-y-4 rounded-xl bg-[#f8f8f7] p-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="relative">
                    <span className="onboard-ddi-label !bg-[#f8f8f7]">
                      hora(s)
                    </span>
                    <select
                      value={draftHours}
                      onChange={(e) => setDraftHours(Number(e.target.value))}
                      className="onboard-clean-input font-medium"
                    >
                      {HOUR_OPTIONS.map((h) => (
                        <option key={h} value={h}>
                          {h}h
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="relative">
                    <span className="onboard-ddi-label !bg-[#f8f8f7]">
                      minutos
                    </span>
                    <select
                      value={draftMinutes}
                      onChange={(e) => setDraftMinutes(Number(e.target.value))}
                      className="onboard-clean-input font-medium"
                    >
                      {MINUTE_OPTIONS.map((m) => (
                        <option key={m} value={m}>
                          {m}min
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="relative">
                    <span className="onboard-ddi-label !bg-[#f8f8f7]">
                      Preço
                    </span>
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[#75808f]">
                      R$
                    </span>
                    <input
                      inputMode="numeric"
                      disabled={draftPriceType === "free"}
                      className="onboard-clean-input !pl-10 !pr-8 font-medium disabled:bg-[#f1f0ed] disabled:text-[#8d96a3]"
                      value={draftPriceType === "free" ? "0,00" : draftPriceMask}
                      onChange={(e) =>
                        setDraftPriceMask(maskBRLFromDigits(e.target.value))
                      }
                      placeholder="0,00"
                    />
                    {draftPriceType !== "free" && draftPriceMask && (
                      <button
                        type="button"
                        onClick={() => setDraftPriceMask("0,00")}
                        aria-label="Limpar preço"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-base text-[#8d96a3] hover:text-[#101820]"
                      >
                        ×
                      </button>
                    )}
                  </div>

                  <div className="relative">
                    <span className="onboard-ddi-label !bg-[#f8f8f7]">
                      Tipo de Preço
                    </span>
                    <select
                      value={draftPriceType}
                      onChange={(e) =>
                        setDraftPriceType(
                          e.target.value as "fixed" | "from" | "free",
                        )
                      }
                      className="onboard-clean-input font-medium"
                    >
                      <option value="fixed">Fixo</option>
                      <option value="from">A partir de</option>
                      <option value="free">Gratuito</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between gap-3">
              {editingIndex !== null && services.length > 1 ? (
                <button
                  type="button"
                  onClick={deleteFromModal}
                  aria-label="Excluir serviço"
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#e5e7eb] text-lg text-red-500 transition hover:bg-red-50"
                >
                  🗑
                </button>
              ) : (
                <span />
              )}

              <button
                type="button"
                disabled={!canSave}
                onClick={saveModal}
                className="onboard-cta-dark min-w-[120px] !py-3"
              >
                SALVAR
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
