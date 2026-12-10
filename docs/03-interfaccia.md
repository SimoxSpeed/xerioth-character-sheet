# 03 — Interfaccia

Lingua: italiano. Pensata per il **tavolo da gioco**: portatile e telefono hanno la stessa importanza (navigazione in basso su telefono). Tema chiaro di default, tema scuro dalle Impostazioni. Stili scritti in **LESS**.

---

## Pagine

| Percorso | Pagina | Chi |
|---|---|---|
| `/accesso` | Accedi con Google, oppure email + password; cambio tema in alto a destra; link "Privacy" in fondo | tutti |
| `/privacy` | Privacy policy (richiesta da Google per pubblicare l'accesso con Google) | tutti, anche senza accesso |
| `/` | **Le mie campagne e i miei personaggi**: una sezione per ogni campagna, con il proprio ruolo e "Nuovo personaggio" (più personaggi per campagna); il Master vede tutti i personaggi della sua campagna. Pulsante **"Nuova campagna"**. Sotto, le **richieste di ingresso in attesa** (nome della campagna, "In attesa") | tutti |
| `/campagne/nuova` | **Nuova campagna**: nome e descrizione; chi la crea ne diventa Master e va al pannello Master per invitare gli altri | tutti |
| `/invito/:id` | **Invito**: nome della campagna e pulsante "Chiedi di entrare". Se c'è già una richiesta: "In attesa" o "Richiesta rifiutata"; se si è già membri: link alla home; se l'invito non vale più: "Invito scaduto" / "Invito revocato" / "Invito già usato". Senza accesso passa da `/accesso` e torna qui | tutti |
| `/personaggi/:id` | **Scheda personaggio** | proprietario, Master |
| `/campagne/:id/master` | **Pannello Master** (Fase 2) | Master |
| `/impostazioni` | **Impostazioni** dell'utente: tema, caratteri, stile della quantità nell'inventario (vedi "Impostazioni") | tutti |
| `/compendio` | Allineamenti, divinità, razze, classi, catalogo capacità e requisiti, armi e armature (cataloghi del database, sola lettura) | tutti |
| `/mondo/...` | Pagine informative a moduli (Fase 3), es. `/mondo/pantheon`, `/mondo/png/sereena` | in base alla visibilità |
| `/campagne/:id/nuovo-personaggio` | **Creazione personaggio** a passi (vedi sotto) | membri della campagna |

**Caricamenti**: ogni attesa mostra il **loader**, mai una scritta: la "X" di Xerioth (carattere del titolo, oro) e sotto la barra degli avanzamenti con un tratto che scorre avanti e indietro (fermo al centro col movimento ridotto). Compare subito. Quando si aspetta una pagina intera (avvio dell'app, accesso, home con campagne e personaggi, scheda, invito, pannello Master) sta al **centro dello schermo visibile**, su telefono come su desktop; quando si aspetta una sola card (sezioni del pannello Master, membri e inviti della campagna, tiri) sta al centro della card. Tutti i loader scorrono allo stesso passo: due insieme coincidono.

**Conferme**: sempre nella finestra dell'app (`useConfirm`, `src/components/confirm.ts`), mai `window.confirm`. Titolo = la domanda; a destra il pulsante che lascia le cose come sono (con il focus) e quello rosso del gesto. Esc, ✕ e clic fuori valgono come il primo.
- **Eliminazioni** (oggetto, categoria, capacità, potere, voce di diario, membro della campagna, invito): la domanda di sempre ("Rimuovere "Spada"?") · Annulla / **Elimina**, **Rimuovi** o **Revoca**.
- **Modifiche non salvate**: "Scartare le modifiche?" · Torna a modificare / **Scarta**. Solo se qualcosa è cambiato da quando il modulo si è aperto. Vale per le finestre Oggetto, Categoria, Potere, Voce di diario e Capacità personalizzata, nuova o in modifica (Annulla, ✕, Esc, clic fuori; la personalizzata resta scritta anche passando a "Dal catalogo") e per le pagine Nuovo personaggio, Nuova campagna e Impostazioni.
- **Motivazione del Master**: annullarla fa perdere la modifica, quindi chiede sempre "Scartare la modifica?" · Torna alla motivazione / **Scarta**.
- **Lasciare la pagina** con un modulo non salvato aperto (link dell'app, "indietro" del browser): stessa conferma; **Scarta** fa la navigazione richiesta. Le linguette della scheda non chiedono niente (non cambiano pagina).
- **Ricaricare o chiudere la scheda del browser** con un modulo non salvato aperto: l'avviso del browser, l'unico possibile lì.
- Non chiedono conferma: le domande al Master, i campi "quanto" (PF, contatori, avanzamento) e i numeri in linea.

---

## Creazione personaggio

Tre passi, con i testi del manuale che compaiono **quando si seleziona** qualcosa. In alto i passi numerati (**1 Chi sei · 2 Classe · 3 Caratteristiche**), cliccabili per tornare indietro. In fondo **Indietro / Avanti**; all'ultimo passo **Crea personaggio**. **Avanti** si attiva quando il passo è completo. Le scelte restano tornando indietro. **Annulla** (al primo passo), "Torna ai personaggi" e gli altri modi di lasciare la pagina chiedono conferma se la bozza è cambiata, a ogni passo (vedi "Conferme").

Le scelte sono **riquadri** (non menù a tendina) con nome e motto; quello selezionato si evidenzia e il suo testo si apre in un **pannello di dettaglio**: a destra su schermo largo, sotto il riquadro su telefono. Nessun testo di aiuto oltre a quello del manuale.

### 1. Chi sei

- **Nome** (obbligatorio).
- **Razza** (obbligatoria): riquadri raggruppati come nel manuale (Umani, Elfi, Altre razze, Razze ibride). Il dettaglio mostra aspetto, taglia e longevità, allineamento tipico, società e carattere, tratti speciali; per gli elfi anche l'introduzione comune. Se la razza ha un coefficiente PF, il dettaglio lo mostra ("PF × 7").
- **Aspetto**: età, altezza (cm), peso (kg), occhi, pelle, capelli. Tutti facoltativi.
- **Allineamento** (facoltativo): griglia 3 × 3 (Legale / Neutrale / Caotico × Buono / Neutrale / Malvagio) con sigla e nome. Il dettaglio mostra archetipo, descrizione ed esempio.

### 2. Classe

- **Classe** (almeno una): riquadri raggruppati in *Scuole di magia* e *Sacerdoti*. Il dettaglio mostra motto, frase introduttiva, risorsa e le sezioni della tab del manuale (Descrizione generale, Ruolo nel gioco, Capacità collegate, Esempi…).
- **Elementalista** → si sceglie l'**elemento** (Aria, Acqua, Fuoco, Terra, Puro): natura, esempi di incantesimi, creature affini, opposto, divinità.
- **Sacerdote** → si sceglie la **divinità** (13): motto, dominio, la divinità, arma divina, esterni, esempi di miracoli. Sotto, **Patrono** facoltativo (es. "Vortex").
- **Aggiungi classe** per un personaggio con più classi (es. Mentalista + …).
- **Carriera** (facoltativa): Assassino, Ladro, Alchimista, con il loro dettaglio (gilda, capacità utili…).

### 3. Caratteristiche

- Le 6 caratteristiche con **− / +** e valore modificabile, partenza 10, modificatore accanto.
- **Livello** del personaggio (partenza 1).
- Riepilogo a vista: **PF massimi** calcolati (Costituzione + modificatore) × coefficiente della razza, oppure "—" se la razza non ha coefficiente; le risorse che avrà la scheda (Spirito, Mana, Mente, Anima) secondo le classi scelte.
- **Crea personaggio** porta alla scheda.

---

## Scheda personaggio

Due principi (revamp del 15/11/2026):
1. **Immediatezza**: tutti i valori sono **a vista**, nel posto dove un giocatore esperto se li aspetta (come sulla scheda cartacea). Niente valori nascosti dietro un tocco: si espande solo il **testo** (descrizioni, requisiti).
2. **Rustica e vivace**: pergamena con grana (tema chiaro) o cuoio a lume di candela (tema scuro), riquadri con **borchie agli angoli**, didascalie **a nastro**, un **colore per ogni risorsa** (PF rosso, Spirito azzurro, Mana blu, Follia viola, Fato verde, Oro dorato, Esperienza ambra), dado animato, lampo rosso/verde su danno e cura.

La scheda occupa **tutta la pagina**, senza link "indietro" (si torna con il logo Xerioth). Mixin in `tokens.less`: `.sheet-box()`, `.sheet-caption()`, `.rollable()`.

```
┌ Intestazione ─────────────────────────────────────────────────────────────┐
│ (O) OMNIA TENEM                                │ PF 154/198 │Spirito│Follia│
│     Classe ◆ Razza ◆ Allineamento              │ ▓▓▓▓▓▓░░░  │125/600│ 16 ±│
│     Età 26 · Altezza 175 cm · Peso 75 · Occhi… │ Danni Temp │ Fato  │ Oro  │
│     [Liv. 23 ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ XP 6.858 / 3.000]│  Bonus     │  5 ±  │262.609│
└───────────────────────────────────────────────────────────────────────────┘
┌ Caratteristiche ┐  ┌ Capacità │ Miracoli │ Inventario │ Diario │ Allen. │ Domande │ Tiri ┐
│ Abilità 15 (+1) │  │ Cerca…  [Tutte][ABI][COS]…                                       │
│ ▓░░ 13/605   ⚀ │  │ ABILITÀ                                              15 (+1)    │
│ …               │  │ Spada (armi medie)               1   ▓░░ 7/100        ⚀  ›     │
├ Equipaggiato ───┤  │ …                                                               │
├ A portata di m. ┤  └─────────────────────────────────────────────────────────────────┘
└─────────────────┘                                                         (dado) ← tiro libero
```

- **La pagina non scorre mai**: la scheda occupa esattamente lo schermo (`100dvh`), e nemmeno il `body` va oltre: sul telefono, trascinando sulle parti ferme (barra in basso, fascia in alto), la pagina non scorre né rimbalza (`overscroll-behavior: none`) e la barra dell'indirizzo del browser resta. Intestazione e linguette restano fisse; scorrono solo le colonne, ognuna per conto suo (caratteristiche, pannello della linguetta, colonna destra). Nel riquadro delle linguette la cornice (filetto e borchie) sta sopra il contenuto che scorre: le righe spariscono sotto la cornice. La barra di scorrimento si appoggia al filetto.
- **Linguette che non ci stanno** (desktop/tablet stretto): scorrono in orizzontale, senza barra di scorrimento. Il lato dove sono tagliate sfuma e ha una freccia tonda che le fa scorrere (cerchio del colore della cornice; cerchio e freccia accent al passaggio del mouse). Frecce e sfumatura compaiono e spariscono in dissolvenza; col clic che porta in fondo la freccia di quel lato sparisce subito, senza aspettare la fine dello scorrimento. Quando ci stanno tutte non c'è né sfumatura né freccia.
- **Linguette preparate in anticipo**: aprendo la scheda arriva prima la linguetta su cui si atterra; tutte le altre (Poteri: ogni tipo) React le prepara subito dopo, nascoste e a bassa priorità (`<Activity>`), e la scheda ne scarica i dati (diario, tiri del personaggio e del gruppo). Restano nella pagina col loro stato: si aprono subito e tornandoci sono com'erano (scorrimento, ricerca, filtri, righe aperte); Poteri riapre l'ultimo tipo scelto. Un altro personaggio riparte da capo.
- **Cambiare linguetta**: la linguetta si accende subito. Se non è ancora pronta (clic durante la preparazione, dati non ancora arrivati) compare subito la parte fissa (ricerca, filtri, pulsanti, titoli delle card, riepilogo e intestazione della tabella di Allenamenti, etichette laterali dell'Inventario, Tiro libero) e al posto di ciò che si calcola (le liste) o si scarica (diario, domande, modifiche del Master, tiri) c'è il **loader** (vedi "Caricamenti" sopra), al centro dello schermo. Dove il centro dello schermo è occupato da una parte fissa (Tiri) il loader sta al centro della card che aspetta i dati.
- **Intestazione** (desktop): targhetta (ritratto, che al clic apre la finestra **Ritratto** con l'anteprima grande, il link dell'immagine e Rimuovi; nome, classe ◆ razza ◆ allineamento, aspetto su una riga, barra **livello + esperienza**: simbolo, "Liv. 23", barra, "XP" e punti attuali / necessari; quando si può salire di livello la barra è verde e frizzante, con bollicine che salgono e svaniscono, come sul telefono) e, accanto, i parametri vitali **su una fila**: **PF** più largo con danni/temporanei/bonus a vista, risorse di classe con barra, **Follia** e **Fato** con −/+ sempre visibili, **oro**. Sotto i 1300 px i parametri vitali vanno sotto la targhetta, sempre su una fila.
- **Colonna sinistra** (≥ 1100 px): Caratteristiche — nome con avanzamento sottile sotto, a destra **Val 15 · Mod +1** (etichetta accanto al numero, niente ovali); sotto, Equipaggiato e A portata di mano.
- **Schermi larghi** (≥ 1600 px): terza colonna a destra con Equipaggiato e A portata di mano. Quando il pannello è largo (≥ 880 px) i gruppi di capacità si dispongono su due colonne.
- **Area principale** a linguette, in ordine di uso: Capacità, Poteri (una linguetta; se ci sono più tipi di potere, scelta in cima), Inventario, Diario, Allenamenti, Domande, Tiri.
- **Sotto i 1100 px** (senza colonna laterale) le caratteristiche stanno nell'intestazione, in **pillole**: una riga di sei sotto i parametri vitali, larga quanto l'intestazione (sul telefono nella fascia, sotto i chip). Mai dentro Capacità. Ogni pillola ha sigla e valore ("ABI 15"), il modificatore in una pastiglia d'oro sull'angolo in alto a destra e, sull'angolo opposto, i segni delle domande e delle modifiche del Master. Il tocco apre il popup **Dettaglio caratteristica**, con ciò che ha la sua riga nella colonna laterale: la riga ingrandita in un riquadro (nome a sinistra col segno delle modifiche del Master, Val modificabile e Mod a destra, sotto l'avanzamento a tutta larghezza), poi **Tira il d20** al centro in basso e la domanda al Master all'estrema destra; sotto, come nel pannello del tiro, dado fisico e "Nascosto" (col dado fisico scritto il pulsante diventa Registra). Il pulsante **tira subito**: al posto del popup si apre il pannello del tiro col d20 che rotola, e la **freccia indietro** a sinistra del titolo riporta al popup. Pulsante e opzioni non ci sono sulla scheda di un altro. Accanto al nome niente segnale della domanda: lo dà il colore del pulsante. Equipaggiato e A portata di mano sotto i 1100 px non ci sono.
- **Telefono** (≤ 720 px): in alto una **fascia fissa** con ritratto, nome e sotto il livello per intero (simbolo, "Liv. 23", barra, "XP" e punti attuali / necessari; quando si può salire di livello la barra è verde e frizzante, con bollicine che salgono e svaniscono, senza badge), sotto una linea leggera una riga di pillole (PF attuali, risorse, Follia, Fato e Oro; il massimo e i temporanei dei PF nella loro finestra), e le pillole delle caratteristiche. Un tocco sul nome o sul livello apre il **drawer del personaggio**, che sale dal basso come le altre finestre ma occupa tutto lo schermo (titolo **Dettaglio personaggio**): ritratto grande accanto al nome e sotto il campo **Link all'immagine del personaggio**, poi classe, razza e allineamento (etichetta a sinistra, valore a destra; razza e allineamento come select con ricerca), l'aspetto (un po' più grande che sul PC) e, sotto una linea, **Livello ed esperienza**: il contenuto della sua finestra in versione compatta (− Liv. 23 + a sinistra e "XP 6858 / 3000" a destra sulla stessa riga, barra, Togli / Aggiungi), senza focus automatico sul campo dei punti. Tutto si modifica lì, tranne la classe. In basso la **barra delle linguette** — Capacità, Poteri, **dado** (sporge al centro), Inventario, Altro (Diario, Allenamenti, Domande, Tiri); senza Poteri il Diario passa nella barra, così il dado resta al centro. In mezzo scorre la sezione. L'intestazione dell'app (Xerioth, Impostazioni, nome dell'utente, Esci) sulla scheda non c'è: le sue voci sono in fondo ad "Altro", sotto una linea, col nome dell'utente sopra Impostazioni, Torna alle campagne ed Esci. Le altre pagine tengono l'intestazione anche su telefono. Le finestre salgono dal basso.

### Sempre modificabile (niente modalità Modifica)
La scheda è **sempre modificabile**, come una scheda di carta con la matita in mano. Non esiste un pulsante "Modifica".
- **Tiro**: il **dado** nella riga di una capacità, di un potere o di un oggetto apre il **pannello del tiro**, subito e senza tirare: il tiro lo fa l'utente dal pannello (Tira il d20, dado fisico, tiro nascosto). Le caratteristiche non hanno dettaglio: lì il pannello si apre col clic sulla riga (sotto i 1100 px il tiro parte dal popup Dettaglio caratteristica, che tira subito). Da tastiera **Spazio** sulla riga. Niente doppio clic, uguale su telefono.
- **Righe delle liste** (Capacità, Poteri, Inventario): clic in un punto qualsiasi della riga = **dettaglio**, subito; da tastiera **Invio**. Il menu **"⋯"** in fondo alla riga (anche col **clic destro** e con la **pressione lunga** su telefono) ha tutte le azioni dell'elemento; il tiro no, ha il suo dado. La riga si evidenzia sotto il mouse, col focus da tastiera dentro o col suo menu aperto, non dopo un clic del mouse (si spegne quando il mouse se ne va); sfondo, binario della barra di avanzamento (più scuro, se no sparirebbe nell'evidenziazione) e freccia sfumano insieme in 0,3 s. La freccia del dettaglio è cliccabile per tutta l'altezza della riga, ma al passaggio si accende solo un quadrato come quello del "⋯" (sui telefoni no).
- **Solo sui propri personaggi**: sulla scheda di un giocatore il Master **non tira**. Niente dado nelle righe (il posto resta vuoto), le caratteristiche non si evidenziano al passaggio, il dado flottante non c'è e la linguetta Tiri mostra solo lo storico. Il clic sui numeri per modificarli, il dettaglio e il menu "⋯" restano.
- **Numeri** (valore della caratteristica, livello, riuscita per il Master, aspetto): un clic sul numero lo modifica (al passaggio cursore di testo e bordo tratteggiato nel colore della cornice, visibile anche sulla riga evidenziata; i trattini indicano sempre ciò che si modifica con un clic); il clic sul resto della riga, barra di avanzamento compresa, apre il dettaglio (o, per le caratteristiche, il pannello del tiro).
- **Ritratto**: solo il **link** di un'immagine che sta altrove; le immagini non si caricano. Il link si salva all'uscita dal campo o con Invio, vuoto toglie il ritratto.
- **Nome, razza, allineamento**: si modificano con un clic, come l'aspetto. Il nome è un campo di testo in linea (vuoto non si salva); razza e allineamento sono una **select con ricerca** in linea, che sembra testo con una piccola freccia (trattini al passaggio). Le razze sono raggruppate per famiglia come nella creazione; l'allineamento ha **Nessuno** in fondo, perché è facoltativo. La **classe** per ora non si modifica: cambiarla tocca le risorse (Spirito, Mana…), da decidere più avanti.
- **Campo in modifica**: grande quanto il numero, stesso carattere; niente riquadro, solo una **sottolineatura "a matita"** e un velo di colore. Lo stesso vale per il campo "quanti punti", compatto e in riga (− + ✕ senza bordi).
- **Avanzamento**: un clic sui punti ("7 / 100") apre il campo per aggiungere o togliere punti; al passaggio, come i numeri, cursore di testo e trattini.
- **Controlli dell'elemento** (MAX, caratteristica usata nei tiri, acquisizione, modifica completa, elimina, domanda al Master): nel menu **"⋯"** e, in parte, nel **dettaglio** che si apre con la freccia a destra o col clic sulla riga, per tenere pulite le righe.
- **Campi disabilitati** nelle finestre: a vista ma spenti (testo tenue, niente sfondo, cursore "non consentito").
- **Pulsanti disabilitati**: perdono colore e sfondo, con testo tenue e bordo neutro (i ghost senza bordo).
- **Barre di scorrimento** (`.scrollbar()` in `src/styles/tokens.less`): senza frecce, attaccate al bordo del contenitore (coprono il filo interno dei riquadri). In Chrome, Edge e Safari, larghe 10px, il cursore è un **rotolo di pergamena con le punte tornite** (disco, anello, bulbo e pallina), disegnato piatto: tre toni a bordi netti, punte del colore della cornice, rotolo color pergamena; mai più corto delle due punte. I disegni li ricava `.scrollbar-theme()` dai colori di ogni tema (variabili `--scrollbar-thumb` e `--scrollbar-thumb-hover`). In Firefox una barra piena del colore della cornice. Tra i gruppi e la barra ci sono 16px in tutte le linguette (Inventario compreso). I gruppi (Capacità, Inventario) non hanno ombra esterna: intorno a loro lo sfondo è uniforme. Nel riquadro delle linguette la barra si ferma sopra la borchia in basso a destra (solo Chrome, Edge e Safari). Al passaggio più chiare, e così restano mentre si trascinano. Firefox gestisce da sé forma e passaggio: si sceglie solo colore e larghezza. Sul telefono quelle del sistema.
- **Tocco sui telefoni**: niente alone blu del browser su nessun elemento; lo stato lo mostrano già la pressione e il focus da tastiera.
- **Invio sulla tastiera del telefono** (`src/lib/touchEnterKey.ts`, solo dispositivi a tocco): in un modulo con un altro campo di testo dopo, Invio ("Avanti") passa a quello; altrimenti (campi della scheda, ultimo o unico campo di un modulo) Invio ("Fatto") fa ciò che fa sul computer (conferma, salva, applica) e il campo perde il focus, così la tastiera si chiude. Non passa mai a un campo fuori dal modulo.
- **Elemento aperto**: la riga resta **identica e al suo posto**; sotto, il dettaglio (riquadro con bordo a sinistra) **scende** con un'animazione di 0,16 s in ease-out marcato e risale quando si chiude, spingendo giù la lista in modo graduale (componente `Collapse` in `src/components/`). Con il movimento ridotto del sistema si apre e si chiude di colpo. Vale per capacità, poteri e oggetti.
- **Finestre**: titolo a sinistra, con un eventuale sottotitolo più piccolo e tenue sotto; **✕** in alto a destra, sulla riga del titolo, sempre nel suo riquadro (bordo e sfondo leggero), non solo al passaggio del mouse. Finestre e menu a tendina hanno un bordo spesso 2px, del colore del filo interno dei riquadri della scheda (`--frame-soft`).
- Sempre a portata: PF, risorse, Follia, Fato, oro, esperienza, quantità, cariche, "Usa", "Equipaggia", e **Aggiungi** in ogni sezione.

**Pulsanti**: il pulsante principale (`.btn--primary`) ha bordo e testo nel colore d'accento su sfondo tenue e si riempie solo al passaggio. Fa eccezione il **salvataggio** (`.btn--save`: Salva, Aggiungi e Crea che salvano un modulo, Salva ed esci), pieno nel colore d'accento in entrambi i temi, che al passaggio prende l'accento più intenso. Niente gradienti né ombre interne. Nelle barre delle sezioni ha la forma a pillola come gli altri controlli (filtri, Raggruppa).

**Passaggio del mouse**: sfondi, bordi, comparse e piccoli movimenti cambiano con una transizione di 0,3 s, la stessa in tutta l'app (`@hover-time` in `src/styles/tokens.less`). Il colore del testo e delle icone cambia subito, senza sfumare: a metà sfumatura testo e sfondo si confonderebbero. La pressione (pulsante che scende di un pixel) resta immediata.

### Parametri vitali
- Tocco su PF, risorsa, oro o barra del livello → finestra con il valore grande e un campo **quantità** con due pulsanti grandi: **Danno / Cura** per i PF, **Togli / Aggiungi** per il resto. Invio = pulsante di destra. Il numero grande resta modificabile direttamente.
- PF: i danni consumano prima i temporanei; nella finestra si correggono anche danni, temporanei e bonus. I PF scritti a mano nel numero grande valgono come danno o cura della differenza (stesse regole, stesso avviso con Annulla).
- Danno e cura fanno lampeggiare il numero dei PF (scossa rossa per il danno, battito verde per la cura) sia nell'intestazione sia nella finestra.
- Livello: −/+ nella finestra dell'esperienza.
- **Annulla al posto delle conferme**: ogni cambio mostra un avviso in basso (es. "PF 154 → 147") con **Annulla** per 5 secondi.

**Icone**: solo icone vere (lucide-react, elenco in `src/components/icons.ts`), mai emoji. Ogni campo principale dell'intestazione ha la sua icona (livello, PE, PF, risorse, Follia, Fato, monete d'oro).

**Avanzamento**: ogni barra (caratteristiche, capacità, poteri, allenamenti) ha il pulsante **−/+** per togliere o aggiungere punti; il valore resta anche modificabile direttamente. Ovunque il **−** sta a sinistra e il **+** a destra.

**Caratteri**: si scelgono nelle **Impostazioni**. Coppie titoli / testo (`src/styles/fonts.ts`): **Manuale** (Alegreya SC / Alegreya Sans, predefinito), Classico (Cinzel / Inter), Pergamena (Cormorant SC / EB Garamond), Grimorio (Uncial Antiqua / Spectral), Nitido (Marcellus SC / Source Sans 3). I numeri sono sempre allineati.

### 2. Capacità
```
Cerca…  [Tutte][ABI][COS][INT][RIF][FRE][FAS]  [+ Aggiungi]                          ← fisso
╭[Bullseye] ABILITÀ 16 +2 ╮─ [+ Aggiungi][⇅] ┐  ╭[Brain] INTELLIGENZA 13 +1 ╮ [+ Aggiungi][⇅] ┐
│ Scassinare …                           │  │ Cartografia / Geografia …               │
└────────────────────────────────────────┘  └─────────────────────────────────────────┘
  … (scorre solo questa parte)
```
**Barra** (ricerca, filtri, Aggiungi) sempre in vista in alto, come nell'Inventario: non è "sticky", scorre solo la lista sotto.

**Gruppi**: uno per **caratteristica**, sempre a sezioni (non c'è più un elenco unico). Ogni gruppo è un riquadro come nell'Inventario, con l'etichetta a nastro: **icona**, nome della caratteristica, **valore** e **modificatore** (es. "ABILITÀ 16 +2"); a destra **Aggiungi** e il tastino dell'**ordinamento**.
- **Icone** (`ATTRIBUTE_ICONS` in `src/components/icons.ts`, disegni in `AttributeIcons.tsx`), da [game-icons.net](https://game-icons.net) con licenza CC BY 3.0: Abilità = Bullseye (Skoll), Costituzione = Biceps (Delapouite), Intelligenza = Brain, Riflessi = Sprint, Freddezza = Meditation, Fascino = Rose (Lorc). Sono icone piene, non a contorno come quelle di lucide. Gli autori sono citati nelle Impostazioni (Crediti).
- **Due colonne** bilanciate quando il pannello è largo (≥ 880px), una sola altrimenti e su telefono.
- **Nastro fisso**: scorrendo, la cima del riquadro col nastro resta in alto nella sua colonna finché il gruppo è in vista, come nell'Inventario (stessi mixin `.group-box*()` in `tokens.less`).
- **Aggiungi** del nastro (su telefono solo il "+", come nell'Inventario) apre "Aggiungi capacità" col catalogo già filtrato su quella caratteristica (il filtro si cambia) e, in "Personalizzata", quella caratteristica già scelta. L'**Aggiungi** della barra in alto resta, senza filtro.
- **Ordinamento** del gruppo: il tastino tondo accanto ad Aggiungi (con l'icona del criterio attivo, il criterio nel tooltip) apre lo stesso menu dell'ordinamento dei Poteri, con **Personalizzato**, **Alfabetico**, **Livello**: verso tra parentesi sulla riga attiva ("Livello (Decrescente)"), cliccarla lo inverte, un altro criterio parte crescente; stesse icone. Ogni gruppo ha il suo, **salvato col personaggio** (lo vede anche il Master; non è una modifica da segnalare).
  - **Personalizzato** (predefinito): l'ordine salvato delle capacità del gruppo, oggi quello dei fogli Google, le nuove in fondo. Alfabetico e Livello sono solo viste: tornando a Personalizzato l'ordine è quello di prima.
  - Si ordina **come Google Fogli**, come nei Poteri: il livello NA è un testo (dopo i numeri in crescente, prima in decrescente); a parità resta l'ordine personalizzato.
- I gruppi **vuoti** si vedono comunque, con "—" e il loro Aggiungi; con del testo nella ricerca spariscono i gruppi senza risultati ("Nessun risultato." se non resta niente).
- **Filtro rapido** per caratteristica (Tutte, ABI, COS…): mostra solo quel gruppo. **Ricerca** per nome. Niente somma e niente stima dei giorni (stanno in *Allenamenti*).

**Gerarchia della riga** (in Gioco): devono saltare all'occhio solo **nome** e **livello**. Meno tabelle possibile: ogni numero ha la sua etichetta piccola **sopra**, non intestazioni di colonna.
```
Spada (armi medie)                    LIV
▬▬───────────────────── 7 / 100        1   [dado] ⋯

Destrezza                             LIV
[MAX]                                  4   [dado] ⋯
```
- Nome a sinistra (a capo solo tra parole, mai tagliato); a destra **Liv** sopra e livello grande sotto, centrati (NA tenue).
- Avanzamento: linea sottile sotto il nome con i punti piccoli; al MAX la scritta **MAX** prende il posto della barra, nello stesso spazio: la riga non cambia altezza e non si sposta niente.
- In fondo a destra, come nell'Inventario, **dado** (pannello del tiro) e **"⋯"**, sempre visibili, in posti fissi. Freccia della descrizione tenue, piena al passaggio.
- Separatori leggeri tra le righe; la riga sotto il mouse si evidenzia, come nell'Inventario.
- Clic sulla riga o freccia a destra: descrizione e controlli. **Niente requisiti**: la capacità è già posseduta (i requisiti si vedono solo nel catalogo, quando la si aggiunge).
- **Aggiungi** (sempre visibile nella barra in alto): dal catalogo (filtrabile, con requisiti soddisfatti/mancanti) oppure capacità personalizzata (nome, caratteristica, livello, descrizione).
- Clic sul livello per cambiarlo, sui punti per aggiungere/togliere.
- Dettaglio, come nell'Inventario: descrizione; in fondo "Max N" (o "Personalizzata") e, a destra, solo icone: domanda al Master, **Modifica** (oro d'accento, solo per le personalizzate), **Elimina** (rosso, con conferma).
- Menu **"⋯"**: **Segna come MAX** / **Togli MAX**, **Modifica** (solo per le personalizzate), Domanda al Master, **Elimina** (in rosso, con conferma).
- **Modifica** (finestra, solo capacità personalizzate): nome, caratteristica usata nei tiri, descrizione; la caratteristica si cambia solo qui. Le capacità del **catalogo non si modificano**: nome, descrizione e caratteristica sono quelli del manuale.

### 3. Poteri (Miracoli / Incantesimi / Poteri mentali)
- Una linguetta sola; con più tipi di potere si sceglie il tipo in cima. Due classi dello stesso tipo condividono la sezione.
- La scelta del tipo e la **barra** (ricerca, ordinamento, Lancio Rapido, Aggiungi) restano sempre in vista in alto, come nell'Inventario: scorre solo l'elenco sotto.
- Ogni potere è una **riga** (stessa gerarchia delle capacità): nome intero in evidenza (badge "Speciale" / "Vortex"); sotto, la linea dell'avanzamento (al MAX la scritta **MAX** al suo posto, nello stesso spazio, come nelle capacità); a destra **tre blocchi** in riquadri, sempre a vista:
  ```
  Fulmine Sacro     ╭─────╮╭────────────╮╭──────────────────────╮
  ▬▬▬──── 7 / 100   │ LIV ││COSTO LANCIO││RAGGIO  AREA   DURATA │
                    │  4  ││ 15     3   ││  9m     3m    1 min  │
                    ╰─────╯╰────────────╯╰──────────────────────╯
  ```
  - **Tiro** (solo Liv): evidenziato, sfondo d'accento, livello grande. La riuscita non sta nella riga: è nel pannello del tiro e nel dettaglio.
  - **Lancio** (Costo, Lancio) ed **Effetto** (Raggio, Area, Durata): tenui, valori più piccoli. Valore vuoto = "—" tenue; raggio e area uguali = un solo valore **Raggio/Area** su due colonne.
  - Etichetta piccola sopra (11px, niente icone), valore sotto, centrati; colonne a larghezza fissa, incolonnate tra le righe; testi lunghi coi puntini (intero nel tooltip).
  - Come nelle capacità, in fondo a destra **dado** (pannello del tiro; non c'è per i poteri senza livello) e **"⋯"**, sempre visibili. Se il pannello è stretto (< 820px) i blocchi vanno sotto il nome, a capo se serve, e dado e "⋯" restano accanto al nome.
- La riga sotto il mouse si evidenzia, come nell'Inventario.
- Clic sul livello per cambiarlo, sui punti per aggiungere/togliere.
- Dettaglio (clic sulla riga o freccia a destra), come nell'Inventario: descrizione; in fondo **acquisizione** (modificabile), **Riuscita** (dado da fare e totale da fare, in sola lettura, "—" se non fissata) e, a destra, solo icone: domanda al Master, **Modifica** (oro d'accento, la finestra del potere), **Elimina** (rosso, con conferma).
- Menu **"⋯"**: **Segna come MAX** / **Togli MAX**, **Modifica** (la finestra del potere), Domanda al Master, **Elimina** (in rosso, con conferma).
- **Riuscita**: il totale fissato (es. 43) e il **dado da fare** adesso (riuscita meno caratteristica, modificatore e livello attuali; doc 01), in sola lettura nel pannello del tiro e nel dettaglio. Il Master la fissa dalla **modifica del potere**: sceglie il **Dado riuscita** e accanto vede la **Riuscita** che ne risulta; al salvataggio si salva quel totale. A livello 0 il dado è bloccato a 20.
- **Lancio Rapido**: interruttore nella barra in alto (solo se il personaggio ha la capacità); acceso, costo e tempo mostrati sono quelli modificati.
- **Ordinamento**: pulsante nella barra in alto, accanto alla ricerca, con l'icona e il criterio attivo col verso tra parentesi ("Livello (Decrescente)").
  - Menu con una riga per criterio: **Personalizzato**, poi **Alfabetico**, **Livello**, **Costo**, **Lancio**. La riga attiva è in oro, col verso tra parentesi, **(Crescente)** o **(Decrescente)**; cliccarla inverte il verso. Un altro criterio parte crescente.
  - Icone: ⇅ per Personalizzato, lettere per Alfabetico, barre per gli altri, nel pulsante e sulla riga attiva. Crescente: freccia in su, A-Z, barre da strette a larghe; decrescente: freccia in giù, Z-A, barre da larghe a strette.
  - **Personalizzato** (predefinito): l'ordine salvato dei poteri, oggi quello dei fogli Google, i nuovi in fondo. Non ha verso.
  - Si ordina **come Google Fogli** sui valori mostrati nella riga (con Lancio Rapido acceso quelli modificati): crescente, prima i numeri e poi i testi in ordine alfabetico ("100 / ora", "ND", "Tarooth"…); decrescente, prima i testi dalla Z alla A e poi i numeri; i valori vuoti sempre in fondo. Il livello NA è un testo, come nella scheda. A parità resta l'ordine personalizzato.
  - Ogni sezione (Miracoli, Incantesimi, Poteri mentali) ha il suo, **salvato col personaggio**: lo vede anche il Master e non è una modifica da segnalare.
- Classi con Mana, Punti Mente o Anima: sotto **Costo** c'è direttamente il **costo della tabella A108**. Le altre (es. Sacerdoti) vedono il costo scritto, anche "ND". Nessuna etichetta "da tabella".

### 3b. Allenamenti
- **Sbloccabili** in cima, solo quando c'è qualcosa da sbloccare: le capacità di supporto che il personaggio può segnare a livello 1. Non sta altrove. In quel caso sulla linguetta Allenamenti c'è un **pallino verde** (su telefono anche su "Altro", che la contiene).
- Punti al giorno per discipline mentali e fisiche (base, capacità di supporto, booster).
- Elenco di capacità e poteri allenabili: **maestro** (solo qui), punti/giorno, avanzamento con +/− (proposta: i punti di un giorno), punti mancanti e giorni stimati.

### 4. Inventario
```
┌ Cerca…  [Tutto][In uso][Equipaggiamento][Consumabili][Varie][Collane] ─────────┐  ← fisso
│ ╭[Swords] EQUIPAGGIAMENTO 10 ╮──────────────────────────── [+ Aggiungi] ┐ │[Swords]10│
│ │ [Sword] Spada elfica +5  Spada            × 1          [Disequipaggia]│ │[Pill]   5│
│ │ [Torus] Anello Muro…  Anello  × 1  [− 3/7 +]   [Equipaggia]  [Usa]│ │[Box]    6│
│ └──────────────────────────────────────────────────────────────────────┘ │[Gem]    2│
│ ╭[Pill] CONSUMABILI 5 ╮─────────────────────────────────── [+ Aggiungi] ┐ │          │
│ │ [FlaskRound] POZIONI +5  Pozione                     × 4       [Usa] │ │          │
│   … (scorre solo questa parte)                                            │          │
└───────────────────────────────────────────────────────────────────────────┴──────────┘
```

**Tipo e categoria.** Ogni oggetto ha un **tipo**, che ne decide l'icona e l'etichetta, e una **categoria**, che è il gruppo in cui sta. La categoria non decide cosa fa l'oggetto (vedi "Equipaggia e Usa"). Sono indipendenti: qualsiasi tipo in qualsiasi categoria. Ogni tipo ha una categoria **predefinita**, che la finestra preseleziona. I tipi stanno in `src/game/data/items.ts`:

| Tipo | Icona | Categoria predefinita |
|---|---|---|
| Armatura | `Shirt` | Equipaggiamento |
| Scudo | `Shield` | Equipaggiamento |
| Spada | `Sword` | Equipaggiamento |
| Arco | `BowArrow` | Equipaggiamento |
| Anello | `Torus` | Equipaggiamento |
| Bracciale | `Watch` | Equipaggiamento |
| Oggetto magico | `WandSparkles` | Equipaggiamento |
| Pozione | `FlaskRound` | Consumabili |
| Consumabile | `Package` | Consumabili |
| Libro | `Book` | Varie |
| Mappa | `Map` | Varie |
| Lettera | `Feather` | Varie |
| Oggetto | `Box` | Varie |

Le altre armi (ascia, lancia, balestra…), ognuna legata alla sua capacità, si aggiungeranno più avanti.

**Gruppi.** Prima i tre fissi, **Equipaggiamento** (`Swords`), **Consumabili** (`Pill`) e **Varie** (`Box`), poi un gruppo per ogni **categoria personalizzata** del personaggio, con la sua icona. Ogni gruppo ha l'etichetta a nastro con icona e numero di oggetti e il suo **Aggiungi** (su telefono solo il "+", tondo come il tastino dell'ordinamento, così non copre il nastro). A destra di Aggiungi il tastino tondo dell'**ordinamento**. I gruppi vuoti si vedono comunque, con "—"; con del testo nella ricerca, invece, i gruppi senza risultati spariscono.
- **Ordinamento** del gruppo: il tastino (icona del criterio attivo, il criterio nel tooltip) apre lo stesso menu dei Poteri e delle Capacità, con **Personalizzato**, **Alfabetico**, **Tipo**, **Quantità**, **Cariche**: verso tra parentesi sulla riga attiva ("Quantità (Decrescente)"), cliccarla lo inverte, un altro criterio parte crescente; stesse icone. Ogni gruppo ha il suo, **salvato col personaggio** (lo vede anche il Master; non è una modifica da segnalare).
  - **Personalizzato** (predefinito): l'ordine salvato degli oggetti del gruppo, oggi quello dei fogli Google, i nuovi in fondo. Gli altri criteri sono solo viste: tornando a Personalizzato l'ordine è quello di prima.
  - Si ordina **come Google Fogli** sui valori della riga: il nome, l'etichetta del tipo, la quantità, le cariche residue (senza cariche, in fondo). A parità resta l'ordine personalizzato.
  - Prima voce del menu, sopra i criteri, la casella **Equipaggiati in cima**, che non chiude il menu: spuntata, prima gli equipaggiati e poi gli altri, ognuno nell'ordinamento scelto; non spuntata (predefinito), equipaggiati insieme agli altri. Si sceglie per gruppo, anche se il gruppo non ha equipaggiati.
- **Nastro fisso**: scorrendo, il nastro del gruppo con Aggiungi e l'ordinamento resta in cima alla lista finché il gruppo non è passato tutto, poi scorre via insieme alla fine del gruppo. Da fermo è identico a prima, appoggiato al bordo. Fisso in cima, porta con sé la **cima del riquadro** (bordo, angoli arrotondati, borchie e filetto interno): le righe ci scorrono sotto sfumando appena sotto il nastro, e sopra il bordo non si vede niente. Le etichette laterali e "Vai all'oggetto" portano il gruppo o l'oggetto appena sotto il nastro.

**Equipaggia e Usa** non dipendono dalla categoria:
- **Equipaggia**: gli oggetti con **Equipaggiabile** = Sì (campo dell'oggetto, vedi la finestra). Quando è in uso la sua **icona del tipo è cerchiata** d'accento, la riga è velata d'accento; sta in cima al gruppo se l'ordinamento ha "Equipaggiati in cima". Un clic sull'icona equipaggia / disequipaggia (al passaggio del mouse si accenna il cerchio); lo stesso fanno l'icona **Equipaggia / Disequipaggia** (scudo; rossiccia, scudo barrato, se in uso) e il menu "⋯".
- **Usa**: i tipi che si consumano (**Pozione**, **Consumabile**) e gli oggetti **con cariche**, di qualunque tipo e in qualunque categoria, anche accanto a Equipaggia.
- Gli altri: nessuno dei due.

**Quantità e cariche:**
- **Quantità**: ogni oggetto ce l'ha ed è quante copie ne hai (Spada × 3 = tre spade).
- **Oggetto a cariche** (residue o totali compilate): nasce con quantità 1, perché due oggetti uguali con cariche spese diverse si tengono separati. La quantità resta modificabile.
- Le cariche hanno lo **stesso controllo +/- della quantità**, nello stile scelto nelle Impostazioni, con "residue / totali" al centro (solo le residue se il totale manca). Il + si ferma al totale; un clic su un numero lo fa scrivere.
- **Scarico** (residue a 0): le cariche diventano **rosse** e "Usa" sparisce; la riga non si sbarra finché la quantità non è 0. Nel controllo delle cariche:
  - il − diventa un **cestino** (Elimina, con la stessa conferma del dettaglio); non c'è se l'oggetto è equipaggiato, e il − resta disabilitato;
  - il + diventa **Ricarica**: residue al totale, con Annulla. Senza totale apre il campo delle residue.
  - Cestino e Ricarica seguono lo stile: in B compaiono al passaggio del mouse, in C al posto delle frecce, in D ai lati della maniglia.
- Un oggetto con **quantità 0** si sbarra, che abbia cariche o no.

**Riga:** icona del tipo (cerchiata se equipaggiato; clic = equipaggia / disequipaggia) con la **stellina** sull'angolo (piena se a portata di mano, vuota al passaggio sulla riga; clic = metti / togli, su telefono dal menu), nome, etichetta del tipo, **quantità** e **cariche** (nello stile scelto nelle Impostazioni, vedi "Stili della quantità") e, in fondo a destra, tre posti fissi a icona: il **dado** del tiro, l'**azione principale** e il menu **"⋯"**. Un posto vuoto resta vuoto, così le icone stanno in colonna da una riga all'altra.
- Azione principale, un'icona in un riquadro d'accento col nome al passaggio del mouse: **Usa** (mano aperta; per gli oggetti a cariche il fulmine, in blu come le cariche) se l'oggetto ce l'ha, altrimenti **Equipaggia** (scudo) / **Disequipaggia** (scudo barrato, rossiccio).
- **Dado**: solo sugli oggetti con un tiro (vedi "Tiro dell'oggetto"), a sinistra dell'azione principale.
- Righe alterne leggermente velate e riga sotto il mouse evidenziata, così è chiaro a quale oggetto appartengono i controlli.
- Righe staccate fra loro da uno spazio di 4 px; sotto ogni riga la stessa linea sottile di Capacità e Poteri (tranne l'ultima e l'oggetto aperto). Il focus da tastiera è il bordo dorato di tutta l'app, disegnato dentro la riga.
- Su telefono: nome sopra con l'etichetta del tipo a capo sotto, quantità e azioni sotto; le cariche, se ci sono, su una riga loro. Dado, azione principale e "⋯" hanno pulsanti da 36 px con icone più grandi (22 px), come in Capacità e Poteri; "+" e ordinamento del nastro sono tondi da 28 px.

**Menu "⋯"** (`ActionMenu` in `src/components/`): si apre dal pulsante, col **clic destro** sulla riga (nel punto del clic) e con la **pressione lunga** su telefono. Contiene **tutte** le azioni dell'oggetto, anche quella già nella riga; il tiro no, ha il suo dado:
- **Usa**, se l'oggetto ce l'ha;
- **Equipaggia** / **Disequipaggia**, se è equipaggiabile;
- **Ricarica**, se l'oggetto ha cariche e non è carico (con "residue → totale");
- **Metti a portata di mano** / **Togli da portata di mano**;
- Modifica, Domanda al Master;
- **Elimina**, in rosso, con la conferma di sempre.
- Tastiera: ↑↓, Home/End, Invio sceglie, Esc chiude e torna al "⋯".
- Un nuovo clic (o tocco) sul pulsante che l'ha aperto lo chiude, come il clic fuori; vale per tutti i menu (`useMenuButton` in `ActionMenu`): "⋯" delle righe e di Equipaggiato, ordinamento di Poteri, Capacità e Inventario.

**Telefono, scorrimento della riga:** verso **sinistra** l'azione principale (Usa o Equipaggia / Disequipaggia), verso **destra** Modifica (apre la finestra dell'oggetto). Elimina resta nel menu "⋯", con conferma. Sotto la riga compare l'azione, più accesa oltre la soglia; parte al rilascio oltre 80 px, altrimenti la riga torna a posto. Senza azione da un lato la riga si muove appena. Lo scorrimento verticale della lista resta normale.

**"Usa"**: un oggetto a cariche scala una carica, gli altri una unità di quantità, con Annulla. Gli effetti (es. "Ripristina 130 PF") sono nella descrizione e si applicano a mano.

**Tiro dell'oggetto:** un oggetto equipaggiabile può essere legato a una **capacità del personaggio** o a una **caratteristica** (prova di sola caratteristica), dalla finestra in modifica.
- Il **dado** nella riga apre il **pannello del tiro**, subito e senza tirare: il tiro lo fa l'utente dal pannello. Uguale su telefono. Da tastiera, **Spazio** sulla riga. Niente doppio clic.
- Nel **registro dei tiri** il tiro si chiama "**Capacità (Oggetto)**", es. "Scassinare (Grimaldello)". Nel **pannello** il titolo è la capacità (o la caratteristica), e sotto, più piccolo e tenue, l'oggetto.
- La capacità (o la caratteristica) si legge anche in fondo al dettaglio, piccola e tenue, col dado.
- Sulla scheda di un altro il dado non c'è.
- Capacità tolta al personaggio: l'oggetto resta, senza tiro.

**Dettaglio:** valore (se c'è), descrizione, **note** (se ci sono), capacità o caratteristica del tiro (se c'è, discreta); in fondo a destra, solo icone, come in Capacità e Poteri: domanda al Master, **Modifica** (oro d'accento) ed **Elimina** (rosso).
- Si apre e si chiude **subito** con un clic in un punto qualsiasi della riga, o con la freccia a destra; da tastiera con **Invio** sulla riga.
- Icona cerchiabile, stellina, quantità, cariche, azione principale, dado e "⋯" restano indipendenti: il loro clic non apre il dettaglio. Neanche il clic che chiude una selezione di testo lo apre, e clic ripetuti in fretta non selezionano il testo.
- Il clic dentro il dettaglio aperto non lo chiude.

**Equipaggiato** (colonna laterale della scheda) elenca gli oggetti in uso con l'icona del loro tipo, di qualunque categoria. Vuoto: spiega come equipaggiare (clic sull'icona del tipo o sullo scudo nell'inventario).
- Oggetto con un tiro: al passaggio la riga si evidenzia e compare il dado; il **clic** (o Invio / Spazio) apre il **pannello del tiro**, subito. Senza tiro, o sulla scheda di un altro, il clic non fa niente.
- Menu **"⋯"** (anche col clic destro): **Disequipaggia** e **Vai all'oggetto**.
- **Vai all'oggetto**: apre la linguetta Inventario e la lista scorre finché l'oggetto è in cima alla vista; ricerca e filtro restano se lo lasciano vedere, altrimenti si azzerano entrambi (ricerca vuota, "Tutto"). L'oggetto **lampeggia** tre volte; con il movimento ridotto del sistema, un'evidenziazione fissa che svanisce.

**A portata di mano** (colonna laterale, sotto Equipaggiato): gli oggetti messi a portata di mano con la stellina o dal menu "⋯", di qualunque gruppo, con icona, nome, quantità ("× 4") o cariche (fulmine, bordo blu, rosse da scarico) in una pillola ben visibile, e il loro **Usa** (la stessa icona dell'inventario), così si usano da qualunque linguetta. Un oggetto finito resta, sbarrato. Vuoto: spiega come aggiungere (stellina o menu "⋯"). Come Equipaggiato, su telefono non c'è (la colonna laterale non si vede).

**Ricerca e filtri** (Tutto, In uso, un filtro per gruppo) stanno sempre in vista sopra la lista: non sono "sticky", semplicemente scorre solo la lista sotto. La ricerca guarda nome, descrizione, note e valore.
- Con del testo nella ricerca, i **gruppi senza risultati spariscono** dalla lista e dalle etichette laterali; le chip dei filtri restano tutte, così la barra non salta mentre si scrive.
- Se non resta nessun gruppo (anche con un filtro di gruppo attivo) compare **"Nessun oggetto"**.
- Su telefono sono **chiuse**: al loro posto un pulsante **Cerca** (lente) le apre e mette il cursore nella ricerca. Accanto alla ricerca la **X** le richiude senza azzerarle: da chiuse, accanto a Cerca, restano a vista la ricerca ("testo") e il filtro attivi, in pillole d'accento con la loro **X** che li toglie.

**Etichette laterali.** A destra della lista c'è una colonna con un pulsante per gruppo: icona e numero di oggetti, con il nome al passaggio del mouse. Lista ed etichette arrivano a 8px dal filetto (ricerca e filtri a 16px, come nelle altre linguette).
- Il clic porta all'inizio del gruppo.
- È acceso il gruppo che **si vede di più in proporzione alla sua altezza**; a pari percentuale, l'ultimo.
- Con un filtro di gruppo attivo resta solo quel gruppo.
- Su telefono la colonna non c'è: si scorre e basta.

**Finestra dell'oggetto** (Aggiungi e Modifica, stessa finestra):
- **Testa**: il **nome** come titolo (carattere dei titoli, linea tratteggiata sotto che si accende al fuoco). A destra la casella **In uso**, solo in modifica e se la categoria equipaggia (vedi "Caselle di spunta"): un oggetto nuovo nasce non equipaggiato.
- **Proprietà**: un elenco con l'etichetta e la sua icona a sinistra e il valore a destra, una riga ciascuna, divise da linee sottili. Su telefono l'etichetta va sopra il valore.
  - **Tipo** (obbligatorio): una **select con ricerca** (`SearchSelect` in `src/components/`) con i tipi raggruppati per categoria predefinita. A sinistra, attaccata al campo, c'è l'**icona dell'oggetto** (`ItemIconButton`): il clic apre la scelta dell'icona, con **Icona predefinita** (quella del tipo, col suo nome) in cima e sotto l'**IconPicker**. Un puntino d'accento segna l'icona personalizzata. L'icona scelta si vede ovunque compare l'oggetto (riga, Equipaggiato, A portata di mano, pannello del Master); se coincide con quella del tipo non si salva come personalizzata.
  - **Categoria** (obbligatoria): select con ricerca con le tre fisse (Equipaggiamento, Consumabili, Varie), poi le **personalizzate** e, sempre in fondo, **Nuova categoria**.
  - **Equipaggiabile** (obbligatorio): **Sì / No**. Si propone da solo finché non lo si sceglie a mano: dal **tipo** se lo dice (Armatura, Scudo, Spada, Arco → Sì; Pozione, Consumabile → No), altrimenti dalla **categoria fissa** (Equipaggiamento → Sì, Consumabili → No). Senza proposta (es. Anello in Varie o in una personalizzata) resta vuoto e **Aggiungi / Salva** restano disabilitati finché non si sceglie. Con No, "In uso" sparisce e l'oggetto si salva non in uso e senza tiro.
  - **Tiro** (solo in modifica e se equipaggiabile): select con ricerca con le **capacità del personaggio** (A-Z) e, in fondo, le sei **caratteristiche**. Vuoto: "Nessuno". Con un tiro scelto, accanto compare una **X** che lo toglie.
  - **Quantità**: il controllo dell'inventario, nello stile scelto nelle Impostazioni.
  - **Cariche**: il controllo delle cariche dell'inventario (fulmine, bordo blu, "residue / totali"). Senza cariche è **tratteggiato** con "— / —" tenui: il + parte da 1, un clic su un numero lo fa scrivere. Appena c'è un numero diventa pieno e accanto compare una **X** che toglie le cariche. Abbassando il totale sotto le residue, le residue scendono al totale.
  - **Valore**: testo libero ("5.000 mo", "($$)").
- Sotto: **Descrizione** e **Note** (del giocatore, facoltative).
- **Select con ricerca**: al clic si apre l'elenco con **Cerca…** in alto, che filtra per nome della voce o del gruppo, senza maiuscole né accenti; i gruppi senza risultati spariscono, e se non resta niente compare "Nessun risultato". La voce scelta ha la spunta. Tastiera: ↓ sul campo apre, ↑↓ scorrono, Invio sceglie, Esc chiude solo l'elenco. L'elenco sta sopra la finestra (popover), sotto il campo o sopra se in basso non c'è spazio.
- **Tipo dedotto dal nome** (solo per un oggetto nuovo): mentre si scrive, la funzione `guessItemType` di `src/game/rules` sceglie il tipo, e il tipo preseleziona la sua categoria predefinita.
  - Confronta l'inizio delle parole con le radici di ogni tipo, senza maiuscole né accenti: `pozion`, `anell`, `braccial`, `libr`, `mapp`, `letter`, `scud`, `spad`, `arco`/`archi`, `armatur`/`cuoio`/`maglia`…
  - Se il nome ha più parole chiave, vince la prima che compare: "Pozione di Polvere di Corno di Unicorno" diventa Pozione.
  - Appena l'utente sceglie un tipo a mano, il nome non lo cambia più; appena sceglie una categoria a mano, il tipo non la cambia più. In modifica né l'uno né l'altro: tipo e categoria restano quelli salvati finché non li si cambia.
- **Aggiungi dal gruppo**: la categoria è già quella del gruppo da cui si aggiunge (Rune → Rune), e il tipo non la cambia.
- **Se il nome non trova niente**, il tipo resta vuoto e **Aggiungi** resta disabilitato finché non se ne sceglie uno.
- **Nuova categoria** non apre un'altra finestra: il campo Categoria diventa, al suo posto, il campo della categoria nuova, con lo stesso aspetto del campo Tipo (a sinistra il pulsante con l'icona, che apre la stessa scelta del Tipo senza "Icona predefinita"; a destra il nome), poi la ✕ tonda (anche Esc), che senza chiedere conferma torna al campo Categoria con la categoria di prima. La categoria non si crea subito: si crea insieme all'oggetto, con **Aggiungi** o **Salva**. Un nome vuoto o già usato (segnalato sotto) tiene spento il salvataggio. Chiudere la finestra dopo aver scritto la categoria chiede conferma come ogni altra modifica.
- **IconPicker** (elenco in `src/game/data/items.ts`, `ITEM_ICON_GROUPS`), lo stesso per oggetti e categorie:
  - 114 icone a tema fantasy, divise in gruppi: Armi e attrezzi, Gioielli, Pozioni e rimedi, Cibo e bevande, Magia e mistero, Elementi e cielo, Scritti, Viaggio, Contenitori e tesori, Natura e creature, Altro;
  - ogni icona ha un **nome italiano** ("Incudine", "Lapide"), che compare al passaggio del mouse;
  - sopra la griglia, **Cerca icona…** è discreta (solo la lente e una linea sotto, d'accento al fuoco) e filtra per nome italiano o inglese, senza maiuscole né accenti; i gruppi senza risultati spariscono, e se non resta niente compare "Nessuna icona";
  - la ricerca resta ferma in alto, scorrono solo i gruppi.

**Modificare una categoria personalizzata**: nell'intestazione del suo gruppo, a sinistra di **Aggiungi**, c'è **Modifica**: stessa pillola di Aggiungi ma contornata (bordo e testo d'accento, sfondo del riquadro, che si vela d'accento al passaggio), perché è l'azione secondaria. Apre la finestra della categoria (il nome come titolo, poi la proprietà **Icona** con il nome italiano dell'icona) con **Elimina**, che chiede conferma ("Eliminare la categoria e i suoi N oggetti?") ed elimina la categoria con tutti i suoi oggetti. I tre gruppi fissi non hanno Modifica.

### 5. Diario
- Raggruppato per **capitolo** e filtrabile per **tipo** (preghiera, appunto, cose da fare, acquisti…).
- Le preghiere mostrano la **conversazione con il Master** (domanda/risposta) e il suo stato.
- "Cose da fare" e "acquisti" con caselle di spunta.
- **Ricerca** testuale; editor markdown semplice.

### 6. Tiri
**Tiro libero**, storico del personaggio e tiri del gruppo.

---

## Impostazioni

Pagina `/impostazioni`, aperta dall'**ingranaggio** nell'intestazione, che non ha più il cambio tema e la scelta dei caratteri. Le impostazioni sono **dell'utente**: valgono per tutte le schede e su tutti i dispositivi. Il Master vede le schede dei giocatori con le **sue** impostazioni.

In fondo alla pagina, sempre a vista (scorre solo il contenuto sopra), **Ripristina** a sinistra; **Indietro** e **Salva ed esci** a destra. Le scelte si vedono subito sulla pagina come anteprima (tema, caratteri, righe di prova), ma valgono nell'app solo dopo **Salva ed esci**. Uscendo dalla pagina senza salvare torna l'aspetto salvato.
- **Ripristina**: rimette le scelte salvate, restando sulla pagina. Attivo solo se qualcosa è cambiato.
- **Indietro**: torna alla pagina precedente (alla home se Impostazioni è stata aperta direttamente); se qualcosa è cambiato chiede prima "Scartare le modifiche?", come i link e "indietro" del browser (vedi "Conferme").
- **Salva ed esci**: salva e torna alla pagina precedente. Attivo solo se qualcosa è cambiato.

- **Aspetto**:
  - **Tema**: Scuro / Chiaro. Al cambio i colori passano subito, senza le transizioni del passaggio del mouse.
  - **Caratteri**: le coppie titoli / testo, ognuna con un'anteprima scritta in quei caratteri.
- **Inventario → Quantità**: i quattro stili, ognuno su un riquadro con righe di prova (Afrodisiaco a 20.000, Pozione del Ritorno a 0, Spada a 1) da usare subito, per provarli prima di scegliere. Le righe di prova non toccano le schede.
- **Crediti**: le icone delle caratteristiche (licenza CC BY 3.0), una riga ciascuna con icona, caratteristica, nome dell'icona (link alla sua pagina su game-icons.net) e autore; sotto, i link a game-icons.net e alla licenza.

**Da dove vengono le impostazioni:**
1. Dopo l'accesso l'app **non si mostra** finché non ha letto le impostazioni dell'account, come succede con i cataloghi.
2. Se la lettura riesce, valgono quelle dell'account e la **copia nel browser** si aggiorna.
3. Se la lettura non riesce, o se l'utente non ha ancora salvato niente, valgono quelle della copia nel browser.
4. Se anche il browser non ha niente, valgono i **predefiniti**: tema **chiaro**, quantità **A · Pillola unica**, caratteri **Manuale**.
5. **Salva ed esci** scrive nell'account; solo se riesce le nuove impostazioni valgono nell'app e aggiornano la copia nel browser. Se non riesce compare "Impostazioni non salvate" e si resta sulla pagina con le scelte fatte, pronte per riprovare.
6. Senza accesso (`/accesso`, `/privacy`, dopo l'uscita) valgono la copia nel browser o i predefiniti. Su quelle pagine il cambio tema resta e aggiorna solo il browser.

### Stili della quantità

Valgono anche per le **cariche** degli oggetti (con "residue / totali" al centro e, da scarico, cestino e Ricarica al posto di − e +).

**Quantità e cariche si distinguono** dal segno davanti al numero e dal bordo:
- quantità: **×** davanti al numero, bordo normale;
- cariche: **fulmine** blu (colore del Mana) davanti al numero e **bordo blu**, senza sfondo; da scarico bordo e numeri rossi e fulmine spento. Nello stile B, che non ha contorno, il colore va sui cerchi di − e +.

Uguale in tutti gli stili:
- **separatore delle migliaia** (20.000);
- **colonna a larghezza fissa e numero allineato a destra**, con cifre di uguale larghezza: niente si sposta quando cambia il numero di cifre;
- la colonna della quantità è pensata per **3 cifre** (A 110 px, B 100, C 78, D 92). Le cariche hanno una colonna un po' più larga (A 140 px, B 124, C 108, D 136) per "residue / totali". Il numero usa tutto lo spazio che ha: resta grande finché entra, altrimenti **rimpicciolisce quanto basta** per entrare nella colonna;
- un clic sul numero lo fa **scrivere** (i punti delle migliaia sono ammessi): Invio conferma, Esc annulla, le frecce ↑↓ cambiano il valore mentre si scrive;
- **scatti grandi**: Maiusc+clic su −/+ cambia di 10, Ctrl+clic di 100 (anche con le frecce mentre si scrive).

| Stile | Aspetto | Note |
|---|---|---|
| **A · Pillola unica** (predefinito) | `[− │ × 20 │ +]` in un solo contorno | tutto sempre a vista |
| **B · −/+ al passaggio** | "× 20" senza contorno; − e + in cerchi (icone centrate) ai lati quando il mouse è sulla riga o il controllo ha il focus | su schermi touch i −/+ sono sempre visibili |
| **C · Frecce verticali** | casella con ▲▼ impilate sul bordo destro, come nei fogli di calcolo | la più stretta |
| **D · Maniglia** | maniglia ↔ a sinistra del numero: trascinando cambia di 1 ogni 6 px (Maiusc ×10, Ctrl ×100) | niente −/+; il numero si scrive col clic |

---

## Lanciatore di dadi (d20 per la scheda)

```
┌───────────────────────────────────┐
│ Ruba tempo                      ✕ │
│ ┌──────┐┌──────┐┌──────┐┌──────┐  │
│ │LIVEL.││INTEL.││ MOD. ││BONUS │  │
│ │  1   ││  23  ││  +4  ││  0   │  │
│ └──────┘└──────┘└──────┘└──────┘  │
│ ┌───────────────────────────────┐ │
│ │           RIUSCITA            │ │
│ │           3     31            │ │
│ │         dado  totale          │ │
│ └───────────────────────────────┘ │
│   ╱‾‾‾╲            TOTALE         │
│  │  1  │            29   (rosso)  │
│   ╲___╱                           │
│   ╱‾‾‾╲            LIMITE         │
│  │  2  │             2   (verde)  │
│   ╲___╱                           │
│           ⟳ Nuovo tiro            │
└───────────────────────────────────┘
```
- Dalla scheda (dado nella riga, clic su una caratteristica) il pannello si apre sulle opzioni: **Tira il d20**, dado fisico, tiro nascosto. Al tiro il d20 "rotola" al centro e si ferma sul risultato (il 20 naturale brilla), resta **fermo al centro per 0,5 secondi**, poi **scivola a sinistra** rimpicciolendosi e a destra compare il **totale**, grande, che sale dal valore del dado fino al risultato.
- **Dado fisico** (`PhysicalDieField`, anche nel popup Dettaglio caratteristica): con un valore scritto il pulsante diventa **Registra**, e **Invio** nel campo fa lo stesso (anche per **Ritira il fallimento!**). Col campo vuoto Invio non fa niente; con un valore fuori da 1–20 non registra e il bordo del campo diventa rosso finché il valore non torna valido.
- **Tiro nascosto**: a dado fermo, sopra il d20 compare l'icona di "Nascosto" (occhio barrato); anche sopra il dado del **ritiro**, che resta nascosto come il tiro di partenza (si salva con lui). Nel tiro libero un'icona sola sopra la fila di dadi.
- **Nessuna scritta Successo / Fallimento.** Poteri: l'esito si legge dal totale contro la riuscita (a livello 0 solo dal 20 naturale), e dado e totale si colorano di verde o rosso; senza riuscita fissata colore neutro. Caratteristiche e capacità: colore neutro, nessun esito (le classi difficoltà le sa il Master).
- **1 naturale** al primo d20: sempre rosso, qualunque sia il totale, anche per caratteristiche e capacità (che però non si ritirano).
- Il totale è la somma di d20, caratteristica, modificatore, livello e bonus (doc 01 §7), ma la somma **non si scrive**: si vedono i riquadri di riferimento e il totale. Riquadri in quest'ordine: **Livello, caratteristica, Mod., Bonus**, che si dividono la riga in parti uguali. Per le caratteristiche il riquadro Livello non c'è.
- **Bonus**: numero scritto a mano, come il valore delle caratteristiche (`NumberField`: si vede come testo con un bordo tratteggiato sempre visibile, stretto intorno alle cifre; al clic si modifica; durante il tiro, bloccato, il bordo sparisce); anche negativo, vuoto = 0. Il riquadro è alto come gli altri. Si somma al totale e, nei poteri, alla riuscita (cambia il dado da fare e l'esito). Da quando si tira è bloccato col valore usato; "Nuovo tiro" lo svuota. Non c'è nel popup Dettaglio caratteristica. Nel registro il bonus è solo dentro il totale (`details.manual_bonus`).
- **Riuscita (poteri)**: un riquadro su tutta la larghezza, sotto gli altri, con due valori affiancati, il **dado** da fare adesso e il **totale** da fare; "—" tenue per quelli che mancano (riuscita non fissata; a livello 0 il dado è comunque 20).
- **Ritiro (poteri)**: se il primo dado fallisce (rosso, anche per un 1 naturale) compare **Ritira il fallimento!** (con dado fisico); a livello 0 no, il fallimento è subito definitivo. Al ritiro si tira **davvero un secondo d20 sotto al primo**: il secondo entra crescendo e il primo **sale per fargli spazio**. A destra del secondo c'è il **Limite** (2 × livello; al MAX 19): verde se il ritiro è entro il limite, rosso altrimenti.
- Anche "Nuovo tiro" riparte dalle opzioni.
- Storico dei tiri: l'esito compare per i poteri (automatico) e, col 1 naturale, per caratteristiche e capacità (fallimento); niente menu per segnarlo a mano.

### Tiro libero
Dal dado flottante (o dalla linguetta Tiri): **qualsiasi dado classico** — d4, d6, d8, d10, d12, d20, d100 — anche più d'uno (− 3 + → **Tira 3d6**: si tirano **davvero 3 dadi**, piccoli e in fila, che rotolano e si fermano uno dopo l'altro; fermi tutti, sotto compare il **totale** grande, che sale fino alla somma). Non è legato alla scheda: **niente caratteristica, niente dado fisico, niente esito**; restano "Nascosto" e, tutto a destra, **Bonus** (come nel pannello del tiro, si svuota a ogni tiro). Col bonus il totale lo comprende: un dado solo scivola a sinistra e a destra compare il totale, come nel pannello del tiro; senza bonus resta solo il dado.

Ogni tiro va nel registro della campagna, visibile al gruppo secondo le regole del doc 02.

---

## Domande al Master

- L'icona domanda sta nel dettaglio di ogni elemento (freccia a destra), e "Domanda al Master" nel suo menu "⋯"; per le caratteristiche è in fondo alla riga, tenue, piena al passaggio. Se una domanda è aperta o ha una risposta, accanto al nome compare l'icona colorata (azzurra in attesa, verde con risposta). Il giocatore scrive la domanda; se ce n'è già una aperta, si apre la conversazione.
- Il Master vede una **lista di domande in attesa**. Un clic porta alla scheda, con l'elemento evidenziato.
- Stati: *in attesa del Master* → *risposta ricevuta* → *chiusa* (la chiude il giocatore).
- **Linguetta Domande**, filtri: Aperte, In attesa, Con risposta, Chiuse, **Modifiche del Master**. Il Master che apre la scheda di un giocatore usa la stessa linguetta: risponde subito alle domande e consulta lo storico delle modifiche.

---

## Modifiche del Master

Il Master modifica la scheda di un giocatore come il giocatore stesso (clic sui numeri, dettagli, finestre di modifica). In più:

- **Motivazione a ogni modifica**: prima di salvare compare una piccola finestra che mostra **cosa cambia** (elemento · campo, valore prima barrato → valore dopo; "Aggiunto" / "Eliminato" per elementi interi; per l'esperienza il totale prima → dopo), poi il campo **Motivazione** (facoltativo) e i pulsanti Salva / Annulla (Ctrl+Invio salva). Annullando (anche con ✕, Esc o clic fuori) la modifica non si salva: prima si chiede "Scartare la modifica?". Vale per ogni salvataggio, compresi danni e cure ai PF, risorse, cariche e "Usa". Se nessun valore cambia davvero, la finestra non compare.
- **Modifiche ripetute**: se il Master cambia di nuovo un valore il cui segno il giocatore non ha ancora tolto, **si aggiorna la modifica già presente** (prima = valore di partenza, dopo = ultimo valore). Il campo Motivazione si apre già compilato con la motivazione precedente, da tenere o cambiare.
- **Segno per il giocatore**: **asterisco bordeaux** grande (`--c-edit`, più chiaro nel tema scuro), come una nota a margine: attenzione, non pericolo. Fa un piccolo salto quando compare (modifica appena arrivata o scheda appena aperta), poi resta fermo.
  - Intestazione: accanto a ogni valore — PF (danni, temporanei, bonus), ogni risorsa, Follia, Fato, Oro, livello ed esperienza. Gli altri dati del personaggio (nome, razza, classi, aspetto…) hanno il segno accanto al nome.
  - Caratteristiche, capacità, poteri, oggetti: accanto al **nome** dell'elemento, accanto all'icona delle domande; il riquadro elenca tutti i campi cambiati di quell'elemento. Vale anche per un elemento aggiunto.
  - Gli elementi eliminati compaiono solo nello storico.
- **Clic sul segno**: un riquadro con valore prima → dopo, motivazione, nome del Master e data (tutte le modifiche non ancora tolte su quel valore) e il pulsante **Togli**, che fa sparire il segno.
- Il segno lo vede **solo il giocatore**. Il Master **non sa** se il giocatore l'ha tolto.
- **Badge per il giocatore**: sulla **linguetta dell'elemento** modificato (Capacità, Poteri, Inventario, Allenamenti…) il numero di modifiche con il segno ancora presente. Intestazione e caratteristiche non hanno linguetta: il segno sta direttamente sul valore, sempre a vista (sotto i 1100 px sulla pillola della caratteristica). Sulla linguetta **Domande** il numero è la **somma** delle domande con risposta da leggere e delle modifiche con il segno ancora presente.
- **Storico** (filtro "Modifiche del Master"): tutte le modifiche, dalla più recente, raggruppate per salvataggio. Per ogni voce: elemento, campo, prima → dopo, motivazione, Master, data. Non si risponde e non si annulla. Lo vedono sia il giocatore sia il Master. Per il giocatore, i salvataggi con segni ancora presenti sono evidenziati in bordeaux (con l'asterisco accanto a ogni voce) e hanno il pulsante **Togli**, che toglie i segni di quel salvataggio: si possono togliere da qui o dal segno sulla scheda (da qui anche quelli degli elementi eliminati, che sulla scheda non ci sono più).
- **Numeri sui filtri** di Domande, uguali al badge della linguetta: per il giocatore su "Con risposta" e "Modifiche del Master"; per il Master su "In attesa".

---

## Pannello Master (Fase 2)

- **Domande in attesa** (incluse le preghiere), con notifica.
- **Tiri del gruppo** in tempo reale.
- **Riepilogo personaggi**: PF attuali/massimi, **oggetti in uso** (con l'icona del loro tipo), risorse (Mana / Spirito / Mente / Anima).
- **Campagna**: nome e descrizione, modificabili.
- **Membri**:
  - **Richieste** in attesa: nome, ruolo richiesto, data; pulsanti Accetta / Rifiuta. Si vedono solo qui, senza avvisi in home.
  - **Membri** della campagna con il ruolo; accanto ai **giocatori** (non a sé stessi né agli altri Master) il pulsante Rimuovi, con conferma. Le schede del giocatore restano.
  - **Inviti**: "Nuovo invito" con due scelte, *Giocatore / Master* e *Monouso / Riutilizzabile*; dopo la creazione il link si copia con un clic. Elenco degli inviti attivi: ruolo, tipo, scadenza, utilizzi, Copia, Revoca.
- In seguito: **iniziativa** (ordine dei turni).

---

## Struttura del codice

```
src/
  game/
    data/          dati statici versionati (tabelle, razze, classi, capacità…)
    rules/         funzioni pure: modificatori, PF, costi, mana, allenamento, tiri (+ test)
  lib/supabase.ts  client Supabase
  features/
    auth/          accesso, sessione
    campaigns/     campagne, ruolo, inviti e membri
    characters/    elenco, creazione, scheda
    skills/        capacità, catalogo, requisiti
    powers/        miracoli/incantesimi/poteri mentali
    inventory/     inventario
    journal/       diario
    threads/       domande al Master
    masterEdits/   modifiche del Master: motivazione, segni, storico
    settings/      impostazioni dell'utente: SettingsGate, pagina, copia nel browser
    dice/          lanciatore e registro
    compendium/    compendio
    master/        pannello Master
  components/      componenti comuni (bottoni, input, barre, finestre, Checkbox, SearchSelect, ActionMenu,
                   conferme: ConfirmDialog e unsavedChanges)
  styles/          LESS: variabili tema, mixin, stili globali
```

**Caselle di spunta**: tutte usano `Checkbox` (`src/components/`), mai quella del browser a vista. Casella disegnata con cornice color legno; spuntata si riempie d'accento con il segno di spunta. Sotto c'è la checkbox del browser, invisibile, così tastiera, focus e screen reader funzionano come sempre.
