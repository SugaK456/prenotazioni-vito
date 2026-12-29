# Prenota mezz'ora con Vito

## 1. Foglio Google (tiene le prenotazioni)
1. Crea un foglio nuovo su sheets.new.
2. Estensioni > Apps Script. Cancella quello che c'è, incolla tutto `Codice.gs` e salva.
3. Esegui il deployment > Nuovo deployment > tipo **App web**.
   - Esegui come: **Me**
   - Chi ha accesso: **Chiunque** (non "Chiunque abbia un account Google")
4. Autorizza. Google può avvisare che l'app non è verificata: è il tuo script, vai su Avanzate e continua.
5. Copia l'indirizzo che finisce con `/exec`.

## 2. GitHub (mostra la pagina)
1. In `index.html` cerca `INCOLLA_QUI` e sostituiscilo con quell'indirizzo.
2. Crea un repository pubblico, per esempio `prenota`, e carica solo `index.html`.
3. Settings > Pages > Deploy from a branch > `main` > Save.
4. Dopo un paio di minuti il link è https://sugak456.github.io/prenota/

Prima di mandarlo, prenota da due telefoni lo stesso orario e controlla che da un terzo (o in incognito) risulti "al completo". Poi disdici.

## Uso
- I nomi sono nel foglio, scheda "Prenotazioni". Per togliere qualcuno elimina la sua riga. Non condividere il foglio.
- Per cambiare gli orari modifica l'inizio di `Codice.gs`, poi Gestisci deployment > Modifica > Nuova versione: l'indirizzo resta lo stesso.
