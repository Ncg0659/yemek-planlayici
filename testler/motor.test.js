// Çalıştırma: node --test testler/*.test.js
const test = require("node:test"), assert = require("node:assert");
const M = require("../motor.js");
const t = (ad, malz, sure) => ({ ad, sure: sure || "20 dakika", malzemeler: malz.map(x => ({ ad: x, miktar: 100, birim: "g" })) });
const K = {
  pilav: t("Bulgur Pilavı", ["pilavlık bulgur"]), makarna: t("Sebzeli Makarna", ["tam buğday makarna"]),
  corba: t("Mercimek Çorbası", ["kırmızı mercimek"]), salata: t("Salata", ["marul", "domates"]),
  sebze: t("Sebze Yemeği", ["kabak", "domates"]), et: t("Tavuk Sote", ["tavuk göğsü"]),
  bitkisel: t("Köfte", ["bitkisel kıyma"]), uzun: t("Güveç", ["patlıcan"], "45 dakika")
};
function kur(idler, ek) {
  return Object.assign({
    gunler: [0,1,2,3,4,5,6].map(i => ({ haftaIci: i < 5, ogunler: [{ anahtar: "aksam", kat: i < 6 ? 2 : 1, adaylar: idler }] })),
    tarif: id => K[id], yildizlar: () => [], evde: () => false, bozulur: () => false, karbSinir: 3, zar: () => 0
  }, ek || {});
}
const secilen = s => s.secim.map(g => g.aksam);

test("vejetaryen olmayan tarif seçilmez, bitkisel kıyma serbest", () => {
  assert.equal(M.vejetaryenMi(K.et), false);
  assert.equal(M.vejetaryenMi(K.bitkisel), true);
  assert.ok(!secilen(M.motorHafta(kur(["et", "salata"]))).includes("et"));
});
test("karbonhidrat sınırı artanlarla birlikte aşılmaz", () => {
  const s = M.motorHafta(kur(["pilav", "makarna", "corba", "salata", "sebze"]));
  assert.ok(s.karb <= 3 && !s.asildi);
  assert.equal(M.motorHafta(kur(["pilav", "salata", "corba"], { karbSinir: 0 })).karb, 0);
});
test("seçenek yoksa öğün boş kalmaz, aşım bildirilir", () => {
  const s = M.motorHafta(kur(["pilav"]));
  assert.equal(secilen(s).filter(Boolean).length, 7);
  assert.ok(s.asildi);
});
test("evdeki malzeme ve 4-5 yıldız öne alınır", () => {
  assert.equal(secilen(M.motorHafta(kur(["salata", "corba"], { evde: a => a === "kırmızı mercimek" })))[0], "corba");
  assert.equal(secilen(M.motorHafta(kur(["salata", "corba"], { yildizlar: id => id === "corba" ? [5] : [] })))[0], "corba");
});
test("1-2 yıldız seçilmez; art arda aynı yemek gelmez; hafta içi uzun yemek geride", () => {
  const s = secilen(M.motorHafta(kur(["salata", "corba", "sebze"], { yildizlar: id => id === "sebze" ? [1] : [] })));
  assert.ok(!s.includes("sebze"));
  s.forEach((x, i) => i && assert.notEqual(x, s[i - 1]));
  assert.equal(secilen(M.motorHafta(kur(["uzun", "salata"])))[0], "salata");
});
test("çorbadaki az pirinç karbonhidrat sayılmaz", () => {
  assert.equal(M.karbMi({ ad: "Çorba", malzemeler: [{ ad: "pirinç", miktar: 2, birim: "yemek kaşığı" }] }), false);
});
