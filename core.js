/* Fungsi murni: normalisasi, penyelarasan nomor ayat, diff kata. Diuji di test/core.test.js */
(function (root) {
  const WAQF = /[ۖ-ۜ۟-۪ۨ-ۭؕ-ؚ࣓-ࣿ -⁯]/g;
  const MARKS = /\p{M}/gu;
  /* "kerangka" rasm: buang harakat, tanda waqaf, tatwil; satukan bentuk hamzah/alif. */
  function skeleton(s) {
    return String(s || "").normalize("NFC")
      .replace(/ـ/g, "").replace(WAQF, "").replace(MARKS, "")
      .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ؤ/g, "و").replace(/ئ/g, "ي")
      .replace(/ء/g, "").replace(/\s+/g, " ").trim();
  }
  /* huruf+harakat tanpa tanda waqaf — untuk diff halus antar-rawi se-imam */
  function fine(s) {
    return String(s || "").normalize("NFC").replace(/ـ/g, "").replace(WAQF, "").replace(/\s+/g, " ").trim();
  }
  function tokens(s) { const t = String(s || "").trim(); return t ? t.split(/\s+/) : []; }

  /* LCS dua array string → {a:[bool diffA], b:[bool diffB]} */
  function lcsDiff(A, B) {
    const n = A.length, m = B.length;
    const dp = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--)
      dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    const da = A.map(() => true), db = B.map(() => true);
    let i = 0, j = 0;
    while (i < n && j < m) {
      if (A[i] === B[j]) { da[i] = false; db[j] = false; i++; j++; }
      else if (dp[i + 1][j] >= dp[i][j + 1]) i++; else j++;
    }
    return { a: da, b: db };
  }
  /* Bandingkan teks ref dengan teks lain; level 'skeleton' (rasm) atau 'fine' (harakat) */
  function wordDiff(refText, otherText, level) {
    const f = level === "fine" ? fine : skeleton;
    const R = tokens(refText), O = tokens(otherText);
    const d = lcsDiff(R.map(f), O.map(f));
    return { ref: R.map((w, i) => ({ w, d: d.a[i] })), other: O.map((w, i) => ({ w, d: d.b[i] })) };
  }

  /* Normalisasi bentuk JSON quran.json: [{id,verses:[{id,text,number_in_hafs?}]}] */
  function parseQuran(json) {
    const arr = Array.isArray(json) ? json : (json && (json.chapters || json.surahs)) || [];
    return arr.map(s => ({ id: s.id || s.number, verses: (s.verses || s.ayahs || []).map(v => ({
      id: v.id || v.number, text: v.text, tr: v.translation, hafs: Array.isArray(v.number_in_hafs) ? v.number_in_hafs : null })) }));
  }

  /* Petakan riwayat bernomor sendiri ke nomor Hafs: kembalikan peta hafsVerse → [teks, ...] (gabungan komponen terhubung). */
  function alignToHafs(surah, hafsCount) {
    const out = {};
    const groups = []; // {hafs:Set, own:[]}
    for (const v of surah.verses) {
      const hs = v.hafs && v.hafs.length ? v.hafs : [v.id];
      const hit = groups.filter(g => hs.some(h => g.hafs.has(h)));
      let g;
      if (hit.length) { g = hit[0]; for (const o of hit.slice(1)) { o.hafs.forEach(x => g.hafs.add(x)); g.own.push(...o.own); groups.splice(groups.indexOf(o), 1); } }
      else { g = { hafs: new Set(), own: [] }; groups.push(g); }
      hs.forEach(h => g.hafs.add(h)); g.own.push(v);
    }
    for (const g of groups) {
      const key = Math.min(...g.hafs);
      const own = g.own.slice().sort((a, b) => a.id - b.id);
      out[key] = { text: own.map(v => v.text).join(" "), hafs: [...g.hafs].sort((a, b) => a - b), ownIds: own.map(v => v.id) };
    }
    return out; // dikunci pada nomor Hafs terkecil di kelompok
  }
  const api = { skeleton, fine, tokens, lcsDiff, wordDiff, parseQuran, alignToHafs };
  if (typeof module !== "undefined") module.exports = api; else root.QCore = api;
})(typeof self !== "undefined" ? self : this);
