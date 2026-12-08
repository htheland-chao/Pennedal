/**
 * Referencebilleder til malede steder (8. december 2026): starter Vites udviklingsserver, åbner hvert sted med ?hop
 * og gemmer alt det faste på stedet (jord, vand, træer, ting) i kortets størrelse i test-results/steder/<sted>.png.
 * Billedet sættes på i Gemini-appen, som maler det om (se docs/gemini-billeder.md, afsnittet om steder).
 * Brug: node scripts/sted-referencer.mjs [sted ...]   (uden steder: alle steder med et kort)
 * Lokalt kan en anden Chromium bruges med CHROMIUM_STI.
 */
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const PORT = 4181;
const MAPPE = 'test-results/steder';
mkdirSync(MAPPE, { recursive: true });

// Alle steder med et kort (set oppefra) i kapitlerne.
const alle = [];
for (let i = 1; i <= 8; i++) {
  const k = JSON.parse(readFileSync(`src/content/kapitler/kapitel${i}.json`, 'utf8'));
  for (const [id, sted] of Object.entries(k.steder ?? {})) if (sted.kort && !alle.includes(id)) alle.push(id);
}
const valgte = process.argv.slice(2);
const steder = valgte.length ? valgte : alle;

const vite = spawn('npx', ['vite', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], { stdio: 'ignore' });
const stop = () => vite.kill();
process.on('exit', stop);

async function venter() {
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(`http://127.0.0.1:${PORT}/`)).ok) return;
    } catch {
      /* serveren er ikke klar endnu */
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error('Vite startede ikke');
}

let kode = 0;
try {
  await venter();
  const sti = process.env.CHROMIUM_STI;
  const browser = await chromium.launch(sti ? { executablePath: sti, args: ['--no-sandbox'] } : {});
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  for (const id of steder) {
    await page.goto(`http://127.0.0.1:${PORT}/?hop=${id}&skala=1`);
    await page.waitForFunction(() => typeof window.__pennedalReference === 'function', null, { timeout: 30_000 });
    // Vent et øjeblik, så scenen er helt bygget.
    await page.waitForTimeout(800);
    const url = await page.evaluate(() => window.__pennedalReference());
    writeFileSync(`${MAPPE}/${id}.png`, Buffer.from(url.split(',')[1], 'base64'));
    console.log(`Gemt ${MAPPE}/${id}.png`);
    await page.evaluate(() => delete window.__pennedalReference);
  }
  await browser.close();
} catch (e) {
  console.error(e);
  kode = 1;
} finally {
  stop();
}
process.exit(kode);
