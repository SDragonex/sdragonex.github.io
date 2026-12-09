---
title: "Impostor: Párty hra na jeden telefon"
description: "Společenská hádací hra rovnou v prohlížeči bez instalace a účtů — jeden hráč slovo nezná a musí zapadnout, ostatní hádají, kdo blafuje."
date: 2024-03-05
weight: 40
---

<div class="project-meta-box">
  <div class="project-meta-links">
    <a href="https://sdragonex.github.io/Impostor/" target="_blank" rel="noopener noreferrer" class="btn-action primary">
      <svg class="svg-icon" viewBox="0 0 24 24"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
      <span>Živý web</span>
    </a>
    <a href="https://github.com/SDragonex/Impostor" target="_blank" rel="noopener noreferrer" class="btn-action secondary">
      <svg class="svg-icon fill" viewBox="0 0 24 24"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/></svg>
      <span>GitHub repozitář</span>
    </a>
  </div>
  <div class="project-meta-specs">
    <div>Typ: <strong>Pass &amp; Play párty hra (PWA)</strong></div>
    <div>Stack: <strong>Vanilla JavaScript, Tailwind CSS, Service Worker</strong></div>
    <div>Stav: <strong>Hratelné v prohlížeči</strong></div>
  </div>
</div>

<figure class="project-doc-preview" data-lightbox-src="/images/projects/impostor.jpg" data-lightbox-alt="Impostor — náhled párty hry" role="button" tabindex="0" aria-label="Zvětšit náhled Impostor">
  <img src="/images/projects/impostor.jpg" alt="Impostor — náhled párty hry" loading="lazy" decoding="async" referrerpolicy="no-referrer" />
</figure>

## Proč jsem ji udělal

Když sedíte s partou v hospodě, na chatě nebo ve vlaku a chcete si zahrát nějakou hádací hru, většina mobilních her to okamžitě zazdí tím, že si každý musí stáhnout aplikaci, založit účet a opisovat kód místnosti. Navíc pak všichni jen koukají do svého telefonu místo toho, aby se bavili mezi sebou.

**Impostor** funguje na **jediném telefonu** přímo v prohlížeči:

1. Otevřeš odkaz, naklikáš počet hráčů a spustíš kolo.
2. Telefon pošleš v kruhu — každý si tajně odklikne své slovo a pošle mobil dál.
3. Pak telefon odložíte doprostřed stolu a mluvíte. Hádá se čistě podle nápověd, reakcí a blafování.

---

## Co je ve hře za režimy a vychytávky

* **Klasický Impostor:** Jeden nebo víc hráčů slovo nezná a musí z nápověd ostatních odhadnout, o čem se zrovna mluví, aniž by se prozradili.
* **Režim Undercover:** Impostor nemá prázdné slovo, ale dostane hodně podobné téma (třeba *Káva vs. Čaj* nebo *Minecraft vs. Roblox*). Ze začátku tak sám neví, že nehraje za tým, dokud se v debatě neukáže rozpor.
* **Poslední šance:** Když skupina někoho odhlasuje jako Impostora, má ještě jednu možnost zvrátit hru tím, že uhodne původní tajné slovo.
* **Vlastní balíčky, jména a modifikátory:** Můžete si uložit jména party, přidat vlastní interní slovíčka, zapnout speciální omezení pro kolo (třeba nápovědy jen na jedno slovo) a počítat si skóre přes celý večer.

---

## Technicky jednoduše

Hra je napsaná v čistém JavaScriptu s Tailwindem, bez herních enginů. Po prvním otevření nebo uložení na plochu funguje i offline (třeba na chatě bez signálu) a jednoduché zvukové efekty si prohlížeč generuje sám přes Web Audio API, takže se nemusí stahovat žádné MP3 soubory.
