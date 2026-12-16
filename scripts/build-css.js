const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const cssDir = path.join(root, "css");
const indexTailwind = fs.readFileSync(path.join(cssDir, "tailwind.index.generated.css"), "utf8");
const landingTailwind = fs.readFileSync(path.join(cssDir, "tailwind.landing.generated.css"), "utf8");
const indexCustom = fs.readFileSync(path.join(cssDir, "style.css"), "utf8");
const landingCustom = fs.readFileSync(path.join(cssDir, "landing-custom.css"), "utf8");

fs.writeFileSync(path.join(cssDir, "index.css"), `${indexTailwind}\n${indexCustom}`, "utf8");
fs.writeFileSync(path.join(cssDir, "landing.css"), `${landingTailwind}\n${landingCustom}`, "utf8");
