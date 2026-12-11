+++
title = "Jak vlastně funguje Revolut pod kapotou (a kdy to skřípe)"
authors = ["Dany Chaker"]
date = 2026-03-24
insert_anchor_links = "heading"
description = "Když přiložíte kartu k terminálu a telefon zavibruje dřív, než vyjede účtenka – co se vlastně stalo na pozadí, proč jsem si dohledával Finagle a Vitess a kde má slepá automatizace problém."
+++

{% crt() %}
```
       ______     ______     __   __   ______     __         __  __     ______ 
      /\  == \   /\  ___\   /\ \ / /  /\  __ \   /\ \       /\ \/\ \   /\__  _\
      \ \  __<   \ \  __\   \ \ \'/   \ \ \/\ \  \ \ \____  \ \ \_\ \  \/_/\ \/
       \ \_\ \_\  \ \_____\  \ \__|    \ \_____\  \ \_____\  \ \_____\    \ \_\
        \/_/ /_/   \/_____/   \/_/      \/_____/   \/_____/   \/_____/     \/_/
```
{% end %}

Nedávno jsem nad tím přemýšlel u obyčejného placení kartou. Člověk pípne telefonem nebo kartou v cizí měně a ještě než stihne schovat ruku do kapsy, přijde push notifikace s přesnou částkou přepočtenou aktuálním kurzem. U klasické banky přitom tatáž platba visí dva dny jako „nezaúčtovaná blokace“ a kurz se člověk dozví, až když si systém v noci udělá pořádek.

Nejsem bankovní architekt a v Revolutu jsem nikdy nepracoval, ale přesně tenhle kontrast mi nedal spát. Začal jsem si proto dohledávat inženýrské přednášky, články od bývalých lidí z Revolutu a rozbory jejich stacku (hodně mě k tomu nakoplo i sledování videí od *CMU Database Group* o tom, jak se dnes navrhují databáze). Postupně mi z toho vylezlo pár věcí, které dávají překvapivě jasný smysl.

---

## Noční uzávěrky vs. proud událostí

Když člověk řeší účty v SQL poprvé, napadne ho tabulka `accounts`, sloupec `balance` a jednoduchý `UPDATE`:

```sql
UPDATE accounts SET balance = balance - 1500.00 WHERE account_id = 'CZ123456';
```

Jenže u klasické banky je jádro často starší než my všichni dohromady – někde v pozadí běží mainframe nebo relační monolit, který přes den platby jen „pozastaví“ a skutečné účtování, clearing a mezibankovní párování spustí až v noci v dávce (**End-of-Day Batch**). Proto převod poslaný v pátek po páté odpoledne často stojí až do pondělí.

U moderních fintechů typu Revolutu mě nejvíc zaujalo to, že oni tenhle „aktuální zůstatek“ jako jediný primární stav vůbec neberou. Místo přepisování jednoho čísla v tabulce staví na **Event Sourcingu** a **CQRS** (oddělení zápisu a čtení). Každá akce – autorizace, směna měny, vrácení peněz, poplatek – se jen připíše jako neměnná událost na konec logu. Číslo, které pak vidím v mobilu, je v podstatě jen průběžně počítaný pohled přes všechny události od založení účtu.

| Co se porovnává | Klasická banka | Přístup Revolutu |
| :--- | :--- | :--- |
| **Uložení stavu** | Přepisovaný řádek (`UPDATE`) | Append-only log událostí (`Kafka + Vitess`) |
| **Kdy se počítá** | Většinou noční dávky (EOD Batch) | Průběžně v reálném čase (streaming) |
| **Škálování DB** | Větší server (vertikálně) | Rozdělení po shardech (horizontálně přes Vitess) |
| **Směna měn** | Denní kurzovní lístek s přirážkou | Vlastní FX router napojený na spotovou likviditu |
| **Audit historie** | Složitá rekonstrukce z logů a záloh | Přehrání událostí ke konkrétnímu času |

{% alert(note=true) %}
Díky append-only logu se při auditu nemusí nikdo hrabat v týden starých zálohách – stav účtu ke konkrétní vteřině v minulosti je prostě výsledek přehrání událostí až po daný timestamp.
{% end %}

---

## Co se stihne za zhruba 80 milisekund

Zkusil jsem si poskládat, co všechno musí proběhnout ve chvíli, kdy jsem někde v zahraničí, mám na účtu jen koruny a eura a pípnu kartou třeba v jiném státě a jiné měně. Rozpočet na celou autorizaci je zhruba kolem 80 ms, než terminál zapípá `OK`:

{% crt() %}
```
[ Platební terminál ]
       | (ISO 8583 požadavek)
       v
[ Mastercard / Visa síť ]  (< 20 ms)
       |
       v
[ Finagle Edge Gateway ]
       |
       +---> [ FX modul ]        (spotový kurz: pár ms)
       +---> [ Fraud / ML ]      (kontrola anomálií a polohy)
       +---> [ Vitess shardy ]   (atomický zápis a stržení)
       |
       v
[ 00 Approved ] --------> Terminál pípne
       |
       +---> [ Kafka ] -> Push notifikace do mobilu + analytika v ClickHouse
```
{% end %}

