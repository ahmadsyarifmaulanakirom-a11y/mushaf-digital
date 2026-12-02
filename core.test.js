const assert = require("assert"); const C = require("../js/core.js");
// Sampel Warsy Al-Fatihah (terverifikasi dari quran-json): 1 gabung Hafs 1-2; 7 dipecah → Hafs 7
const w = C.parseQuran([{ id:1, verses:[
 {id:1,text:"اِ۬لْحَمْدُ لِلهِ رَبِّ اِ۬لْعَٰلَمِينَ",number_in_hafs:[1,2]},{id:2,text:"اَ۬لرَّحْمَٰنِ اِ۬لرَّحِيمِ",number_in_hafs:[3]},
 {id:3,text:"مَلِكِ يَوْمِ اِ۬لدِّينِۖ",number_in_hafs:[4]},{id:4,text:"إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُۖ",number_in_hafs:[5]},
 {id:5,text:"اُ۪هْدِنَا اَ۬لصِّرَٰطَ اَ۬لْمُسْتَقِيمَ",number_in_hafs:[6]},{id:6,text:"صِرَٰطَ اَ۬لذِينَ أَنْعَمْتَ عَلَيْهِمْ",number_in_hafs:[7]},
 {id:7,text:"غَيْرِ اِ۬لْمَغْضُوبِ عَلَيْهِمْ وَلَا اَ۬لضَّآلِّينَۖ",number_in_hafs:[7]}]}])[0];
const al = C.alignToHafs(w, 7);
assert.deepStrictEqual(Object.keys(al).map(Number), [1,3,4,5,6,7]);
assert.deepStrictEqual(al[1].hafs, [1,2]); assert.deepStrictEqual(al[7].ownIds, [6,7]);
// skeleton
assert.strictEqual(C.skeleton("مَلِكِ"), "ملك"); assert.strictEqual(C.skeleton("إِيَّاكَ"), "اياك");
// diff
const d = C.wordDiff("مَلِكِ يَوْمِ الدِّينِ", "مَالِكِ يَوْمِ الدِّينِ", "skeleton");
assert.deepStrictEqual(d.ref.map(x=>x.d), [true,false,false]);
const d2 = C.wordDiff("مَلِكِ يَوْمِ", "مَلِكِ يَوْمِ", "fine"); assert(d2.ref.every(x=>!x.d));
const d3 = C.wordDiff("مَلِكِ يَوْمِ", "مَالِكِ يَوْمِ", "fine"); assert(d3.ref[0].d && !d3.ref[1].d);
assert.deepStrictEqual(C.lcsDiff(["a","b"],["a","b"]).a,[false,false]);
console.log("core tests OK");
