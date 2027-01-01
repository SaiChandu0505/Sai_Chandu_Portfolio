import { paths } from "./paths";
export default function sitemap() {
  return process.env.SITE_URL
    ? paths.map((path) => ({ url: process.env.SITE_URL + "/" + path }))
    : [];
}
