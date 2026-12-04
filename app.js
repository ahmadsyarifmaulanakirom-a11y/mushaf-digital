"use strict";
const $ = (s, r = document) => r.querySelector(s);
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pad3 = n => String(n).padStart(3, "0");
const store = {
  get(k, d) { try { const v = localStorage.getItem("qd:" + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem("qd:" + k, JSON.stringify(v)); } catch {} }
};
const cache = new Map();
async function getJSON(url, tries = 2) {
  if (cache.has(url)) return cache.get(url);
  const p = (async () => {
    let err;
    for (let i = 0; i < tries; i++) {
      const ac = new AbortController(), t = setTimeout(() => ac.abort(), 25000);
      try { const r = await fetch(url, { signal: ac.signal }); clearTimeout(t); if (!r.ok) throw new Error("HTTP " + r.status); return await r.json(); }
      catch (e) { clearTimeout(t); err = e; }
    }
    throw err;
  })();
  cache.set(url, p); p.catch(() => cache.delete(url));
  return p;
}

const S = { chapters: [], cur: 1, hafs: null, tr: null, riw: {}, bookmarks: store.get("bm", []), shown: store.get("riw", ["warsh", "qalun"]), reciter: store.get("rec", RECITERS[0].id) };

/* ---------- tema ---------- */
function applyTheme(t) { document.documentElement.dataset.theme = t; store.set("theme", t); $("#themeBtn").textContent = t === "dark" ? "☀" : "☾"; }

/* ---------- font ---------- */
function loadFonts() {
  const css = RIWAYAT.filter(r => r.font).map(r => `@font-face{font-family:"${r.family}";src:url("${FONT_BASE}/${r.font}") format("woff2");font-display:swap}`).join("\n");
  document.head.appendChild(Object.assign(document.createElement("style"), { textContent: css }));
}

/* ---------- data surah ---------- */
async function loadChapters() {
  try {
    const j = await getJSON(QJ + "/chapters.json");
    const arr = Array.isArray(j) ? j : j.chapters || [];
    S.chapters = arr.map((c, i) => { const id = Number(c.id || c.number || i + 1); return { id, ar: c.name_arabic || c.name || "", tr: SURAH_NAMES_ID[id - 1] || c.transliteration || c.name_simple || c.name_latin || ("Surah " + id), en: c.translation || c.name_translation || "", n: c.total_verses || c.verses_count || c.numberOfAyahs || 0, type: c.type || c.revelation_place || "" }; });
  } catch (e) { S.chapters = []; }
  if (S.chapters.length !== 114) S.chapters = Array.from({ length: 114 }, (_, i) => ({ id: i + 1, ar: "", tr: "Surah " + (i + 1), en: "", n: 0, type: "" }));
}
async function loadSurah(n) {
  const [h, t] = await Promise.all([
    getJSON(`${QJ}/text/qpc-hafs/chapters/${n}.json`),
    getJSON(`${QJ}/translations/id-affairs/chapters/${n}.json`).catch(() => null)
  ]);
  S.hafs = (h.verses || []).map(v => ({ id: v.id, text: v.text }));
  S.tr = {}; ((t && t.verses) || []).forEach(v => S.tr[v.id] = v.translation);
  S.riw = {};
}
async function loadRiwaya(r, n) {
  if (S.riw[r.id]) return S.riw[r.id];
  if (r.avail === false) return null;
  const j = await getJSON(`${QJ}/text/${r.script}/chapters/${n}.json`);
  const s = QCore.parseQuran([{ id: n, verses: j.verses || [] }])[0];
  let map;
  if (r.numbering === "hafs") { map = {}; s.verses.forEach(v => map[v.id] = { text: v.text, hafs: [v.id], ownIds: [v.id] }); }
  else map = QCore.alignToHafs(s);
  return (S.riw[r.id] = map);
}

/* ---------- render sidebar ---------- */
function renderList(filter = "") {
  const ul = $("#surahList"); ul.innerHTML = "";
  const q = filter.trim().toLowerCase();
  S.chapters.filter(c => !q || String(c.id) === q || c.tr.toLowerCase().includes(q) || c.en.toLowerCase().includes(q) || c.ar.includes(q)).forEach(c => {
    const li = el("li", c.id === S.cur ? "on" : "", `<b>${c.id}</b><span class="tr">${esc(c.tr)}</span><span class="ar">${esc(c.ar)}</span>`);
    li.onclick = () => { go(c.id); $("#side").classList.remove("open"); };
    ul.appendChild(li);
  });
}

/* ---------- reader ---------- */
async function go(n, ayah) {
  S.cur = n; store.set("last", { s: n, a: ayah || 1 });
  renderList($("#q").value.startsWith("@") ? "" : "");
  const main = $("#reader"); main.innerHTML = `<p class="muted">Memuat surah ${n}…</p>`;
  const c = S.chapters[n - 1];
  try { await loadSurah(n); } catch (e) { main.innerHTML = `<p class="err">Gagal memuat data surah (${esc(e.message)}). Periksa koneksi internet; situs ini mengambil teks dari CDN saat dijalankan.</p>`; return; }
  main.innerHTML = "";
  const head = el("header", "surah-head", `<div class="ornament">❖</div><h2 class="kufi">${esc(c.ar || "")}</h2><p>${n}. ${esc(c.tr)} ${c.en ? "— " + esc(c.en) : ""}</p>`);
  main.appendChild(head);
  S.hafs.forEach(v => main.appendChild(verseEl(n, v)));
  observeLast(); if (ayah) scrollTo(ayah); else window.scrollTo(0, 0);
}
function scrollTo(a) { const e = document.getElementById("v" + a); if (e) { e.scrollIntoView({ behavior: "smooth", block: "center" }); e.classList.add("flash"); setTimeout(() => e.classList.remove("flash"), 1800); } }
function isBm(s, a) { return S.bookmarks.some(b => b.s === s && b.a === a); }
function verseEl(n, v) {
  const d = el("article", "verse"); d.id = "v" + v.id; d.dataset.a = v.id;
  d.innerHTML = `<div class="vbar"><span class="num">${n}:${v.id}</span><span class="acts">
    <button data-act="play" title="Putar audio (Hafs)">▶</button>
    <button data-act="qiraat" title="Perbedaan qiraat">قراءات</button>
    <button data-act="tafsir" title="Tafsir">تفسير</button>
    <button data-act="bm" class="${isBm(n, v.id) ? "on" : ""}" title="Tandai">★</button></span></div>
    <p class="ar hafs" lang="ar" dir="rtl">${esc(v.text)}</p>
    <p class="trans">${esc(S.tr[v.id] || "")}</p><div class="panel" hidden></div>`;
  d.querySelector(".acts").onclick = e => { const b = e.target.closest("button"); if (b) act(b.dataset.act, n, v.id, d, b); };
  return d;
}
function act(a, n, v, d, b) {
  if (a === "play") return play(n, v, b);
  if (a === "bm") { const i = S.bookmarks.findIndex(x => x.s === n && x.a === v); if (i >= 0) S.bookmarks.splice(i, 1); else S.bookmarks.push({ s: n, a: v, t: Date.now() }); store.set("bm", S.bookmarks); b.classList.toggle("on"); renderBm(); return; }
  const p = d.querySelector(".panel");
  if (p.dataset.kind === a && !p.hidden) { p.hidden = true; return; }
  p.dataset.kind = a; p.hidden = false;
  if (a === "qiraat") qiraatPanel(p, n, v); else tafsirPanel(p, n, v);
}

/* ---------- audio ---------- */
let audio = null, playing = null;
function play(s, a, b) {
  if (!audio) audio = new Audio();
  if (playing === b && !audio.paused) { audio.pause(); b.textContent = "▶"; return; }
  if (playing) playing.textContent = "▶";
  audio.src = `https://everyayah.com/data/${S.reciter}/${pad3(s)}${pad3(a)}.mp3`;
  audio.play().then(() => { b.textContent = "❚❚"; }).catch(() => { b.textContent = "▶"; toast("Audio tidak dapat diputar (sumber tidak tersedia/terblokir)."); });
  playing = b;
  audio.onended = () => { b.textContent = "▶"; if ($("#autoNext").checked) { const nx = document.querySelector(`#v${a + 1} [data-act=play]`); if (nx) { scrollTo(a + 1); play(s, a + 1, nx); } } };
}

/* ---------- qiraat ---------- */
function mark(words) { return words.map(x => x.d ? `<mark>${esc(x.w)}</mark>` : esc(x.w)).join(" "); }
async function qiraatPanel(p, n, v) {
  p.innerHTML = `<p class="muted">Memuat riwayat…</p>`;
  const chosen = RIWAYAT.filter(r => r.id !== "hafs");
  const refT = S.hafs.find(x => x.id === v).text;
  const rows = [];
  for (const r of chosen) {
    if (r.avail === false) { rows.push(`<section class="riw na"><h4>${esc(r.id_name)} <span class="ar">${r.ar}</span></h4><p class="muted">Belum tersedia. ${esc(r.why)}</p></section>`); continue; }
    try {
      const map = await loadRiwaya(r, n);
      // cari entri yang mencakup ayat Hafs v
      const e = Object.values(map).find(x => x.hafs.includes(v));
      if (!e) { rows.push(`<section class="riw na"><h4>${esc(r.id_name)}</h4><p class="muted">Ayat tidak ditemukan pada pemetaan riwayat ini.</p></section>`); continue; }
      const merged = e.hafs.length > 1 || e.ownIds.length > 1;
      const d = QCore.wordDiff(refT, e.text, "skeleton");
      const sameImam = RIWAYAT.find(x => x.imam === r.imam && x.id !== r.id && x.id !== "hafs");
      rows.push(`<section class="riw"><h4>${esc(r.id_name)} <span class="ar">${r.ar}</span></h4>
        <p class="ar riwtext" lang="ar" dir="rtl" style="font-family:'${r.family}',var(--arfont)">${mark(d.other)}</p>
        <p class="meta">Imam: ${esc(r.imam)} · Rawi: ${esc(r.rawi)}${merged ? ` · <em>penomoran ayat berbeda dari Hafs (Hafs ${e.hafs.join("–")}; riwayat ini ${e.ownIds.join(", ")})</em>` : ""}</p></section>`);
    } catch (err) { rows.push(`<section class="riw na"><h4>${esc(r.id_name)}</h4><p class="err">Gagal memuat (${esc(err.message)}).</p></section>`); }
  }
  p.innerHTML = `<div class="warn"><b>Penting:</b> penanda <mark>kuning</mark> dihasilkan <u>otomatis</u> (beta) dengan membandingkan <i>kerangka rasm</i> (tanpa harakat & tanda waqaf) terhadap riwayat Hafs. Perbedaan yang hanya pada harakat/ilmu tajwid (mis. mad, imalah, naql, ibdal) <b>tidak</b> ditandai. Untuk pembahasan, rujuklah ${REFS.map(r => `<i>${esc(r.t)}</i>`).join(" dan ")}; verifikasi dengan guru qiraat.</div>
    <section class="riw base"><h4>${esc(RIWAYAT[0].id_name)} <span class="ar">${RIWAYAT[0].ar}</span> <small>(pembanding)</small></h4><p class="ar riwtext" dir="rtl" style="font-family:'${RIWAYAT[0].family}',var(--arfont)">${esc(refT)}</p></section>` + rows.join("");
}

/* ---------- tafsir ---------- */
let editions = null;
async function resolveSlug(t) {
  if (t.slug !== undefined) return t.slug;
  try { if (!editions) { const j = await getJSON(TAFSIR_BASE + "/editions.json"); editions = (Array.isArray(j) ? j : j.editions || []).map(e => ({ slug: e.slug || e.identifier || e.id, name: e.name || "" })).filter(e => e.slug); } } catch { editions = []; }
  const hit = editions.find(e => t.match.test(e.slug) || t.match.test(e.name));
  t.slug = hit ? hit.slug : (editions.length ? null : t.hints[0] || null);
  return t.slug;
}
const ALLOWED = new Set(["P", "BR", "B", "STRONG", "I", "EM", "U", "SPAN", "DIV", "H1", "H2", "H3", "H4", "UL", "OL", "LI", "BLOCKQUOTE", "SUP", "SUB", "SMALL"]);
function sanitize(html) {
  const doc = new DOMParser().parseFromString("<body>" + html + "</body>", "text/html");
  (function walk(node) {
    [...node.childNodes].forEach(c => {
      if (c.nodeType === 1) { if (!ALLOWED.has(c.tagName)) { if (/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED)$/.test(c.tagName)) { c.remove(); return; } walk(c); c.replaceWith(...c.childNodes); return; } [...c.attributes].forEach(a => c.removeAttribute(a.name)); walk(c); }
      else if (c.nodeType !== 3) c.remove();
    });
  })(doc.body);
  return doc.body.innerHTML;
}
function tafsirText(j, a) {
  if (!j) return null;
  if (typeof j.text === "string") return j.text;
  const arr = j.ayahs || j.verses || j.tafsir;
  if (Array.isArray(arr)) { const x = arr.find(y => (y.ayah || y.verse || y.id || y.number) == a); return x ? (x.text || x.tafsir || "") : null; }
  return null;
}
async function fetchTafsir(t, n, a) {
  const slug = await resolveSlug(t);
  if (!slug) throw new Error("edisi tidak ditemukan di sumber data");
  try { return tafsirText(await getJSON(`${TAFSIR_BASE}/${slug}/${n}/${a}.json`, 1), a); }
  catch { return tafsirText(await getJSON(`${TAFSIR_BASE}/${slug}/${n}.json`), a); }
}
function tafsirPanel(p, n, v) {
  const cats = [...new Set(TAFSIR.map(t => t.cat))];
  p.innerHTML = `<div class="tabs">${TAFSIR.map((t, i) => `<button data-i="${i}" title="${esc(t.cat)}">${esc(t.name.split(" — ")[0])}</button>`).join("")}</div><div class="tbody muted">Pilih tafsir di atas (${TAFSIR.length} tersedia dalam daftar). Dimuat saat dipilih.</div>`;
  const body = p.querySelector(".tbody");
  p.querySelector(".tabs").onclick = async e => {
    const b = e.target.closest("button"); if (!b) return;
    p.querySelectorAll(".tabs button").forEach(x => x.classList.toggle("on", x === b));
    const t = TAFSIR[+b.dataset.i]; body.className = "tbody"; body.innerHTML = `<p class="muted">Memuat ${esc(t.name)}…</p>`;
    try {
      const txt = await fetchTafsir(t, n, v);
      body.innerHTML = `<h4>${esc(t.name)} <small>${esc(t.cat)}</small></h4>${t.note ? `<p class="meta">Catatan: ${esc(t.note)}</p>` : ""}` +
        (txt ? `<div class="ttext ${t.cat === "Indonesia" ? "" : "ar"}" ${t.cat === "Indonesia" ? "" : 'dir="rtl" lang="ar"'}>${sanitize(txt)}</div>` : `<p class="muted">Tidak ada entri tafsir untuk ayat ini pada edisi tersebut (sebagian tafsir menggabungkan beberapa ayat atau hanya mencakup sebagian surah).</p>`) +
        `<p class="meta">Sumber: spa5k/tafsir_api · edisi <code>${esc(t.slug)}</code> — tafsir diambil apa adanya.</p>`;
    } catch (err) { body.innerHTML = `<p class="err">Tafsir ini belum dapat dimuat: ${esc(err.message)}.</p>`; }
  };
}

