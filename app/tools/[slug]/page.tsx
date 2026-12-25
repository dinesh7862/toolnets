import { questions } from "../../../lib/questions";
import { tools, slugify } from "../../../lib/registry";
import { Badge, Favorite, Cards } from "../../../components/Directory";
import Workbench from "../../../components/Workbench";
import { fields, files } from "../../../lib/run";
export const dynamicParams = false;
export function generateStaticParams() {
  return tools.map(({ slug }) => ({ slug }));
}
type Props = { params: Promise<{ slug: string }> };
async function lookup({ params }: Props) {
  const { slug } = await params;
  return tools.find((t) => t.slug === slug)!;
}
export async function generateMetadata(p: Props) {
  const t = await lookup(p),
    title = t.name + " online for free | Toolnest",
    description = t.description + " " + t.tip,
    url = "/tools/" + t.slug + "/";
  return {
    title,
    description,
    keywords: t.keywords,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "website" },
  };
}
export default async function Page(p: Props) {
  const t = await lookup(p),
    file = files[t.id],
    input = [
      file
        ?.replaceAll("image/", "")
        .replace("application/", "")
        ?.replaceAll(",", ", "),
      ...(fields[t.id]?.map((x) => x.split(":")[0].replace(/^[*@#]/, "")) ||
        []),
    ]
      .filter(Boolean)
      .join(" · ");
  const faq = [
    [
      "What does " + t.name + " need?",
      input + (file ? " — up to 30 MB combined." : ""),
    ],
    [questions[t.id][0], t.tip],
    [questions[t.id][1], t.note],
  ];
  return (
    <>
      <div className="narrow">
        <div className="crumb">
          <a href="/">Home</a> /{" "}
          <a href={"/category/" + slugify(t.category) + "/"}>{t.category}</a> /{" "}
          {t.name}
        </div>
        <div className="tooltitle">
          <Badge t={t} />
          <h1>{t.name}</h1>
          <Favorite t={t} visit />
        </div>
        <p>{t.description}</p>
        <Workbench t={t} />
        <h2>How to use {t.name}</h2>
        <p>
          {file ? "Choose or drop your files. " : "Fill in the fields above. "}
          {t.tip} Select <strong>{t.action}</strong>, check the result and
          download a copy.
        </p>
        <div data-ad-slot="between-sections" hidden />
        <h2>Frequently asked questions</h2>
        {faq.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: faq.map(([name, text]) => ({
                "@type": "Question",
                name,
                acceptedAnswer: { "@type": "Answer", text },
              })),
            }),
          }}
        />
      </div>
      <h2>Related tools</h2>
      <Cards items={t.related.map((s) => tools.find((x) => x.slug === s)!)} />
    </>
  );
}
