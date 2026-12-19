# Samarbeid på Mana Table — Fredrik, Henrik og AI-ene

Tre spillere jobber i prosjektet: **Fredrik** (via Claude), **Henrik** (via Codex) og AI-assistentene som gjør endringene.
Både `CLAUDE.md` og `AGENTS.md` peker hit. Les dette før du endrer noe.

## Regler for ombyggingen (Henriks plan)
1. **Moduler, ikke én gigantisk HTML-fil.** Programmet deles opp i moduler.
2. **Egne moduler for:** spillet (motor), reglene, kortoppslag — og **én modul per deck**.
3. **Bare dekkene som er i bruk lastes inn** (de tre spillernes valgte decker), ikke alle.
4. **Git holdes oppdatert.** Den store ombyggingen gjøres på en **feature-branch** og testes grundig før den merges inn i `main`.
5. **Automatiske tester:** test-suiten kjøres automatisk for hver ny deck (og hver endring).

## Forslag til struktur (Henrik bestemmer endelig)
```
index.html              tynt skall som laster modulene
src/engine/             spilltilstand, turer, kamp, mana
src/rules/              nøkkelord, triggere, regler
src/cards/              kortoppslag (Scryfall + lokal cache)
decks/<navn>/           deck.txt + deck.js (spesialkort) + bilder
tests/                  Playwright: decken lastes, alle kort har data/bilde, N AI-kamper uten feil
.github/workflows/      kjører testene på hver push og pull request
```
GitHub Pages kan kjøre ES-moduler direkte (`<script type="module">`), så det trengs ikke noe byggesteg.

## Daglig arbeidsflyt
- **Hent alltid siste versjon først** (`git pull --rebase`).
- **Små endringer** (ny deck, kortfiks) kan gå rett til `main` — men først når testene er grønne.
- **Store endringer** går via branch + pull request; den andre ser over før merge.
- **Hver deck har en eier** (se tabell). Andre kan forbedre den, men sier fra først.
- **Skriv en linje i endringsloggen** under for hver endring.
- Til ombyggingen er merget: endringer i `main` bør være små, så feature-branchen ikke kommer i konflikt.

## Deck-eiere
| Deck | Eier |
|---|---|
| Freddys Knights, Kaalia Mardu, Simic fun, Black Pain, Sackville, Dragons-landfall, Freddys Hydra | Fredrik |
| Tyranny2, RG Survival, Hostile Takeover, Niv Mizzet | Henrik |
| (oppdater ved behov) | |

## Endringslogg
- 2026-12-19 — SAMARBEID.md opprettet med reglene for ombyggingen (Claude for Fredrik).
