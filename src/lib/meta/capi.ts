import { createHash } from "crypto";

const DEFAULT_PIXEL_ID = "2599304337164395";
const GRAPH_API_VERSION = "v21.0";

function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

function normalizeEmail(email?: string | null): string | undefined {
  const clean = (email || "").trim().toLowerCase();
  return clean ? sha256(clean) : undefined;
}

function normalizePhone(phone?: string | null): string | undefined {
  const digits = (phone || "").replace(/\D/g, "");
  return digits.length >= 10 ? sha256(digits) : undefined;
}

function normalizeNamePart(part?: string | null): string | undefined {
  const clean = (part || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z]/g, "");
  return clean ? sha256(clean) : undefined;
}

export type MetaCapiEventInput = {
  eventName: "CompleteRegistration" | "StartTrial" | "Purchase" | "Lead";
  eventId: string;
  eventSourceUrl?: string;
  email?: string | null;
  phone?: string | null;
  fullName?: string | null;
  clientIp?: string | null;
  clientUserAgent?: string | null;
  fbp?: string | null;
  fbc?: string | null;
  externalId?: string | null;
  value?: number;
  currency?: string;
  contentName?: string;
};

export function getClientIpFromHeaders(headers: Headers): string | null {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return headers.get("x-real-ip")?.trim() || null;
}

export async function sendMetaCapiEvent(
  input: MetaCapiEventInput,
): Promise<boolean> {
  const accessToken = process.env.META_CAPI_ACCESS_TOKEN?.trim();
  const pixelId =
    process.env.META_PIXEL_ID?.trim() ||
    process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim() ||
    DEFAULT_PIXEL_ID;

  if (!accessToken || !pixelId) {
    return false;
  }

  const nameParts = (input.fullName || "").trim().split(/\s+/).filter(Boolean);
  const fn = normalizeNamePart(nameParts[0]);
  const ln =
    nameParts.length > 1
      ? normalizeNamePart(nameParts[nameParts.length - 1])
      : undefined;
  const em = normalizeEmail(input.email);
  const ph = normalizePhone(input.phone);

  const userData: Record<string, unknown> = {
    country: [sha256("br")],
  };
  if (em) userData.em = [em];
  if (ph) userData.ph = [ph];
  if (fn) userData.fn = [fn];
  if (ln) userData.ln = [ln];
  if (input.externalId) userData.external_id = [sha256(input.externalId)];
  if (input.clientIp) userData.client_ip_address = input.clientIp;
  if (input.clientUserAgent) userData.client_user_agent = input.clientUserAgent;
  if (input.fbp) userData.fbp = input.fbp;
  if (input.fbc) userData.fbc = input.fbc;

  const customData: Record<string, unknown> = {};
  if (typeof input.value === "number" && Number.isFinite(input.value)) {
    customData.value = Number(input.value.toFixed(2));
    customData.currency = input.currency || "BRL";
  }
  if (input.contentName) {
    customData.content_name = input.contentName;
  }

  const payload: Record<string, unknown> = {
    data: [
      {
        event_name: input.eventName,
        event_time: Math.floor(Date.now() / 1000),
        event_id: input.eventId,
        action_source: "website",
        ...(input.eventSourceUrl
          ? { event_source_url: input.eventSourceUrl }
          : {}),
        user_data: userData,
        ...(Object.keys(customData).length > 0
          ? { custom_data: customData }
          : {}),
      },
    ],
  };

  const testCode = process.env.META_CAPI_TEST_EVENT_CODE?.trim();
  if (testCode) {
    payload.test_event_code = testCode;
  }

  try {
    const res = await fetch(
      `https://graph.facebook.com/${GRAPH_API_VERSION}/${pixelId}/events?access_token=${encodeURIComponent(
        accessToken,
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(5000),
      },
    );
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      console.error("[meta-capi] failed", input.eventName, res.status, text);
      return false;
    }
    return true;
  } catch (err) {
    console.error("[meta-capi] error", input.eventName, err);
    return false;
  }
}

export async function sendSubscriptionPurchaseCapi(opts: {
  organizationId: string;
  subscriptionId: string;
  amountCents: number;
  planName?: string | null;
}) {
  const { prisma } = await import("@/lib/prisma");
  const ownerMembership = await prisma.membership.findFirst({
    where: { organizationId: opts.organizationId, role: "OWNER" },
    include: {
      user: { select: { id: true, email: true, phone: true, name: true } },
    },
  });
  const owner = ownerMembership?.user;
  await sendMetaCapiEvent({
    eventName: "Purchase",
    eventId: `sub_purchase_${opts.subscriptionId}`,
    eventSourceUrl: "https://app.temark.com.br/onboarding/pagamento",
    email: owner?.email,
    phone: owner?.phone,
    fullName: owner?.name,
    externalId: opts.organizationId,
    value: Math.max(0, opts.amountCents) / 100,
    currency: "BRL",
    contentName: opts.planName || "Assinatura Temark",
  });
}
