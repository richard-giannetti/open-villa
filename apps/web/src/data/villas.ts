import type { ImageMetadata } from "astro";
import { pick, type L, type Lang, type Resolved } from "../i18n";

// The villas shown on the website. Both are MADE UP: replace the text, the facts and the pictures with your own.
// `slug` must match the property's slug in the PMS (Settings → Villas and rooms), so prices and dates line up.

const img = import.meta.glob<{ default: ImageMetadata }>("../assets/**/*.{jpg,png}", { eager: true });
export const asset = (p: string) => {
  const m = img[`../assets/${p}.jpg`] ?? img[`../assets/${p}.png`];
  if (!m) throw new Error(`Missing image: ${p}`);
  return m.default;
};

interface PhotoData { src: ImageMetadata; alt: L }
interface VillaData {
  slug: string;
  name: string;
  locality: string;
  region: L; // for search engines (schema.org address)
  country: string; // two-letter code
  tagline: L;
  seoTitle: L;
  seoDescription: L;
  summary: L;
  hero: PhotoData;
  cover: PhotoData;
  intro: L[];
  highlights: { title: L; text: L; image: PhotoData }[];
  // more: shown on the villa page as a link to the contact page (bigger groups on request).
  facts: { suites: number; beds: number; baths: number; maxGuests: number; guests: L; more?: L };
  keyAmenities: L[];
  amenitiesIntro: L;
  rooms: { intro: L; types: { name: L; note?: L; features: L[] }[]; image: PhotoData };
  poolBlurb: L;
  gallery: { title: L; photos: PhotoData[] }[];
  // Optional: the villa's Airbnb listing number. When set, "Check availability" opens Airbnb with the dates filled in;
  // direct booking (switched on per villa in the PMS) shows either way.
  airbnbId?: string;
  maps: { url: string; lat: number; lng: number };
  sister: string;
}

export type Villa = Resolved<VillaData>;
export type Photo = Resolved<PhotoData>;

const p = (src: string, en: string, es: string): PhotoData => ({ src: asset(src), alt: { en, es } });

// Shared phrases
const ensuite = { en: "Own bathroom", es: "Baño propio" };
const ac = { en: "Air conditioning", es: "Aire acondicionado" };
const wifi = { en: "Wi-Fi", es: "Wi-Fi" };
const double = { en: "Double bed", es: "Cama doble" };
const twins = { en: "Two single beds", es: "Dos camas individuales" };
const kitchen = { en: "Fully equipped kitchen", es: "Cocina totalmente equipada" };
const outdoors = { en: "Outside", es: "Exterior" };
const indoors = { en: "Inside", es: "Interior" };
const bedrooms = { en: "Bedrooms", es: "Dormitorios" };

