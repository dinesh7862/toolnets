import { tools, origin, pages, slugify } from "../lib/registry";
export default function sitemap() {
  return [
    ...new Set([
      "",
      "all-tools/",
      "favorites/",
      ...Object.keys(pages).map((s) => s + "/"),
      ...tools.flatMap((t) => [
        "category/" + slugify(t.category) + "/",
        "tools/" + t.slug + "/",
      ]),
    ]),
  ].map((path) => ({ url: origin + "/" + path }));
}
