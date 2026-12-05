# Atelierul de brand

Aplicație web în română prin care antreprenorii non-tehnici își fac singuri materiale de brand: postări, poze de profil, carusele, coperte (Facebook, LinkedIn, YouTube), prezentări, flyere, broșuri și cărți de vizită. Omul își completează brandul o singură dată, alege ce vrea să facă, scrie textele și descarcă fișierul gata de postat sau de tipărit.

Proprietar: Maria Cîlea, Digital Insight SRL (marketer). Răspunde-i în română, cu explicații simple, pas cu pas.

## Pentru cine e
- Antreprenori români **non-tehnici**. Nu neapărat la început de drum: mulți au afaceri care merg, dar n-au timp sau răbdare pentru Canva și nu vor să învețe o aplicație complicată.
- Totul trebuie să fie evident fără explicații: pași numerotați, butoane mari, texte scurte, fără jargon.

## Decizii luate (nu le schimba fără să întrebi)
- **Model de vânzare: plată unică, fără AI live în aplicație** (modelul Planstead: planstead.app). **O singură aplicație, două niveluri** (decis pe 5 decembrie 2026): Start (brandul și social media) și Complet (plus prezentări, print gata pentru tipografie, Pachetul de pornire, „Un mesaj, toate materialele”). Codul de acces deblochează nivelul; cine trece la Complet plătește diferența și își păstrează tot. Detalii în Notion, pagina „ARHITECTURA PRODUSULUI”. AI-ul ar însemna costuri la fiecare folosire. În locul lui: câmpuri ghidate, idei de titluri, butonul „Alte variante” (combinații după regulile brandului) și „Cere-i lui ChatGPT” (copiază un prompt, omul lipește răspunsul înapoi și câmpurile se completează singure).
- **Fără conturi și fără datele clienților pe serverul Mariei.** Brandul stă în `localStorage`, materialele în IndexedDB, cu backup descărcabil (JSON). Pentru lucrul pe mai multe dispozitive: salvare opțională în Google Drive-ul omului (decis pe 2 decembrie 2026).
- **Datele nu se pierd în Safari** (care șterge datele site-urilor nefolosite 7 zile), fără să-i cerem omului backup periodic (decis pe 5 decembrie 2026): la prima deschidere în Safari, înainte de configurare, un ecran care îl ajută să pună aplicația pe ecranul principal (pe iPhone, aplicația de pe ecran are memoria ei, separată de Safari; datele deja făcute în Safari se mută cu un buton); `navigator.storage.persist()`, invizibil; Google Drive cu salvare automată.
- **Omului i se spune peste tot să descarce materialul imediat ce l-a terminat** (decis pe 5 decembrie 2026): în ecranul de lucru, la salvare, în „Materialele mele”, în pagina de ajutor și în Termeni și condiții.
- **Găzduire:** cod pe GitHub (depozit privat), publicat pe Cloudflare Pages, pe un subdomeniu separat de site-ul WordPress al Mariei. Aplicația nu se dă la descărcat, ca toți clienții să primească automat actualizările.
- **Poziționare:** „Tot brandul tău, la fel peste tot: pe telefon, în prezentări și pe hârtie.” Nu e un tool doar de social media; printul are aceeași greutate.
- **Interfața** rămâne neutră (nu ia culorile brandului omului), cu culori de semnal fixe: portocaliu = de lucrat (texte de exemplu), negru = acțiunea principală, verde = gata, gri = opțional. Ecranul „Creează” va fi un singur ecran organizat pe niveluri de importanță (macheta din 5 decembrie 2026).
- **Demo limitat** pe pagina de vânzare (același cod, codul de acces deblochează tot): previzualizare completă cu brandul omului; se descarcă doar postări, cu filigran și la rezoluție mică; fără print, PowerPoint și salvare.
- **Actualizări fără pierderi:** materialele salvate au un număr de versiune; orice schimbare de structură vine cu conversie automată a materialelor vechi. Nu se șterg așezări sau câmpuri folosite de materiale existente.
- **Aplicația se termină înainte de vânzare** (decis pe 2 decembrie 2026): fără listă de așteptare pe baza demo-ului. Demo-ul limitat se face la final, peste aplicația terminată. Ce intră la lansare: pagina Notion „ETAPE DE COMPLEXITATE ALE PRODUSULUI”.
- **Complexitate mică:** fiecare funcție nouă e fie invizibilă (merge singură), fie un singur buton evident. Ce cere explicații nu intră la lansare.
- **Editarea liberă se face prin PowerPoint:** orice material se poate descărca în PowerPoint editabil. Nu construim un editor în aplicație.
- **Decuparea fundalului** rulează în browserul omului, gratuit. **Toată varietatea** (așezări, fonturi) intră în aplicație, fără pachete. **4 propuneri** pe fiecare material.
- **Reguli de design pe fiecare tip de material**, aplicate automat (mărimi de text, câte cuvinte încap, margini), ca rezultatele să arate profesionist.
- **Maria poate apărea în poze** (de exemplu pe pagina de vânzare), dar **nu în video**: fără tutoriale video cu ea. Înregistrările doar cu ecranul sunt în regulă.
- **Logo în două variante** (pentru fundal deschis și închis) rămâne în Etapa B. **Broșura**: PDF doar în ordinea paginilor 1-2-3-4, fără variantă pentru imprimanta de acasă, cu 4, 8 sau 12 pagini.
- **Doar conținut real**: exemplele sunt marcate ca exemple. Nu inventa testimoniale, cifre sau rezultate.

