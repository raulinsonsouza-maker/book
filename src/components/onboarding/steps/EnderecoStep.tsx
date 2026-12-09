"use client";

import { useEffect, useRef, useState } from "react";

type CepResponse = {
  cep?: string;
  street?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
  error?: string;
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

function formatCepMask(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 5) return digits;
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

function buildFormattedAddress(fields: {
  street: string;
  number: string;
  neighborhood: string;
  city: string;
  state: string;
  cep: string;
}) {
  const street = fields.street.trim();
  const number = fields.number.trim();
  const neighborhood = fields.neighborhood.trim();
  const city = fields.city.trim();
  const state = fields.state.trim().toUpperCase();
  const cep = fields.cep.trim();

  if (!street && !city) return "";
  const line1 = street ? (number ? `${street}, ${number}` : street) : "";
  const cityUf = city && state ? `${city} - ${state}` : city || state;
  const parts = [line1, neighborhood, cityUf].filter(Boolean).join(", ");
  return cep ? `${parts} · ${cep}` : parts;
}

export function EnderecoStep({
  address,
  complement,
  onSelectAddress,
  onComplementChange,
  onClearError,
}: Props) {
  const [cep, setCep] = useState("");
  const [street, setStreet] = useState("");
  const [number, setNumber] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [loadingCep, setLoadingCep] = useState(false);
  const [cepError, setCepError] = useState("");
  const [showFields, setShowFields] = useState(Boolean(address));

  const lastFetchedCep = useRef("");
  const numberInputRef = useRef<HTMLInputElement | null>(null);
  const streetInputRef = useRef<HTMLInputElement | null>(null);

  function syncAddress(next: {
    cep?: string;
    street?: string;
    number?: string;
    neighborhood?: string;
    city?: string;
    state?: string;
  }) {
    const merged = {
      cep: next.cep ?? cep,
      street: next.street ?? street,
      number: next.number ?? number,
      neighborhood: next.neighborhood ?? neighborhood,
      city: next.city ?? city,
      state: next.state ?? state,
    };
    const formatted = buildFormattedAddress(merged);
    onSelectAddress(formatted, null, null);
    onClearError();
  }

  useEffect(() => {
    const digits = cep.replace(/\D/g, "");
    if (digits.length !== 8 || digits === lastFetchedCep.current) return;

    lastFetchedCep.current = digits;
    let cancelled = false;
    setLoadingCep(true);
    setCepError("");

    fetch(`/api/address/search?cep=${digits}`)
      .then(async (res) => {
        const data = (await res.json()) as CepResponse;
        if (cancelled) return;
        if (!res.ok || data.error) {
          setCepError(data.error || "CEP não encontrado.");
          return;
        }
        const nextStreet = data.street || "";
        const nextNeighborhood = data.neighborhood || "";
        const nextCity = data.city || "";
        const nextState = data.state || "";
        const nextCep = data.cep || formatCepMask(digits);

        setStreet(nextStreet);
        setNeighborhood(nextNeighborhood);
        setCity(nextCity);
        setState(nextState);
        setShowFields(true);

        const formatted = buildFormattedAddress({
          cep: nextCep,
          street: nextStreet,
          number,
          neighborhood: nextNeighborhood,
          city: nextCity,
          state: nextState,
        });
        onSelectAddress(formatted, null, null);
        onClearError();

        setTimeout(() => {
          if (nextStreet) numberInputRef.current?.focus();
          else streetInputRef.current?.focus();
        }, 50);
      })
      .catch(() => {
        if (!cancelled) setCepError("Não foi possível consultar o CEP.");
      })
      .finally(() => {
        if (!cancelled) setLoadingCep(false);
      });

    return () => {
      cancelled = true;
    };
  }, [cep, number, onSelectAddress, onClearError]);

  return (
    <div className="space-y-5">
      <div className="text-center">
        <h1 className="onboard-title text-[1.55rem] leading-tight sm:text-[1.7rem]">
          Onde está localizada a sua empresa?
        </h1>
        <p className="onboard-lead mx-auto mt-2 max-w-xs text-center text-sm">
          Informe o CEP para preenchermos seu endereço automaticamente.
        </p>
      </div>

      <div className="space-y-3.5">
        <div className="relative">
          <input
            type="text"
            inputMode="numeric"
            maxLength={9}
            className="onboard-clean-input"
            value={cep}
            onChange={(e) => {
              const masked = formatCepMask(e.target.value);
              setCep(masked);
              setCepError("");
              if (masked.replace(/\D/g, "").length < 8) {
                lastFetchedCep.current = "";
              }
              onClearError();
            }}
            placeholder="Digite seu CEP (ex.: 05022-000)"
            autoComplete="postal-code"
            autoFocus
          />
          {loadingCep && (
            <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-[#75808f]">
              Buscando CEP…
            </span>
          )}
        </div>

        {cepError && (
          <p className="text-xs font-medium text-red-600">{cepError}</p>
        )}

        {showFields && (
          <div className="space-y-3 pt-1">
            <input
              ref={streetInputRef}
              className="onboard-clean-input"
              value={street}
              onChange={(e) => {
                setStreet(e.target.value);
                syncAddress({ street: e.target.value });
              }}
              placeholder="Rua / Logradouro"
              autoComplete="street-address"
            />

            <div className="grid grid-cols-[120px_1fr] gap-2.5">
              <input
                ref={numberInputRef}
                className="onboard-clean-input"
                value={number}
                onChange={(e) => {
                  setNumber(e.target.value);
                  syncAddress({ number: e.target.value });
                }}
                placeholder="Número"
              />
              <input
                className="onboard-clean-input"
                value={complement}
                onChange={(e) => {
                  onComplementChange(e.target.value);
                  onClearError();
                }}
                placeholder="Complemento (opcional)"
              />
            </div>

            <input
              className="onboard-clean-input"
              value={neighborhood}
              onChange={(e) => {
                setNeighborhood(e.target.value);
                syncAddress({ neighborhood: e.target.value });
              }}
              placeholder="Bairro"
            />

            <div className="grid grid-cols-[1fr_84px] gap-2.5">
              <input
                className="onboard-clean-input"
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  syncAddress({ city: e.target.value });
                }}
                placeholder="Cidade"
              />
              <input
                className="onboard-clean-input text-center uppercase"
                maxLength={2}
                value={state}
                onChange={(e) => {
                  const uf = e.target.value.toUpperCase();
                  setState(uf);
                  syncAddress({ state: uf });
                }}
                placeholder="UF"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
