import { site } from "../data/site";

export const GET = () =>
  new Response(site.demo ? "User-agent: *\nDisallow: /\n" : `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap-index.xml\n`);