/* ---------- bookmark / terakhir dibaca ---------- */
function renderBm() {
  const ul = $("#bmList"); ul.innerHTML = "";
  const l = store.get("last", null);
  if (l) { const li = el("li", "last", `Terakhir dibaca: ${l.s}:${l.a}`); li.onclick = () => go(l.s, l.a); ul.appendChild(li); }
  S.bookmarks.slice().sort((a, b) => b.t - a.t).forEach(b => { const li = el("li", "", `★ ${esc(S.chapters[b.s - 1]?.tr || b.s)} ${b.s}:${b.a}`); li.onclick = () => go(b.s, b.a); ul.appendChild(li); });
  if (!ul.children.length) ul.appendChild(el("li", "muted", "Belum ada penanda."));
}
let io;
function observeLast() {
  if (io) io.disconnect(); let tm;
  io = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) { clearTimeout(tm); tm = setTimeout(() => { store.set("last", { s: S.cur, a: +e.target.dataset.a }); renderBm(); }, 1500); } }); }, { rootMargin: "-45% 0px -45% 0px" });
  document.querySelectorAll(".verse").forEach(v => io.observe(v));
}

/* ---------- pencarian ---------- */
let fullText = null;
async function search(q) {
  const out = $("#results"); q = q.trim(); if (!q) { out.hidden = true; return; }
  out.hidden = false; out.innerHTML = "";
  let m = q.match(/^(\d{1,3})\s*[:.\s]\s*(\d{1,3})$/);
  if (m) { out.appendChild(link(`Ke ayat ${m[1]}:${m[2]}`, () => go(+m[1], +m[2]))); return; }
  const ql = q.toLowerCase();
  const sh = S.chapters.filter(c => String(c.id) === q || c.tr.toLowerCase().includes(ql) || c.en.toLowerCase().includes(ql) || (c.ar && c.ar.includes(q))).slice(0, 6);
  sh.forEach(c => out.appendChild(link(`Surah ${c.id} — ${c.tr} ${c.ar}`, () => go(c.id))));
  if (q.length >= 2) {
    out.appendChild(el("p", "muted", "Mencari di teks…"));
    try {
      const isAr = /[؀-ۿ]/.test(q);
      if (!fullText) fullText = {};
      const key = isAr ? "ar" : "id";
      if (!fullText[key]) fullText[key] = QCore.parseQuran(await getJSON(isAr ? `${QJ}/text/simple-clean/quran.json` : `${QJ}/translations/id-affairs/quran.json`));
      const nq = isAr ? QCore.skeleton(q) : ql, hits = [];
      for (const s of fullText[key]) for (const v of s.verses) { const t = isAr ? QCore.skeleton(v.text) : (v.tr || v.text || "").toLowerCase(); if (t.includes(nq)) { hits.push({ s: s.id, a: v.id, t: v.tr || v.text }); if (hits.length >= 40) break; } if (hits.length >= 40) break; }
      out.lastChild.remove();
      if (!hits.length) out.appendChild(el("p", "muted", "Tidak ada ayat yang cocok."));
      hits.forEach(h => out.appendChild(link(`${h.s}:${h.a} — ${String(h.t).slice(0, 110)}…`, () => go(h.s, h.a))));
    } catch (e) { out.lastChild.remove(); out.appendChild(el("p", "err", "Pencarian teks gagal dimuat.")); }
  }
}
function link(t, f) { const d = el("div", "res", esc(t)); d.onclick = () => { f(); $("#results").hidden = true; }; return d; }
function toast(m) { const t = $("#toast"); t.textContent = m; t.hidden = false; setTimeout(() => t.hidden = true, 3500); }

