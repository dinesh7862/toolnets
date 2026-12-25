import { tools, groups, slugify, pages } from "../lib/registry.ts";
const base = process.env.TEST_URL || "http://localhost:3000";
const xml = await (await fetch(base + "/sitemap.xml")).text();
const broken = [];
const routes = new Set([
  "/",
  "/favorites/",
  "/all-tools/",
  "/robots.txt",
  ...Object.keys(pages).map((x) => "/" + x + "/"),
  ...tools.flatMap((t) => [
    "/tools/" + t.slug + "/",
    "/category/" + slugify(t.category) + "/",
  ]),
]);
for (const path of routes) {
  const r = await fetch(base + path, { redirect: "manual" }),
    html = await r.text();
  if (
    r.status !== 200 ||
    (path != "/robots.txt" &&
      (!xml.includes(path + "</loc>") || !html.includes("<h1"))) ||
    (path.startsWith("/tools/") &&
      ["FAQPage", "og:title", 'rel="canonical"'].some((x) => !html.includes(x)))
  )
    broken.push(path);
}
const unique = new Set(tools.map((t) => t.slug)).size;
console.log({ unique, remaining: 560 - unique, broken, routes: routes.size });
for (const g of groups)
  console.log(g, tools.filter((t) => t.category === g).length);
if (
  unique !== tools.length ||
  broken.length ||
  tools.some(
    (t) =>
      new Set(t.related).size < 6 ||
      t.related.some((s) => !tools.find((x) => x.slug === s)),
  )
)
  process.exitCode = 1;
