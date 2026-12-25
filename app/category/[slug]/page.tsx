import { tools, slugify } from "../../../lib/registry";
import { Cards } from "../../../components/Directory";
export const dynamicParams = false;
export function generateStaticParams() {
  return [...new Set(tools.map((t) => slugify(t.category)))].map((slug) => ({
    slug,
  }));
}
type Props = { params: Promise<{ slug: string }> };
async function find({ params }: Props) {
  const { slug } = await params;
  return tools.filter((t) => slugify(t.category) === slug);
}
export async function generateMetadata(p: Props) {
  return {
    title: (await find(p))[0].category + " tools | Toolnest",
    alternates: { canonical: "/category/" + (await p.params).slug + "/" },
  };
}
export default async function Page(p: Props) {
  const items = await find(p),
    name = items[0].category;
  return (
    <>
      <div className="crumb">
        <a href="/">Home</a> / {name}
      </div>
      <h1>{name}</h1>
      <h2>{items.length} available</h2>
      <Cards items={items} />
    </>
  );
}
