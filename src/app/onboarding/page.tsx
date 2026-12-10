"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { signIn, useSession } from "next-auth/react";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { OnboardingShell } from "@/components/onboarding/OnboardingShell";
import { ClientesStep } from "@/components/onboarding/steps/ClientesStep";
import { ContaStep } from "@/components/onboarding/steps/ContaStep";
import { EnderecoStep } from "@/components/onboarding/steps/EnderecoStep";
import { ExpedienteStep } from "@/components/onboarding/steps/ExpedienteStep";
import { OndeTrabalhaStep } from "@/components/onboarding/steps/OndeTrabalhaStep";
import { ProntoStep } from "@/components/onboarding/steps/ProntoStep";
import { SegmentoStep } from "@/components/onboarding/steps/SegmentoStep";
import { ServicosStep } from "@/components/onboarding/steps/ServicosStep";
import { SobreVoceStep } from "@/components/onboarding/steps/SobreVoceStep";
import {
  DEFAULT_COMMERCIAL_HOURS,
  ONBOARDING_DRAFT_KEY,
  visibleOnboardingSteps,
  type AvailabilityRuleDraft,
  type ClientVolume,
  type OnboardingDraft,
  type OnboardingStepId,
  type ServiceDraft,
  type WorkplaceMode,
} from "@/components/onboarding/types";
import { DESCRIPTION_MAX } from "@/lib/branding";
import { PLATFORM_PLAN_SLUGS } from "@/lib/billing/plans-catalog";
import {
  clearVerticalCookie,
  getVertical,
  getVerticalCookie,
  parseVerticalSlug,
  setVerticalCookie,
  type VerticalSlug,
} from "@/lib/onboarding/verticals";
import {
  parseProductBrand,
  setProductBrandCookie,
} from "@/lib/product-brand";
import { centsToBRLMask, parseBRLMaskToCents } from "@/lib/utils";
import { toE164 } from "@/lib/whatsapp/phone";
import {
  getMetaAttribution,
  trackMetaBrowserEvent,
} from "@/components/MetaPixel";

function servicesFromVertical(slug: VerticalSlug | null): ServiceDraft[] {
  const v = getVertical(slug);
  if (!v) {
    return [
      { title: "Atendimento padrão", durationMinutes: 50, priceMask: "40,00" },
    ];
  }
  return v.suggestedServices.map((s) => ({
    title: s.title,
    durationMinutes: s.durationMinutes,
    priceMask: centsToBRLMask(s.priceCents),
  }));
}

function resolvePageDescription(
  description: string,
  vertical: VerticalSlug | null,
  businessName: string,
  address: string,
  complement: string,
) {
  const trimmed = description.trim();
  if (trimmed.length >= 2) return trimmed.slice(0, DESCRIPTION_MAX);
  const fullAddress = [address.trim(), complement.trim()]
    .filter(Boolean)
    .join(" — ");
  if (fullAddress) {
    return `${businessName.trim() || "Agendamentos"} · ${fullAddress}`.slice(
      0,
      DESCRIPTION_MAX,
    );
  }
  const v = getVertical(vertical);
  if (v) {
    return v.descriptionPlaceholder
      .replace(/^Ex\.:\s*/i, "")
      .slice(0, DESCRIPTION_MAX);
  }
  return `Agendamentos em ${businessName.trim() || "seu negócio"}`.slice(
    0,
    DESCRIPTION_MAX,
  );
}

function isLikelyEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function isLikelyPhone(value: string) {
  return Boolean(toE164(value));
}

