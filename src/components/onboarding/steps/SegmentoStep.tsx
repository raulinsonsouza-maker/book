"use client";

import type { VerticalSlug } from "@/lib/onboarding/verticals";
import barberImg from "../../../../public/images/segments/barber.jpg";
import faceImg from "../../../../public/images/segments/face.jpg";
import hairImg from "../../../../public/images/segments/hair.jpg";
import nailsImg from "../../../../public/images/segments/nails.jpg";
import salonImg from "../../../../public/images/segments/salon.jpg";
import spaImg from "../../../../public/images/segments/spa.jpg";

type Props = {
  vertical: VerticalSlug | null;
  onSelect: (slug: VerticalSlug) => void;
};

const PRIMARY_CATEGORIES: {
  slug: VerticalSlug;
  label: string;
  image: string;
}[] = [
  { slug: "barbearias", label: "Barbeiros", image: barberImg.src },
  { slug: "esmalteria", label: "Manicure", image: nailsImg.src },
  { slug: "salao-de-beleza", label: "Cabeleireiro", image: hairImg.src },
  { slug: "clinica-e-estetica", label: "Cuidados com a pele", image: faceImg.src },
  { slug: "estudio-e-bem-estar", label: "Saúde e bem-estar", image: spaImg.src },
  { slug: "consultorio", label: "Consultório", image: salonImg.src },
];

const OTHER_CATEGORIES: { label: string; slug: VerticalSlug }[] = [
  { label: "Dia de SPA", slug: "estudio-e-bem-estar" },
  { label: "Maquiagem", slug: "salao-de-beleza" },
  { label: "Outros", slug: "estudio-e-bem-estar" },
];

export function SegmentoStep({ vertical, onSelect }: Props) {
  return (
    <div className="space-y-7">
      <div className="text-center">
        <h1 className="onboard-title text-[1.55rem] leading-tight sm:text-[1.75rem]">
          Qual é o ramo de atividade da sua empresa?
        </h1>
        <p className="onboard-lead mx-auto mt-2.5 max-w-sm text-center text-sm">
          Selecione a categoria que você acha que melhor representa a atividade da sua empresa.
        </p>
      </div>

      <div
        className="onboard-photo-grid"
        role="listbox"
        aria-label="Ramo de atividade"
      >
        {PRIMARY_CATEGORIES.map((cat) => {
          const active = vertical === cat.slug;
          return (
            <button
              key={cat.slug}
              type="button"
              role="option"
              aria-selected={active}
              className={`onboard-photo-item ${active ? "is-active" : ""}`}
              onClick={() => onSelect(cat.slug)}
            >
              <span className="onboard-photo-circle">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={cat.image} alt="" loading="lazy" />
              </span>
              <span className="onboard-photo-label">{cat.label}</span>
            </button>
          );
        })}
      </div>

      <div className="onboard-other-cats">
        <p className="onboard-other-cats-title">Outras categorias</p>
        <div className="onboard-other-cats-list">
          {OTHER_CATEGORIES.map((item) => (
            <button
              key={item.label}
              type="button"
              className="onboard-other-cat-row"
              onClick={() => onSelect(item.slug)}
            >
              <span>{item.label}</span>
              <span className="onboard-other-cat-chevron" aria-hidden>
                ›
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
