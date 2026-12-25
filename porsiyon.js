/* PORSİYON: aynı yemek, iki farklı tabak. Pay, iki kişinin günlük kalori hedefine göre bölünür.
   Hedeflerden biri girilmemişse yarı yarıya. */
(function (kok) {
  function paylar(profil) {
    const h = ["k1", "k2"].map(k => Number(((profil || {})[k] || {}).kalori));
    if (!(h[0] > 0 && h[1] > 0)) return { k1: 0.5, k2: 0.5, hedefli: false };
    const k1 = h[0] / (h[0] + h[1]);
    return { k1, k2: 1 - k1, hedefli: true };
  }
  const Porsiyon = { paylar };
  if (typeof module !== "undefined" && module.exports) module.exports = Porsiyon;
  else kok.Porsiyon = Porsiyon;
})(this);
