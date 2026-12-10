---
title: "Maturita: Otevřený studijní portál"
description: "Jak jsem dal dohromady otevřený studijní web pro maturitu 2027 na Zole a Pagefindu — aby se zápisky daly rozumně číst, hledat i rozšiřovat přes Git."
date: 2026-08-26
updated: 2026-10-28
authors: ["Dany Chaker"]
insert_anchor_links: "heading"
weight: 20
---

<div class="project-meta-box">
  <div class="project-meta-links">
    <a href="https://sdragonex.github.io/Maturita/" target="_blank" rel="noopener noreferrer" class="btn-action primary">
      <svg class="svg-icon" viewBox="0 0 24 24"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
      <span>Živý web</span>
    </a>
    <a href="https://github.com/SDragonex/Maturita" target="_blank" rel="noopener noreferrer" class="btn-action secondary">
      <svg class="svg-icon fill" viewBox="0 0 24 24"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/></svg>
      <span>GitHub repozitář</span>
    </a>
  </div>
  <div class="project-meta-specs">
    <div>Typ: <strong>Statický studijní web</strong></div>
    <div>Stack: <strong>Zola, Pagefind, Python, SCSS</strong></div>
    <div>Stav: <strong>Průběžně doplňováno</strong></div>
  </div>
</div>

<figure class="project-doc-preview" data-lightbox-src="/images/projects/maturita.jpg" data-lightbox-alt="Maturita — náhled studijního portálu" role="button" tabindex="0" aria-label="Zvětšit náhled Maturita">
  <img src="/images/projects/maturita.jpg" alt="Maturita — náhled studijního portálu" loading="lazy" decoding="async" referrerpolicy="no-referrer" />
</figure>

## Proč jsem místo sdíleného disku postavil web

Každý rok před maturitou to vypadá stejně: po třídě koluje pět verzí sdílených složek na Google Drivu, rozpadlé `.docx` soubory bez formátování, naskenované sešity focené pod lampičkou a prezentace staré deset let, kde půlka odkazů už neexistuje. Na mobilu se v tom nedá učit vůbec a najít konkrétní pojem napříč předměty znamená otevírat dvacet dokumentů po sobě.

Rozhodl jsem se z toho udělat normální, otevřený studijní web pro **maturitu 2027** — zdarma a přístupný komukoliv, bez ohledu na to, na jakou školu chodí. Základ okruhů zatím vychází z toho, co řeším já na SŠTE Brno (český jazyk, angličtina, počítačové sítě, programování a aplikační software), ale protože celý obsah leží v Markdownu na GitHubu, může postupně růst i o další předměty a obory.

---

## Co na webu zatím najdete (přes 160 studijních stránek)

Vedle samotných otázek jsem tam přidal i praktické rozcestníky — jak vlastně maturita funguje, společný týdenní studijní plán a metodiku pro literární rozbor i maturitní práci:

| Oblast | Rozsah | Co pokrývá |
| :--- | :--- | :--- |
| **Český jazyk a literatura** | 97 děl | Přehledy děl české i světové literatury jako podklad k vlastní četbě a práci s ukázkou |
| **Počítačové sítě a programování** | 26 témat | OSI/ISO, TCP/IP, směrování, přepínání, OOP a datové struktury |
| **Aplikační software** | 26 témat | Linux, Windows, virtualizace, Docker, databáze a SQL |
| **Anglický jazyk** | 20 okruhů | Osnovy, odborná slovní zásoba, modelové projevy a procvičení |
| **Maturitní práce** | 7 oblastí | Od prvotního návrhu a dokumentace až po samotnou obhajobu |

---

## Od Markdownu k okamžitému hledání bez serveru

Nechtěl jsem žádný redakční systém ani databázi, která by se musela platit nebo udržovat. Celý portál jede jako čistě statický web na GitHub Pages:

{% crt() %}
```
[ content/*.md + templates/ + sass/ + static/ ]
                      |
                      v
                [ Zola 0.23 ]  --> HTML za < 1 s
                      |
                      v
              [ Pagefind 1.5 ] --> Statický index do prohlížeče
                      |
                      v
           [ Python před-build check ] --> Kontrola odkazů a hlaviček
                      |
                      v
              [ GitHub Pages ]
```
{% end %}

Nejvíce času ušetřily dvě věci:

* **Vyhledávání přes Pagefind:** Když potřebuješ v autobuse rychle najít rozdíl mezi TCP a UDP nebo zkontrolovat postavu z knihy, nechceš klikat přes menu. Pagefind při sestavení rozseká celý web na malé statické indexy a hledá okamžitě přímo v prohlížeči bez jakéhokoliv backendu.
* **Jednoduchá kontrola odkazů před nasazením:** U skoro dvou stovek stránek se snadno překlepneš v interním odkazu nebo hlavičce souboru. Krátký Python skript před každým nasazením projde soubory a odhalí slepé odkazy dřív, než se web dostane ven.

---

## Upřímný stav projektu

{% alert(warning=true) %}
Portál vzniká průběžně před maturitami v roce 2027. Literární přehledy slouží jako podklad pro vlastní četbu a práci s textem — zatím neprošly plošnou kontrolou učitele a aktuální školní seznamy pro rok 2027 si musí každý ověřit podle své školy.
{% end %}

Celý projekt beru jako živý otevřený sešit. Pokud tam někdo najde chybu, neaktuální informaci nebo chce doplnit další předmět pro ostatní studenty, stačí na GitHubu otevřít Pull Request nebo Issue.
