"use client";

import { useEffect, useRef, useState } from "react";

type AddressSuggestion = {
  label: string;
  sublabel: string;
  fullAddress: string;
  lat: number | null;
  lng: number | null;
};

type Props = {
  address: string;
  complement: string;
  lat: number | null;
  lng: number | null;
  onSelectAddress: (addr: string, lat: number | null, lng: number | null) => void;
  onComplementChange: (v: string) => void;
  onClearError: () => void;
};

export function EnderecoStep({
  address,
  complement,
  lat,
  lng,
  onSelectAddress,
  onComplementChange,
  onClearError,
}: Props) {
  const [query, setQuery] = useState(address);
  const [editing, setEditing] = useState(!address);
  const [results, setResults] = useState<AddressSuggestion[]>([]);
  const [searching, setSearching] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!editing) return;
    const trimmed = query.trim();
    if (trimmed.length < 3) {
      setResults([]);
      setSearching(false);
      return;
    }

    const timer = setTimeout(async () => {
      abortRef.current?.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      setSearching(true);
      try {
        const res = await fetch(
          `/api/address/search?q=${encodeURIComponent(trimmed)}`,
          { signal: ctrl.signal },
        );
        const data = (await res.json()) as { results?: AddressSuggestion[] };
        setResults(Array.isArray(data.results) ? data.results : []);
      } catch (err) {
        if ((err as Error)?.name !== "AbortError") {
          setResults([]);
        }
      } finally {
        setSearching(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [query, editing]);

  function pick(item: AddressSuggestion) {
    onSelectAddress(item.fullAddress, item.lat, item.lng);
    setQuery(item.fullAddress);
    setResults([]);
    setEditing(false);
    onClearError();
  }

  function confirmTyped() {
    if (!query.trim()) return;
    onSelectAddress(query.trim(), lat, lng);
    setResults([]);
    setEditing(false);
    onClearError();
  }

  const bbox =
    lat != null && lng != null
      ? `${lng - 0.004},${lat - 0.003},${lng + 0.004},${lat + 0.003}`
      : null;

  return (
    <div className="space-y-5">
      <div className="text-center">
        <h1 className="onboard-title text-[1.55rem] leading-tight sm:text-[1.7rem]">
          Onde está localizada a sua empresa?
        </h1>
        {editing && (
          <p className="onboard-lead mx-auto mt-2 max-w-xs text-center text-sm">
            Digite o CEP ou o endereço (rua, número e cidade).
          </p>
        )}
      </div>

      {editing ? (
        <div className="space-y-2">
          <div className="relative">
            <input
              className="onboard-clean-input"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                onClearError();
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  if (results[0]) pick(results[0]);
                  else confirmTyped();
                }
              }}
              placeholder="Ex.: Av. Pompéia, 500 ou 05022-000"
              autoFocus
            />
            {searching && (
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-[#75808f]">
                Buscando…
              </span>
            )}
          </div>

          {results.length > 0 && (
            <ul className="divide-y divide-[#eeece8] overflow-hidden rounded-xl border border-[#eeece8] bg-white shadow-sm">
              {results.map((item, idx) => (
                <li key={`${item.fullAddress}-${idx}`}>
                  <button
                    type="button"
                    onClick={() => pick(item)}
                    className="w-full px-3.5 py-2.5 text-left transition hover:bg-[#faf7f1]"
                  >
                    <span className="block text-sm font-medium text-[#101820]">
                      {item.label}
                    </span>
                    {item.sublabel && (
                      <span className="block text-xs text-[#75808f]">
                        {item.sublabel}
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}

          {query.trim().length >= 4 && !searching && (
            <button
              type="button"
              onClick={confirmTyped}
              className="text-xs font-medium text-[#75808f] underline underline-offset-2 hover:text-[#101820]"
            >
              Usar “{query.trim()}”
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-3">
            <p className="text-sm leading-snug text-[#101820]">{address}</p>
            <button
              type="button"
              onClick={() => setEditing(true)}
              aria-label="Editar endereço"
              className="shrink-0 rounded-lg p-1.5 text-[#75808f] hover:bg-[#f5f2ed] hover:text-[#101820]"
            >
              ✎
            </button>
          </div>

          {bbox && lat != null && lng != null && (
            <div className="overflow-hidden rounded-xl border border-[#eeece8]">
              <iframe
                title="Mapa da empresa"
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(
                  bbox,
                )}&layer=mapnik&marker=${lat},${lng}`}
                className="h-52 w-full border-0"
                loading="lazy"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#101820]">
              Adicione mais detalhes
            </label>
            <input
              className="onboard-clean-input"
              value={complement}
              onChange={(e) => {
                onComplementChange(e.target.value);
                onClearError();
              }}
              placeholder="Apto, sala ou unidade (opcional)"
            />
          </div>
        </div>
      )}
    </div>
  );
}
