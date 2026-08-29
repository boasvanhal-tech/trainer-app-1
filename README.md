# Trainers App — met server

Deze versie van Trainers App draait via een kleine Node.js-server. Twee dingen veranderen daardoor:

1. **De app wordt gehost** — je opent hem via een URL (bv. `http://localhost:3000`) in plaats van het bestand lokaal te openen.
2. **Data wordt centraal opgeslagen** — trainingsschema's, voeding, planner en workout-geschiedenis staan in `data/db.json` op de server, niet meer los per apparaat in de browser. Open je de app op je telefoon én je laptop, dan zie je overal dezelfde data.

## Lokaal opstarten

Vereist: [Node.js](https://nodejs.org) (versie 18 of hoger).

```bash
cd vormkracht-server
npm install
npm start
```

Open daarna `http://localhost:3000` in je browser. Je krijgt een inlogschermpje — zie hieronder.

## Inloggegevens

Standaard: **gebruikersnaam `trainer`, wachtwoord `vormkracht123`**. Verander dit — zeker voordat je live gaat op internet — via omgevingsvariabelen:

**Lokaal (PowerShell op Windows):**
```powershell
$env:APP_USER="jouwgebruikersnaam"
$env:APP_PASS="jouwwachtwoord"
npm start
```

**Op Render:** ga naar je service → tabblad "Environment" → voeg `APP_USER` en `APP_PASS` toe met je eigen waarden, en klik op opslaan (Render herstart de service automatisch).

De data komt in `data/db.json` te staan — dit bestand wordt automatisch aangemaakt bij de eerste keer opslaan, en blijft bestaan als je de server herstart.

## Op je telefoon gebruiken (zelfde wifi)

Zoek het lokale IP-adres van de computer waar de server op draait (bv. `192.168.1.23`) en open op je telefoon `http://192.168.1.23:3000`. Werkt voor schema's, voeding en planner — **maar de camera/barcode-scanner werkt hier niet**, want browsers staan cameratoegang alleen toe via `https://` of `localhost`. Voor scannen op je telefoon heb je een echte https-hosting nodig (zie hieronder).

## Overal bereikbaar + https (voor scannen op je telefoon)

Om de app vanaf elk apparaat te bereiken mét werkende camera-scan, moet hij ergens gehost worden met een https-adres. Deze server (Express + Node) kan zo op de meeste hosting-platforms gezet worden. Een paar opties die automatisch https regelen:

- **Render.com** — gratis tier, koppel een GitHub-repo of upload de map, "Web Service" met start command `npm start`.
- **Railway.app** — vergelijkbaar, ook eenvoudig te koppelen aan een repo.
- **Een VPS met Caddy of nginx** ervoor — als je liever zelf host.

Zet in dat geval de map `vormkracht-server/` (met `server.js`, `package.json`, `public/`) in een GitHub-repo en volg de deploy-stappen van het gekozen platform. Ik kan je daarbij helpen als je een keuze hebt gemaakt.

## Belangrijk om te weten

- Er zit een simpele inlog op (gebruikersnaam + wachtwoord, zie boven) — verander de standaardwaarden voordat je de app publiek online zet.
- Als de server niet bereikbaar is, blijft de app wel werken (data blijft in het geheugen van die sessie), maar wordt er niets opgeslagen totdat de verbinding terugkomt. Bovenin de app zie je een statusregel ("● Verbonden met server" / "● Niet verbonden").
