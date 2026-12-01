import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

// Every file in src/badges/ (tests excluded) default-exports an array of
// { path, load(req) } routes. They are picked up automatically, so a new badge
// is one new file and never has to edit src/server.js.
const BADGES_DIR = new URL("./badges/", import.meta.url);

export function badgeFiles() {
  return readdirSync(fileURLToPath(BADGES_DIR))
    .filter((file) => file.endsWith(".js") && !file.endsWith(".test.js"))
    .sort();
}

export async function loadBadgeRoutes() {
  const routes = [];
  for (const file of badgeFiles()) {
    const mod = await import(new URL(file, BADGES_DIR).href);
    if (!Array.isArray(mod.default)) {
      throw new Error(`src/badges/${file} must default-export an array of routes`);
    }
    for (const route of mod.default) {
      if (typeof route?.path !== "string" || typeof route.load !== "function") {
        throw new Error(`src/badges/${file}: every route needs a string path and a load(req) function`);
      }
      routes.push({ path: route.path, load: route.load, file });
    }
  }
  return routes;
}
