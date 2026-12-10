"use client";

import { useState } from "react";
import type { AvailabilityRuleDraft } from "../types";

const DAYS: { dayOfWeek: number; label: string }[] = [
  { dayOfWeek: 1, label: "Segunda-feira" },
  { dayOfWeek: 2, label: "Terça-feira" },
  { dayOfWeek: 3, label: "Quarta-feira" },
  { dayOfWeek: 4, label: "Quinta-feira" },
  { dayOfWeek: 5, label: "Sexta-feira" },
  { dayOfWeek: 6, label: "Sábado" },
  { dayOfWeek: 0, label: "Domingo" },
];

const TIME_OPTIONS: string[] = [];
for (let h = 0; h < 24; h++) {
  for (const m of [0, 30]) {
    TIME_OPTIONS.push(
      `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`,
    );
  }
}

type BreakDraft = {
  startTime: string;
  endTime: string;
};

type Props = {
  hours: AvailabilityRuleDraft[];
  onChange: (next: AvailabilityRuleDraft[]) => void;
};

function rulesToDayConfig(dayRules: AvailabilityRuleDraft[]) {
  const sorted = [...dayRules].sort((a, b) =>
    a.startTime.localeCompare(b.startTime),
  );
  if (sorted.length === 0) {
    return { startTime: "10:00", endTime: "19:00", breaks: [] as BreakDraft[] };
  }
  const startTime = sorted[0].startTime;
  const endTime = sorted[sorted.length - 1].endTime;
  const breaks: BreakDraft[] = [];
  for (let i = 0; i < sorted.length - 1; i++) {
    if (sorted[i].endTime < sorted[i + 1].startTime) {
      breaks.push({
        startTime: sorted[i].endTime,
        endTime: sorted[i + 1].startTime,
      });
    }
  }
  return { startTime, endTime, breaks };
}

function dayConfigToRules(
  dayOfWeek: number,
  startTime: string,
  endTime: string,
  breaks: BreakDraft[],
): AvailabilityRuleDraft[] {
  if (startTime >= endTime) return [];
  const validBreaks = [...breaks]
    .filter(
      (b) =>
        b.startTime > startTime &&
        b.endTime < endTime &&
        b.startTime < b.endTime,
    )
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const rules: AvailabilityRuleDraft[] = [];
  let cursor = startTime;
  for (const b of validBreaks) {
    if (b.startTime > cursor) {
      rules.push({ dayOfWeek, startTime: cursor, endTime: b.startTime });
    }
    if (b.endTime > cursor) {
      cursor = b.endTime;
    }
  }
  if (cursor < endTime) {
    rules.push({ dayOfWeek, startTime: cursor, endTime });
  }
  return rules;
}

