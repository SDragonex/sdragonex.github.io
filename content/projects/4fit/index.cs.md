---
title: "4Fit: Mobilní fitness aplikace"
description: "Jak jsem ve Flutteru a Supabase stavěl mobilní fitness aplikaci s ověřenou docházkou do gymu, offline frontou a databázovými pravidly v PostgreSQL."
date: 2026-02-20
authors: ["Dany Chaker"]
insert_anchor_links: "heading"
weight: 10
---

<div class="project-meta-box">
  <div class="project-meta-links">
    <a href="https://samcejko.eu/4fit/" target="_blank" rel="noopener noreferrer" class="btn-action primary">
      <svg class="svg-icon" viewBox="0 0 24 24"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
      <span>Živý web</span>
    </a>
  </div>
  <div class="project-meta-specs">
    <div>Platforma: <strong>iOS, Android &amp; Web Admin</strong></div>
    <div>Stack: <strong>Flutter, Dart, Supabase, PostgreSQL</strong></div>
    <div>Stav: <strong>Closed Beta</strong></div>
  </div>
</div>

{% alert(note=true) %}
Webová prezentace na `samcejko.eu/4fit/` má momentálně dočasný výpadek. Odkaz tu nechávám, protože na projektu dál průběžně pracuju a poznámky z vývoje platí.
{% end %}

## Jak to celé začalo

Když jsem se bavil s lidmi, kteří chodí cvičit, nebo se samotnými trenéry, všiml jsem si zajímavého rozporu. Na trhu jsou stovky aplikací na zapisování sérií, opakování a makroživin, ale skoro žádná neřeší to, na čem většina lidí v reálu ztroskotá:

1. **Udržet si pravidelnost:** První dva týdny je motivace vysoká, ale jakmile spadne, není nic, co by člověka jednoduše přimělo udržet si týdenní rytmus.
2. **Chaos při hledání trenéra:** Najít si normálního trenéra v okolí často znamená proklikávat náhodné profily na Instagramu a pak si s ním měsíc složitě psát o volných termínech přes WhatsApp.
3. **Chybějící přehled o gymech:** Menší posilovny nemají jednoduché místo, kde by ukázaly své zázemí, ceny a trenéry, kteří v nich reálně působí.

**4Fit** vznikl jako pokus propojit tyhle tři pohledy (cvičenec, trenér, gym) do jedné mobilní aplikace — tak, aby se mezi sériemi dala ovládat jednou rukou a neotravovala složitým nastavováním.

---

## FitCheck, podzemní gymy a falešná GPS

Hlavní mechanikou pro pravidelnost je **FitCheck** — potvrzení návštěvy gymu, ze kterého se počítá týdenní série. Na papíře to zní banálně: uživatel zmáčkne tlačítko, přičte se bod. Jakmile jsem to ale začal psát doopravdy, okamžitě vyskočily dvě docela zajímavé překážky.

První byl **slabý signál**. Spousta posiloven je v suterénu nebo v železobetonových halách, kde mobilní data v šatně vypadnou zrovna ve chvíli, kdy chce člověk udělat check-in. Kdyby aplikace v tu chvíli jen vyhodila chybu připojení, přestane ji člověk používat po třetím tréninku.

Druhá věc byla **férovost série**. Kdyby šel check-in odkliknout z gauče nebo si ho někdo naklikal pětkrát za den, celá série ztratí smysl. Výsledek skončil jako jednoduchá dvouvětvová pipeline:

{% crt() %}
```
[ Uživatel klikne FitCheck ]
         |
         +---> Kontrola polohy (geolocator, ~100 m od gymu)
         +---> Kontrola systémových příznaků falešné GPS
         |
         v
  Je signál / síť dostupná?
    |-- ANO --> Přímý zápis do Supabase + přepočet týdenního cíle
    |-- NE  --> Uložení do lokální SQLite fronty + SharedPrefs
                     |
                     v (po obnovení spojení na pozadí)
                Odeslání se zachovaným časovým razítkem
```
{% end %}

Kromě polohy jsou body navázané na týdenní cíl návštěv, ne na absolutní počet kliknutí — takže „pípnout“ se do gymu víckrát za jedno odpoledne sérii nijak neposune.

---

## Proč Supabase a pravidla přímo v PostgreSQL

Pro backend jsem sáhl po **Supabase** nad **PostgreSQL**. Nejvíc se mi na tom líbila možnost neřešit vlastní autentizační server ani oddělenou chatovací vrstvu, ale zároveň mít pod rukama normální relační databázi.

Při práci s daty klientů a trenérů jsem se naučil jednu důležitou věc: **filtrovat data jen v mobilní aplikaci nestačí**. Pokud má trenér vidět poznámky nebo tréninkovou historii jen svých svěřenců, musí to vynutit samotná databáze, i kdyby někdo zavolal REST endpoint napřímo.

Právě k tomu v PostgreSQL slouží **Row Level Security (RLS)** — přístupová pravidla napsaná přímo nad řádky v tabulkách:

```sql
-- Trenér se k záznamům klienta dostane až po oboustranně potvrzeném propojení
CREATE POLICY "trainers_read_matched_clients"
ON workout_logs
FOR SELECT
USING (
  auth.uid() = user_id
  OR EXISTS (
    SELECT 1 FROM coach_connections c
    WHERE c.client_id = workout_logs.user_id
      AND c.trainer_id = auth.uid()
      AND c.status = 'active'
  )
);
```

Pro správu gymů a schvalování trenérů pak vznikl ještě jednoduchý administrační pohled ve **Flutter Webu**, aby se stejné datové modely a validace nemusely psát dvakrát v jiném jazyce.

---

## Technický přehled po částech

| Část | Použitý nástroj | Proč zrovna tohle |
| :--- | :--- | :--- |
| **Mobilní klient** | [Flutter](https://flutter.dev/) (Dart) | Jedna kódová základna pro iOS i Android bez nutnosti udržovat dvě oddělené aplikace |
| **Backend & DB** | [Supabase](https://supabase.com/) / PostgreSQL | Relační data, real-time chat mezi trenérem a klientem a RLS politiky nad řádky |
| **Lokalizace** | `geolocator` | Ověření vzdálenosti od vybraného gymu a základní detekce emulované polohy |
| **Offline režim** | SQLite & SharedPrefs | Dočasné podržení check-inů při výpadku signálu v šatně nebo suterénu |
| **Web Admin** | Flutter Web | Rychlá správa profilů posiloven a ověřování nových trenérů |

---

## Co mě na tom projektu nejvíc posunulo

Na 4Fitu jsem si poprvé na větším celku osahal, že hezké tmavé rozhraní je vlastně až ta nejviditelnější část práce. Mnohem víc času zabere navrhnout databázová oprávnění tak, aby si role neviděly do soukromých dat, ošetřit slabý signál v terénu a udržet společnou logiku pro mobil i web čistou. Přesně tahle zkušenost mi pak pomohla i při přemýšlení nad tím, jak fungují velké produkční systémy.
