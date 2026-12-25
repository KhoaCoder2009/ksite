import "server-only";

const productionSiteUrl = "https://ksite-sliver.vercel.app";

export function getSiteOrigin() {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configuredUrl) {
    const origin = new URL(configuredUrl).origin;
    if (
      process.env.NODE_ENV === "production" &&
      new URL(origin).hostname === "localhost"
    ) {
      return productionSiteUrl;
    }
    return origin;
  }

  return process.env.NODE_ENV === "production"
    ? productionSiteUrl
    : "http://localhost:3000";
}
