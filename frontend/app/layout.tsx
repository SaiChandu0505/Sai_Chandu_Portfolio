import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/space-grotesk/index.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "./style.css";
import data from "../../shared/profile.json";
export default function Layout({ children }: { children: React.ReactNode }) {
  const url = process.env.SITE_URL;
  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([
              {
                "@context": "https://schema.org",
                "@type": "Person",
                name: data.profile.name,
                jobTitle: data.profile.title,
                sameAs: Object.values(data.contact).slice(0, 3),
              },
              {
                "@context": "https://schema.org",
                "@type": "WebSite",
                name: "Chandu.dev",
                url,
              },
            ]).replaceAll("<", "\\u003c"),
          }}
        />
        {children}
      </body>
    </html>
  );
}
