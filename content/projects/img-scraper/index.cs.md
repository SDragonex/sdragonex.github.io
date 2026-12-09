---
title: "IMG-Scraper: Katalog brazilských Matchbox modelů"
description: "Python scraper pro sběr inzerátů a HD fotek vzácných modelů Matchbox Inbrima a Roly Toys z brazilského tržiště Mercado Livre včetně interaktivní webové galerie."
date: 2026-10-16
authors: ["Dany Chaker"]
weight: 60
---

<div class="project-meta-box">
  <div class="project-meta-links">
    <a href="https://sdragonex.github.io/IMG-Scraper/" target="_blank" rel="noopener noreferrer" class="btn-action primary">
      <svg class="svg-icon" viewBox="0 0 24 24"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
      <span>Živý katalog</span>
    </a>
    <a href="https://github.com/SDragonex/IMG-Scraper" target="_blank" rel="noopener noreferrer" class="btn-action secondary">
      <svg class="svg-icon fill" viewBox="0 0 24 24"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/></svg>
      <span>GitHub repozitář</span>
    </a>
  </div>
  <div class="project-meta-specs">
    <div>Typ: <strong>Scraper + Statická galerie</strong></div>
    <div>Stack: <strong>Python 3, JSON/CSV, HTML/JS</strong></div>
  </div>
</div>

<figure class="project-doc-preview" data-lightbox-src="/images/projects/img-scraper.jpg" data-lightbox-alt="IMG-Scraper — náhled fotokatalogu Matchbox Inbrima & Roly Toys" role="button" tabindex="0" aria-label="Zvětšit náhled IMG-Scraper">
  <img src="/images/projects/img-scraper.jpg" alt="IMG-Scraper — náhled fotokatalogu Matchbox Inbrima & Roly Toys" loading="lazy" decoding="async" referrerpolicy="no-referrer" />
</figure>

## O co šlo

Potřeboval jsem posbírat a archivovat fotky a ceny vzácných brazilských modelů autíček **Matchbox Inbrima** (Manaus) a **Roly Toys** (Rio de Janeiro) z brazilského tržiště Mercado Livre. Ručně klikat stovky inzerátů a stahovat po jedné fotce podvozku nebo krabičky nedávalo smysl, tak vznikla sada Python skriptů a k tomu rovnou prohlížecí web.

## Co výsledný katalog umí

* Python skripty projdou nabídky, stáhnou fotky v plném rozlišení bez zbytečné komprese a roztřídí je do složek podle výrobce a modelu.
* Všechna metadata se vyexportují do **JSON** a **CSV**, aby se s nimi dalo pracovat i v Excelu nebo dalších skriptech.
* Statická galerie na GitHub Pages pak umí modely vyhledávat, filtrovat podle série a zvětšovat detaily v lightboxu včetně hromadného stažení fotek jednoho modelu.
