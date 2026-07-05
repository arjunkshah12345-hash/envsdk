import puppeteer from "puppeteer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

const logoPath = path.join(root, "envsdklogo.png");
const outPath = path.join(root, "social-preview.png");

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=1200, height=630">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    width: 1200px; height: 630px; overflow: hidden;
    background: #000;
    display: flex; align-items: center; padding: 0 80px;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  }
  .logo {
    width: 340px; height: 340px; flex-shrink: 0;
    margin-right: 60px;
  }
  .logo img { width: 100%; height: 100%; object-fit: contain; }
  .text h1 {
    font-size: 72px; font-weight: 700; color: #fff;
    letter-spacing: -2px; line-height: 1;
    margin-bottom: 12px;
  }
  .text p {
    font-size: 22px; color: rgba(255,255,255,0.5);
    letter-spacing: -0.3px;
  }
</style>
</head>
<body>
  <div class="logo"><img src="file://${logoPath}" alt="envsdk"></div>
  <div class="text">
    <h1>envsdk</h1>
    <p>Type-safe environment variables</p>
  </div>
</body>
</html>`;

const htmlPath = path.join(root, "social-preview.html");
fs.writeFileSync(htmlPath, html);

const browser = await puppeteer.launch({
  headless: true,
  args: ["--no-sandbox", "--disable-setuid-sandbox"],
});

const page = await browser.newPage();
await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 2 });
await page.goto(`file://${htmlPath}`, { waitUntil: "networkidle0" });
await page.screenshot({ path: outPath });

const stats = fs.statSync(outPath);
console.log(`Captured ${outPath} (${(stats.size / 1024).toFixed(1)} KB)`);

fs.unlinkSync(htmlPath);
await browser.close();
