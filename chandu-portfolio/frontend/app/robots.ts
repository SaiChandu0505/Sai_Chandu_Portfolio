export default function robots() {
  return {
    rules: { userAgent: "*", disallow: "/api/" },
    sitemap: process.env.SITE_URL
      ? process.env.SITE_URL + "/sitemap.xml"
      : undefined,
  };
}
