// Jalankan di komputer dengan internet:  node tools/verify.js
// Memeriksa semua URL data yang dipakai situs dan mencocokkan 20 tafsir dengan editions.json.
const { QJ, TAFSIR_BASE, FONT_BASE, RIWAYAT, TAFSIR } = require("../js/data.js");
const get = async u => { const r = await fetch(u); return { ok: r.ok, s: r.status, r }; };
(async () => {
  const urls = [QJ + "/chapters.json", QJ + "/translations/id-affairs/chapters/1.json", TAFSIR_BASE + "/editions.json",
    ...RIWAYAT.filter(r => r.script).map(r => `${QJ}/text/${r.script}/chapters/1.json`),
    ...RIWAYAT.filter(r => r.font).map(r => `${FONT_BASE}/${r.font}`), "https://everyayah.com/data/Alafasy_128kbps/001001.mp3"];
  for (const u of urls) { try { const x = await get(u); console.log(x.ok ? "OK  " : "FAIL", x.s, u); } catch (e) { console.log("FAIL", e.message, u); } }
  try {
    const j = await (await fetch(TAFSIR_BASE + "/editions.json")).json();
    const ed = (Array.isArray(j) ? j : j.editions || []).map(e => e.slug || e.identifier || e.id).filter(Boolean);
    console.log("\nEdisi tersedia:", ed.length);
    for (const t of TAFSIR) { const h = ed.find(s => t.match.test(s)); console.log(h ? "OK  " : "MISS", t.k.padEnd(12), h || "(tidak ada di editions.json)"); }
  } catch (e) { console.log("editions.json tidak terbaca:", e.message); }
})();
