<p align="center">
  <img src="docs/assets/cover.jpg" alt="Cinematic Web Builder: un plugin per Claude Code che porta un'idea fino a un sito online, sicuro e cinematografico. Un MacBook e un iPhone mostrano siti realizzati con il plugin." width="100%">
</p>

<p align="center">
  <a href="LICENSE"><img alt="Licenza MIT" src="https://img.shields.io/badge/licenza-MIT-0b0b0d?style=flat-square"></a>
  <img alt="Plugin per Claude Code" src="https://img.shields.io/badge/Claude%20Code-plugin-ff5a2c?style=flat-square">
  <img alt="22 skill" src="https://img.shields.io/badge/skill-22-1f2023?style=flat-square">
  <img alt="14 agenti" src="https://img.shields.io/badge/agenti-14-1f2023?style=flat-square">
  <img alt="Windows, macOS, Linux" src="https://img.shields.io/badge/Windows%20·%20macOS%20·%20Linux-supportati-1f2023?style=flat-square">
  <a href="https://github.com/mchartt/cinematic-web-builder/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/mchartt/cinematic-web-builder/actions/workflows/ci.yml/badge.svg"></a>
</p>

<p align="center">
  <a href="README.md">English</a> · <b>Italiano</b>
</p>

# Cinematic Web Builder

**Uno studio di siti web dentro Claude Code.** Scrivi una frase, come *"creami un sito per la mia
palestra"*, *"rifai il sito del mio cliente"* o *"il mio sito è sicuro?"*. Il plugin capisce a che
punto è il progetto, ti porta sulla strada giusta e ti accompagna da un'idea vaga a un sito **online,
accessibile, sicuro e progettato davvero**. E resta utile per ogni modifica dopo la pubblicazione.

Non è un generatore di template. Lavora come un piccolo studio: intervista, obiettivi, architettura
dell'informazione, una direzione di design con un nome, un design system a tre livelli, codice
testato, critica indipendente, revisione di sicurezza e pubblicazione. Ogni decisione importante è
spiegata in parole semplici e la prendi tu.

<p align="center">
  <a href="https://github.com/mchartt/cinematic-web-builder/stargazers"><img alt="Lasciami una stella su GitHub" src="https://img.shields.io/github/stars/mchartt/cinematic-web-builder?style=for-the-badge&logo=github&label=%E2%AD%90%20Leave%20me%20a%20star&color=ff5a2c"></a>
</p>

