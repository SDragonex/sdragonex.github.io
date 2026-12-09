---
title: "SuppleZ: Databáze suplementů a biohackingu"
description: "Proč jsem si v čistém JavaScriptu a IndexedDB napsal vlastní databázi suplementů, kontrolu kolizí a kalkulačku peptidů — bez frameworků, reklam a účtů."
date: 2025-12-27
updated: 2026-10-30
authors: ["Dany Chaker"]
insert_anchor_links: "heading"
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

## Proč jsem si radši napsal vlastní přehled

Když si člověk začne dohledávat informace o doplňcích stravy, nootropikách nebo spánku, narazí skoro pokaždé na stejné dva extrémy. Buď skončí na e-shopu, kde má každá druhá kapsle „revoluční patentovanou směs“, nebo na diskuzním fóru, kde jeden uživatel přísahá na obří dávku a druhý tvrdí pravý opak.

Ještě horší je hlídat si **kombinace** a **načasování**. Vědět, že kofein s L-theaninem se pěkně doplňují, ale zinek se železem se při vstřebávání perou, a že kombinace 5-HTP s antidepresivy může být vysloveně nebezpečná — to jsou věci, které člověk nechce lovit pokaždé znovu v pěti záložkách. A u běžných trackovacích aplikací mě navíc nebavilo zakládat si účet a posílat citlivé zdravotní poznámky na cizí server.

**SuppleZ** vznikl přesně z téhle potřeby: mít jeden čistý zápisník a referenci bez reklam, bez affiliate odkazů a s daty uloženými výhradně u sebe v prohlížeči.

---

## Co mi v běžných přehledech chybělo

Místo další obecné wiki jsem aplikaci poskládal kolem čtyř konkrétních problémů, které jsem sám řešil:

| Funkce | K čemu reálně slouží | Příklad z praxe |
| :--- | :--- | :--- |
| **Kontrola interakcí** | Hlídá synergie, kolize při vstřebávání i rizikové lékové kombinace | `Kofein + L-theanin` (synergie), `Zinek vs. Železo` (rozdělit v čase), `5-HTP + SSRI` (červené varování) |
| **Cirkadiánní rozvrh** | Rozdělí zvolený stack do čtyř oken dne podle toho, jak se látky vstřebávají | Ráno nalačno, snídaně s tuky (`D3 + K2 + Omega-3`), před tréninkem, večer před spaním |
| **Kalkulačka peptidů** | Přepočet ředění a objemu dávky včetně vykreslení na stupnici `U-100` a `U-40` | Místo počítání dílků na stříkačce z hlavy vidíš rovnou vizuální rysku |
| **Osobní deník** | Lokální záznamy dávek, cyklů a hodnocení s exportem do JSON | Všechno zůstává v `IndexedDB` — dá se kdykoliv zazálohovat do souboru |

V databázi jsou látky rozdělené do devíti kategorií (zdraví, výkon, spánek, redukce, hormony, nootropika, experimentální látky, steroidy, PCT) a u každé je srovnaný mechanismus účinku, poločas rozpadu i síla dostupných studií — aby bylo na první pohled vidět, co má solidní základ a co je spíš teorie.

---

## Proč čistý JavaScript a IndexedDB bez frameworku

U tohohle projektu jsem si záměrně zakázal React, bundler i jakékoliv cizí závislosti. Celý kód tvoří přímočaré moduly (`database.json`, `interactions.js`, `calculator.js`, `db.js`, `script.js` a `sw.js`).

```text
Otevření webu -> Service Worker (cache rozhraní)
                      |
                      +--> database.json (katalog látek + vyhledávání bez diakritiky)
                      +--> interactions.js (průběžná kontrola kolizí nad aktuálním stackem)
                      +--> IndexedDB (osobní deník a cykly čistě lokálně v zařízení)
```

Má to dvě příjemné výhody: aplikace naběhne v prohlížeči prakticky okamžitě a nad vlastními daty mám úplnou kontrolu. Po prvním načtení (nebo po přidání na plochu jako PWA) navíc funguje i offline — byť první spuštění samozřejmě vyžaduje internet, aby si prohlížeč soubory stáhl.

---

## Důležité upozornění na závěr

{% alert(note=true) %}
SuppleZ je osobní studijní přehled a zápisník, nikoliv lékařské doporučení. Kategorie i hodnocení slouží čistě k přehledu dostupné literatury a bezpečnější orientaci v interakcích — u léků nebo zdravotních potíží má vždycky přednost lékař.
{% end %}
