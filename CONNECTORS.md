# Connettori e servizi

Il plugin funziona anche senza connettori: ogni fase ha un'alternativa. I connettori rendono il
lavoro più comodo o sbloccano funzioni. `setup-iniziale` controlla cosa è collegato e propone
solo ciò che serve al progetto; la guida completa è in
`skills/setup-iniziale/references/scegliere-strumenti.md`.

| Bisogno | Connettore o servizio | Come si collega | Usato da |
|---|---|---|---|
| Mockup e design system | Figma | connettore Claude | `design-sito` |
| Esplorazione di varianti, confronto tra modelli | Superdesign | plugin `superdesign` + riga di comando `npx @superdesign/cli` (accesso con account, consuma crediti) | `design-sito`, `sito-professionale` |
| Mappa del sito, flussi | FigJam, Excalidraw, tldraw | connettore Claude | `tipologia-sito`, `design-sito` |
| Logo, grafiche social, immagine di condivisione | Canva | connettore Claude | `crea-asset` |
| Materiale della persona (testi, foto) | Google Drive | connettore Claude | `crea-asset`, `intervista-idea` |
| Immagini generate | OpenAI Images | chiave `OPENAI_API_KEY` nel `.env` | `crea-asset`, `sito-film` (keyframe) |
| Immagini generate | fal (Seedream) | chiave `FAL_KEY` nel `.env` | `crea-asset`, `sito-film` |
| Video del film | fal (Seedance 2.0) | chiave `FAL_KEY` nel `.env` | `sito-film` |
| Video e immagini | Higgsfield | connettore Claude o riga di comando `higgsfield` | `sito-film`, `crea-asset` |
| Versioni e libreria ricette | GitHub | riga di comando `gh` o collegamento della sessione | tutte |
| Hosting | Vercel, Netlify, Cloudflare | connettori Claude o righe di comando | `deploy-sito` |
| Database e login | Supabase | connettore Claude | `architettura-sito`, `costruisci-sito` |
| Pagamenti | Stripe, Shopify | connettori Claude | `costruisci-sito` |

Le chiavi API stanno solo nel file `.env` del progetto (escluso da Git) e si controllano con
`shared/scripts/chiave-presente.sh`, che non ne mostra mai il valore.
