/* Konfigurasi & data rujukan. TIDAK ada teks Al-Qur'an/tafsir yang ditulis manual di sini;
   seluruh teks diambil saat runtime dari sumber yang disebut di SOURCES. */
const QJ = "https://quran-json.risanb.com";
const TAFSIR_BASE = "https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir";
const FONT_BASE = "https://cdn.jsdelivr.net/gh/thetruetruth/quran-data-kfgqpc@main";

/* Nama 114 surah Indonesia, dipasangkan berdasarkan nomor surah. */
const SURAH_NAMES_ID = ['Al-Fatihah', 'Al-Baqarah', "Ali 'Imran", "An-Nisa'", "Al-Ma'idah", 'Al-An’am', 'Al-A’raf', 'Al-Anfal', 'At-Taubah', 'Yunus', 'Hud', 'Yusuf', "Ar-Ra'd", 'Ibrahim', 'Al-Hijr', 'An-Nahl', "Al-Isra'", 'Al-Kahf', 'Maryam', 'Taha', "Al-Anbiya'", 'Al-Hajj', 'Al-Mu’minun', 'An-Nur', 'Al-Furqan', "Asy-Syu'ara'", 'An-Naml', 'Al-Qasas', "Al-'Ankabut", 'Ar-Rum', 'Luqman', 'As-Sajdah', 'Al-Ahzab', "Saba'", 'Fatir', 'Yasin', 'As-Saffat', 'Sad', 'Az-Zumar', 'Ghafir', 'Fussilat', 'Asy-Syura', 'Az-Zukhruf', 'Ad-Dukhan', 'Al-Jasiyah', 'Al-Ahqaf', 'Muhammad', 'Al-Fath', 'Al-Hujurat', 'Qaf', 'Az-Zariyat', 'At-Tur', 'An-Najm', 'Al-Qamar', 'Ar-Rahman', "Al-Waqi'ah", 'Al-Hadid', 'Al-Mujadilah', 'Al-Hasyr', 'Al-Mumtahanah', 'As-Saff', "Al-Jumu'ah", 'Al-Munafiqun', 'At-Tagabun', 'At-Talaq', 'At-Tahrim', 'Al-Mulk', 'Al-Qalam', 'Al-Haqqah', 'Al-Ma’arij', 'Nuh', 'Al-Jinn', 'Al-Muzzammil', 'Al-Muddassir', 'Al-Qiyamah', 'Al-Insan', 'Al-Mursalat', "An-Naba'", "An-Nazi'at", 'Abasa', 'At-Takwir', 'Al-Infitar', 'Al-Mutaffifin', 'Al-Insyiqaq', 'Al-Buruj', 'At-Tariq', "Al-A'la", 'Al-Gasyiyah', 'Al-Fajr', 'Al-Balad', 'Asy-Syams', 'Al-Lail', 'Ad-Duha', 'Asy-Syarh', 'At-Tin', "Al-'Alaq", 'Al-Qadr', 'Al-Bayyinah', 'Az-Zalzalah', "Al-'Adiyat", "Al-Qari'ah", 'At-Takasur', "Al-'Asr", 'Al-Humazah', 'Al-Fil', 'Quraisy', "Al-Ma'un", 'Al-Kausar', 'Al-Kafirun', 'An-Nasr', 'Al-Lahab', 'Al-Ikhlas', 'Al-Falaq', 'An-Nas'];

