import config from "../../../../villa.config.json";
import { pick, type L, type Lang } from "../i18n";

// Everything about the business comes from villa.config.json (docs/setup.md explains each field).
export const site = { ...config, url: config.siteUrl };
export const getHosts = (lang: Lang) => pick(config.hosts, lang);

const airportsData: { name: L; distance: string }[] = [
  { name: { en: "Serena Airport", es: "Aeropuerto de Serena" }, distance: "40 km" },
  { name: { en: "Montclar Airport", es: "Aeropuerto de Montclar" }, distance: "95 km" },
];
export const getAirports = (lang: Lang) => pick(airportsData, lang);
