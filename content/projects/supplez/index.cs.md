---
title: "SuppleZ: Databáze suplementů a biohackingu"
description: "Webová aplikace o doplňcích stravy, nootropikách a peptidech bez reklam a sledování — s analýzou kombinací a osobním deníkem."
date: 2024-04-12
weight: 30
---

<div class="project-meta-box">
  <div class="project-meta-links">
    <a href="https://sdragonex.github.io/SuppleZ/" target="_blank" rel="noopener noreferrer" class="btn-action primary">
      <svg class="svg-icon" viewBox="0 0 24 24"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
      <span>Živý web</span>
    </a>
    <a href="https://github.com/SDragonex/SuppleZ" target="_blank" rel="noopener noreferrer" class="btn-action secondary">
      <svg class="svg-icon fill" viewBox="0 0 24 24"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/></svg>
      <span>GitHub repozitář</span>
    </a>
  </div>
  <div class="project-meta-specs">
    <div>Architektura: <strong>Webová aplikace / PWA</strong></div>
    <div>Stack: <strong>Vanilla JavaScript, IndexedDB, Service Worker</strong></div>
    <div>Verze: <strong>v4.0 / v4.1</strong></div>
  </div>
</div>

<figure class="project-doc-preview" data-lightbox-src="/images/projects/supplez.jpg" data-lightbox-alt="SuppleZ — náhled databáze suplementů" role="button" tabindex="0" aria-label="Zvětšit náhled SuppleZ">
  <img src="/images/projects/supplez.jpg" alt="SuppleZ — náhled databáze suplementů" loading="lazy" decoding="async" referrerpolicy="no-referrer" />
</figure>

## Proč jsem SuppleZ udělal

Když si člověk hledá informace o doplňcích stravy, nootropikách nebo spánku, narazí skoro vždycky na jednu ze dvou věcí: buď na e-shop, který vám chce prodat vlastní předraženou směs, nebo na náhodné fórum, kde každý doporučuje něco jiného. Zároveň není snadné si rychle pohlídat, co se s čím tluče (třeba zinek se železem při vstřebávání, nebo kombinace 5-HTP se stimulanty) a u většiny trackovacích aplikací si musíte zakládat účet.

**SuppleZ** vznikl jako čistý přehled a osobní zápisník bez reklam, afiliate odkazů a sběru dat. Všechno, co si do něj zapíšete, zůstává jen u vás v prohlížeči (IndexedDB). Po prvním načtení nebo instalaci jako PWA pak běží i bez internetu.

---

## Co v aplikaci je

* **Kontrola kombinací:** Ukáže dvojice, které spolu dávají smysl (např. *kofein + L-theanin*, *D3 + K2 + hořčík*), upozorní na látky, které si při trávení překážejí (*zinek vs. železo*), a vyznačí rizikové lékové kontraindikace.
* **Rozvržení do dne:** Rozdělí látky podle toho, kdy dávají smysl — ráno nalačno, k jídlu s tuky, před tréninkem nebo večer před spaním.
* **Kalkulačka ředění peptidů:** Spočítá koncentraci a objem dávky včetně vykreslení dílků na inzulínové stříkačce (U-100 i U-40), ať se to nemusí počítat z hlavy.
* **Přehled látek a osobní deník:** Látky jsou rozdělené do kategorií (základní zdraví, sport, spánek, nootropika, hormony, peptidy atd.) včetně hodnocení podle dostupných studií. Součástí je jednoduchý deník dávek s možností zálohy do JSONu.

---

## Jak je to napsané

Celá aplikace běží v čistém JavaScriptu bez Reactu nebo jiných velkých frameworků. Start je díky tomu okamžitý, data se drží lokálně v prohlížeči přes **IndexedDB** a **Service Worker** zajistí, že po uložení do telefonu nebo počítače funguje aplikace i offline.