/* ---------- modal sumber ---------- */
function sourcesModal() {
  const m = $("#modal");
  m.innerHTML = `<div class="box"><button class="x" id="mx">✕</button><h3 class="kufi">Sumber & Kredibilitas</h3>
  <h4>Rujukan ilmu qiraat</h4><ul>${REFS.map(r => `<li><b>${esc(r.t)}</b> — ${esc(r.a)}. ${esc(r.note)}</li>`).join("")}</ul>
  <h4>Sumber data</h4><ul>${SOURCES.map(s => `<li><b>${esc(s.n)}:</b> ${esc(s.v)} — <a href="${s.u}" target="_blank" rel="noopener">${esc(s.u)}</a></li>`).join("")}</ul>
  <h4>Batasan yang perlu diketahui</h4><ul>
  <li>Al-Bazzi dan Qunbul <b>belum tersedia</b> karena tidak ada sumber teks terverifikasi; tidak dibuat dari ingatan.</li>
  <li>Penanda perbedaan kata bersifat otomatis (beta): hanya perbedaan rasm/huruf. Perbedaan harakat, mad, imalah, naql, tashil, dll. tidak dideteksi. Situs ini <b>bukan</b> pengganti talaqqi.</li>
  <li>Tidak ada kutipan halaman/bait Asy-Syathibiyyah atau An-Nasyr per kata; hanya rujukan tingkat kitab.</li>
  <li>Audio hanya riwayat Hafs. Tafsir ditampilkan apa adanya dari agregator; tafsir berlabel khusus (Tanwir al-Miqbas, al-Kasysyaf) perlu dibaca dengan catatan manhaj.</li>
  <li>Terjemah Kemenag dipakai tanpa modifikasi; hak atas teks, font, dan audio ada pada pemilik masing-masing.</li></ul></div>`;
  m.hidden = false; $("#mx").onclick = () => m.hidden = true; m.onclick = e => { if (e.target === m) m.hidden = true; };
}