/* Riwayat. script = folder di quran-json. font = berkas woff2 KFGQPC. avail=false → tidak ada sumber teks terverifikasi. */
const RIWAYAT = [
  { id:"hafs",  ar:"حفص عن عاصم",   id_name:"Hafs 'an 'Ashim",  imam:"‘Āṣim ibn Abī n-Najūd al-Kūfī", rawi:"Ḥafṣ ibn Sulaymān", script:"qpc-hafs", font:"hafs/font/hafs.18.woff2", family:"KFGQPC-Hafs", numbering:"hafs", audio:true },
  { id:"shubah",ar:"شعبة عن عاصم",   id_name:"Syu'bah 'an 'Ashim", imam:"‘Āṣim ibn Abī n-Najūd al-Kūfī", rawi:"Shu‘bah ibn ‘Ayyāsh", script:"shubah", font:"shouba/font/shouba.8.woff2", family:"KFGQPC-Shuba", numbering:"hafs" },
  { id:"warsh", ar:"ورش عن نافع",    id_name:"Warsy 'an Nafi'",  imam:"Nāfi‘ al-Madanī", rawi:"Warsh (‘Uthmān ibn Sa‘īd)", script:"warsh", font:"warsh/font/warsh.10.woff2", family:"KFGQPC-Warsh", numbering:"own" },
  { id:"qalun", ar:"قالون عن نافع",  id_name:"Qalun 'an Nafi'",  imam:"Nāfi‘ al-Madanī", rawi:"Qālūn (‘Īsā ibn Mīnā)", script:"qalun", font:"qaloon/font/qaloon.10.woff2", family:"KFGQPC-Qaloon", numbering:"own" },
  { id:"duri",  ar:"الدوري عن أبي عمرو", id_name:"Ad-Duri 'an Abi 'Amr", imam:"Abū ‘Amr ibn al-‘Alā’ al-Baṣrī", rawi:"ad-Dūrī (Ḥafṣ ibn ‘Umar)", script:"duri", font:"doori/font/doori.9.woff2", family:"KFGQPC-Doori", numbering:"own" },
  { id:"susi",  ar:"السوسي عن أبي عمرو", id_name:"As-Susi 'an Abi 'Amr", imam:"Abū ‘Amr ibn al-‘Alā’ al-Baṣrī", rawi:"as-Sūsī (Ṣāliḥ ibn Ziyād)", script:"susi", font:"soosi/font/soosi.9.woff2", family:"KFGQPC-Soosi", numbering:"own" },
  { id:"bazzi", ar:"البزي عن ابن كثير", id_name:"Al-Bazzi 'an Ibn Katsir", imam:"‘Abdullāh ibn Kathīr al-Makkī", rawi:"al-Bazzī (Aḥmad ibn Muḥammad)", avail:false,
    why:"Tidak ditemukan sumber teks digital Mushaf KFGQPC riwayat ini yang terverifikasi dan berlisensi jelas. Daripada memalsukan teks, riwayat ini ditandai belum tersedia." },
  { id:"qunbul",ar:"قنبل عن ابن كثير", id_name:"Qunbul 'an Ibn Katsir", imam:"‘Abdullāh ibn Kathīr al-Makkī", rawi:"Qunbul (Muḥammad ibn ‘Abd ar-Raḥmān)", avail:false,
    why:"Sama seperti al-Bazzi: tidak ada sumber teks terverifikasi. Menampilkannya dari ingatan/terjemah otomatis akan berisiko salah." }
];

/* 20 tafsir. match = regex terhadap slug/nama pada editions.json spa5k (diselesaikan saat runtime);
   hints = slug kandidat bila editions.json tak terbaca. */
const TAFSIR = [
  // Arab klasik
  { k:"tabari",   ar:"جامع البيان", name:"At-Thabari — Jami' al-Bayan", cat:"Arab klasik", match:/tabari/i, hints:["ar-tafsir-al-tabari","ar-tafseer-al-tabari"] },
  { k:"ibnkathir",ar:"تفسير القرآن العظيم", name:"Ibnu Katsir — Tafsir al-Qur'an al-'Azhim", cat:"Arab klasik", match:/(^|-)ar-.*kath?ir/i, hints:["ar-tafsir-ibn-kathir"] },
  { k:"qurtubi",  ar:"الجامع لأحكام القرآن", name:"Al-Qurthubi — al-Jami' li Ahkam al-Qur'an", cat:"Arab klasik", match:/qurtubi/i, hints:["ar-tafseer-al-qurtubi","ar-tafsir-al-qurtubi"] },
  { k:"baghawi",  ar:"معالم التنزيل", name:"Al-Baghawi — Ma'alim at-Tanzil", cat:"Arab klasik", match:/baghawi/i, hints:["ar-tafsir-al-baghawi"] },
  { k:"wasit",    ar:"التفسير الوسيط", name:"Al-Wasith (Thanthawi)", cat:"Arab klasik/modern", match:/wasit/i, hints:["ar-tafsir-al-wasit"] },
  { k:"jalalayn", ar:"تفسير الجلالين", name:"Al-Jalalayn", cat:"Arab klasik", match:/(^|-)ar-.*jalalayn/i, hints:["ar-tafsir-al-jalalayn"] },
  { k:"thaalibi", ar:"الجواهر الحسان", name:"Ats-Tsa'alibi — al-Jawahir al-Hisan", cat:"Arab klasik", match:/tha-?alibi/i, hints:["ar-tafsir-al-tha-alibi","ar-tafsir-al-tha-alibi-527"] },
  { k:"miqbas",   ar:"تنوير المقباس", name:"Tanwir al-Miqbas (dinisbatkan kpd Ibnu 'Abbas)", cat:"Arab klasik", match:/miqbas/i, hints:["ar-tafseer-tanwir-al-miqbas"], note:"Penisbatan kepada Ibnu 'Abbas dipersoalkan para ulama hadis; dikompilasi oleh al-Fairuzabadi." },
  { k:"saadi",    ar:"تيسير الكريم الرحمن", name:"As-Sa'di — Taisir al-Karim ar-Rahman", cat:"Arab kontemporer", match:/(^|-)ar-.*(saadi|saddi)/i, hints:["ar-tafseer-al-saddi","ar-tafsir-as-saadi"] },
  { k:"muyassar", ar:"التفسير الميسر", name:"At-Tafsir al-Muyassar (Kompleks Raja Fahd)", cat:"Arab kontemporer", match:/muyassar/i, hints:["ar-tafsir-muyassar"] },
  { k:"mukhtasar",ar:"المختصر في تفسير القرآن", name:"Al-Mukhtashar fi Tafsir al-Qur'an (Markaz Tafsir)", cat:"Arab kontemporer", match:/(^|-)ar-.*mukhtasar/i, hints:["ar-tafsir-al-mukhtasar"] },
  { k:"tahrir",   ar:"التحرير والتنوير", name:"Ibnu 'Asyur — at-Tahrir wa at-Tanwir", cat:"Arab kontemporer", match:/tahrir/i, hints:["ar-tafseer-tahrir-al-tanwir"] },
  { k:"qasimi",   ar:"محاسن التأويل", name:"Al-Qasimi — Mahasin at-Ta'wil", cat:"Arab kontemporer", match:/qasimi/i, hints:[] },
  { k:"jazairi",  ar:"أيسر التفاسير", name:"Al-Jaza'iri — Aysar at-Tafasir", cat:"Arab kontemporer", match:/jaza?iri/i, hints:[] },
  { k:"uthaymeen",ar:"تفسير ابن عثيمين", name:"Ibnu 'Utsaimin (sebagian surah)", cat:"Arab kontemporer", match:/uthaymeen|othaimeen|uthaymin/i, hints:[], note:"Hanya mencakup sebagian surah." },
  { k:"shawkani", ar:"فتح القدير", name:"Asy-Syaukani — Fath al-Qadir", cat:"Arab klasik", match:/shawkani|shaukani/i, hints:[] },
  { k:"zamakhshari",ar:"الكشاف", name:"Az-Zamakhsyari — al-Kasysyaf", cat:"Arab klasik", match:/zamakhshari|kashaf|kashshaf/i, hints:[], note:"Bercorak Mu'tazilah; dibaca dengan kritis." },
  // Indonesia
  { k:"id-saadi", ar:"", name:"Tafsir As-Sa'di (terjemah Indonesia)", cat:"Indonesia", match:/^id-.*(saadi|saddi)/i, hints:["id-tafsir-as-saadi"] },
  { k:"id-jalalayn",ar:"", name:"Tafsir Jalalayn (Indonesia)", cat:"Indonesia", match:/^id-.*jalalayn/i, hints:[] },
  { k:"id-mukhtasar",ar:"", name:"Al-Mukhtashar (Indonesia)", cat:"Indonesia", match:/^id-.*mukhtasar/i, hints:[] }
];

