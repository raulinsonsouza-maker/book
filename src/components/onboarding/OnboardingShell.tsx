"use client";

import { Suspense, type ReactNode } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { useHostProductBrand, useProductBrand } from "@/hooks/useProductBrand";
import {
  ONBOARDING_STEPS,
  type OnboardingStepId,
  type OnboardingStepMeta,
} from "./types";

type Props = {
  step: OnboardingStepId;
  steps?: OnboardingStepMeta[];
  sidebarTitle?: string;
  helpHref?: string;
  onBack?: () => void;
  showBack?: boolean;
  skipLabel?: string;
  onSkip?: () => void;
  skipDisabled?: boolean;
  children: ReactNode;
};

function OnboardingShellInner({
  step,
  steps = ONBOARDING_STEPS,
  onBack,
  showBack = false,
  skipLabel,
  onSkip,
  skipDisabled,
  children,
  useQueryBrand,
}: Props & { useQueryBrand: boolean }) {
  const hostBrand = useHostProductBrand();
  const queryBrand = useProductBrand();
  const brand = useQueryBrand ? queryBrand : hostBrand;

  const idx = Math.max(
    0,
    steps.findIndex((s) => s.id === step),
  );
  const progress =
    step === "pronto"
      ? 100
      : Math.min(100, Math.max(12, Math.round(((idx + 1) / Math.max(1, steps.length)) * 100)));

  return (
    <div className="onboard-card-shell" data-brand={brand.id}>
      <div className="onboard-card-brand">
        {brand.wordmarkSrc ? (
          <a
            href={brand.homeHref}
            className="onboard-card-wordmark"
            aria-label={`${brand.name}, início`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={brand.wordmarkSrc} alt={brand.name} />
          </a>
        ) : (
          <BrandLogo href={brand.homeHref} size="sm" showText title={brand.name} />
        )}
      </div>

      <div className="onboard-card-frame">
        <header className="onboard-card-header">
          <div className="onboard-card-header-side">
            {showBack && onBack ? (
              <button
                type="button"
                className="onboard-card-back"
                onClick={onBack}
                aria-label="Voltar"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <path d="M19 12H5" />
                  <path d="m12 19-7-7 7-7" />
                </svg>
              </button>
            ) : null}
          </div>

          <div
            className="onboard-progress-track"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            aria-label="Progresso do cadastro"
          >
            <div
              className="onboard-progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="onboard-card-header-side" />
        </header>

        <main className="onboard-card-body">
          {children}
          {skipLabel && onSkip && (
            <div className="onboard-skip-wrap">
              <button
                type="button"
                className="onboard-skip"
                disabled={skipDisabled}
                onClick={onSkip}
              >
                {skipLabel}
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export function OnboardingShell(props: Props) {
  return (
    <Suspense fallback={<OnboardingShellInner {...props} useQueryBrand={false} />}>
      <OnboardingShellInner {...props} useQueryBrand />
    </Suspense>
  );
}