## Cum e construită
- Un singur fișier: `index.html` (HTML, CSS și JS în același fișier, fără build). Singura excepție: `functions/api/site.js`, o funcție Cloudflare Pages care citește site-ul omului la configurare (culori, fonturi, logo, telefon, email) și nu păstrează nimic. Deschisă local (dublu-click), aplicația nu o poate folosi și omul alege singur culorile.
- Pentru aplicația pusă pe ecranul principal mai sunt: `manifest.webmanifest`, `icon-192.png`, `icon-512.png` și `apple-touch-icon.png` (iconița neutră, „A” alb pe negru). Fără service worker, ca actualizările să ajungă imediat la toți.
- **Salvare automată** (fără butonul „Salvează”): orice schimbare trece prin `renderAll`, care cheamă `changed()`; după 600 ms, `commit()` pune starea în istoric și `persist()` o salvează în IndexedDB. Un material nou, neatins, nu se salvează. Când se înlocuiește `cur` (alt tip de material, alt tip de pagină la materialele cu o pagină, „Începe unul nou”, deschiderea unui material, configurarea), întâi `flush()`, apoi `rebase()`. Se salvează și la ieșirea din pagină (`visibilitychange`, `pagehide`).
- **Anulează / Refă** (`goHist`, Ctrl+Z / Ctrl+Shift+Z sau Ctrl+Y în afara câmpurilor de text): istoric de 60 de stări ale materialului curent, cu pozele ținute ca trimiteri (`phRef`), ca să nu ocupe memorie.
- **Safari** (`needHome`, pagina `#acasa`, `buildAcasa`): pe iPhone, iPad și Safari pe Mac, la prima deschidere (nu din fișier și nu din aplicația de pe ecran) apare ecranul cu pașii pentru „Adaugă pe ecranul principal” / „Adaugă în Dock”, înainte de configurare. Cine are deja date primește „Mută-mi brandul în aplicație” (descarcă backup-ul), iar primul pas din configurare are „Am deja un brand: încarcă backup-ul” (`backupIn`). Alegerea „Continui aici” se ține minte (`localStorage` `atelier-acasa`). `keepData()` cere `navigator.storage.persist()` (nu și în Firefox, care ar întreba omul).
- Materialele se desenează pe `<canvas>` la dimensiunea reală de export. Funcția centrală e `draw(canvas, pagina, format, {scale, guides, collect})`.
- Modelul de date:
  - `KINDS`: ce face omul (postare, poză de profil, copertă, carusel, prezentare, flyer, broșură, carte de vizită), cu formatele și tipurile de pagini permise.
  - `PT`: tipurile de pagini (anunț, ofertă, eveniment, citat, listă, cu poză, copertă, secțiune, text, contact, față, verso, poză de profil cu logo sau cu poză), fiecare cu câmpuri, așezări și un exemplu.
  - `FMTS`: dimensiuni. Printul e în mm la 300 dpi, cu 3 mm de tăiere pe fiecare margine.
  - Un material: `{kind, fmt, pages:[{pt, layout, bg, f, photo}], sel}`.