function loadDraft(): OnboardingDraft | null {
  try {
    const raw = localStorage.getItem(ONBOARDING_DRAFT_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as OnboardingDraft;
  } catch {
    return null;
  }
}

function saveDraft(draft: OnboardingDraft) {
  try {
    localStorage.setItem(ONBOARDING_DRAFT_KEY, JSON.stringify(draft));
  } catch {
    /* quota */
  }
}

function clearDraft() {
  try {
    localStorage.removeItem(ONBOARDING_DRAFT_KEY);
  } catch {
    /* ignore */
  }
}

function OnboardingWizard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, status: sessionStatus, update } = useSession();
  const [step, setStep] = useState<OnboardingStepId>("segmento");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [publicPath, setPublicPath] = useState("");

  const [vertical, setVertical] = useState<VerticalSlug | null>(null);
  const [pickedVertical, setPickedVertical] = useState(false);
  const draftLoaded = useRef(false);

  const [name, setName] = useState("");
  const [accountName, setAccountName] = useState("");
  const [phone, setPhone] = useState("");
  const [referralCode, setReferralCode] = useState("");
  const [workplaceModes, setWorkplaceModes] = useState<WorkplaceMode[]>([
    "establishment",
  ]);
  const [address, setAddress] = useState("");
  const [addressComplement, setAddressComplement] = useState("");
  const [addressLat, setAddressLat] = useState<number | null>(null);
  const [addressLng, setAddressLng] = useState<number | null>(null);
  const [clientVolume, setClientVolume] = useState<ClientVolume | null>(null);

  const [description, setDescription] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [accentColor, setAccentColor] = useState("#0a0a0a");
  const [services, setServices] = useState<ServiceDraft[]>(
    servicesFromVertical(null),
  );
  const [hours, setHours] = useState<AvailabilityRuleDraft[]>(
    DEFAULT_COMMERCIAL_HOURS,
  );

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const isLoggedInWithOrg = Boolean(
    sessionStatus === "authenticated" && session?.user?.organizationId,
  );

  const includeEndereco = workplaceModes.includes("establishment");
  const needsSegmento = !pickedVertical && !isLoggedInWithOrg;

  const visibleSteps = useMemo(() => {
    return visibleOnboardingSteps(
      needsSegmento,
      includeEndereco,
      !isLoggedInWithOrg,
    );
  }, [needsSegmento, includeEndereco, isLoggedInWithOrg]);

  const stepOrder = useMemo(
    () => visibleSteps.map((s) => s.id),
    [visibleSteps],
  );

  useEffect(() => {
    const brandParam = parseProductBrand(searchParams.get("brand"));
    if (brandParam) setProductBrandCookie(brandParam);
  }, [searchParams]);

  useEffect(() => {
    if (sessionStatus === "loading") return;

    const queryVertical = parseVerticalSlug(searchParams.get("vertical"));
    const cookieVertical = getVerticalCookie();
    const draft = !draftLoaded.current ? loadDraft() : null;
    draftLoaded.current = true;

    const initialVertical =
      queryVertical ||
      parseVerticalSlug(draft?.vertical) ||
      cookieVertical ||
      null;

    if (queryVertical) {
      setVerticalCookie(queryVertical);
      setVertical(queryVertical);
      setPickedVertical(true);
    } else if (initialVertical) {
      setVertical(initialVertical);
    }

    if (draft && !isLoggedInWithOrg) {
      if (draft.name) setName(draft.name);
      if (draft.accountName) setAccountName(draft.accountName);
      if (draft.phone) setPhone(draft.phone);
      if (draft.referralCode) setReferralCode(draft.referralCode);
      if (draft.workplaceModes?.length) setWorkplaceModes(draft.workplaceModes);
      if (draft.address) setAddress(draft.address);
      if (draft.addressComplement) setAddressComplement(draft.addressComplement);
      if (typeof draft.addressLat === "number") setAddressLat(draft.addressLat);
      if (typeof draft.addressLng === "number") setAddressLng(draft.addressLng);
      if (draft.clientVolume) setClientVolume(draft.clientVolume);
      if (draft.description) setDescription(draft.description);
      if (draft.logoUrl) setLogoUrl(draft.logoUrl);
      if (draft.accentColor) setAccentColor(draft.accentColor);
      if (draft.services?.length) setServices(draft.services);
      else setServices(servicesFromVertical(initialVertical));
      if (draft.hours?.length) setHours(draft.hours);
      if (draft.step && draft.step !== "pronto") {
        setStep(draft.step);
      } else if (queryVertical) {
        setStep("sobre");
      }
      setLoading(false);
      return;
    }

    if (isLoggedInWithOrg) {
      fetch("/api/onboarding")
        .then((r) => r.json())
        .then((data) => {
          if (data.onboardingCompleted) {
            router.replace("/app");
            return;
          }
          if (data.name) setName(data.name);
          if (data.description) setDescription(data.description);
          if (data.logoUrl) setLogoUrl(data.logoUrl);
          if (data.accentColor) setAccentColor(data.accentColor);
          if (data.publicPath) setPublicPath(data.publicPath);
          if (Array.isArray(data.services) && data.services.length > 0) {
            setServices(
              data.services.map(
                (s: {
                  title: string;
                  durationMinutes: number;
                  priceCents: number;
                }) => ({
                  title: s.title,
                  durationMinutes: s.durationMinutes,
                  priceMask: centsToBRLMask(s.priceCents),
                }),
              ),
            );
          } else {
            setServices(servicesFromVertical(initialVertical));
          }
          setStep("sobre");
        })
        .catch(() => setStep("sobre"))
        .finally(() => setLoading(false));
      return;
    }

    setServices(servicesFromVertical(initialVertical));
    setStep(queryVertical ? "sobre" : "segmento");
    setLoading(false);
  }, [sessionStatus, isLoggedInWithOrg, searchParams, router]);

  useEffect(() => {
    if (loading || isLoggedInWithOrg || step === "pronto") return;
    saveDraft({
      vertical,
      name,
      accountName,
      phone,
      referralCode,
      workplaceModes,
      address,
      addressComplement,
      addressLat,
      addressLng,
      clientVolume,
      description,
      logoUrl,
      accentColor,
      businessMode: "SOLO",
      services,
      hours,
      planSlug: PLATFORM_PLAN_SLUGS.semester,
      step,
    });
  }, [
    loading,
    isLoggedInWithOrg,
    step,
    vertical,
    name,
    accountName,
    phone,
    referralCode,
    workplaceModes,
    address,
    addressComplement,
    addressLat,
    addressLng,
    clientVolume,
    description,
    logoUrl,
    accentColor,
    services,
    hours,
  ]);

  function handleSelectSegmento(slug: VerticalSlug | null) {
    setVertical(slug);
    if (slug) setVerticalCookie(slug);
    else clearVerticalCookie();
    setServices(servicesFromVertical(slug));
    setError("");
    setStep("sobre");
  }

  function goPrev() {
    setError("");
    const idx = stepOrder.indexOf(step);
    if (idx > 0) {
      setStep(stepOrder[idx - 1]);
    }
  }

  function validateStep(current: OnboardingStepId): boolean {
    if (current === "sobre") {
      if (name.trim().length < 2) {
        setError("Informe o nome da sua empresa.");
        return false;
      }
      if (accountName.trim().length < 2) {
        setError("Informe seu nome e sobrenome.");
        return false;
      }
      if (!isLikelyPhone(phone)) {
        setError("Informe um número de telefone válido com DDD.");
        return false;
      }
    }
    if (current === "local") {
      if (workplaceModes.length === 0) {
        setError("Selecione ao menos uma opção de onde você trabalha.");
        return false;
      }
    }
    if (current === "endereco") {
      if (address.trim().length < 4) {
        setError("Informe o endereço da sua empresa.");
        return false;
      }
    }
    if (current === "clientes") {
      if (!clientVolume) {
        setError("Selecione uma opção para continuar.");
        return false;
      }
    }
    if (current === "servicos") {
      const valid = services.filter((s) => s.title.trim().length >= 2);
      if (valid.length < 1) {
        setError("Adicione pelo menos um serviço com nome.");
        return false;
      }
    }
    if (current === "conta") {
      if (!isLikelyEmail(email)) {
        setError("Informe um e-mail válido.");
        return false;
      }
      if (password.length < 6) {
        setError("A senha precisa ter pelo menos 6 caracteres.");
        return false;
      }
    }
    return true;
  }

  function goNext() {
    setError("");
    if (!validateStep(step)) return;
    const idx = stepOrder.indexOf(step);
    if (idx >= 0 && idx < stepOrder.length - 1) {
      setStep(stepOrder[idx + 1]);
    }
  }

  async function finishLoggedIn() {
    if (!validateStep("servicos")) return;
    setSaving(true);
    setError("");
    try {
      const cleanedServices = services
        .filter((s) => s.title.trim().length >= 2)
        .map((s) => ({
          title: s.title.trim(),
          durationMinutes: s.durationMinutes,
          priceCents: parseBRLMaskToCents(s.priceMask),
        }));

      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          description: resolvePageDescription(
            description,
            vertical,
            name,
            address,
            addressComplement,
          ),
          logoUrl: logoUrl || null,
          accentColor,
          businessMode: "SOLO",
          services: cleanedServices,
          availabilityRules: hours,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Não foi possível salvar.");
        return;
      }
      clearDraft();
      setPublicPath(data.publicPath || publicPath);
      await update?.();
      setStep("pronto");
    } catch {
      setError("Erro de conexão. Tente novamente.");
    } finally {
      setSaving(false);
    }
  }

  async function finishCheckout() {
    setError("");
    if (!validateStep("conta")) return;
    setSaving(true);
    try {
      const cleanedServices = services
        .filter((s) => s.title.trim().length >= 2)
        .map((s) => ({
          title: s.title.trim(),
          durationMinutes: s.durationMinutes,
          priceCents: parseBRLMaskToCents(s.priceMask),
        }));

      const metaEventId =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `trial_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const { fbp: metaFbp, fbc: metaFbc } = getMetaAttribution();

      const res = await fetch("/api/onboarding/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accountName: accountName.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim(),
          password,
          planSlug: PLATFORM_PLAN_SLUGS.semester,
          name: name.trim(),
          description: resolvePageDescription(
            description,
            vertical,
            name,
            address,
            addressComplement,
          ),
          logoUrl: logoUrl || null,
          accentColor,
          businessMode: "SOLO",
          services: cleanedServices,
          availabilityRules: hours,
          address: includeEndereco ? address.trim() : "",
          addressComplement: includeEndereco ? addressComplement.trim() : "",
          workplaceModes,
          clientVolume,
          referralCode: referralCode.trim(),
          metaEventId,
          metaFbp,
          metaFbc,
          eventSourceUrl:
            typeof window !== "undefined" ? window.location.href : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Não foi possível concluir seu cadastro.");
        return;
      }

      trackMetaBrowserEvent(
        "CompleteRegistration",
        { content_name: "Trial 7 dias Temark" },
        metaEventId,
      );
      trackMetaBrowserEvent(
        "StartTrial",
        { value: 0, currency: "BRL", content_name: "Trial 7 dias Temark" },
        `${metaEventId}_trial`,
      );

      clearDraft();
      await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      window.location.href = data.redirectTo || "/app";
    } catch {
      setError("Erro de conexão. Tente novamente.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="onboard-page flex items-center justify-center">
        <span className="text-sm text-[#75808f]">Carregando…</span>
      </div>
    );
  }

  const currentIndex = Math.max(0, stepOrder.indexOf(step));
  const canGoBack = currentIndex > 0 && step !== "pronto";
  const firstName = accountName.trim().split(/\s+/)[0] || "";
  const isFinalStep =
    step === "conta" || (isLoggedInWithOrg && step === "servicos");
  const continueDisabled =
    saving ||
    (step === "clientes" && !clientVolume) ||
    (step === "local" && workplaceModes.length === 0);

  return (
    <OnboardingShell
      step={step}
      steps={visibleSteps}
      showBack={canGoBack}
      onBack={canGoBack ? goPrev : undefined}
    >
      {step === "segmento" && (
        <SegmentoStep vertical={vertical} onSelect={handleSelectSegmento} />
      )}

      {step === "sobre" && (
        <SobreVoceStep
          businessName={name}
          accountName={accountName}
          phone={phone}
          referralCode={referralCode}
          onBusinessNameChange={setName}
          onAccountNameChange={setAccountName}
          onPhoneChange={setPhone}
          onReferralCodeChange={setReferralCode}
          onClearError={() => setError("")}
        />
      )}

      {step === "local" && (
        <OndeTrabalhaStep
          firstName={firstName}
          modes={workplaceModes}
          onChange={setWorkplaceModes}
          onClearError={() => setError("")}
        />
      )}

      {step === "endereco" && (
        <EnderecoStep
          address={address}
          complement={addressComplement}
          lat={addressLat}
          lng={addressLng}
          onSelectAddress={(addr, latVal, lngVal) => {
            setAddress(addr);
            setAddressLat(latVal);
            setAddressLng(lngVal);
          }}
          onComplementChange={setAddressComplement}
          onClearError={() => setError("")}
        />
      )}

      {step === "clientes" && (
        <ClientesStep
          value={clientVolume}
          onChange={setClientVolume}
          onClearError={() => setError("")}
        />
      )}

      {step === "expediente" && (
        <ExpedienteStep hours={hours} onChange={setHours} />
      )}

      {step === "servicos" && (
        <ServicosStep
          services={services}
          onChange={setServices}
          onClearError={() => setError("")}
        />
      )}

      {step === "conta" && (
        <ContaStep
          accountName={accountName}
          email={email}
          password={password}
          onEmailChange={setEmail}
          onPasswordChange={setPassword}
          onClearError={() => setError("")}
        />
      )}

      {step === "pronto" && (
        <ProntoStep
          publicPath={publicPath}
          serviceCount={services.length}
          businessMode="SOLO"
          proCount={1}
          mpConnected={false}
          asaasConnected={false}
        />
      )}

      {error && (
        <p className="mt-4 rounded-xl bg-red-50 px-3.5 py-2.5 text-center text-xs font-medium text-red-700">
          {error}
        </p>
      )}

      {step !== "segmento" && step !== "pronto" && (
        <div className="mt-7">
          {isFinalStep ? (
            <button
              type="button"
              disabled={saving}
              onClick={isLoggedInWithOrg ? finishLoggedIn : finishCheckout}
              className="onboard-cta-yellow w-full"
            >
              {saving
                ? "Preparando sua conta…"
                : isLoggedInWithOrg
                  ? "Concluir configuração"
                  : "Começar meus 7 dias grátis"}
            </button>
          ) : (
            <button
              type="button"
              disabled={continueDisabled}
              onClick={goNext}
              className="onboard-cta-dark w-full"
            >
              CONTINUAR
            </button>
          )}
        </div>
      )}
    </OnboardingShell>
  );
}

export default function OnboardingPage() {
  return (
    <Suspense
      fallback={
        <div className="onboard-page flex items-center justify-center">
          <span className="text-sm text-[#75808f]">Carregando…</span>
        </div>
      }
    >
      <OnboardingWizard />
    </Suspense>
  );
}
