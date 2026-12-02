# Mushaf Digital — 20 Tafsir \& Perbedaan Qiraat

Situs statis (HTML/CSS/JS murni). Seluruh teks diambil saat runtime dari sumber terbuka; tidak ada ayat/tafsir yang ditulis manual.

## Menjalankan

&#x20;   cd quran \&\& python3 -m http.server 8000   # lalu buka http://localhost:8000

(Jangan buka via file:// — browser memblokir fetch.) Dapat diunggah ke hosting statis mana pun (GitHub Pages, Netlify).
**Sebelum dipakai**, jalankan `node tools/verify.js` di komputer yang berinternet: skrip memeriksa semua URL dan mencocokkan 20 tafsir dengan daftar edisi sumber.

## Fitur

Teks Hafs (font KFGQPC) + terjemah Kemenag per ayat · perbandingan riwayat Warsy, Qalun, Ad-Duri, As-Susi, Syu'bah terhadap Hafs dengan penanda kata beda, imam \& rawi, rujukan · 20 tafsir (Arab klasik, kontemporer, Indonesia) · audio per ayat (Hafs) · pencarian surah/ayat/teks · bookmark \& terakhir dibaca (localStorage, tanpa login) · mode terang/gelap bertema Abbasiyah.

## Sumber \& rujukan

Lihat tombol "Sumber" di aplikasi atau `js/data.js`. Rujukan qiraat: Asy-Syathibiyyah (Hirz al-Amani), An-Nasyr fi al-Qira'at al-'Asyr dan Taqrib an-Nasyr (Ibnul Jazari).

## Batasan (jujur)

1. **Al-Bazzi \& Qunbul belum ada** — tidak ada sumber teks terverifikasi; ditandai "belum tersedia", bukan dipalsukan.
2. Penanda perbedaan **otomatis (beta)**: hanya beda rasm/huruf; harakat, mad, imalah, naql, dsb. tidak dideteksi. Verifikasi dengan guru qiraat.
3. Tidak ada kutipan halaman kitab per kata; rujukan hanya tingkat kitab.
4. Slug tafsir diselesaikan saat runtime dari `editions.json` sumber; edisi yang tak ditemukan tampil sebagai "belum dapat dimuat". Sebagian entri katalog (al-Qasimi, al-Jaza'iri, Ibnu 'Utsaimin, asy-Syaukani, az-Zamakhsyari, Jalalayn/Mukhtashar Indonesia) **belum terverifikasi ada** di sumber — periksa hasil `verify.js`, lalu ganti/hapus di `TAFSIR` (`js/data.js`).
5. Situs belum diuji dengan jaringan nyata (lingkungan pembuatan tanpa internet); diuji dengan data tiruan (`test/`).
6. Lisensi: font/teks KFGQPC hak cipta pemiliknya; terjemah Kemenag (QuranEnc) tanpa modifikasi dengan atribusi; lisensi tafsir mengikuti sumber asli; audio EveryAyah. Periksa sebelum publikasi komersial.

## Tes

&#x20;   node test/core.test.js     # logika normalisasi, penyelarasan nomor ayat, diff
node test/smoke.js         # uji UI dengan Playwright (data tiruan)





## Pembakuan nama surah

Nama 114 surah pada daftar dan judul pembaca kini memakai penamaan transliterasi Indonesia yang dibakukan dan dipasangkan menurut nomor surah. Nama Arab tetap diambil dari metadata sumber jika tersedia; nama terjemahan Inggris dari API tidak lagi dipakai sebagai pengganti nama surah Indonesia.