- Așezările (`layout`) sunt ramuri în `draw`: bloc, impartit, cadru, banda, oferta, eveniment, citat, lista, lista2, foto, fotosplit, text, text2, contact, cvfata, cvfata2, cvverso, cvverso2, avatar, avatar2, avatar3, avfoto, avfoto2.
- Poza de profil (`avatar`): totul stă în cercul din mijloc, pentru că rețelele taie colțurile. În previzualizare, colțurile apar întunecate.
- Coperta YouTube (`yt`, 2560 × 1440) se desenează prin `drawBand`: designul e pe banda vizibilă pe calculator (`ytb`, 2560 × 423), cu textul și logo-ul în zona sigură din mijloc (1235 × 338, prin `sx` și `mr`). Sus și jos, fundalul continuă (se vede doar pe televizor). `COVX` face ca poza din bandă să se potrivească cu poza din toată imaginea.
- Culorile brandului: principală, închisă, accent, deschisă. `inkOn()` și `hiOn()` aleg automat culori lizibile.
- **Stilul brandului** (`STYLES`, `brand.style`): elegant, jucăuș, îndrăzneț, natural, minimalist, clasic. Stilul schimbă fonturile propuse, colțurile, decorurile (`rings`, `dots`), eticheta (plină sau text cu majuscule, `sT`) și butonul (plin, contur sau text subliniat, `sC`). „Îndrăzneț” e aspectul de dinainte de stiluri; brandurile vechi primesc „îndrăzneț” la conversie (`BRAND_UP[2]`), ca materialele lor să arate la fel.
- **Regulile de design** (pagina Notion „REGULI DESIGN PER LIVRABIL”) stau în `rulesFor(fmt, pt)` și se aplică automat prin `T()`, `B()`, `Pl()`, `C()` și `logo()`: mărimi minime și maxime de text pe fiecare format, margini la prezentare (110/80 px), 250 px liberi sus și jos la story, text departe de margini la Facebook, fără buton pe coperta YouTube. Diacriticele cu sedilă devin cu virgulă (`fixRo`), iar titlurile pierd punctul de la final (`cleanF`).
- Tema aplicației: deschisă implicit, cu butonul „Întunecat / Luminos” din meniu (`localStorage` `atelier-tema`). Materialele nu se schimbă cu tema.
- Exporturi: PNG; ZIP (JSZip); PDF (jsPDF); **PowerPoint editabil pentru orice material** (PptxGenJS). Bibliotecile se încarcă de pe jsDelivr, cu sursă de rezervă.
- **PDF vectorial** (`pdfDoc`, `pdfPage`, `pdfText`): folosește același recorder ca PowerPoint. Formele rămân forme, pozele și degradeurile sunt imagini la mărimea chenarului (la tipar, la rezoluția întreagă), iar textele devin contururi, literă cu literă, cu opentype.js și fonturile din `@fontsource` (fișiere `.woff`, `latin` + `latin-ext`, ca să aibă ș, ț, ă, î, â). Grosimea fontului se alege ca în browser (`cssPick`, din grosimile din `FONTS`). PDF-ul nu are fonturi de încărcat la tipografie. Dacă ceva nu merge (de exemplu, un font care nu e pe Google Fonts), PDF-ul se face ca înainte, din imagini. O imagine nu trece de 16 milioane de pixeli (limita iPhone-ului).
- PowerPoint: `draw(..., {rec:R})` nu face o imagine, ci înregistrează fiecare element în ordinea desenării (`recorder`): dreptunghiuri, dreptunghiuri rotunjite (`rr` lasă un semn în `ctx.__rec`), cercuri, contururi libere (`custGeom`), texte (grupate pe rânduri, prin `groupRecs`) și poze (tăiate după forma lor). Ce nu poate fi formă (degradeul din așezarea `foto`, locul gol pentru poză) devine o imagine separată. Primul dreptunghi pe toată pagina devine fundalul slide-ului. `pptSlide` le pune în slide; pagina are mărimea reală (ecran: 144 px pe inch, print: 300 dpi, cu marginea de tăiere). Coperta YouTube trece prin `bandRec` (fundalul, apoi banda mutată la locul ei). Un desen nou în `draw` trebuie să folosească aceleași funcții de canvas, ca să apară și în PowerPoint.
- **Versiuni și conversie** (regulile din Notion, „REGULI PENTRU ACTUALIZARE PRODUS”):
  - Fiecare material salvat are `v` (acum `MAT_V`), iar brandul are `v` (acum `BRAND_V`). Materialele și brandurile fără `v` sunt versiunea 0.
  - Când se schimbă structura: crești `MAT_V` (sau `BRAND_V`) și adaugi un pas nou în `MAT_UP` (sau `BRAND_UP`), care primește obiectul vechi și îl întoarce în forma nouă. Pașii vechi nu se șterg niciodată.
  - La deschidere, `migrateAll()` convertește materialele o singură dată și păstrează originalul în depozitul IndexedDB `arhiva` (cheie `id@vN`). Backup-urile încărcate trec și ele prin conversie.
  - Un material cu `v` mai mare decât aplicația (aplicație veche din cache) nu se convertește și nu se deschide: omul e rugat să reîncarce pagina, ca să nu fie suprascris.
  - O așezare care nu mai e bună nu se șterge din `draw`: se scoate doar din lista `L` a tipului de pagină, ca materialele vechi să se deschidă în continuare.
