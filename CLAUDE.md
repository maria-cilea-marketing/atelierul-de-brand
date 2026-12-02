# Atelierul de brand

Aplicație web în română prin care antreprenorii non-tehnici își fac singuri materiale de brand: postări, carusele, coperte, prezentări, flyere, broșuri și cărți de vizită. Omul își completează brandul o singură dată, alege ce vrea să facă, scrie textele și descarcă fișierul gata de postat sau de tipărit.

Proprietar: Maria Cîlea, Digital Insight SRL (marketer). Răspunde-i în română, cu explicații simple, pas cu pas.

## Pentru cine e
- Antreprenori români **non-tehnici**. Nu neapărat la început de drum: mulți au afaceri care merg, dar n-au timp sau răbdare pentru Canva și nu vor să învețe o aplicație complicată.
- Totul trebuie să fie evident fără explicații: pași numerotați, butoane mari, texte scurte, fără jargon.

## Decizii luate (nu le schimba fără să întrebi)
- **Model de vânzare: plată unică, fără AI live în aplicație** (modelul Planstead: planstead.app). AI-ul ar însemna costuri la fiecare folosire. În locul lui: câmpuri ghidate, idei de titluri, butonul „Surprinde-mă” (combinații după regulile brandului) și „Cere-i lui ChatGPT” (copiază un prompt, omul lipește răspunsul înapoi și câmpurile se completează singure).
- **Fără conturi și fără datele clienților pe serverul Mariei.** Brandul stă în `localStorage`, materialele în IndexedDB, cu backup descărcabil (JSON). Pentru lucrul pe mai multe dispozitive: salvare opțională în Google Drive-ul omului (decis pe 2 decembrie 2026).
- **Găzduire:** cod pe GitHub (depozit privat), publicat pe Cloudflare Pages, pe un subdomeniu separat de site-ul WordPress al Mariei. Aplicația nu se dă la descărcat, ca toți clienții să primească automat actualizările.
- **Demo limitat** pe pagina de vânzare (același cod, codul de acces deblochează tot): previzualizare completă cu brandul omului; se descarcă doar postări, cu filigran și la rezoluție mică; fără print, PowerPoint și salvare.
- **Actualizări fără pierderi:** materialele salvate au un număr de versiune; orice schimbare de structură vine cu conversie automată a materialelor vechi. Nu se șterg așezări sau câmpuri folosite de materiale existente.
- **Maria poate apărea în poze** (de exemplu pe pagina de vânzare), dar **nu în video**: fără tutoriale video cu ea. Înregistrările doar cu ecranul sunt în regulă.
- **Doar conținut real**: exemplele sunt marcate ca exemple. Nu inventa testimoniale, cifre sau rezultate.

## Cum e construită
- Un singur fișier: `index.html` (HTML, CSS și JS în același fișier, fără build).
- Materialele se desenează pe `<canvas>` la dimensiunea reală de export. Funcția centrală e `draw(canvas, pagina, format, {scale, guides, collect})`.
- Modelul de date:
  - `KINDS`: ce face omul (postare, copertă, carusel, prezentare, flyer, broșură, carte de vizită), cu formatele și tipurile de pagini permise.
  - `PT`: tipurile de pagini (anunț, ofertă, eveniment, citat, listă, cu poză, copertă, secțiune, text, contact, față, verso), fiecare cu câmpuri, așezări și un exemplu.
  - `FMTS`: dimensiuni. Printul e în mm la 300 dpi, cu 3 mm de tăiere pe fiecare margine.
  - Un material: `{kind, fmt, pages:[{pt, layout, bg, f, photo}], sel}`.
- Așezările (`layout`) sunt ramuri în `draw`: bloc, impartit, cadru, banda, oferta, eveniment, citat, lista, lista2, foto, fotosplit, text, text2, contact, cvfata, cvfata2, cvverso, cvverso2.
- Culorile brandului: principală, închisă, accent, deschisă. `inkOn()` și `hiOn()` aleg automat culori lizibile.
- Exporturi: PNG; ZIP (JSZip); PDF (jsPDF); PowerPoint editabil (PptxGenJS: imaginea de fundal desenată fără text, plus casete de text editabile, prin modul `collect` din `draw`). Bibliotecile se încarcă de pe jsDelivr, cu sursă de rezervă.
- Configurarea ghidată (`#start`) apare la prima deschidere și scoate culorile din logo (`paletteFrom`).
- Codul care cere `window.claude` (salvarea fișierelor în claude.ai) e opțional. În afara claude.ai, descărcarea merge normal din browser.

## Reguli de lucru
- Texte în română corectă, cu diacritice cu virgulă (ș, ț), nu cu sedilă.
- După orice schimbare la așezări, verifică **toate** combinațiile (tip de material × format × tip de pagină × așezare). Uită-te după texte suprapuse, texte tăiate și elemente decorative peste text, inclusiv pe telefon (390 px lățime).
- Pentru print, textul și elementele importante stau în interiorul liniei de tăiere, cu marginea de siguranță.
- Valorile venite de la utilizator nu se pun niciodată ca HTML: folosește `textContent`.

## Ce urmează (în ordinea discutată)
1. Pagina de vânzare cu demo și precomandă sau listă de așteptare, ca să vedem dacă oamenii plătesc.
2. Produsul final: găzduire pe domeniul Mariei (de exemplu `atelier.mediaproducts.net`), plată unică cu cod de acces trimis pe email, login cu codul. Ce ține de conturile firmei, de bani și de partea fiscală (e-Factura, cod CAEN pentru software) le face Maria, cu contabila.
3. Îmbunătățiri:
   - citirea culorilor și fonturilor de pe site-ul omului (cere un server);
   - PDF cu text vectorial și culori CMYK pentru tipografii offset;
   - date de contact automate pe flyere;
   - pliant împăturit în trei;
   - elemente grafice editabile în PowerPoint.

## Cum testezi
- Deschide `index.html` în browser (dublu-click). Merge fără server.
- Ca să vezi configurarea pentru un utilizator nou: „Brandul meu” → „Vezi aplicația ca un utilizator nou”.
