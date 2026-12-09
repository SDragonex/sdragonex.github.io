---
title: "Impostor: Párty hra na jeden telefon"
description: "Párty hra na jeden telefon v čistém JS — proč jsem místo online lobby udělal pass-and-play režim, mód Undercover a lokální zvuky bez MP3."
date: 2026-08-03
updated: 2026-10-16
authors: ["Dany Chaker"]
insert_anchor_links: "heading"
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

## Proč jsem nechtěl další hru s kódem místnosti

Znáte to z hospody, vlaku nebo chaty: někdo navrhne rychlou hádací hru a během dvou minut to celé umře na logistice. Jeden nemá místo v telefonu, druhý si pamatuje heslo jen do půlky, třetímu padá signál a nakonec všichni čumí do vlastních displejů místo toho, aby se bavili u stolu.

**Impostor** jsem postavil přesně opačně — na **jediný telefon** rovnou v prohlížeči:

1. Někdo otevře odkaz, nakliká jména hráčů a vybere kategorii.
2. Mobil se pošle dokola po stole: každý si na chvíli zakryje displej rukou, podívá se na své zadání a mobil zase schová.
3. Pak se telefon odloží doprostřed stolu. Celá hra běží čistě v konverzaci podle nápověd, pohledů a blafování.

---

## Co dělá jednotlivá kola zajímavá

Klasická varianta „jeden člověk nezná slovo a ostatní hádají“ je zábavná prvních pár kol, ale zkušenější parta si rychle najde bezpečné nápovědy. Proto jsem do hry přidal několik mechanik, které dynamiku kolem stolu pěkně rozhodí:

* **Režim Undercover:** Místo prázdného políčka dostane „vetřelec“ příbuzné, ale jiné slovo z připravených dvojic (např. *Káva vs. Čaj* nebo *Minecraft vs. Roblox*). První kolo tak sám netuší, že hraje proti ostatním — což dělá jeho nápovědy mnohem upřímnější, než se v debatě začne zdát něco divného.
* **Poslední šance po odhlasování:** Aby hra neskončila zklamáním jen proto, že skupinu trklo jedno nešťastné slovo, může odhlasovaný Impostor ještě zkusit uhodnout tajné heslo a otočit výsledek kola.
* **Vlastní balíčky a modifikátory:** Kromě základních kategorií si jde uložit partu hráčů na další večer, dopsat vlastní interní slovíčka z vašich zážitků a zapnout pravidla pro kolo (třeba nápovědy pouze jedním slovem nebo jen formou otázky).

---

## Jak je to udělané pod povrchem

Celá hra je v čistém JavaScriptu s Tailwindem, bez herního enginu nebo serveru. Dvě drobnosti se při reálném hraní ukázaly jako překvapivě praktické:

* **Offline režim na chaty a do vlaku:** Díky **Service Workeru** stačí hru jednou otevřít (nebo si ji uložit na plochu telefonu jako PWA) a pak už nepotřebuje připojení k internetu.
* **Jednoduché zvukové efekty přímo v kódu:** Místo stahování balíku MP3 souborů, které se na slabé síti zpožďují nebo rozbíjí offline cache, si prohlížeč krátké zvukové signály vygeneruje sám přes **Web Audio API**.

{% alert(tip=true) %}
Pokud hru zkoušíte poprvé ve větší skupině, zkuste po dvou zahřívacích kolech zapnout režim **Undercover** — většina lidí si vůbec nevšimne, že nehraje za většinu, dokud nepadne třetí nápověda.
{% end %}