Nejvíc mě na tom baví, jak to není jeden velký sériový řetěz, ale spousta věcí běžících paralelně:
1. Z terminálu jde šifrovaná zpráva standardu **ISO 8583** přes Mastercard nebo Visu na nejbližší gateway.
2. Vstupní brána (postavená nad Twitterovým frameworkem **Finagle** v jazyce **Scala**) ověří kryptografii a rozpošle požadavek dál.
3. Když nemám na účtu danou cizí měnu, interní FX engine si během pár milisekund vytáhne kurz ze svých order booků a spočítá, z jaké měny se to vyplatí strhnout.
4. Souběžně s tím běží kontrola podvodů – jestli poloha terminálu aspoň zhruba sedí s posledním pohybem telefonu a jestli celá transakce nevypadá divně.
5. Pak teprve nastoupí databázová vrstva (**Vitess** nad MySQL), která musí atomicky odepsat peníze z jednoho účtu a zapsat clearingový záznam, aniž by se cokoli ztratilo nebo zdvojilo.
6. Nakonec se vrátí kód `00 (Approved)` a teprve asynchronně přes **Apache Kafka** letí push notifikace do telefonu a záznam do analytiky.

### Proč zrovna Scala, Vitess a ClickHouse

Původně jsem čekal, že taková firma pojede buď na něčem super „hyped“, nebo naopak na nějakém bankovním korporátním balíku od Oracle. Místo toho si Revolut poskládal docela pragmatickou kombinaci open-source nástrojů:

```scala
// Zjednodušená ukázka toho, jak ve Finagle běží paralelní kontrola rizika a kurzu
def apply(req: PaymentRequest): Future[PaymentResponse] = {
  val riskAssessment = fraudEngine.evaluateRisk(req)
  val exchangeRate   = fx.getSpotRate(req.baseCurrency, req.targetCurrency)

  Future.join(riskAssessment, exchangeRate).flatMap { case (risk, rate) =>
    if (risk.isFraudulent) {
      Future.value(PaymentResponse.Declined("Risk threshold exceeded"))
    } else {
      ledger.executeAtomicTransfer(req, rate).map { tx =>
        PaymentResponse.Approved(tx.authorizationCode)
      }
    }
  }
}
```

- **Scala & Finagle:** Statická typovka a neblokující `Future` volání. U peněz prostě nechcete, aby vám chybějící měna nebo zaokrouhlení spadlo až za běhu v produkci.
- **Vitess:** Tohle mě zaujalo asi nejvíc – vzniklo to kdysi v YouTube pro škálování MySQL. Peníze se nedají jen tak hodit do NoSQL s „eventual consistency“, protože potřebujete tvrdé **ACID** transakce. Vitess umí rozdělit MySQL na stovky shardů třeba podle `user_id`, takže databáze dál drží konzistenci, ale neklekne pod náporem desítek milionů lidí.
- **ClickHouse:** Když si v aplikaci otevřete přehled, kolik jste za poslední rok utratili za jídlo, ten dotaz nejde do hlavní transakční databáze, aby ji nebrzdil. Sloupcová databáze ClickHouse tyhle agregace spočítá bokem skoro okamžitě.

---

## Druhá strana mince: když o vás rozhoduje jen skript

Čím víc jsem o tom četl, tím víc mi docházelo, proč má Revolut tak zvláštní pověst. Technicky je to obdivuhodně postavený stroj, ale každá optimalizace si někde vybere daň.

Tradiční banka má spoustu poboček, osobních bankéřů a lidí na compliance. Když firmě přijde podezřele vysoká platba, někdo zvedne telefon, vyžádá si fakturu a věc se během odpoledne vyřeší. Fintech má ale na milion uživatelů jen zlomek zaměstnanců – jinak by si tu nulovou marži na běžných účtech nemohl dovolit.

{% alert(warning=true) %}
Jakmile vaše platba zavadí o některé z automatických AML/KYC pravidel, nerozhoduje člověk s kontextem. Rozhodne heuristika – a když si není jistá, raději účet okamžitě zmrazí.
{% end %}

Pak nastává scénář, na který si lidé na internetu stěžují nejčastěji: účet se zablokuje, na podpoře nejdřív narazíte na bota a i živý operátor vám často nesmí říct důvod (kvůli zákonným pravidlům proti „tipping-off“ u praní peněz). Když jste jen obyčejný člověk, který se trefil do *false positive*, můžete na kontrolu dokladů čekat týdny.

---

## Co jsem si z toho odnesl já

Celé tohle zkoumání mi připomnělo jednoduchou věc, kterou ostatně řeším i u mnohem menších projektů (třeba když jsem dělal check-iny a databázová pravidla pro [4Fit](/cs/projects/4fit/)): **architektura není jen o tom, co uživatel vidí na obrazovce**. Skoro všechno, co nám na aplikaci připadá jako „magie“ nebo „rychlé UX“, je ve skutečnosti důsledek toho, jak jsou pod tím poskládaná data.

A zároveň je na tom krásně vidět i limit čisté automatizace. Postavit systém, který v 99,5 % případů odpoví za 80 ms po celé planetě, je neuvěřitelné inženýrství. Ale teprve to zbývající půlprocento – kdy se něco pokazí a na druhé straně sedí skutečný člověk se zablokovanými penězi – ukazuje, jestli jsme při navrhování nezapomněli, pro koho ten software vlastně píšeme.

---

## Související

- [4Fit: Mobilní fitness aplikace](/cs/projects/4fit/) — jak jsem řešil offline frontu a přístupová pravidla přímo v PostgreSQL (RLS).
- [Zajímavé věci, které jsem našel](/cs/interesting/) — přednášky *CMU Database Group* a další zdroje o databázích a systémech.