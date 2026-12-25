// Çalıştırma: node --test testler/*.test.js
const test = require("node:test");
const assert = require("node:assert");
const MENU = require("../menu.js");
const Motor = require("../motor.js");

test("73 tarif, 38 gün; her günün tarifleri kitapta var", () => {
  assert.strictEqual(Object.keys(MENU.tarifler).length, 73);
  const gunler = Object.values(MENU.gunler);
  assert.strictEqual(gunler.length, 38);
  for (const g of gunler) for (const o of ["ara1", "ogle", "aksam", "ara2"]) assert.ok(MENU.tarifler[g[o]], g[o]);
});

test("her öğle bir önceki akşamın aynısı", () => {
  const gunler = Object.keys(MENU.gunler).sort();
  for (let i = 1; i < gunler.length; i++) assert.strictEqual(MENU.gunler[gunler[i]].ogle, MENU.gunler[gunler[i - 1]].aksam, gunler[i]);
});

test("tarifler vejetaryen, porsiyon ve besin bilgisi tam", () => {
  for (const t of Object.values(MENU.tarifler)) {
    assert.ok(Motor.vejetaryenMi(t), t.ad);
    assert.ok(t.porsiyon === 2 || t.porsiyon === 4, t.ad);
    for (const k of ["k1", "k2"]) { assert.strictEqual(t.besin[k].length, 5, t.ad); assert.ok(t.paylar[k].length, t.ad); }
  }
});
