"use client";

import { useState } from "react";
import Link from "next/link";

type Props = {
  accountName: string;
  email: string;
  password: string;
  onEmailChange: (v: string) => void;
  onPasswordChange: (v: string) => void;
  onClearError: () => void;
};

export function ContaStep({
  accountName,
  email,
  password,
  onEmailChange,
  onPasswordChange,
  onClearError,
}: Props) {
  const [showPassword, setShowPassword] = useState(false);
  const firstName = accountName.trim().split(/\s+/)[0] || "";

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full bg-[#fff5d6] px-3 py-1 text-xs font-semibold text-[#7a5800]">
          7 dias grátis · Sem cartão de crédito
        </div>
        <h1 className="onboard-title text-[1.55rem] leading-tight sm:text-[1.7rem]">
          Último passo{firstName ? `, ${firstName}` : ""}
        </h1>
        <p className="onboard-lead mx-auto mt-2 max-w-xs text-center text-sm">
          Defina seu e-mail e senha para entrar direto no seu painel.
        </p>
      </div>

      <div className="space-y-3.5">
        <input
          type="email"
          className="onboard-clean-input"
          value={email}
          onChange={(e) => {
            onEmailChange(e.target.value);
            onClearError();
          }}
          placeholder="Seu melhor e-mail"
          autoComplete="email"
          autoFocus
        />

        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            className="onboard-clean-input !pr-11"
            value={password}
            onChange={(e) => {
              onPasswordChange(e.target.value);
              onClearError();
            }}
            placeholder="Crie uma senha (mínimo 6 caracteres)"
            autoComplete="new-password"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Ocultar senha" : "Ver senha"}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#75808f] transition hover:bg-[#f5f2ed] hover:text-[#101820]"
          >
            {showPassword ? (
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                <line x1="1" y1="1" x2="23" y2="23" />
              </svg>
            ) : (
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        </div>
      </div>

      <p className="text-center text-xs text-[#75808f]">
        Já tem uma conta?{" "}
        <Link
          href="/login"
          className="font-semibold text-[#101820] underline underline-offset-2"
        >
          Entrar
        </Link>
      </p>
    </div>
  );
}
