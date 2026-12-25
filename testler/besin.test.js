const test = require("node:test"), assert = require("node:assert");
const B = require("../besin.js"), P = require("../porsiyon.js");
// Sayılar yalnızca hesabı sınamak için uydurma örnektir, uygulamaya girmez
const T = { deneme: { kcal: 100, protein: 10, karb: 5, yag: 2, lif: 1, birimler: { adet: 50 } } };

test("gram, kg ve adet çevrilir", () => {
  const s = B.topla([{ ad: "Deneme", miktar: 200, birim: "g" }, { ad: "deneme", miktar: "0,5", birim: "kg" }, { ad: "deneme", miktar: 2, birim: "adet" }], T);
  assert.equal(s.toplam.kcal, 800);
  assert.deepEqual(s.eksik, []);
});
test("bilinmeyen malzeme ve birim eksik görünür, su sayılmaz", () => {
  const s = B.topla([{ ad: "yok", miktar: 1, birim: "g" }, { ad: "deneme", miktar: 1, birim: "demet" }, { ad: "su", miktar: 1, birim: "l" }], T);
  assert.deepEqual(s.eksik, ["yok", "deneme"]);
  assert.equal(s.toplam.kcal, 0);
});
test("tabaklar kalori hedefine göre bölünür", () => {
  assert.equal(P.paylar({ k1: { kalori: "1800" }, k2: { kalori: "2200" } }).k1, 0.45);
  assert.equal(P.paylar({}).k1, 0.5);
});
