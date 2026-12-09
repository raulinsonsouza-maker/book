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
  const [showFields, setShowFields] = useState(false);

  const lastFetchedCep = useRef("");
  const numberInputRef = useRef<HTMLInputElement | null>(null);
  const onSelectRef = useRef(onSelectAddress);
  const onComplementRef = useRef(onComplementChange);
  const onClearErrorRef = useRef(onClearError);
  onSelectRef.current = onSelectAddress;
  onComplementRef.current = onComplementChange;
  onClearErrorRef.current = onClearError;

  function syncAddress(nextNumber: string) {
    const formatted = buildFormattedAddress({
      cep,
      street,
      number: nextNumber,
      neighborhood,
      city,
      state,
    });
    onSelectRef.current(formatted, null, null);
    onClearErrorRef.current();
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
          lastFetchedCep.current = "";
          setShowFields(false);
          setCepError(data.error || "CEP não encontrado.");
          return;
        }
        const nextStreet = data.street || "";
        const nextNeighborhood = data.neighborhood || "";
        const nextCity = data.city || "";
        const nextState = data.state || "";
        const nextCep = formatCepMask(data.cep || digits);

        setCep(nextCep);
        setStreet(nextStreet);
        setNumber("");
        setNeighborhood(nextNeighborhood);
        setCity(nextCity);
        setState(nextState);
        onComplementRef.current("");
        setShowFields(true);

        const formatted = buildFormattedAddress({
          cep: nextCep,
          street: nextStreet,
          number: "",
          neighborhood: nextNeighborhood,
          city: nextCity,
          state: nextState,
        });
        onSelectRef.current(formatted, null, null);
        onClearErrorRef.current();

        setTimeout(() => {
          numberInputRef.current?.focus();
        }, 50);
      })
      .catch(() => {
        if (!cancelled) {
          lastFetchedCep.current = "";
          setShowFields(false);
          setCepError("Não foi possível consultar o CEP.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingCep(false);
      });

    return () => {
      cancelled = true;
    };
  }, [cep]);

  const readonlyClass =
    "onboard-clean-input !bg-[#f7f6f3] !text-[#576272] cursor-not-allowed";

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
        <div className="space-y-1.5">
          <label
            htmlFor="onboard-cep"
            className="block text-xs font-semibold text-[#101820]"
          >
            CEP
          </label>
          <div className="relative">
            <input
              id="onboard-cep"
              name="cep"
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
                  setShowFields(false);
                }
                onClearError();
              }}
              placeholder="00000-000"
              autoComplete="postal-code"
              autoFocus
            />
            {loadingCep && (
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-[#75808f]">
                Buscando CEP…
              </span>
            )}
          </div>
        </div>

        {cepError && (
          <p className="text-xs font-medium text-red-600">{cepError}</p>
        )}

        {showFields && (
          <div className="space-y-3 pt-1">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#576272]">
                Rua / Logradouro
              </label>
              <input
                className={readonlyClass}
                value={street}
                readOnly
                tabIndex={-1}
                placeholder="Rua / Logradouro"
              />
            </div>

            <div className="grid grid-cols-[120px_1fr] gap-2.5">
              <div className="space-y-1">
                <label
                  htmlFor="onboard-address-number"
                  className="block text-xs font-semibold text-[#101820]"
                >
                  Número
                </label>
                <input
                  id="onboard-address-number"
                  name="addressNumber"
                  ref={numberInputRef}
                  className="onboard-clean-input"
                  value={number}
                  onChange={(e) => {
                    setNumber(e.target.value);
                    syncAddress(e.target.value);
                  }}
                  placeholder="Ex.: 123"
                  autoComplete="off"
                />
              </div>
              <div className="space-y-1">
                <label
                  htmlFor="onboard-address-complement"
                  className="block text-xs font-semibold text-[#101820]"
                >
                  Complemento (opcional)
                </label>
                <input
                  id="onboard-address-complement"
                  name="addressComplement"
                  className="onboard-clean-input"
                  value={complement}
                  onChange={(e) => {
                    onComplementChange(e.target.value);
                    onClearError();
                  }}
                  placeholder="Apto, sala ou bloco"
                  autoComplete="off"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#576272]">
                Bairro
              </label>
              <input
                className={readonlyClass}
                value={neighborhood}
                readOnly
                tabIndex={-1}
                placeholder="Bairro"
              />
            </div>

            <div className="grid grid-cols-[1fr_84px] gap-2.5">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#576272]">
                  Cidade
                </label>
                <input
                  className={readonlyClass}
                  value={city}
                  readOnly
                  tabIndex={-1}
                  placeholder="Cidade"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#576272]">
                  UF
                </label>
                <input
                  className={`${readonlyClass} text-center uppercase`}
                  value={state}
                  readOnly
                  tabIndex={-1}
                  placeholder="UF"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
