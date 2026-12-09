import { NextResponse } from "next/server";

type NominatimAddress = {
  road?: string;
  pedestrian?: string;
  house_number?: string;
  suburb?: string;
  neighbourhood?: string;
  quarter?: string;
  city?: string;
  town?: string;
  village?: string;
  municipality?: string;
  state?: string;
  postcode?: string;
};

type NominatimResult = {
  display_name: string;
  lat: string;
  lon: string;
  address?: NominatimAddress;
};

const UF_MAP: Record<string, string> = {
  Acre: "AC",
  Alagoas: "AL",
  Amapá: "AP",
  Amazonas: "AM",
  Bahia: "BA",
  Ceará: "CE",
  "Distrito Federal": "DF",
  "Espírito Santo": "ES",
  Goiás: "GO",
  Maranhão: "MA",
  "Mato Grosso": "MT",
  "Mato Grosso do Sul": "MS",
  "Minas Gerais": "MG",
  Pará: "PA",
  Paraíba: "PB",
  Paraná: "PR",
  Pernambuco: "PE",
  Piauí: "PI",
  "Rio de Janeiro": "RJ",
  "Rio Grande do Norte": "RN",
  "Rio Grande do Sul": "RS",
  Rondônia: "RO",
  Roraima: "RR",
  "Santa Catarina": "SC",
  "São Paulo": "SP",
  Sergipe: "SE",
  Tocantins: "TO",
};

function formatBrAddress(item: NominatimResult): {
  label: string;
  sublabel: string;
} {
  const a = item.address;
  if (!a) return { label: item.display_name, sublabel: "" };

  const street = a.road || a.pedestrian || "";
  const number = a.house_number ? `, ${a.house_number}` : "";
  const hood = a.suburb || a.neighbourhood || a.quarter || "";
  const city = a.city || a.town || a.village || a.municipality || "";
  const uf = (a.state && UF_MAP[a.state]) || a.state || "";

  const main = street
    ? `${street}${number}`
    : hood || city || item.display_name.split(",")[0];
  const parts = [
    street && hood ? hood : "",
    city && uf ? `${city} - ${uf}` : city || uf,
    a.postcode || "",
  ].filter(Boolean);

  return {
    label: main,
    sublabel: parts.join(" · "),
  };
}

async function queryNominatim(q: string) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=6&countrycodes=br&accept-language=pt-BR&q=${encodeURIComponent(
    q,
  )}`;
  const res = await fetch(url, {
    headers: {
      "User-Agent": "TemarkAgendador/1.0 (contato@temark.com.br)",
      "Accept-Language": "pt-BR,pt;q=0.9",
    },
    next: { revalidate: 300 },
  });
  if (!res.ok) return [];
  const data = (await res.json()) as NominatimResult[];
  if (!Array.isArray(data)) return [];
  return data.map((item) => {
    const formatted = formatBrAddress(item);
    const full = formatted.sublabel
      ? `${formatted.label} — ${formatted.sublabel}`
      : formatted.label;
    return {
      label: formatted.label,
      sublabel: formatted.sublabel,
      fullAddress: full,
      lat: Number(item.lat),
      lng: Number(item.lon),
    };
  });
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const cepParam = (searchParams.get("cep") || "").replace(/\D/g, "");
  if (cepParam) {
    if (cepParam.length !== 8) {
      return NextResponse.json(
        { error: "CEP inválido. Informe 8 dígitos." },
        { status: 400 },
      );
    }
    try {
      let street = "";
      let neighborhood = "";
      let city = "";
      let state = "";
      let formattedCep = `${cepParam.slice(0, 5)}-${cepParam.slice(5)}`;
      let found = false;

      try {
        const cepRes = await fetch(`https://viacep.com.br/ws/${cepParam}/json/`, {
          signal: AbortSignal.timeout(4000),
          next: { revalidate: 3600 },
        });
        if (cepRes.ok) {
          const cep = (await cepRes.json()) as {
            erro?: boolean;
            cep?: string;
            logradouro?: string;
            bairro?: string;
            localidade?: string;
            uf?: string;
          };
          if (!cep.erro && cep.localidade) {
            formattedCep = cep.cep || formattedCep;
            street = cep.logradouro || "";
            neighborhood = cep.bairro || "";
            city = cep.localidade || "";
            state = cep.uf || "";
            found = true;
          }
        }
      } catch {
        /* fallback para BrasilAPI */
      }

      if (!found) {
        const brRes = await fetch(
          `https://brasilapi.com.br/api/cep/v1/${cepParam}`,
          {
            signal: AbortSignal.timeout(4000),
            next: { revalidate: 3600 },
          },
        );
        if (brRes.ok) {
          const br = (await brRes.json()) as {
            cep?: string;
            street?: string;
            neighborhood?: string;
            city?: string;
            state?: string;
          };
          if (br.city) {
            street = br.street || "";
            neighborhood = br.neighborhood || "";
            city = br.city || "";
            state = br.state || "";
            found = true;
          }
        }
      }

      if (!found) {
        return NextResponse.json(
          { error: "CEP não encontrado." },
          { status: 404 },
        );
      }

      return NextResponse.json({
        cep: formattedCep,
        street,
        neighborhood,
        city,
        state,
      });
    } catch {
      return NextResponse.json(
        { error: "Erro ao consultar o CEP." },
        { status: 502 },
      );
    }
  }

  const raw = (searchParams.get("q") || "").trim();
  if (raw.length < 3) {
    return NextResponse.json({ results: [] });
  }

  try {
    const digits = raw.replace(/\D/g, "");
    if (digits.length === 8 && /^[\d\s-]+$/.test(raw)) {
      const cepRes = await fetch(`https://viacep.com.br/ws/${digits}/json/`, {
        next: { revalidate: 3600 },
      });
      if (cepRes.ok) {
        const cep = (await cepRes.json()) as {
          erro?: boolean;
          logradouro?: string;
          bairro?: string;
          localidade?: string;
          uf?: string;
          cep?: string;
        };
        if (!cep.erro && cep.localidade) {
          const searchStr = [cep.logradouro, cep.bairro, cep.localidade, cep.uf, "Brasil"]
            .filter(Boolean)
            .join(", ");
          const geo = await queryNominatim(searchStr);
          const label = cep.logradouro || cep.bairro || cep.localidade;
          const sublabel = [
            cep.logradouro && cep.bairro ? cep.bairro : "",
            `${cep.localidade} - ${cep.uf || ""}`.trim(),
            cep.cep || digits,
          ]
            .filter(Boolean)
            .join(" · ");
          const fullAddress = `${label} — ${sublabel}`;
          return NextResponse.json({
            results: [
              {
                label,
                sublabel,
                fullAddress,
                lat: geo[0]?.lat ?? null,
                lng: geo[0]?.lng ?? null,
              },
            ],
          });
        }
      }
    }

    const results = await queryNominatim(raw);
    return NextResponse.json({ results });
  } catch {
    return NextResponse.json({ results: [] });
  }
}
