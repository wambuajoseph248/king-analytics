// Runs after the build. Puts the page text into dist/index.html so search
// engines and link previews can read it without running JavaScript.
import { readFile, rm, writeFile } from "node:fs/promises";

const SERVICES_URL =
  process.env.SERVICES_URL ||
  "https://king-analytics-api.onrender.com/api/services";

async function loadServices() {
  try {
    // Long timeout: a sleeping server can take a while to wake up
    const response = await fetch(SERVICES_URL, {
      signal: AbortSignal.timeout(90_000),
    });
    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(`status ${response.status}`);
    }

    console.log(`prerender: saved ${data.services.length} services into the page`);
    return data.services.map(({ id, name, description }) => ({
      id,
      name,
      description,
    }));
  } catch (error) {
    console.warn(
      `prerender: could not load services (${error.message}). They will load in the browser instead.`
    );
    return [];
  }
}

const template = await readFile("dist/index.html", "utf8");

if (!template.includes('<div id="root"></div>')) {
  throw new Error("prerender: could not find the root element in dist/index.html");
}

// The admin page gets its own empty file that search engines are told to skip
const adminHtml = template.replace(
  /<!-- seo:start -->[\s\S]*<!-- seo:end -->/,
  '<meta name="robots" content="noindex, nofollow" />\n    <title>Admin | King Analytics</title>'
);
await writeFile("dist/admin.html", adminHtml);

const { render } = await import("./dist-ssr/entry-server.js");
const services = await loadServices();
const savedServices = JSON.stringify(services).replace(/</g, "\\u003c");

const html = template.replace(
  '<div id="root"></div>',
  () =>
    `<div id="root">${render(services)}</div>\n    <script id="initial-services" type="application/json">${savedServices}</script>`
);
await writeFile("dist/index.html", html);

await rm("dist-ssr", { recursive: true, force: true });
console.log("prerender: done");