- Configurarea ghidată (`#start`, 5 pași: nume și site, logo și culori, stilul, fonturile, contact și ton) apare la prima deschidere. Pornește cu culori neutre (`NEUTRU`), ia ce poate de pe site (`readSite`, `applySite`) și scoate culorile din logo (`paletteFrom`, `rolesFrom`). Stilurile se aleg după imagini desenate cu culorile și numele omului.
- Pagina „Ai nevoie de ajutor?” (`#ajutor`, meniul „Ajutor”, `HELP`, `buildAjutor`): sfatul „descarcă imediat”, apoi „Ce să faci atunci când…”, cu problemele grupate pe teme (fiecare cu `id`, pașii pentru om și „N-a mers? Scrie-i Mariei”), și „Raportează o problemă”. `reportMail` deschide emailul cu mesajul gata scris și cu detaliile completate automat (`APP_V`, `devInfo()`, materialul deschis, `lastErr`). **`APP_V` se schimbă la fiecare publicare.** `#ajutor-<id>` deschide direct o problemă; mesajele de eroare au link „Ce fac?” prin `msgHelp(text, id)`. În `HELP` intră doar funcții care există deja în aplicație.
- Pagina „Ai nevoie de mai mult?” (`#servicii`, `buildServicii`, `svText`, `svSend`): serviciile Mariei, fără prețuri, cu „Cere ofertă”. Formularul compune un mesaj (nevoi, nume, email, afacere, site, culori, fonturi din brand) și îl deschide în WhatsApp (0731722250) sau pe email, la contact@mediaproducts.net. Aceeași adresă primește și „Raportează o problemă” și apare în Termeni și condiții (decis pe 5 decembrie 2026). Copia către adresa personală a Mariei se face prin redirecționare din căsuța contact@, nu prin BCC în link (BCC-ul s-ar vedea în emailul omului). Numele și emailul omului se țin în `localStorage` `atelier-contact`. Pozele (6 exemple reale din portofoliu, marcate ca exemple, și poza Mariei) stau ca JPEG în blocul JSON `#svMedia`, la sfârșitul fișierului. Semnătura: „Maria Cîlea @ Digital Insight SRL”.
- Codul care cere `window.claude` (salvarea fișierelor în claude.ai) e opțional. În afara claude.ai, descărcarea merge normal din browser.

## Reguli de lucru
- Texte în română corectă, cu diacritice cu virgulă (ș, ț), nu cu sedilă.
- După orice schimbare la așezări, verifică **toate** combinațiile (tip de material × format × tip de pagină × așezare). Uită-te după texte suprapuse, texte tăiate și elemente decorative peste text, inclusiv pe telefon (390 px lățime).
- Pentru print, textul și elementele importante stau în interiorul liniei de tăiere, cu marginea de siguranță.
- Valorile venite de la utilizator nu se pun niciodată ca HTML: folosește `textContent`.

## Ce urmează
Lista completă e în Notion, pe pagina „ETAPE DE COMPLEXITATE ALE PRODUSULUI”:
1. Etapa A: tot ce e obligatoriu înainte de lansare (primul pas, numărul de versiune pe materiale, e gata din 2 decembrie 2026).
2. Demo-ul limitat, peste aplicația terminată.
3. Pagina de vânzare, găzduirea pe domeniul Mariei (de exemplu `atelier.mediaproducts.net`), plata unică și codul de acces trimis pe email. Ce ține de conturile firmei, de bani și de partea fiscală (e-Factura, cod CAEN pentru software) le face Maria, cu contabila.
4. Etapele B și C, după lansare, în funcție de ce cer clienții.

## Cum testezi
- Deschide `index.html` în browser (dublu-click). Merge fără server.
- Ca să vezi configurarea pentru un utilizator nou: „Brandul meu” → „Vezi aplicația ca un utilizator nou”.
