/* BESİN HESABI. Değerler yalnızca kaynaklı tablodan gelir; tahmin yapılmaz.
   TABLO[malzeme adı] = { kcal, protein, karb, yag, lif (100 g başına),
                          birimler: { "adet": gram, "yemek kaşığı": gram, ... }, kaynak: "USDA FDC <numara>" }
   Tabloda olmayan malzeme ya da birim "eksik" listesine yazılır. */
(function (kok) {
  const ALANLAR = ["kcal", "protein", "karb", "yag", "lif"];
  const ONEMSIZ = ["su", "sıcak su", "soğuk su", "ılık su"];

  function gram(malzeme, kayit) {
    const miktar = Number(String(malzeme.miktar).replace(",", "."));
    if (!(miktar > 0)) return null;
    const birim = String(malzeme.birim || "").trim().toLocaleLowerCase("tr");
    if (birim === "g" || birim === "gr" || birim === "gram") return miktar;
    if (birim === "kg") return miktar * 1000;
    const agirlik = kayit.birimler && kayit.birimler[birim];
    return agirlik > 0 ? miktar * agirlik : null;
  }

  // Bir tarifin tamamının değerleri. eksik boş değilse toplam "eksik veri" sayılır.
  function topla(malzemeler, tablo) {
    const toplam = {}, eksik = [];
    ALANLAR.forEach(a => toplam[a] = 0);
    for (const m of malzemeler) {
      const ad = String(m.ad).trim().toLocaleLowerCase("tr");
      if (ONEMSIZ.includes(ad)) continue;
      const kayit = tablo[ad];
      const g = kayit ? gram(m, kayit) : null;
      if (g === null || ALANLAR.some(a => typeof kayit[a] !== "number")) { eksik.push(ad); continue; }
      ALANLAR.forEach(a => toplam[a] += kayit[a] * g / 100);
    }
    return { toplam, eksik };
  }

  const Besin = { ALANLAR, gram, topla };
  if (typeof module !== "undefined" && module.exports) module.exports = Besin;
  else kok.Besin = Besin;
})(this);
