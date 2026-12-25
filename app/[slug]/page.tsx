import { pages } from "../../lib/registry";
import { Directory } from "../../components/Directory";
const titles: Record<string, string> = {
  ...pages,
  "all-tools": "All tools",
  favorites: "Favorites",
};
export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(titles).map((slug) => ({ slug }));
}
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return {
    title: titles[slug] + " | Toolnest",
    alternates: { canonical: "/" + slug + "/" },
  };
}
const info: Record<string, string> = {
  about:
    "Toolnest is a collection of free browser utilities for everyday tasks. Each tool explains what it accepts and how to check the result. File processing happens locally without an account.",
  contact:
    "For a bug report, include the tool name, browser version and steps to reproduce. Keep passwords, personal documents and sensitive data out of your message.",
  privacy:
    "Tools process your inputs on this device. We store favorite and recently visited tool identifiers, the theme and your privacy choice in local storage. Clear site data in your browser to erase them. No advertising or analytics cookies are active. Your browser requests pages and assets from the host, which may log IP addresses and request details. Email you choose to send includes your return address.",
  terms:
    "Use only material you have permission to process. Keep backups and verify results before relying on them. Do not disrupt access for others. You retain rights to your own content. We may update these utilities as browser capabilities change.",
  disclaimer:
    "Calculations are estimates, not financial, legal or medical advice. Check tax rates, official document requirements and loan terms with the relevant authority. Conversion can change appearance or remove information. Always keep the original.",
};
export default async function Page({ params }: Props) {
  const { slug } = await params,
    email = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  return (
    <>
      <div className="crumb">
        <a href="/">Home</a> / {titles[slug]}
      </div>
      {info[slug] ? (
        <div className="narrow">
          <h1>{titles[slug]}</h1>
          <div className="panel">
            {info[slug]}
            {slug === "contact" &&
              (email ? (
                <p>
                  <a href={"mailto:" + email}>{email}</a>
                </p>
              ) : (
                <p>Support email is not configured for this local build.</p>
              ))}
          </div>
        </div>
      ) : (
        <Directory mode={slug} />
      )}
    </>
  );
}
