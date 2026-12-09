---
title: "4Fit: Mobilní fitness aplikace"
description: "Multiplatformní mobilní aplikace propojující cvičence, trenéry a posilovny — postavená ve Flutteru a Supabase."
date: 2024-06-15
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

## Proč 4Fit vznikl

Většina fitness aplikací jsou jen digitální tabulky na zapisování sérií a vah. V reálu ale lidé kolem posiloven řeší spíš tři úplně obyčejné věci:

1. **Udržet si pravidelnost:** Po lednovém nadšení spousta lidí za pár týdnů odpadne, a najít si normálního trenéra v okolí je složité naslepo.
2. **Komunikace pro trenéry:** Trenéři ztrácí hromadu času domlouváním termínů přes zprávy na Instagramu nebo WhatsAppu a ručním hlídáním kalendáře.
3. **Propojení s gymy:** Samotné posilovny často nemají jednoduchý přehled, jak lidem ukázat místní trenéry nebo je udržet v pravidelném režimu.

**4Fit** tohle spojuje do jedné aplikace:

* **FitCheck:** Jednoduchá docházka do gymu ověřená polohou, která drží týdenní sérii bez složitého vyplňování.
* **Hledání trenéra:** Přehled trenérů podle lokality, zaměření a recenzí — po propojení se otevře společný chat a domluva tréninků na jednom místě.
* **Mapa posiloven:** Přehled gymů v okolí s ceníkem, vybavením a tím, jací trenéři tam působí.

---

## Jak je to technicky poskládané

| Část | Technologie | Proč zrovna tohle |
| :--- | :--- | :--- |
| **Mobilní aplikace** | [Flutter](https://flutter.dev/) (Dart) | Jeden kód pro iOS i Android, plynulé vykreslování bez nutnosti udržovat dvě oddělené aplikace |
| **Backend & Auth** | [Supabase](https://supabase.com/) | Relační PostgreSQL databáze, pravidla přístupu přímo nad řádky (RLS) a real-time chat |
| **Poloha (FitCheck)** | `geolocator` | Výpočet vzdálenosti od gymu v okruhu zhruba 100 m a kontrola falešné GPS ze systému |
| **Offline fronta** | SQLite & SharedPrefs | V podzemních posilovnách bývá slabý signál — check-in se uloží lokálně a odešle hned po připojení |
| **Administrační web** | Flutter Web | Jednoduché rozhraní pro správu profilů posiloven a schvalování trenérů |

---

## Pár detailů z vývoje

### FitCheck a ochrana proti falešné GPS
Aby týdenní série dávaly smysl, nejde je jen tak naklikat z gauče. Aplikace při check-inu kontroluje vzdálenost od partnerského gymu a na Androidu i iOS hlídá systémové příznaky emulované polohy. Body za sérii jsou navíc navázané na týdenní cíl, takže nemá cenu do gymu „pípnout“ pětkrát za den.

### Bezpečnost dat v PostgreSQL (RLS)
Zdravotní poznámky a konverzace mezi klientem a trenérem nehlídá jen frontend. Přístupy jsou omezené přímo přes **Row Level Security** v databázi — každý uživatel vidí jen své záznamy a trenér se k datům klienta dostane až po oboustranném potvrzení.

### Tmavé rozhraní do posilovny
Celá aplikace běží v tmavém režimu navrženém na rychlé ovládání jednou rukou mezi sériemi.
