"use client";

import { Suspense, type ReactNode } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { useHostProductBrand, useProductBrand } from "@/hooks/useProductBrand";
import { OnboardingStepper } from "./OnboardingStepper";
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

function OnboardingShellContent({
  step,
  steps = ONBOARDING_STEPS,
  sidebarTitle = "Poucos passos para transformar seu negócio",
  helpHref = "#",
  onBack,
  showBack = false,
  skipLabel,
  onSkip,
  skipDisabled,
  children,
  useQueryBrand,
}: Props & { useQueryBrand: boolean }) {
  const allComplete = step === "pronto";
  const hostBrand = useHostProductBrand();
  const queryBrand = useProductBrand();
  const brand = useQueryBrand ? queryBrand : hostBrand;

  return (
    <div className="onboard-split" data-brand={brand.id}>
      <aside className="onboard-sidebar" aria-label="Progresso">
        <div className="onboard-sidebar-inner">
          {brand.wordmarkSrc ? (
            <a
              href={brand.homeHref}
              className="onboard-brand-wordmark"
              aria-label={`${brand.name}, início`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={brand.wordmarkSrc} alt={brand.name} />
            </a>
          ) : (
            <BrandLogo href={brand.homeHref} size="md" showText light title={brand.name} />
          )}
          <h2 className="onboard-sidebar-title">{sidebarTitle}</h2>
          <OnboardingStepper
            steps={steps}
            current={step}
            allComplete={allComplete}
          />
        </div>
        <div className="onboard-sidebar-deco" aria-hidden />
      </aside>

      <div className="onboard-workspace">
        <div className="onboard-workspace-top">
          {showBack && onBack ? (
            <button type="button" className="onboard-back" onClick={onBack}>
              <span aria-hidden>‹</span> Voltar
            </button>
          ) : (
            <span />
          )}
          <a
            href={helpHref}
            className="onboard-help"
            onClick={(e) => {
              if (helpHref === "#") e.preventDefault();
            }}
          >
            Ajuda
          </a>
        </div>

        <main className="onboard-main">
          <div className="onboard-content">{children}</div>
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

function OnboardingShellFallback(props: Props) {
  const allComplete = props.step === "pronto";
  const brand = useHostProductBrand();
  return (
    <div className="onboard-split" data-brand={brand.id}>
      <aside className="onboard-sidebar" aria-label="Progresso">
        <div className="onboard-sidebar-inner">
          {brand.wordmarkSrc ? (
            <a
              href={brand.homeHref}
              className="onboard-brand-wordmark"
              aria-label={`${brand.name}, início`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={brand.wordmarkSrc} alt={brand.name} />
            </a>
          ) : (
            <BrandLogo href={brand.homeHref} size="md" showText light title={brand.name} />
          )}
          <h2 className="onboard-sidebar-title">
            {props.sidebarTitle ?? "Poucos passos para transformar seu negócio"}
          </h2>
          <OnboardingStepper
            steps={props.steps ?? ONBOARDING_STEPS}
            current={props.step}
            allComplete={allComplete}
          />
        </div>
        <div className="onboard-sidebar-deco" aria-hidden />
      </aside>
      <div className="onboard-workspace">
        <main className="onboard-main">
          <div className="onboard-content">{props.children}</div>
        </main>
      </div>
    </div>
  );
}

export function OnboardingShell(props: Props) {
  return (
    <Suspense fallback={<OnboardingShellFallback {...props} />}>
      <OnboardingShellContent {...props} useQueryBrand />
    </Suspense>
  );
}