export function ExpedienteStep({ hours, onChange }: Props) {
  const [editingDay, setEditingDay] = useState<number | null>(null);
  const [draftStart, setDraftStart] = useState("10:00");
  const [draftEnd, setDraftEnd] = useState("19:00");
  const [draftBreaks, setDraftBreaks] = useState<BreakDraft[]>([]);

  function getDayRules(dayOfWeek: number) {
    return hours
      .filter((h) => h.dayOfWeek === dayOfWeek)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }

  function toggleDay(dayOfWeek: number) {
    const existing = getDayRules(dayOfWeek);
    if (existing.length > 0) {
      onChange(hours.filter((h) => h.dayOfWeek !== dayOfWeek));
    } else {
      onChange([
        ...hours,
        { dayOfWeek, startTime: "10:00", endTime: "19:00" },
      ]);
    }
  }

  function openModal(dayOfWeek: number) {
    const cfg = rulesToDayConfig(getDayRules(dayOfWeek));
    setDraftStart(cfg.startTime);
    setDraftEnd(cfg.endTime);
    setDraftBreaks(cfg.breaks);
    setEditingDay(dayOfWeek);
  }

  function addBreak() {
    setDraftBreaks((prev) => [
      ...prev,
      { startTime: "12:00", endTime: "13:00" },
    ]);
  }

  function updateBreak(
    idx: number,
    field: "startTime" | "endTime",
    value: string,
  ) {
    setDraftBreaks((prev) =>
      prev.map((b, i) => (i === idx ? { ...b, [field]: value } : b)),
    );
  }

  function removeBreak(idx: number) {
    setDraftBreaks((prev) => prev.filter((_, i) => i !== idx));
  }

  function saveModal() {
    if (editingDay === null) return;
    const nextDayRules = dayConfigToRules(
      editingDay,
      draftStart,
      draftEnd,
      draftBreaks,
    );
    const others = hours.filter((h) => h.dayOfWeek !== editingDay);
    onChange([...others, ...nextDayRules]);
    setEditingDay(null);
  }

  const editingLabel =
    DAYS.find((d) => d.dayOfWeek === editingDay)?.label || "";

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="onboard-title text-[1.55rem] leading-tight sm:text-[1.7rem]">
          Horário de funcionamento
        </h1>
        <p className="onboard-lead mx-auto mt-2 max-w-xs text-center text-sm">
          Quando os clientes podem reservar com você?
        </p>
      </div>

      <div className="divide-y divide-[#eeece8]">
        {DAYS.map(({ dayOfWeek, label }) => {
          const dayRules = getDayRules(dayOfWeek);
          const isOpen = dayRules.length > 0;
          const summary = dayRules
            .map((r) => `${r.startTime} - ${r.endTime}`)
            .join(", ");

          return (
            <div key={dayOfWeek} className="py-3.5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={isOpen}
                    aria-label={`${label} ${isOpen ? "aberto" : "fechado"}`}
                    onClick={() => toggleDay(dayOfWeek)}
                    className={`onboard-toggle ${isOpen ? "is-on" : ""}`}
                  >
                    <span className="onboard-toggle-thumb" />
                  </button>
                  <span className="text-sm font-medium text-[#101820]">
                    {label}
                  </span>
                </div>

                {isOpen ? (
                  <button
                    type="button"
                    onClick={() => openModal(dayOfWeek)}
                    className="flex items-center gap-2 text-right text-sm text-[#576272] hover:text-[#101820]"
                  >
                    <span className="tabular-nums">{summary}</span>
                    <span className="text-base text-[#8d96a3]">›</span>
                  </button>
                ) : (
                  <span className="text-sm text-[#8d96a3]">Fechado</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {editingDay !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Horário de ${editingLabel}`}
        >
          <div className="max-h-[90dvh] w-full max-w-[460px] overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setEditingDay(null)}
                aria-label="Fechar"
                className="rounded-lg p-1 text-lg text-[#101820] hover:bg-[#f5f2ed]"
              >
                ←
              </button>
              <h2 className="text-xl font-bold text-[#101820]">
                {editingLabel}
              </h2>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[#75808f]">
              Defina o seu horário de funcionamento aqui. Vá para o seu
              calendário se precisar ajustar o horário para um único dia.
            </p>

            <div className="mt-6 space-y-4">
              <div className="grid grid-cols-2 items-center gap-2 sm:grid-cols-[110px_1fr_1fr] sm:gap-2.5">
                <span className="col-span-2 text-sm font-medium text-[#101820] sm:col-span-1 sm:font-normal">
                  Horário de funcionamento
                </span>
                <select
                  value={draftStart}
                  onChange={(e) => setDraftStart(e.target.value)}
                  className="rounded-lg border border-[#d8dce2] bg-white px-3 py-2.5 text-sm font-medium text-[#101820] outline-none focus:border-[#101820]"
                >
                  {TIME_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <select
                  value={draftEnd}
                  onChange={(e) => setDraftEnd(e.target.value)}
                  className="rounded-lg border border-[#d8dce2] bg-white px-3 py-2.5 text-sm font-medium text-[#101820] outline-none focus:border-[#101820]"
                >
                  {TIME_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              {draftBreaks.map((brk, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-[1fr_1fr_36px] items-center gap-2 sm:grid-cols-[110px_1fr_1fr_32px] sm:gap-2.5"
                >
                  <span className="col-span-3 text-sm font-medium text-[#101820] sm:col-span-1 sm:font-normal">
                    Intervalo
                  </span>
                  <select
                    value={brk.startTime}
                    onChange={(e) =>
                      updateBreak(idx, "startTime", e.target.value)
                    }
                    className="rounded-lg border border-[#d8dce2] bg-white px-3 py-2.5 text-sm font-medium text-[#101820] outline-none focus:border-[#101820]"
                  >
                    {TIME_OPTIONS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  <select
                    value={brk.endTime}
                    onChange={(e) =>
                      updateBreak(idx, "endTime", e.target.value)
                    }
                    className="rounded-lg border border-[#d8dce2] bg-white px-3 py-2.5 text-sm font-medium text-[#101820] outline-none focus:border-[#101820]"
                  >
                    {TIME_OPTIONS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => removeBreak(idx)}
                    aria-label="Remover intervalo"
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[#8d96a3] hover:bg-[#f5f2ed] hover:text-[#101820]"
                  >
                    🗑
                  </button>
                </div>
              ))}

              <div className="border-b border-[#eeece8] pb-3 pt-1">
                <button
                  type="button"
                  onClick={addBreak}
                  className="flex items-center gap-2.5 text-sm text-[#576272] hover:text-[#101820]"
                >
                  <span className="text-lg leading-none text-[#8d96a3]">+</span>
                  <span>Adicionar intervalo</span>
                </button>
              </div>
            </div>

            <div className="mt-7 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditingDay(null)}
                className="rounded-lg border border-[#d8dce2] bg-white px-5 py-2.5 text-xs font-bold tracking-wide text-[#101820] hover:bg-[#f7f6f3]"
              >
                CANCELAR
              </button>
              <button
                type="button"
                onClick={saveModal}
                className="rounded-lg bg-[#101820] px-6 py-2.5 text-xs font-bold tracking-wide text-white hover:bg-[#1f2b38]"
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
