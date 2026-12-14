// Takes the app home screenshots used in the hero of the home pages (public/img/trang-chu-<lang>.jpg,
// vi keeps the plain name trang-chu.jpg): topic grid with the owl, and the progress panel with a few
// weeks of sample activity. Usage: npm run cf:dev (or npx vite) in another terminal, then:
// node scripts/home-screenshots.cjs <out-dir> [lang] [base-url]
const { chromium } = require('playwright');
const OUT = process.argv[2];
const ONLY = process.argv[3];
const BASE = process.argv[4] || 'http://localhost:8787';
const LANGS = ['vi', 'es', 'pt', 'fr', 'de', 'id', 'ja', 'ko', 'zh', 'hi'];
const WORDS = ['delay', 'experience', 'available', 'versatile', 'crowded', 'ancient', 'colleague', 'peaceful', 'deadline', 'budget', 'schedule', 'recipe', 'ingredient', 'souvenir', 'itinerary', 'commute', 'negotiate', 'reliable', 'affordable', 'curious', 'habit', 'balance', 'improve', 'discover', 'journey', 'meeting', 'invoice', 'refund', 'nutrition', 'exercise', 'climate', 'recycle', 'device', 'update', 'download', 'workshop', 'lecture', 'library', 'neighbour', 'celebrate', 'tournament', 'audience'];

/** About 9 weeks of practice, most days, with a current streak. */
function activity() {
  const days = {};
  const d = new Date();
  for (let i = 0; i < 64; i++) {
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const skip = i > 6 && (i * 7) % 5 === 0;
    if (!skip) days[key] = 1 + ((i * 3) % 4);
    d.setDate(d.getDate() - 1);
  }
  return days;
}

(async () => {
  const b = await chromium.launch();
  for (const lang of LANGS) {
    if (ONLY && lang !== ONLY) continue;
    const ctx = await b.newContext({ viewport: { width: 1360, height: 850 }, deviceScaleFactor: 1, locale: 'en-US' });
    const now = Date.now();
    const bank = WORDS.map((w, i) => ({ word: w, meaning: w, topicId: 'travel', addedAt: now - i * 3600000 * 20, practiceCount: i % 3 === 0 ? 3 : i % 3 }));
    await ctx.addInitScript(([lang, bank, days]) => {
      if (!sessionStorage.getItem('seeded')) {
        localStorage.clear();
        localStorage.setItem('english-fun:lang', lang);
        localStorage.setItem('english-fun:vocab', JSON.stringify(bank));
        localStorage.setItem('english-fun:level', 'B1');
        localStorage.setItem('english-fun:activity:guest', JSON.stringify(days));
        sessionStorage.setItem('seeded', '1');
      }
    }, [lang, bank, activity()]);
    const p = await ctx.newPage();
    p.on('pageerror', (e) => console.log(lang, 'pageerror', e.message));
    await p.goto(`${BASE}/app/?guest=1`);
    await p.waitForSelector('.topic-grid', { timeout: 15000 });
    await p.locator('.topic-grid .topic-card').nth(1).click(); // Travel: the owl wears its travel item.
    await p.waitForTimeout(4000); // Let the 3D owl load and settle.
    await p.mouse.move(0, 0);
    await p.screenshot({ path: `${OUT}/trang-chu-${lang}.jpg`, type: 'jpeg', quality: 85 });
    await ctx.close();
    console.log('done', lang);
  }
  await b.close();
})();