const villaData: VillaData[] = [
  {
    slug: "villa-alba",
    name: "Villa Alba",
    locality: "Belmora",
    region: { en: "Costa Serena", es: "Costa Serena" },
    country: "ES",
    tagline: { en: "A farmhouse with a pool among the vines", es: "Una casa de campo con piscina entre viñas" },
    seoTitle: { en: "Villa Alba — Farmhouse with Pool near Belmora", es: "Villa Alba — Casa de campo con piscina en Belmora" },
    seoDescription: {
      en: "Restored farmhouse among the vines near Belmora: 5 bedrooms for up to 10 guests, a pool, a covered porch and views over the hills.",
      es: "Casa de campo restaurada entre viñas cerca de Belmora: 5 dormitorios para hasta 10 personas, piscina, porche cubierto y vistas a las colinas.",
    },
    summary: { en: "A restored farmhouse with a pool, a long porch table and nothing but vines around it.", es: "Una casa de campo restaurada con piscina, una mesa larga en el porche y solo viñas alrededor." },
    hero: p("alba/hero", "Farmhouse with cypresses and a pool", "Casa de campo con cipreses y piscina"),
    cover: p("alba/vineyard", "Villa Alba behind its vineyard", "Villa Alba tras su viñedo"),
    intro: [
      { en: "Villa Alba sits at the end of a gravel lane, ten minutes from the village of Belmora. The walls are thick, the mornings are quiet and the pool gets sun until late.", es: "Villa Alba está al final de un camino de grava, a diez minutos del pueblo de Belmora. Los muros son gruesos, las mañanas tranquilas y la piscina tiene sol hasta tarde." },
      { en: "It works best for families and friends who like to cook together, eat outside and let the day decide itself.", es: "Es ideal para familias y amigos a quienes les gusta cocinar juntos, comer fuera y dejar que el día decida." },
    ],
    highlights: [
      { title: { en: "The pool", es: "La piscina" }, text: { en: "Twelve metres long, fenced, with loungers for everyone.", es: "Doce metros de largo, vallada y con tumbonas para todos." }, image: p("alba/pool", "Pool with loungers and a parasol", "Piscina con tumbonas y sombrilla") },
      { title: { en: "The porch", es: "El porche" }, text: { en: "A covered table for ten, facing the hills.", es: "Una mesa cubierta para diez, frente a las colinas." }, image: p("alba/porch", "Covered porch with a table for ten", "Porche cubierto con mesa para diez") },
      { title: { en: "The kitchen", es: "La cocina" }, text: { en: "Big enough for three cooks and the people watching them.", es: "Con sitio para tres cocineros y quienes los miran." }, image: p("alba/kitchen", "Large kitchen with a window", "Cocina amplia con ventana") },
    ],
    facts: { suites: 5, beds: 6, baths: 4, maxGuests: 10, guests: { en: "Up to 10 guests", es: "Hasta 10 personas" }, more: { en: "More of you? Write to us", es: "¿Sois más? Escríbenos" } },
    keyAmenities: [{ en: "Private pool", es: "Piscina privada" }, { en: "Covered porch", es: "Porche cubierto" }, { en: "Barbecue", es: "Barbacoa" }, kitchen, ac, wifi, { en: "Free parking", es: "Aparcamiento gratuito" }],
    amenitiesIntro: { en: "Everything you need for a week without going anywhere, and a list of good reasons to go out anyway.", es: "Todo lo necesario para una semana sin moverse, y una lista de buenas razones para salir igualmente." },
    rooms: {
      intro: { en: "Five bedrooms on two floors, all with air conditioning. Two have their own bathroom.", es: "Cinco dormitorios en dos plantas, todos con aire acondicionado. Dos tienen baño propio." },
      types: [
        { name: { en: "The two garden rooms", es: "Las dos habitaciones del jardín" }, features: [double, ensuite, ac, wifi] },
        { name: { en: "The two upstairs rooms", es: "Las dos habitaciones de arriba" }, features: [double, ac, wifi] },
        { name: { en: "The twin room", es: "La habitación doble" }, note: { en: "Good for children", es: "Ideal para niños" }, features: [twins, ac, wifi] },
      ],
      image: p("alba/suite", "Bedroom with a double bed", "Dormitorio con cama doble"),
    },
    poolBlurb: { en: "Swim before breakfast, read by the water, light the barbecue when it cools down.", es: "Nada antes de desayunar, lee junto al agua y enciende la barbacoa cuando refresque." },
    gallery: [
      { title: outdoors, photos: [p("alba/hero", "The farmhouse and its pool", "La casa y la piscina"), p("alba/pool", "The pool", "La piscina"), p("alba/porch", "The porch", "El porche"), p("alba/vineyard", "The vineyard", "El viñedo"), p("alba/dusk", "The house at dusk", "La casa al anochecer")] },
      { title: indoors, photos: [p("alba/living", "Living room", "Salón"), p("alba/kitchen", "Kitchen", "Cocina")] },
      { title: bedrooms, photos: [p("alba/suite", "Garden room", "Habitación del jardín"), p("alba/room", "Upstairs room", "Habitación de arriba"), p("alba/bath", "Bathroom", "Baño")] },
    ],
    maps: { url: "https://www.openstreetmap.org/", lat: 0, lng: 0 },
    sister: "casa-marea",
  },
  {
    slug: "casa-marea",
    name: "Casa Marea",
    locality: "Port Serena",
    region: { en: "Costa Serena", es: "Costa Serena" },
    country: "ES",
    tagline: { en: "A town house on the harbour with a roof terrace", es: "Una casa en el puerto con terraza en la azotea" },
    seoTitle: { en: "Casa Marea — Harbour House in Port Serena", es: "Casa Marea — Casa en el puerto de Port Serena" },
    seoDescription: {
      en: "Three-bedroom town house on the harbour in Port Serena, for up to 6 guests, with a roof terrace and restaurants on the doorstep.",
      es: "Casa de tres dormitorios en el puerto de Port Serena, para hasta 6 personas, con terraza en la azotea y restaurantes en la puerta.",
    },
    summary: { en: "Three floors on the harbour front, with a roof terrace and the bakery two doors down.", es: "Tres plantas frente al puerto, con terraza en la azotea y la panadería a dos puertas." },
    hero: p("marea/hero", "Town house beside a harbour with sailing boats", "Casa junto a un puerto con veleros"),
    cover: p("marea/roof", "Roof terrace with loungers and sea view", "Azotea con tumbonas y vistas al mar"),
    intro: [
      { en: "Casa Marea is a narrow, bright house on the harbour. You can leave the car for the week: the beach, the market and dinner are all on foot.", es: "Casa Marea es una casa estrecha y luminosa en el puerto. Puedes olvidarte del coche toda la semana: la playa, el mercado y la cena están a pie." },
      { en: "The roof terrace is the best seat in town for watching the boats come in.", es: "La azotea es el mejor asiento del pueblo para ver llegar los barcos." },
    ],
    highlights: [
      { title: { en: "The roof terrace", es: "La azotea" }, text: { en: "Loungers, shade and an outdoor shower.", es: "Tumbonas, sombra y una ducha exterior." }, image: p("marea/roof", "Roof terrace above the sea", "Azotea sobre el mar") },
      { title: { en: "The harbour", es: "El puerto" }, text: { en: "Step out of the door and you are there.", es: "Sales por la puerta y ya estás." }, image: p("marea/dusk", "The harbour at dusk", "El puerto al anochecer") },
      { title: { en: "The living room", es: "El salón" }, text: { en: "A wide window and a sofa facing the water.", es: "Un ventanal y un sofá frente al agua." }, image: p("marea/living", "Living room with a large window", "Salón con un gran ventanal") },
    ],
    facts: { suites: 3, beds: 3, baths: 2, maxGuests: 6, guests: { en: "Up to 6 guests", es: "Hasta 6 personas" } },
    keyAmenities: [{ en: "Roof terrace", es: "Terraza en la azotea" }, { en: "On the harbour front", es: "En primera línea del puerto" }, { en: "Beach 300 m away", es: "Playa a 300 m" }, kitchen, ac, wifi, { en: "Washing machine", es: "Lavadora" }],
    amenitiesIntro: { en: "A compact house with everything in its place, and the whole town outside the door.", es: "Una casa compacta con todo en su sitio y el pueblo entero en la puerta." },
    rooms: {
      intro: { en: "Three double bedrooms, one per floor. The top one opens onto the terrace.", es: "Tres dormitorios dobles, uno por planta. El de arriba da a la terraza." },
      types: [
        { name: { en: "The terrace room", es: "La habitación de la terraza" }, features: [double, ensuite, ac, wifi] },
        { name: { en: "The two harbour rooms", es: "Las dos habitaciones del puerto" }, features: [double, ac, wifi] },
      ],
      image: p("marea/suite", "Bedroom with a window", "Dormitorio con ventana"),
    },
    poolBlurb: { en: "Swim at the town beach, rinse off on the roof, and walk to dinner.", es: "Nada en la playa del pueblo, dúchate en la azotea y ve a cenar andando." },
    gallery: [
      { title: outdoors, photos: [p("marea/hero", "The house on the harbour", "La casa en el puerto"), p("marea/roof", "Roof terrace", "Azotea"), p("marea/dusk", "The harbour at dusk", "El puerto al anochecer")] },
      { title: indoors, photos: [p("marea/living", "Living room", "Salón"), p("marea/kitchen", "Kitchen", "Cocina")] },
      { title: bedrooms, photos: [p("marea/suite", "Terrace room", "Habitación de la terraza"), p("marea/room", "Harbour room", "Habitación del puerto"), p("marea/bath", "Bathroom", "Baño")] },
    ],
    maps: { url: "https://www.openstreetmap.org/", lat: 0, lng: 0 },
    sister: "villa-alba",
  },
];

