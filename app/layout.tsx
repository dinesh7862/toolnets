import "@fontsource-variable/manrope";
import "./style.css";
import { Header, Logo } from "../components/Directory";
import { pages, origin } from "../lib/registry";
export const metadata = {
  metadataBase: new URL(origin),
  title: "Toolnest — Free online tools for everyday tasks",
  description:
    "Work with images, PDFs, text and numbers locally in your browser with Toolnest.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Header />
        <main className="wrap">{children}</main>
        <footer className="wrap flex flex-wrap items-center gap-6">
          <Logo />
          {Object.entries(pages).map(([k, v]) => (
            <a key={k} href={"/" + k + "/"}>
              {v}
            </a>
          ))}
        </footer>
      </body>
    </html>
  );
}
