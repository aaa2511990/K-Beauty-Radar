import { cpSync, mkdirSync, rmSync } from "node:fs";

rmSync("dist", { recursive: true, force: true });
mkdirSync("dist");
for (const path of [
  "assets", "css", "js", "en", "index.html", "robots.txt", "sitemap.xml",
  "llms.txt", "google6cf08e87532993d1.html", "_routes.json", "_headers",
  "data/events.json", "data/gift-picks.json", "data/shades.json", "data/weekly-hot.json"
]) cpSync(path, "dist/" + path, { recursive: true });
