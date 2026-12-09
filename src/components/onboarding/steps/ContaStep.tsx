"use client";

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

        <input
          type="password"
          className="onboard-clean-input"
          value={password}
          onChange={(e) => {
            onPasswordChange(e.target.value);
            onClearError();
          }}
          placeholder="Crie uma senha (mínimo 6 caracteres)"
          autoComplete="new-password"
        />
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
