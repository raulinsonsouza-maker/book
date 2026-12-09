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

type Props = {
  hours: AvailabilityRuleDraft[];
  onChange: (next: AvailabilityRuleDraft[]) => void;
};

export function ExpedienteStep({ hours, onChange }: Props) {
  const [expandedDay, setExpandedDay] = useState<number | null>(null);

  function getRule(dayOfWeek: number) {
    return hours.find((h) => h.dayOfWeek === dayOfWeek);
  }

  function toggleDay(dayOfWeek: number) {
    const existing = getRule(dayOfWeek);
    if (existing) {
      onChange(hours.filter((h) => h.dayOfWeek !== dayOfWeek));
      if (expandedDay === dayOfWeek) setExpandedDay(null);
    } else {
      onChange([
        ...hours,
        { dayOfWeek, startTime: "10:00", endTime: "19:00" },
      ]);
    }
  }

  function updateTime(
    dayOfWeek: number,
    field: "startTime" | "endTime",
    value: string,
  ) {
    onChange(
      hours.map((h) =>
        h.dayOfWeek === dayOfWeek ? { ...h, [field]: value } : h,
      ),
    );
  }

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
          const rule = getRule(dayOfWeek);
          const isOpen = Boolean(rule);
          const isExpanded = expandedDay === dayOfWeek && isOpen;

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

                {isOpen && rule ? (
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedDay(isExpanded ? null : dayOfWeek)
                    }
                    className="flex items-center gap-2 text-sm text-[#576272] hover:text-[#101820]"
                  >
                    <span className="tabular-nums">
                      {rule.startTime} - {rule.endTime}
                    </span>
                    <span
                      className={`text-base text-[#8d96a3] transition-transform ${
                        isExpanded ? "rotate-90" : ""
                      }`}
                    >
                      ›
                    </span>
                  </button>
                ) : (
                  <span className="text-sm text-[#8d96a3]">Fechado</span>
                )}
              </div>

              {isExpanded && rule && (
                <div className="mt-3 flex items-center justify-end gap-2 pl-12">
                  <input
                    type="time"
                    value={rule.startTime}
                    onChange={(e) =>
                      updateTime(dayOfWeek, "startTime", e.target.value)
                    }
                    className="rounded-lg border border-[#d8dce2] bg-white px-2.5 py-1.5 text-sm text-[#101820]"
                  />
                  <span className="text-xs text-[#8d96a3]">às</span>
                  <input
                    type="time"
                    value={rule.endTime}
                    onChange={(e) =>
                      updateTime(dayOfWeek, "endTime", e.target.value)
                    }
                    className="rounded-lg border border-[#d8dce2] bg-white px-2.5 py-1.5 text-sm text-[#101820]"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
