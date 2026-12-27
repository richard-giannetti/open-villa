import { pick, type L, type Lang } from "../i18n";

// Local businesses you recommend to guests, shown on the "Things to do" page with a link to their site. Only add a
// business once it has agreed to it. The section stays hidden while this list is empty.
//
//   { name: "Serena Kayak", url: "https://example.com/", town: "Port Serena", category: "sea",
//     note: { en: "Guided kayak trips along the cliffs.", es: "Rutas guiadas en kayak junto a los acantilados." } },

type Category = "sea" | "outdoors" | "culture" | "food" | "events" | "getting-around" | "living";

// `url` can be one link, or { en, es } when the business has its own page in each language.
interface Partner { name: string; url: string | L; town: string; category: Category; note: L }

export const partners: Partner[] = [];

const categories: { id: Category; label: L }[] = [
  { id: "sea", label: { en: "On the water", es: "En el mar" } },
  { id: "outdoors", label: { en: "Outdoors and adventure", es: "Naturaleza y aventura" } },
  { id: "culture", label: { en: "Culture", es: "Cultura" } },
  { id: "food", label: { en: "Food and wine", es: "Gastronomía y vino" } },
  { id: "events", label: { en: "Celebrations and events", es: "Celebraciones y eventos" } },
  { id: "getting-around", label: { en: "Getting around", es: "Transporte" } },
  { id: "living", label: { en: "Living here", es: "Vivir aquí" } },
];

export const getPartnerGroups = (lang: Lang) =>
  pick(categories, lang)
    .map((c) => ({
      label: c.label,
      items: pick(partners.filter((p) => p.category === c.id), lang).sort((a, b) => a.name.localeCompare(b.name)),
    }))
    .filter((g) => g.items.length > 0);
