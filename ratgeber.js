// Suche in der Ländertabelle. Läuft nur im Browser, es wird nichts übertragen.
(function () {
  var feld = document.getElementById("land");
  var treffer = document.getElementById("treffer");
  var zeilen = Array.prototype.slice.call(document.querySelectorAll("#laender tbody tr"));
  if (!feld || !zeilen.length) return;

  function glatt(t) {
    return t.toLowerCase().replace(/ß/g, "ss").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
  }
  // Nur Land und Stadt durchsuchen, nicht den Hinweis zu 2026
  var namen = zeilen.map(function (z) {
    var kopf = z.cells[0].cloneNode(true);
    var klein = kopf.querySelector("small");
    if (klein) klein.remove();
    return glatt(kopf.textContent);
  });
  // Städte, die 2027 keinen eigenen Satz mehr haben, und andere gebräuchliche Namen
  var auch = { "paris": "frankreich", "london": "grossbritannien", "athen": "griechenland", "riad": "saudi-arabien",
               "djidda": "saudi-arabien", "england": "grossbritannien", "schottland": "grossbritannien",
               "amerika": "usa", "suedkorea": "sudkorea", "korea": "sudkorea",
               "vae": "vereinigte arabische", "dubai": "vereinigte arabische", "abu dhabi": "vereinigte arabische",
               "mallorca": "palma", "teneriffa": "kanarische", "gran canaria": "kanarische" };

  function suchen() {
    var s = glatt(feld.value), ziel = auch[s] || s, n = 0;
    zeilen.forEach(function (z, i) {
      var passt = !s || namen[i].indexOf(ziel) !== -1;
      z.hidden = !passt;
      if (passt) n++;
    });
    document.querySelector(".buchstaben").hidden = !!s;
    treffer.textContent = !s ? "" : n === 0 ? "Kein Treffer. Fehlt das Land in der Liste, gilt der Satz von Luxemburg: 50 € / 33 €."
      : n === 1 ? "1 Eintrag" : n + " Einträge";
  }
  document.querySelector(".suche").hidden = false;
  feld.addEventListener("input", suchen);
  suchen();
})();
