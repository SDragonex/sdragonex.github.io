+++
title = "Výzva být vidět"
authors = ["Dany Chaker"]
date = 2025-10-21
updated = 2026-12-11
insert_anchor_links = "heading"
description = "Proč jsem přestal pořád dokola předělávat šablony, přestal mazat repozitář a konečně pustil vlastní web ven — a kam se mezitím posunul."
+++

{% crt() %}
```
                            _(_)_                          wWWWw   _  
                @@@@       (_)@(_)   vVVVv     _     @@@@  (___) _(_)_
               @@()@@ wWWWw  (_)\    (___)   _(_)_  @@()@@   Y  (_)@(_)
                @@@@  (___)     `|/    Y    (_)@(_)  @@@@   \|/   (_)\
                 /      Y       \|    \|/    /(_)    \|      |/      |
              \ |     \ |/       | / \ | /  \|/       |/    \|      \|/
              \\|//   \\|///  \\\|//\\\|/// \|///  \\\|//  \\|//  \\\|//
          ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
```
{% end %}

Ani nespočítám, kolikrát jsem smazal a znovu založil repozitář `sdragonex.github.io`. Už dlouho jsem chtěl mít kousek internetu mimo sociální sítě — místo pro svoje projekty a poznámky, nad kterým mám kontrolu.

Předchozí pokusy vždycky ztroskotaly na stejných věcech: zkoušel jsem Jekyll, Hugo, React i Svelte, víkendy jsem ladil vzhled a dvojjazyčnost, pak mě to přestalo bavit nebo jsem si řekl, že vlastně stejně nemám nic dost chytrého, co bych pustil ven. Časem mi došlo, že nekonečné přepisování šablon je jen výmluva, proč nic nevydat.

Nakonec jsem to nechal na jednoduchém statickém buildu se vzhledem tématu [Duckquill](https://duckquill.daudix.one/) a přestal řešit dokonalost. Funguje to v češtině i angličtině, načítá se to hned a zbytečně mě to nebrzdí.

Chci tu mít hlavně normální místo, kde mám pohromadě věci, na kterých dělám, rozdělané nápady a poznámky k tomu, co řeším — psané normálně po svém, bez umělých frází a honění algoritmů.

---

## Jak se web posunul dál

Od prvního publikování na podzim 2025 se z téhle původní poznámky stal plnohodnotný statický web, který se postupně vyčistil a rozšířil podle toho, co jsem u něj reálně potřeboval:

* **Vlastní Node.js build:** Web začínal na generátoru Zola, ale jak přibývaly vlastní úpravy (vyhledávání přes Fuse.js, generované OG náhledy v PNG pro každý článek i sekci, RSS/Atom kanály nebo `llms.txt`), přešel jsem na vlastní skript v Node.js se Sass kompilací. Zachoval jsem čistý minimalismus Duckquillu bez zbytečného balastu a zároveň mám nad každým detailem plnou kontrolu.
* **Dokumentace projektů místo krátkých odkazů:** Ke klasickým zápiskům přibyla sekce [Projekty](/cs/projects/) s kartami a technickým rozborem toho, jak jsou postavené aplikace jako [4Fit](/cs/projects/4fit/), [Maturita](/cs/projects/maturita/) nebo [SuppleZ](/cs/projects/supplez/).
* **Osobitější sekce mimo blog:** Vedle článků teď běží samostatná stránka [Co mě baví](/cs/interests/) o posilování, metalu, Berserkovi a hrách a rozcestník [Zajímavé věci, které jsem našel](/cs/interesting/) v duchu malého webu.

Pořád ale platí to hlavní ze začátku: není to hotový produkt, ale živý zápisník, kam postupně přibývají další věci.

[_Květiny_](https://loveascii.com/flowershtm.html)

---

## Související

- [Architektura vnitřního klidu](/cs/blog/the-architecture-of-inner-peace/) — proč mi dává smysl digitální ticho a návrat k malému webu.
- [Projekty](/cs/projects/) — přehled aplikací a nástrojů, o kterých na webu píšu.
- [Zajímavé věci, které jsem našel](/cs/interesting/) — odkazy, podcasty a přednášky mimo hlavní feedy.