const RECITERS = [
  { id:"Alafasy_128kbps", name:"Mishary Alafasy" },
  { id:"Husary_128kbps", name:"Mahmoud Khalil al-Husary" },
  { id:"Minshawy_Murattal_128kbps", name:"Muhammad Siddiq al-Minshawi" }
];

const REFS = [
  { t:"Asy-Syathibiyyah — Ḥirz al-Amānī wa Wajh at-Tahānī", a:"Al-Qāsim ibn Fīrruh asy-Syāthibī (w. 590 H)", note:"Nazham qiraat sab‘ah; rujukan dasar riwayat Hafs, Warsy, Qalun, Ad-Duri, As-Susi, al-Bazzi, Qunbul, Syu'bah." },
  { t:"An-Nasyr fī al-Qirā’āt al-‘Asyr", a:"Syamsuddin Ibnul Jazari (w. 833 H)", note:"Rujukan utama qiraat 'asyr dan periwayatan sanadnya." },
  { t:"Taqrīb an-Nasyr", a:"Ibnul Jazari", note:"Ringkasan an-Nasyr dalam bentuk nazham/prosa." }
];

const SOURCES = [
  { n:"Teks riwayat", v:"quran-json (Risan Bagja) — mencerminkan edisi KFGQPC/Quranpedia", u:"https://github.com/risan/quran-json" },
  { n:"Terjemah Indonesia", v:"Kemenag RI via QuranEnc.com (id-affairs, versi 1.0.1) — tanpa modifikasi", u:"https://quranenc.com" },
  { n:"Tafsir", v:"spa5k/tafsir_api (agregator; lisensi tiap tafsir mengikuti penerbit/sumber aslinya)", u:"https://github.com/spa5k/tafsir_api" },
  { n:"Font mushaf", v:"KFGQPC (Kompleks Raja Fahd) via jsDelivr — hak cipta pemilik asli", u:"https://qurancomplex.gov.sa" },
  { n:"Audio", v:"EveryAyah.com (riwayat Hafs saja)", u:"https://everyayah.com" }
];

if (typeof module !== "undefined") module.exports = { QJ, TAFSIR_BASE, FONT_BASE, SURAH_NAMES_ID, RIWAYAT, TAFSIR, RECITERS, REFS, SOURCES };
