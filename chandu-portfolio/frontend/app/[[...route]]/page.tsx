import Site from "../Site";
import { notFound } from "next/navigation";
import { paths } from "../paths";
import d from "../../../shared/profile.json";
type P = { params: Promise<{ route?: string[] }> };
export function generateStaticParams() {
  return paths.map((p) => ({ route: p ? p.split("/") : [] }));
}
export async function generateMetadata({ params }: P) {
  const path = (await params).route?.join("/") || "";
  const title =
    (d.projects.find((p) => path.endsWith("/" + p.slug))?.title ||
      path.replace("-", " ").toUpperCase() ||
      d.profile.title) +
    " | " +
    d.profile.name;
  const url = process.env.SITE_URL;
  return {
    title,
    description: d.profile.summary,
    ...(url
      ? {
          alternates: { canonical: url + "/" + path },
          openGraph: { title, images: [url + "/profile.webp"] },
        }
      : {}),
  };
}
export default async function Page({ params }: P) {
  const route = (await params).route?.join("/") || "";
  if (!paths.includes(route)) notFound();
  return <Site route={route} />;
}
