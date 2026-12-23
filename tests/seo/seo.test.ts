import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SITE_URL } from "../../src/utils/constants";

const file = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url));
const text = (path: string) => file(path).toString("utf8");
const html = text("index.html");

/** The content of a <meta> or <link> found by one of its attributes. */
function attribute(key: string, name: string, wanted = "content"): string {
  const tag = [...html.matchAll(/<(?:meta|link)\b[^>]*>/g)]
    .map((match) => match[0])
    .find((item) => item.includes(`${key}="${name}"`));
  const value = tag && new RegExp(`\\s${wanted}="([^"]*)"`).exec(tag)?.[1];
  if (!value) throw new Error(`Missing ${key}="${name}"`);
  return value;
}

describe("search engines and link previews", () => {
  it("has a title, a description of a readable length and a canonical address", () => {
    expect(html).toMatch(/<title>Offliner : jeu de gestion de planète[^<]*<\/title>/);
    const description = attribute("name", "description");
    expect(description.length).toBeGreaterThan(70);
    expect(description.length).toBeLessThanOrEqual(160);
    expect(attribute("rel", "canonical", "href")).toBe(SITE_URL);
    expect(attribute("property", "og:url")).toBe(SITE_URL);
  });

  it("shares an image of the declared size", () => {
    expect(attribute("property", "og:image")).toBe(`${SITE_URL}og-image.png`);
    expect(attribute("name", "twitter:image")).toBe(`${SITE_URL}og-image.png`);
    // A PNG's width and height, in its first chunk.
    const png = file("public/og-image.png");
    expect(png.readUInt32BE(16)).toBe(Number(attribute("property", "og:image:width")));
    expect(png.readUInt32BE(20)).toBe(Number(attribute("property", "og:image:height")));
  });

  it("describes the game with valid structured data", () => {
    const json = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html)?.[1];
    const data = JSON.parse(json ?? "") as Record<string, unknown>;
    expect(data).toMatchObject({ name: "Offliner", url: SITE_URL, isAccessibleForFree: true });
    expect(data.description).toBe(attribute("name", "description"));
  });

  it("can be read without JavaScript, with no inline style the CSP would refuse", () => {
    const body = html.slice(html.indexOf("<body>"));
    expect(body).toMatch(/<h1[^>]*>Offliner<\/h1>/);
    expect(body).toContain("jeu de gestion de planète");
    expect(body).not.toContain("style=");
    expect(html).not.toContain("<style");
  });

  it("lets robots in and tells them where the sitemap is", () => {
    const robots = text("public/robots.txt");
    expect(robots).toContain("Allow: /");
    expect(robots).toContain(`Sitemap: ${SITE_URL}sitemap.xml`);
    expect(text("public/sitemap.xml")).toContain(`<loc>${SITE_URL}</loc>`);
  });
});