export const getVillas = (lang: Lang): Villa[] => pick(villaData, lang);
export const getVilla = (lang: Lang, slug: string): Villa => {
  const v = getVillas(lang).find((v) => v.slug === slug);
  if (!v) throw new Error(`Unknown villa: ${slug}`);
  return v;
};
export const villaSlugs = villaData.map((v) => v.slug);
export const airbnbUrl = (v: Villa) => (v.airbnbId ? `https://www.airbnb.com/rooms/${v.airbnbId}` : undefined);

// Shared by every villa
const amenityDetailsData: { title: L; text: L }[] = [
  { title: { en: "Check in online", es: "Check-in online" }, text: { en: "Fill in your details before you travel and skip the paperwork at the door.", es: "Rellena tus datos antes de viajar y olvídate del papeleo en la puerta." } },
  { title: { en: "Someone to call", es: "Alguien a quien llamar" }, text: { en: "We live nearby and answer the phone.", es: "Vivimos cerca y contestamos al teléfono." } },
  { title: { en: "Your privacy", es: "Tu privacidad" }, text: { en: "We hand over the keys and leave you to it.", es: "Te damos las llaves y te dejamos a tu aire." } },
];
export const getAmenityDetails = (lang: Lang) => pick(amenityDetailsData, lang);

export const getHostsPhoto = (lang: Lang): Photo => pick(p("hosts", "The hosts in front of the house", "Los anfitriones delante de la casa"), lang);
export const mark = asset("brand/mark");
export const avatar = asset("brand/avatar");
