/* MENÜ MOTORU: "Haftayı yenile" düğmesi haftayı puanlayarak kurar.
   Kesin kurallar: öğüne uygun tarif, vejetaryen, 1-2 yıldızlı seçilmez, pilav/makarna/hamur işi sınırı.
   Puan: yıldız, evdekiler, ortak malzeme, çeşitlilik, hafta içi iş yükü ve küçük bir şans payı.
   Bu dosya ekrana ve kayıtlara dokunmaz; yalnızca verilen bilgilerle seçim yapar. */
(function (kok) {
  function sade(m) {
    const harita = { "ç": "c", "ğ": "g", "ı": "i", "ö": "o", "ş": "s", "ü": "u", "â": "a", "î": "i", "û": "u" };
    return String(m || "").toLocaleLowerCase("tr").replace(/[çğıöşüâîû]/g, h => harita[h]);
  }

  // Et, tavuk, balık vb. içeriyor mu? "bitkisel / vegan / vejetaryen / soya" diye başlayanlar sayılmaz.
  const ET = /(^| )(et|eti|dana|kuzu|sigir|tavuk|hindi|balik|somon|ton baligi|hamsi|karides|midye|kalamar|ahtapot|sucuk|sosis|salam|jambon|pastirma|kavurma|kiyma|bonfile|biftek|pirzola|jelatin|ancuez)( |$|suyu|bulyon)/;
  const BITKISEL = /bitkisel|vegan|vejetaryen|veggy|veggie|soya|mantar/;
  function vejetaryenMi(tarif) {
    return (tarif.malzemeler || []).every(function (m) {
      const ad = sade(m.ad);
      return BITKISEL.test(ad) || !ET.test(ad);
    });
  }

  // Ağır karbonhidrat: pilav, makarna, noodle, pizza, dürüm ve hamur işleri.
  // Çorbaya katılan bir avuç pirinç sayılmaz (100 g'dan az).
  function karbMi(tarif) {
    if (/pilav|makarna|eriste|noodle|spagetti|kuskus|pizza|durum|borek|pogaca|gozleme|manti|muffin|simit|lavas|milfoy|krep|pide/.test(sade(tarif.ad))) return true;
    return (tarif.malzemeler || []).some(function (m) {
      const ad = sade(m.ad);
      if (/makarna|eriste|noodle|yufka|milfoy|lavas|kuskus|simit/.test(ad)) return true;
      if (!/pirinc|pilavlik/.test(ad)) return false;
      const birim = sade(m.birim), miktar = Number(m.miktar) || 0;
      return (birim === "g" && miktar >= 100) || birim.includes("bardag");
    });
  }

  function dakika(tarif) { const e = /(\d+)\s*dakika/.exec(tarif.sure || ""); return e ? Number(e[1]) : 0; }

  /* g = { gunler: [{ ogunler: [{ anahtar, adaylar: [id], kat }], haftaIci }],
           tarif: id => ({ ad, sure, malzemeler }), yildizlar: id => [n],
           evde: (malzemeAdi) => bool, bozulur: (malzemeAdi) => bool,
           karbSinir, onceki: [id] (geçen haftalar), dun: [id], sonraki: [id], zar: () => 0..1 }
     Sonuç: { secim: [ { ogunAnahtari: id } ], karb: sayı, asildi: bool } */
  function motorHafta(g) {
    const kullanim = {}, ortak = new Set(), secim = [];
    let karb = 0, asildi = false, dun = g.dun || [];

    g.gunler.forEach(function (gun, i) {
      const bugunku = [], gunSecimi = {};
      // Önce akşam (2 öğünlük pişebilir), sonra seçeneği az olan öğünler
      const sira = gun.ogunler.slice().sort((x, y) => (y.anahtar === "aksam") - (x.anahtar === "aksam") || x.adaylar.length - y.adaylar.length);
      for (const o of sira) {
        let adaylar = o.adaylar.filter(id => vejetaryenMi(g.tarif(id)) && !g.yildizlar(id).some(n => n <= 2));
        if (!adaylar.length) continue;
        const kat = o.kat || 1;
        const sigan = adaylar.filter(id => !karbMi(g.tarif(id)) || karb + kat <= g.karbSinir);
        if (sigan.length) adaylar = sigan;

        let enIyi = null, enPuan = -Infinity;
        for (const id of adaylar) {
          const t = g.tarif(id), adlar = (t.malzemeler || []).map(m => m.ad);
          let puan = g.zar() * 3;
          if (g.yildizlar(id).some(n => n >= 4)) puan += 2.5;
          puan += Math.min(4.5, adlar.filter(g.evde).length * 1.5);
          puan += Math.min(1.5, adlar.filter(a => g.bozulur(a) && ortak.has(sade(a))).length * 0.5);
          puan -= (kullanim[id] || 0) * 8;
          if (bugunku.includes(id)) puan -= 20;
          if (dun.includes(id)) puan -= 10;
          if (i === g.gunler.length - 1 && (g.sonraki || []).includes(id)) puan -= 10;
          if ((g.onceki || []).includes(id)) puan -= 2;
          if (gun.haftaIci && dakika(t) > 30) puan -= 2;
          if (puan > enPuan) { enPuan = puan; enIyi = id; }
        }
        gunSecimi[o.anahtar] = enIyi;
        bugunku.push(enIyi);
        kullanim[enIyi] = (kullanim[enIyi] || 0) + 1;
        const t = g.tarif(enIyi);
        (t.malzemeler || []).forEach(m => { if (g.bozulur(m.ad)) ortak.add(sade(m.ad)); });
        if (karbMi(t)) { karb += kat; if (karb > g.karbSinir) asildi = true; }
      }
      secim.push(gunSecimi);
      dun = bugunku;
    });
    return { secim, karb, asildi };
  }

  const Motor = { motorHafta, vejetaryenMi, karbMi };
  if (typeof module !== "undefined" && module.exports) module.exports = Motor;
  else kok.Motor = Motor;
})(this);