> **⭐ Leave me a star! Lasciami una stella!** Se il plugin ti fa risparmiare un fine settimana, una
> stella costa un clic ed è il modo in cui altre persone lo trovano. [Metti la stella →](https://github.com/mchartt/cinematic-web-builder/stargazers)

<p align="center"><img src="docs/assets/promo.gif" alt="60-second demo: one sentence becomes a live website through router, design concepts, quality gates and lanes" width="100%"></p>

<p align="center">**Guardalo in 60 secondi** · [video completo (MP4)](docs/assets/promo.mp4)</p>

---

## Indice

- [Installazione in 30 secondi](#installazione-in-30-secondi)
- [Cosa puoi chiedere](#cosa-puoi-chiedere)
- [Come funziona](#come-funziona)
- [Le corsie: ogni momento della vita di un sito](#le-corsie-ogni-momento-della-vita-di-un-sito)
- [Il percorso di costruzione, fase per fase](#il-percorso-di-costruzione-fase-per-fase)
- [Agenti specializzati](#agenti-specializzati)
- [Movimento cinematografico](#movimento-cinematografico)
- [Base di conoscenza](#base-di-conoscenza)
- [Cancelli di qualità e hook](#cancelli-di-qualità-e-hook)
- [Vetrina](#vetrina)
- [Perché non basta un prompt?](#perché-non-basta-un-prompt)
- [Requisiti](#requisiti)
- [Domande frequenti](#domande-frequenti)
- [Contribuire](#contribuire)
- [Crediti e licenze](#crediti-e-licenze)

## Installazione in 30 secondi

In Claude Code:

```text
/plugin marketplace add mchartt/cinematic-web-builder
/plugin install cinematic-web-builder@cinematic-web-builder
```

Poi scrivi cosa vuoi, oppure parti in modo esplicito:

```text
/cinematic-web-builder:start
```

Strumenti facoltativi sbloccano altro: Node 20+ e Python 3.10+ per gli script; Chrome per foto e
controlli; `ffmpeg` per i film a scorrimento; chiavi API (OpenAI, fal) solo se vuoi immagini o video
generati. La skill `setup` controlla cosa hai e non mostra mai una chiave.

## Cosa puoi chiedere

Il router `start` capisce il significato, in italiano o in inglese. Qualche esempio:

| Scrivi | Dove ti porta |
|---|---|
| "Creami un sito per il mio ristorante" | **build-site**, modalità guidata: spiega ogni passo |
| "Fai il sito del cliente come si deve, con gli ADR" | **build-site**, modalità studio: requisiti con numeri, ADR, UML, TDD |
| "Riprendiamo" / "a che punto siamo?" | riparte da `docs/state.md` e mostra la prossima azione |
| "Aggiungi un blog" / "cambia gli orari" | **change-site**: la modifica più piccola e sicura, testata |
| "Il sito è vecchio, rifallo" | **redesign-site**: prima l'audit, poi restyling o rifacimento |
| "Quanto è fatto bene https://esempio.it?" | **audit-site**: pagella in sola lettura con le correzioni |
| "Il mio sito è sicuro?" / "aggiungi il login" | **secure-site**: modello delle minacce, OWASP ASVS 5.0, header, CSP |
| "Controllo mensile" / "aggiorna le dipendenze" | **maintain-site** |
| "Voglio un'apertura che sembri un film" | **cinematic-ui** e **scroll-film** |
| "Crea un modello 3D ultra realistico del mio prodotto" | **model-3d**: Blender, texture PBR 4K cotte, GLB per telefono e computer, three.js con poster di riserva |
| "Cos'è l'INP?" | **knowledge**: risposta con le fonti |

## Come funziona

```mermaid
graph TD
    U["Tu: una frase"] --> R["start (router)"]
    R -->|nuovo o ripresa| D["build-site\nguidata | studio"]
    R -->|modifica| C["change-site"]
    R -->|rifacimento| RD["redesign-site"]
    R -->|audit| A["audit-site"]
    R -->|sicurezza| S["secure-site"]
    R -->|dopo il lancio| M["maintain-site"]
    R -->|una fase| P
    D --> P["Skill di fase\nsetup · interview · goals · site-type · architecture · design\nassets · build · verify · deploy · recipes"]
    C --> P
    RD --> A --> P
    P --> CU["cinematic-ui\nmotore creativo · kit di movimento · screening"]
    P --> SF["scroll-film"]
    P --> IM["impeccable"]
    P --> AG["Agenti: UX · design system · critico\ningegneria · QA · sicurezza"]
    P --> KB[("knowledge/\nargomenti · documenti aperti · guide di lettura")]
    H["Hook (Node): dopo le modifiche · fine turno"] -.controlla.-> P
    ST[("docs/ del tuo progetto\nstato · decisioni · ADR · revisioni")] <--> R
    ST <--> P
```

Il progetto tiene un **quaderno di cantiere** in `docs/`: `state.md` (fase, prossima azione, domande
aperte), il brief, gli obiettivi, l'architettura con gli ADR, il design system, le revisioni e il
registro della pubblicazione. Puoi fermarti quando vuoi e riprendere in un'altra conversazione, anche
dopo mesi.

## Le corsie: ogni momento della vita di un sito

| Corsia | Quando usarla | Cosa ottieni |
|---|---|---|
| `build-site` | un sito nuovo, o da riprendere | il percorso completo dall'idea al sito online. La modalità **guidata** spiega ogni scelta in parole semplici; la modalità **studio** aggiunge requisiti con numeri, ADR, UML, TDD e metriche |
| `change-site` | testi, pagine nuove, funzioni, correzioni di difetti | analisi d'impatto, prima il test, la modifica minima e il controllo che nient'altro si sia rotto |
| `redesign-site` | il sito funziona ma è brutto o lento | audit, inventario dei contenuti, restyling o rifacimento, nuova direzione, nessuna perdita SEO |
| `audit-site` | vuoi un voto onesto per un URL o una cartella | design, UX, accessibilità (WCAG 2.2 AA), Core Web Vitals, SEO, sicurezza, codice. Sola lettura |
| `secure-site` | prima del lancio, o quando aggiungi moduli, account o pagamenti | modello delle minacce, livello ASVS 5.0, header e CSP, moduli e autenticazione, dati e GDPR, revisione di `security-reviewer` |
| `maintain-site` | dopo il lancio | aggiornamenti, backup, monitoraggio, prestazioni, contenuti freschi, calendario di manutenzione |

## Il percorso di costruzione, fase per fase

| # | Fase | Skill | Risultato |
|---|---|---|---|
| 0 | Setup | `setup` | gli strumenti e i connettori giusti per il progetto; chiavi conservate al sicuro |
| 1 | Idea | `interview` | un brief senza buchi né contraddizioni |
| 2 | Obiettivi | `goals` | un obiettivo SMART, indicatori, persone tipo, storie d'uso con priorità MoSCoW |
| 3 | Tipologia | `site-type` | mappa, sezioni, funzioni e obblighi legali per 9 tipologie, comprese le web app |
| 4 | Architettura | `architecture` | tecnologia scelta caso per caso (HTML, Astro, Next.js, Shopify…), cartelle, pattern, ADR |
| 5 | Design | `design` | concept con un nome, critica indipendente, direzione artistica, token a tre livelli, `DESIGN.md`, mockup |
| 6 | Asset | `assets` | logo, foto, icone, immagini generate con provenienza, licenza, costo e testo alternativo; WebP/AVIF |
| 7 | Costruzione | `build` | sezioni verticali complete: contenuti in file di dati, componenti, servizi dietro adapter, SEO, accessibilità, movimento ridotto |
| 8 | Verifica | `verify` | build, console, layout su telefono e computer, axe, Lighthouse, test delle storie d'uso, controllo dei testi |
| 9 | Pubblicazione | `deploy` | hosting scelto per costi e bisogni, stima trasparente del traffico, dominio, CI, controlli dopo il lancio |
| 10 | Ricetta | `recipes` | il progetto salvato come ricetta riusabile per il prossimo sito simile |

Ogni fase si può chiamare anche da sola, per esempio "scegli palette e font" o "metti online il sito".

## Agenti specializzati

Le revisioni girano in un **contesto pulito**: il critico non eredita l'entusiasmo di chi ha fatto il lavoro.

| Agente | Compito |
|---|---|
| `ux-expert` | persone, compiti, architettura dell'informazione, modalità delle pagine, percorsi, stati, testi dell'interfaccia |
| `design-system-architect` | token (primitivi → semantici → di componente), `tokens.css`, `design-tokens.json` W3C, schede dei componenti, contrasti calcolati |
| `design-critic` | dà un voto a concept, mockup e pagine contro il brief e la teoria del design; correzioni in ordine |
| `engineering-reviewer` | contratti, tipi di dato con invarianti, Liskov, SOLID, accoppiamento, asincronia, metriche, con file e riga |
| `qa-tester` | piano di test dalle storie d'uso (classi di equivalenza, valori limite, grafi degli stati), Vitest, Playwright, axe, Lighthouse |
| `security-reviewer` | revisione di piani e codice con OWASP Top 10:2025 e ASVS 5.0; header, CSP, segreti, dipendenze |
| `inspector` | ai cancelli controlla ogni "fatto" contro le prove (file, esito dei test, axe, foto), niente segnaposto, nessun passo saltato |
| `counter-inspector` | rivede l'ispettore una volta: ricontrolla i rilievi e un campione delle cose accettate; il registro limita i giri e decide con le prove, altrimenti decide la persona |
| `3d-artist` | rivede i modelli 3D e la loro pagina: scala, topologia, UV, materiali PBR, luce, budget, memoria GPU, FPS, riserva |
| `impeccable-*` (5) | aiutanti di Impeccable per rifinitura, movimento, asset, documentazione e modifiche dal vivo |

## Movimento cinematografico

- **cinematic-ui**: un motore creativo a sei assi con un blocco anti-template, un kit di movimento
  (`reel.js`, `type-fx.js`), script di screening che segnalano i tic da "default dell'AI" e la
  **App Mode** per le dashboard.
- **scroll-film**: la parte alta della pagina è un'unica ripresa che avanza mentre scorri e si
  scioglie nel contenuto. Due strade: puro codice (GSAP e Lenis, gratis) oppure un film generato con
  un modello image-to-video, incatenato clip dopo clip. Prima di spendere un credito girano controlli
  gratuiti: direzione dello storyboard, continuità dentro ogni clip e giunture tra le clip.
- Il **movimento ridotto** è sempre rispettato e i limiti di prestazione si controllano su un
  telefono di fascia media.

## Modelli 3D

**model-3d** decide prima se il 3D vale la pena (spesso basta un poster, un video o il 3D in CSS),
poi crea il modello in una di tre corsie: uno script Blender riproducibile (`bpy`), una generazione
con AI ripulita in Blender, o un asset con licenza. Le texture si cuociono a 4K; il web riceve una
variante 2K per computer e una 1K per telefono entro budget numerici (triangoli, MB, draw call,
memoria GPU, FPS), compresse con quantizzazione, Meshopt, Draco o KTX2, più un poster Cycles che è
l'immagine LCP e la versione di riserva. Script: `blender-model.py` (modello, UV, bake, GLB, poster),
`optimize-model.mjs` (varianti, con bisezione sul rapporto di semplificazione), `check-3d-budget.mjs`
(controllo del GLB senza dipendenze, avviso CSP per i decoder WebAssembly), `allocate-3d-budget.mjs`
(divisione del budget di pagina con lo zaino). Una demo funzionante è in `skills/model-3d/example/`.

## Base di conoscenza

Skill e agenti consultano le fonti invece di tirare a indovinare. `node knowledge/kb.mjs search "focus order"`
fa una ricerca BM25 su tre livelli:

| Livello | Cos'è | Licenza |
|---|---|---|
| `knowledge/topics/` | **109 schede originali** in 23 aree: giudizio senior di design, UX e ingegneria, tipi di sito, 3D, accessibilità, tipografia, colore, UX, pattern, movimento, design system, architettura, API, backend e dati, sicurezza, prestazioni, SEO e contenuti, operazioni, mappe, tendenze AI… Ognuna ha principi, cosa fare e cosa evitare, checklist, numeri e fonti | MIT |
| `knowledge/open/` | documentazione aperta riprodotta con attribuzione: **web.dev Learn** (130 moduli), **OWASP Cheat Sheets** (143), **OWASP ASVS 5.0** | CC BY 3.0 / CC BY-SA 4.0 |
| `knowledge/library/` | guide di lettura che indicano i libri migliori per ogni argomento | MIT |

I numeri sono aggiornati: WCAG 2.2 AA e European Accessibility Act (in vigore dal 28 giugno 2025),
OWASP Top 10:2025, ASVS 5.0 e soglie dei Core Web Vitals (LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1 al 75° percentile).

**Come funziona la ricerca.** Niente server, database o internet: solo Node che legge file Markdown.

1. Ogni scheda viene divisa in sezioni seguendo i titoli.
2. Un **indice invertito** associa a ogni parola le sezioni che la contengono e quante volte. È
   salvato in `knowledge/.cache/` e si ricostruisce solo quando una scheda viene aggiunta,
   cambiata o tolta (`node knowledge/kb.mjs index` lo forza).
3. Una domanda visita solo le sezioni elencate sotto le sue parole e le ordina con **BM25**. Le
   parole dei titoli contano il doppio, gli alias in `knowledge/INDEX.md` aggiungono sinonimi
   (INP → interaction to next paint) e le schede originali di `topics/` vengono prima.
4. Il vocabolario è tenuto in ordine, così una **ricerca binaria** completa le parole a metà:
   `accessib` trova accessibility e accessible.
5. Un **min-heap** tiene solo i risultati migliori invece di ordinarli tutti.
6. Le parole sono ridotte alla radice, così plurali e forme verbali si incontrano (`fonts` trova font).
7. Funzionano anche le domande in italiano o a parole semplici: `INDEX.md` collega parole italiane
   e di uso comune ("sito lento", "hacked", "crowded") ai termini usati nelle schede.
8. Più formulazioni nella stessa chiamata vengono cercate separatamente e unite per posizione:
   `node knowledge/kb.mjs search "sito lento | page speed lcp | slow loading"`.

**Quanto è affidabile.** `node tests/kb-eval.mjs` misura 100 domande con risposta nota; la CI fallisce
se cala la quota di risposte giuste nei primi 3. Nella 3.2.0: 98% con parole tecniche, 85% sulle
domande scritte prima delle modifiche, 100% su quelle in italiano (usate per scrivere gli alias,
quindi ottimistico).

Una ricerca da terminale impiega circa 0,1 s (prima dell'indice erano 0,6–0,9 s) e circa 1 ms
dentro un processo già avviato.

## Cancelli di qualità e hook

Gli hook sono in Node puro, quindi funzionano allo stesso modo su Windows, macOS e Linux.

- **Prima di ogni richiesta** che riguarda un sito (prompt-boost): la richiesta viene scomposta in aspetti (3D, movimento, e-commerce, legale, prestazioni...) e ognuno riceve la sua nota e la sua quota di spazio, più le note scelte come farebbe
  un senior (l'argomento, il tipo di sito, una nota di giudizio senior su design, UX o ingegneria, e la
  checklist di lancio quando si costruisce o pubblica una pagina), con checklist, numeri e regole,
  mai i libri interi; più lo stato del progetto da `docs/state.md` e la skill adatta, al massimo
  circa 1.500 token. Resta zitto sulle risposte brevi
  e sulle richieste fuori tema; ogni aggiunta finisce in `.cwb/boost-log.jsonl`. Si spegne con
  `CWB_BOOST=off` o `{"promptBoost": false}`. Se serva davvero si misura in `tests/ab/`.
- **Dopo ogni modifica** a un file di interfaccia: colori e font scritti a mano che scavalcano i
  design token, e coppie testo/sfondo con contrasto insufficiente.
- **A fine turno**: testi segnaposto rimasti (`[TO PROVIDE]`, `[DA FORNIRE]`, lorem ipsum), un file
  di stato non aggiornato e un passaggio di design con Impeccable, solo se sono cambiati file di interfaccia.
- **Cancelli**: una fase non si chiude finché il suo cancello non passa. Esempi: critica al design,
  revisione all'architettura, axe e Lighthouse alla verifica, revisione di sicurezza prima della pubblicazione.
- Gli hook si spengono per progetto in `.cwb/hook.json`.

## Vetrina

Siti e interfacce progettati con il metodo del plugin.

<table>
  <tr>
    <td><img src="docs/assets/showcase-elias-monroe.jpg" alt="Sito editoriale di un autore su MacBook e iPhone"></td>
    <td><img src="docs/assets/showcase-corbel-dashboard.jpg" alt="Dashboard di vendita in App Mode su MacBook e iPhone"></td>
  </tr>
  <tr>
    <td><img src="docs/assets/showcase-clothing-rail.jpg" alt="Stendino di abiti interattivo su MacBook e iPhone"></td>
    <td><img src="docs/assets/showcase-kedhareswer.jpg" alt="Landing di una campagna di moda su MacBook e iPhone"></td>
  </tr>
  <tr>
    <td><img src="docs/assets/showcase-folio.jpg" alt="Portfolio a cartellina tattile su MacBook e iPhone"></td>
    <td><img src="docs/assets/showcase-glass-folders.jpg" alt="Interfaccia di cartelle in vetro su MacBook e iPhone"></td>
  </tr>
</table>

Progetti online: [OpenAccessMap](https://openaccessmap.onrender.com/) ·
[Cadence Coordinator](https://cadence-coordinator.onrender.com/) (hosting gratuito: il primo
caricamento può richiedere un minuto).

I mockup sono in puro HTML e CSS e si rigenerano con `python3 tools/render/render.py`. Con `--shoot`
cattura anche i siti online.

## Perché non basta un prompt?

| | Solo prompt | Una singola skill di design | **Cinematic Web Builder** |
|---|---|---|---|
| Sa a che punto è il progetto | no | no | sì: quaderno di cantiere e router |
| Copre idea → pubblicazione → manutenzione | no | in parte | sì: 6 corsie, 11 fasi |
| Critica e revisione indipendenti | no | a volte | sì: agenti a contesto pulito a ogni cancello |
| Accessibilità e sicurezza come cancelli | raramente | in parte | sì: WCAG 2.2 AA, OWASP ASVS 5.0 |
| Cita le fonti | no | no | sì: base di conoscenza consultabile |
| Spiega le scelte a chi non è del mestiere | dipende | no | sì: modalità guidata |
| Movimento cinematografico con limiti di prestazione | no | a volte | sì |

## Requisiti

- Claude Code con il supporto ai plugin.
- Node.js 20 o successivo. Python 3.10 o successivo per gli script di immagini, film e traffico.
- Facoltativi: Chrome o Chromium (foto, axe, Lighthouse), `ffmpeg` (film a scorrimento), chiavi API
  OpenAI o fal (asset generati), un account sull'hosting scelto.

## Domande frequenti

**Devo saper programmare?** No. La modalità guidata spiega ogni scelta e ti chiede solo le
decisioni. Chi è del mestiere può usare la modalità studio.

**Quali framework?** La fase `architecture` sceglie per ogni progetto: HTML semplice, Astro,
Next.js, Shopify o servizi esterni. Ogni scelta è spiegata con le alternative e registrata in un ADR.

**Costa qualcosa?** Il plugin è gratuito. L'hosting può essere gratis per la maggior parte dei siti
piccoli (la fase `deploy` mostra il calcolo). Immagini e film generati li paghi tu, e gli script
mostrano sempre un preventivo prima di spendere.

**Funziona in italiano?** Sì. Le skill sono scritte in inglese e rispondono nella tua lingua. Il
router riconosce anche le frasi in italiano.

**Posso usarlo su un sito esistente?** Sì: `audit-site`, `redesign-site`, `change-site` e
`maintain-site` partono da un URL o da una cartella.

**Usavo la v2 (skill con nomi italiani).** Leggi [docs/MIGRATION-v3.md](docs/MIGRATION-v3.md). Le
cartelle dei vecchi progetti (`docs/stato.md`, `sito/`, `asset/`) funzionano ancora.

## Contribuire

Issue e pull request sono benvenute. Prima di aprire una PR esegui i test del plugin:

```bash
node tests/validate-plugin.mjs
node --test "tests/*.test.mjs"
```

Leggi [CONTRIBUTING.md](CONTRIBUTING.md) per come si scrivono skill, agenti e schede di conoscenza.

## Crediti e licenze

- **Cinematic Web Builder** © 2026 Matteo Cesandri, [MIT](LICENSE).
- **[Cinematic UI](https://github.com/akseolabs-seo/cinematic-ui)** di akseolabs-seo, MIT, integrato in `skills/cinematic-ui/`.
- **[Impeccable](https://github.com/pbakaus/impeccable)** di Paul Bakaus, Apache 2.0, incluso senza modifiche.
- **[web-designer-plugin](https://github.com/MickeyAlton33/web-designer-plugin)** di Mickey Alton, MIT: pattern di 3D in CSS adattati (riscritti, con correzioni di accessibilità) in `knowledge/topics/3d/when-to-use-3d.md`.
- Contenuti **[web.dev Learn](https://web.dev/learn)**, CC BY 3.0; **[OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/)** e **[OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/)**, CC BY-SA 4.0.
  Ogni cartella in `knowledge/open/` ha un `LICENSE-NOTE.md`.

Dettagli in [NOTICE](NOTICE).

<p align="center"><br><b>Hai costruito qualcosa con il plugin?</b> Apri una issue con il link: i siti migliori entrano nella vetrina.<br>
Se il plugin ti è stato utile, <a href="https://github.com/mchartt/cinematic-web-builder/stargazers"><b>⭐ lasciami una stella</b></a>: aiuta la prossima persona a trovarlo.</p>
