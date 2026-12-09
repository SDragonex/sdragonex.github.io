---
title: "Maturita: Otevřený studijní portál"
description: "Otevřené a přehledné zápisky k maturitě pro všechny — zatím pokrývá hlavně češtinu, angličtinu a IT předměty a postupně roste."
date: 2024-05-10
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

## Proč jsem to začal dávat dohromady

Příprava na maturitu často znamená prohrabávat se naskenovanými sešity, starými prezentacemi a nahodilými dokumenty ze sdílených složek, kde polovina věcí nesedí nebo je dávno zastaralá.

**Maturita** je otevřený studijní portál zdarma pro všechny studenty — bez ohledu na školu nebo obor. Zatím na ní najdeš hlavně materiály z **českého jazyka, angličtiny a IT předmětů** (vzniklo to původně kolem našich okruhů na SŠTE Brno), ale celý obsah je na GitHubu jako otevřený repozitář, takže se může postupně rozšiřovat o další předměty pro kohokoliv.

---

## Co na webu zatím je

| Sekce | Rozsah | Co pokrývá |
| :--- | :--- | :--- |
| **Český jazyk a literatura** | 97 děl | Rozbory děl české i světové literatury pro ústní část |
| **Počítačové sítě a programování** | 26 témat | OSI/ISO, TCP/IP, směrování, přepínání, OOP a datové struktury |
| **Aplikační software** | 26 témat | Linux, Windows, virtualizace, Docker, databáze a SQL |
| **Anglický jazyk** | 20 okruhů | Odborná slovní zásoba, každodenní témata a konverzace |
| **Maturitní práce** | 7 okruhů | Postup od návrhu a dokumentace až po samotnou obhajobu |

---

## Jak to celé běží

Celý web je úplně statický na GitHub Pages — žádná databáze ani backend, o který by se musel někdo starat:

* **Zola + SCSS:** Z obyčejných Markdown souborů se celý portál vygeneruje za méně než vteřinu.
* **Vyhledávání přes Pagefind:** Po sestavení se vygeneruje statický vyhledávací index přímo do prohlížeče, takže hledání po celém webu funguje okamžitě bez serveru.
* **Kontrola před nasazením:** Krátký Python skript před každým nasazením projde odkazy a hlavičky souborů, aby na webu nezůstaly rozbité odkazy. Kdokoliv může přes Pull Request poslat opravu nebo přidat nové téma.
