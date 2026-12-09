export type OnboardingStepId =
  | "segmento"
  | "sobre"
  | "local"
  | "endereco"
  | "clientes"
  | "expediente"
  | "servicos"
  | "conta"
  | "pronto";

export type WorkplaceMode = "establishment" | "client_home";

export type ClientVolume = "none" | "up_to_5" | "6_to_25" | "25_plus";

export type OnboardingStepMeta = {
  id: OnboardingStepId;
  label: string;
  description: string;
};

export const ONBOARDING_STEPS: OnboardingStepMeta[] = [
  { id: "segmento", label: "Segmento", description: "Ramo de atividade" },
  { id: "sobre", label: "Sobre você", description: "Você e sua empresa" },
  { id: "local", label: "Onde trabalha", description: "Local de atendimento" },
  { id: "endereco", label: "Endereço", description: "Onde fica sua empresa" },
  { id: "clientes", label: "Clientes", description: "Tamanho da carteira" },
  { id: "expediente", label: "Horário", description: "Horário de funcionamento" },
  { id: "servicos", label: "Serviços", description: "Seus primeiros serviços" },
  { id: "conta", label: "Acesso", description: "Crie seu login grátis" },
];

export function visibleOnboardingSteps(
  includeSegmento: boolean,
  includeEndereco: boolean = true,
  includeConta: boolean = true,
) {
  return ONBOARDING_STEPS.filter((s) => {
    if (!includeSegmento && s.id === "segmento") return false;
    if (!includeEndereco && s.id === "endereco") return false;
    if (!includeConta && s.id === "conta") return false;
    return true;
  });
}

export type ServiceDraft = {
  title: string;
  durationMinutes: number;
  priceMask: string;
};

export type AvailabilityRuleDraft = {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
};

export const DEFAULT_COMMERCIAL_HOURS: AvailabilityRuleDraft[] = [1, 2, 3, 4, 5].map(
  (dayOfWeek) => ({ dayOfWeek, startTime: "10:00", endTime: "19:00" }),
);

export const ONBOARDING_DRAFT_KEY = "onboarding_draft_v1";

export type ProDraft = {
  displayName: string;
  email: string;
  phone: string;
};

export type OnboardingDraft = {
  vertical: string | null;
  name: string;
  accountName?: string;
  phone?: string;
  referralCode?: string;
  workplaceModes?: WorkplaceMode[];
  address?: string;
  addressComplement?: string;
  addressLat?: number | null;
  addressLng?: number | null;
  clientVolume?: ClientVolume | null;
  description: string;
  logoUrl: string;
  accentColor: string;
  businessMode: "SOLO" | "SALON";
  professionals?: ProDraft[];
  services: ServiceDraft[];
  hours: AvailabilityRuleDraft[];
  planSlug: string;
  step?: OnboardingStepId;
};
