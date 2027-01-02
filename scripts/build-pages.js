import { cpSync, mkdirSync, rmSync, readFileSync, writeFileSync } from "node:fs";

rmSync("dist", { recursive: true, force: true });
mkdirSync("dist");
for (const path of [
  "assets", "css", "js", "en", "index.html", "404.html", "robots.txt", "sitemap.xml",
  "llms.txt", "google6cf08e87532993d1.html", "_routes.json", "_headers",
  "data/events.json", "data/gift-picks.json", "data/shades.json", "data/weekly-hot.json"
]) cpSync(path, "dist/" + path, { recursive: true });

// Use only the public meta content issued for the new GSC property.
const token = process.argv.find(arg => arg.startsWith("--gsc="))?.slice(6);
if (token !== undefined) {
  if (!/^[A-Za-z0-9_-]+$/.test(token)) throw new Error("Invalid GSC meta content");
  const index = readFileSync("dist/index.html", "utf8");
  writeFileSync("dist/index.html", index.replace("</head>",
    '  <meta name="google-site-verification" content="' + token + '" />\n</head>'));
}
