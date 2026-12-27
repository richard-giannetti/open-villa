import type { ImageMetadata } from "astro";
import { pick, type L, type Lang } from "../i18n";
import { asset } from "./villas";

interface Item { title: L; text: L; image: { src: ImageMetadata; alt: L }; link?: { href: string; label: L } }

const inVilla: Item[] = [
  {
    title: { en: "Dinner cooked for you", es: "Cena preparada para ti" },
    text: { en: "A local cook prepares dinner in the villa's own kitchen, with whatever the market had that morning.", es: "Un cocinero de la zona prepara la cena en la cocina de la villa, con lo que hubo en el mercado esa mañana." },
    image: { src: asset("experiences/chef"), alt: { en: "A plate on a wooden table under two lamps", es: "Un plato sobre una mesa de madera bajo dos lámparas" } },
  },
  {
    title: { en: "Yoga and massage", es: "Yoga y masajes" },
    text: { en: "Morning yoga on the terrace or a massage after a long walk. Tell us the day and we arrange it.", es: "Yoga por la mañana en la terraza o un masaje después de una caminata. Dinos el día y lo organizamos." },
    image: { src: asset("experiences/wellness"), alt: { en: "A person sitting on a yoga mat", es: "Una persona sentada en una esterilla de yoga" } },
  },
  {
    title: { en: "Small celebrations", es: "Pequeñas celebraciones" },
    text: { en: "Birthdays, reunions and team days. Write to us first so we can check it works for the house and the neighbours.", es: "Cumpleaños, reencuentros y días de equipo. Escríbenos antes para ver si encaja con la casa y los vecinos." },
    image: { src: asset("experiences/events"), alt: { en: "A long table under string lights at dusk", es: "Una mesa larga bajo guirnaldas de luces al anochecer" } },
  },
];

const nearby: { group: L; items: Item[] }[] = [
  {
    group: { en: "By the sea", es: "Junto al mar" },
    items: [
      {
        title: { en: "Swim at Amber Cove", es: "Un baño en Cala Ámbar" },
        text: { en: "A small sandy cove between two cliffs. Go before eleven in summer: the car park is tiny.", es: "Una cala pequeña de arena entre dos acantilados. En verano ve antes de las once: el aparcamiento es minúsculo." },
        image: { src: asset("experiences/cove"), alt: { en: "A sandy cove between cliffs", es: "Una cala de arena entre acantilados" } },
      },
      {
        title: { en: "Sunset sail", es: "Paseo en velero al atardecer" },
        text: { en: "Two hours along the coast from Port Serena, with a stop to swim.", es: "Dos horas por la costa desde Port Serena, con una parada para nadar." },
        image: { src: asset("experiences/boat"), alt: { en: "A sailing boat at dusk", es: "Un velero al atardecer" } },
      },
      {
        title: { en: "The Saturday market", es: "El mercado de los sábados" },
        text: { en: "Fruit, cheese and fish on the harbour front, from eight until everything is sold.", es: "Fruta, queso y pescado en el puerto, desde las ocho hasta que se acaba." },
        image: { src: asset("experiences/market"), alt: { en: "Market stalls with striped awnings", es: "Puestos de mercado con toldos de rayas" } },
      },
    ],
  },
  {
    group: { en: "Inland", es: "Hacia el interior" },
    items: [
      {
        title: { en: "Montclar castle", es: "El castillo de Montclar" },
        text: { en: "Forty minutes by car. Buy tickets ahead and climb the east tower for the view.", es: "A cuarenta minutos en coche. Compra las entradas antes y sube a la torre este por las vistas." },
        image: { src: asset("experiences/castle"), alt: { en: "A castle on a hill at dusk", es: "Un castillo en una colina al anochecer" } },
      },
      {
        title: { en: "Ridge walk", es: "Ruta por la cresta" },
        text: { en: "A two-hour loop with shade most of the way. Take more water than you think you need.", es: "Una ruta circular de dos horas, casi toda a la sombra. Lleva más agua de la que crees que necesitas." },
        image: { src: asset("experiences/hike"), alt: { en: "A path towards the mountains", es: "Un sendero hacia las montañas" } },
      },
      {
        title: { en: "Old town of Belmora", es: "El casco antiguo de Belmora" },
        text: { en: "Whitewashed lanes, one good bakery and a square made for a slow lunch.", es: "Calles encaladas, una buena panadería y una plaza perfecta para comer sin prisa." },
        image: { src: asset("experiences/village"), alt: { en: "A white village with red roofs", es: "Un pueblo blanco con tejados rojos" } },
      },
    ],
  },
];

export const getExperiences = (lang: Lang) => ({ inVilla: pick(inVilla, lang), nearby: pick(nearby, lang) });