/* ---------- init ---------- */
async function init() {
  applyTheme(store.get("theme", matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  $("#themeBtn").onclick = () => applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
  $("#menuBtn").onclick = () => $("#side").classList.toggle("open");
  $("#srcBtn").onclick = sourcesModal;
  const sel = $("#reciter"); RECITERS.forEach(r => sel.add(new Option(r.name, r.id))); sel.value = S.reciter; sel.onchange = () => { S.reciter = sel.value; store.set("rec", S.reciter); };
  let tm; $("#q").oninput = e => { clearTimeout(tm); tm = setTimeout(() => search(e.target.value), 350); };
  $("#q").onkeydown = e => { if (e.key === "Enter") { const f = $("#results .res"); if (f) f.click(); } };
  loadFonts(); await loadChapters(); renderList(); renderBm();
  const l = store.get("last", { s: 1, a: 1 });
  go(l.s, l.a > 1 ? l.a : undefined);const readModeBtn = document.getElementById("readModeBtn");
const verseModeBtn = document.getElementById("verseModeBtn");
readModeBtn.addEventListener("click", () => {document.body.classList.add("read-mode");});
verseModeBtn.addEventListener("click", () => {document.body.classList.remove("read-mode");});
}
document.addEventListener("DOMContentLoaded", init);



const readModeBtn = document.getElementById("readModeBtn");
const verseModeBtn = document.getElementById("verseModeBtn");
readModeBtn.addEventListener("click", () => {document.body.classList.add("read-mode");});
verseModeBtn.addEventListener("click", () => {document.body.classList.remove("read-mode");});
