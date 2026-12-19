# Mana Table – arbeidsregler for AI-assistenter (Codex, Claude m.fl.)

> **Les `SAMARBEID.md` først** — regler for samarbeid, ombygging til moduler, deck-eiere og endringslogg.

Mana Table er en MTG-simulator i ÉN fil: `index.html` (~2,5 MB, all JS inline).
Kortbilder ligger i `cards/card-<slug>.jpg`. `peerjs.min.js` brukes til spill på nett.
Hver push til `main` publiseres automatisk (GitHub Pages / Netlify).

Brukere: Fredrik (eier, fredrik662) og broren Henrik. Begge legger inn decks.

## Standard når noen limer inn en ny deck
Gjør ALLTID dette uten å bli spurt:
1. `git pull --rebase` først – den andre kan ha pushet endringer.
2. For hvert kort: sjekk at det har riktig bilde og riktige abilities.
   - Kortdata: objektet med KNOWN-oppføringer. Nye settes inn rett før linja
     `  "Strip Mine": {name:"Strip Mine",`
   - Bilder: CARD_IMAGES. Nye settes inn rett etter
     `  "Strip Mine": "cards/card-strip-mine.jpg",`
     Last ned bildet fra Scryfall (normal-størrelse) til `cards/card-<slug>.jpg`.
   - Ukjente kort hentes også live fra Scryfall i appen, men kort med spesielle
     evner må kodes inn for at motoren skal spille dem riktig.
3. Spesialevner kodes som en "pack" (eksisterende: bt = Sackville, kn = Knights,
   mb = Black Pain, sf = Simic fun). Packs settes inn rett før `function landfallReps`
   og kobles inn i hook-kjeden: resolveSpellEffect, btOnEnter, putOnBattlefield,
   onBecameTarget, hasDefender, dealTargetedDamage, resolveYourUpkeepTriggers,
   resolveAttackTriggers, resolveEndStepTriggers, AI-turen (aiXxPack), btCanUse/btPrompt.
   Følg mønsteret til en eksisterende pack.
4. Legg decken inn som lagret deck + AI-preset (PLAYER_PRESETS, f.eks. `'p:simicfun'`)
   med seed-flagg i localStorage (`'mana-table:seed:<navn>:v1'`).
5. Test i headless nettleser (Playwright): last siden, sjekk at det ikke er
   konsollfeil, og kjør gjerne noen AI-mot-AI-runder med den nye decken.
6. Commit med tydelig melding og push til `main`.

## Viktig
- Én push = én publisering. Samle endringer og push én gang per deck/fiks.
  (Netlify koster credits per publisering.) Commits som bare endrer dokumentasjon:
  skriv `[skip ci]` i meldingen.
- Ikke endre andres decks uten å si fra.
- Gi decklister i kodeblokker.
- Snakk uformelt norsk med brukeren.
