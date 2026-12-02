const { chromium } = require("playwright"); const http = require("http"), fs = require("fs"), path = require("path");
const srv = http.createServer((q, r) => { const f = path.join(__dirname, "..", q.url === "/" ? "index.html" : q.url.split("?")[0]); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "content-type": f.endsWith(".js") ? "text/javascript" : f.endsWith(".css") ? "text/css" : "text/html" }); r.end(d); } }); }).listen(8123);
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message));
  const J = o => ({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(o) });
  await p.route(/quran-json|jsdelivr|everyayah|googleapis|gstatic/, r => {
    const u = r.request().url();
    if (u.endsWith("chapters.json")) return r.fulfill(J([{ id: 1, name: "الفاتحة", transliteration: "Al-Fatihah", translation: "Pembukaan", total_verses: 7 }]));
    if (u.includes("/text/qpc-hafs/chapters/")) return r.fulfill(J({ verses: [{ id: 1, text: "مَلِكِ يَوْمِ" }, { id: 2, text: "الْحَمْدُ" }] }));
    if (u.includes("/text/warsh/chapters/")) return r.fulfill(J({ verses: [{ id: 1, text: "مَالِكِ يَوْمِ", number_in_hafs: [1] }, { id: 2, text: "الْحَمْدُ", number_in_hafs: [2] }] }));
    if (u.includes("/text/")) return r.fulfill(J({ verses: [{ id: 1, text: "مَلِكِ يَوْمِ" }, { id: 2, text: "الْحَمْدُ" }] }));
    if (u.includes("id-affairs")) return r.fulfill(J({ verses: [{ id: 1, translation: "Terjemah satu" }, { id: 2, translation: "dua" }] }));
    if (u.endsWith("editions.json")) return r.fulfill(J([{ slug: "ar-tafsir-al-tabari", name: "Tabari" }]));
    if (u.includes("tafsir_api")) return r.fulfill(J({ text: "<p>نص <script>alert(1)</script>تفسير</p>" }));
    r.fulfill({ status: 200, body: "" });
  });
  await p.goto("http://localhost:8123/"); await p.waitForSelector(".verse");
  await p.click("#v1 [data-act=qiraat]"); await p.waitForSelector("#v1 mark");
  console.log("mark:", await p.$eval("#v1 mark", e => e.textContent), "| bazzi NA:", (await p.$$("#v1 .riw.na")).length);
  await p.click("#v1 [data-act=tafsir]"); await p.click("#v1 .tabs button"); await p.waitForSelector("#v1 .ttext");
  console.log("tafsir:", await p.$eval("#v1 .ttext", e => e.innerHTML));
  await p.click("#v1 [data-act=bm]"); console.log("bm:", await p.evaluate(() => localStorage.getItem("qd:bm")));
  console.log("errors:", errs); await b.close(); srv.close();
})();
