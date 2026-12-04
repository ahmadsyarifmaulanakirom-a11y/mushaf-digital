(() => {
  const DATA_URL ="https://raw.githubusercontent.com/zonetecde/mushaf-layout/refs/heads/v2/mushaf/QPC2/page-";
  const FONT_URL ="https://raw.githubusercontent.com/zonetecde/mushaf-layout/refs/heads/v2/fonts/QPC2/p";
  let currentPage = 1;
  let originalReader = "";
  let surahPages = null;

async function goToMushafSurah(surahNumber) {
  try {
    if (!surahPages) {
      const response = await fetch(
        "https://raw.githubusercontent.com/ouryhamdalaye/madinah-mushaf-json/main/pages/meta.json"
      );
      if (!response.ok) throw new Error("Gagal memuat data surah");
      surahPages = await response.json();
    }

    const surah = surahPages.find(s => s.id === surahNumber);
    if (surah) showPage(surah.start_page);
  } catch (error) {
    alert("Halaman awal surah gagal ditemukan. Periksa koneksi internet.");
  }
}

window.goToMushafSurah = goToMushafSurah;
  function pageNumber(number) {return String(number).padStart(3, "0");}
  function loadPageFont(number) {const pad = pageNumber(number);const id = "mushaf-font-" + pad;if (!document.getElementById(id)) {const style = document.createElement("style");style.id = id;style.textContent = `
  @font-face {font-family: "MushafPage${pad}";src: url("${FONT_URL}${pad}.woff2") format("woff2");}`;document.head.appendChild(style);}
    return "MushafPage" + pad;}
function createControls() {
  return `
    <div id="mushafPage" class="mushaf-page">
      Memuat halaman mushaf...
    </div>
    <div class="mushaf-controls">
      <button id="mushafPrev">‹ Sebelumnya</button>
      <span id="mushafPageNumber">Halaman 1 / 604</span>
      <button id="mushafNext">Berikutnya ›</button>
    </div>
  `;
}

  async function showPage(number) {
    currentPage = Math.max(1, Math.min(604, number));
    const target = document.getElementById("mushafPage");
    const label = document.getElementById("mushafPageNumber");

    label.textContent = `Halaman ${currentPage} / 604`;
    target.innerHTML = "Memuat halaman mushaf...";

    try {
      const pad = pageNumber(currentPage);
      const response = await fetch(DATA_URL + pad + ".json");

      if (!response.ok) throw new Error("Data halaman tidak ditemukan");

      const data = await response.json();
      const font = loadPageFont(currentPage);

      target.innerHTML = "";

      data.lines.forEach(line => {
        const element = document.createElement("div");

        if (line.type === "surah-header") {
          element.className = "mushaf-surah";
          element.textContent = line.text;
        } else if (line.type === "basmala") {
          element.className = "mushaf-basmala";
          element.textContent =
            "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ";
        } else {
          element.className = "mushaf-line";
          element.style.fontFamily = `"${font}", serif`;
          element.textContent = line.words
            ? line.words.map(word => word.qpcV2).join(" ")
            : line.text;
        }

        target.appendChild(element);
      });

      target.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (error) {
      target.textContent =
        "Halaman gagal dimuat. Periksa koneksi internet lalu coba lagi.";
    }
  }

  function enterMushaf() {
    const reader = document.getElementById("reader");

    if (!document.body.classList.contains("mushaf-mode")) {
      originalReader = reader.innerHTML;
    }

    document.body.classList.add("mushaf-mode");
    reader.innerHTML = createControls();

    document.getElementById("mushafPrev").onclick =
      () => showPage(currentPage - 1);

    document.getElementById("mushafNext").onclick =
      () => showPage(currentPage + 1);

    showPage(currentPage);
  }

  function exitMushaf() {
    if (!document.body.classList.contains("mushaf-mode")) return;

    document.body.classList.remove("mushaf-mode");
    document.getElementById("reader").innerHTML = originalReader;
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("readModeBtn")
      .addEventListener("click", enterMushaf);

    document.getElementById("verseModeBtn")
      .addEventListener("click", exitMushaf);
  });
})();
