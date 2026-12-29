// Orari prenotabili: si cambiano solo qui.
const GIORNI = [{ data: "2027-01-04", nome: "Lunedì", testo: "4 gennaio" }, { data: "2027-01-05", nome: "Martedì", testo: "5 gennaio" }];
const ORARI = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "14:15", "14:45", "15:15", "15:45", "16:15"];
const POSTI = 2;

function foglio() {
  const file = SpreadsheetApp.getActiveSpreadsheet();
  let f = file.getSheetByName("Prenotazioni");
  if (!f) {
    f = file.insertSheet("Prenotazioni");
    f.getRange("A:E").setNumberFormat("@"); // tutto testo: niente formule, niente date trasformate
    f.getRange(1, 1, 1, 5).setValues([["Giorno", "Ora", "Nome", "Prenotato il", "Codice (non toccare)"]]);
    f.setFrozenRows(1);
  }
  return f;
}
function leggi(f) {
  const n = f.getLastRow();
  if (n < 2) return [];
  return f.getRange(2, 1, n - 1, 5).getDisplayValues()
    .map((v, i) => ({ riga: i + 2, slot: v[0] + " " + v[1], id: v[4] })).filter(r => r.id);
}
const passato = slot => Date.now() >= new Date(slot.replace(" ", "T") + ":00+01:00").getTime();

function esegui(q) {
  const id = String(q.id || "");
  if (!/^[\w-]{20,50}$/.test(id)) return { errore: "Richiesta non valida." };
  const f = foglio();
  let righe = leggi(f), errore = "";
  const mia = righe.find(r => r.id === id);

  if (q.azione === "prenota") {
    const slot = String(q.slot), [g, h] = slot.split(" ");
    const nome = String(q.nome || "").replace(/\s+/g, " ").replace(/^[\s=+@'-]+/, "").trim().slice(0, 60);
    if (!GIORNI.some(x => x.data === g) || !ORARI.includes(h) || slot !== g + " " + h) errore = "Questo orario non è prenotabile.";
    else if (passato(slot)) errore = "Questo orario è già passato.";
    else if (nome.length < 2) errore = "Scrivi il tuo nome.";
    else if (mia) errore = "Hai già una prenotazione. Disdici quella per sceglierne un'altra.";
    else if (righe.filter(r => r.slot === slot).length >= POSTI) errore = "Questo orario si è appena riempito. Scegline un altro.";
    else {
      const quando = Utilities.formatDate(new Date(), "Europe/Rome", "dd/MM/yyyy HH:mm");
      f.getRange(f.getLastRow() + 1, 1, 1, 5).setNumberFormat("@").setValues([[g, h, nome, quando, id]]);
    }
  } else if (q.azione === "disdici" && mia) f.deleteRow(mia.riga);

  SpreadsheetApp.flush();
  righe = leggi(f);
  const presi = {};
  righe.forEach(r => presi[r.slot] = (presi[r.slot] || 0) + 1);
  const ora = righe.find(r => r.id === id);
  return { errore, giorni: GIORNI, orari: ORARI, posti: POSTI, presi, mio: ora ? ora.slot : null };
}

// Una richiesta alla volta: due persone non possono prendere lo stesso posto.
function doPost(e) {
  const lock = LockService.getScriptLock();
  let r;
  if (!lock.tryLock(20000)) r = { errore: "Troppe richieste insieme. Riprova tra qualche secondo." };
  else try { r = esegui(JSON.parse(e.postData.contents)); }
  catch (x) { console.error(x); r = { errore: "Qualcosa non ha funzionato. Riprova." }; }
  finally { lock.releaseLock(); }
  return ContentService.createTextOutput(JSON.stringify(r)).setMimeType(ContentService.MimeType.JSON);
}
function doGet() { return ContentService.createTextOutput("Funziona. Copia questo indirizzo in index.html."); }
