+++
title = "Under the Hood of Revolut (And Where Automation Hits a Wall)"
authors = ["Dany Chaker"]
date = 2026-03-24
insert_anchor_links = "heading"
description = "What actually happens in the ~80 ms after you tap a Revolut card, why I went down a rabbit hole reading about Finagle and Vitess, and the uncomfortable trade-off of removing humans from the loop."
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

I caught myself thinking about this the other day while paying with a card abroad. You tap your phone at a terminal in a foreign currency, and before your hand is even back in your pocket, a notification pops up with the exact amount converted at the live rate. Meanwhile, with a traditional bank, the same payment often sits around as a "pending authorization" for two days while you wait for whatever happens overnight.

I'm not a fintech architect and I've never worked at Revolut, so take this as notes from a curious developer digging through engineering talks and architecture write-ups. Watching *CMU Database Group* lectures got me reading more about distributed databases anyway, and Revolut turned out to be a pretty fascinating real-world example of why data modeling changes everything a user feels on the surface.

---

## Overnight Batches vs. Event Streams

When most of us first build something with account balances in SQL, the natural instinct is a table with a `balance` column and a straightforward `UPDATE`:

```sql
UPDATE accounts SET balance = balance - 1500.00 WHERE account_id = 'US123456';
```

In a lot of legacy banks, the core ledger is still built around that kind of mutable state — often running on mainframes that collect temporary holds all day and only do real settlement, netting, and clearing during an **End-of-Day Batch** job in the middle of the night. That's why a wire sent late on Friday afternoon just sits there until Monday.

What stood out to me about Revolut's setup is that there isn't a single mutable "final balance" column acting as the source of truth. They use **Event Sourcing** paired with **CQRS**. Every action — a card swipe, an FX swap, a refund, a fee — gets appended as an immutable event to a log. The number on your phone screen is really just a materialized projection calculated across those historical events.

| Aspect | Traditional Bank | Revolut's Approach |
| :--- | :--- | :--- |
| **State Model** | Mutable row (`UPDATE`) | Append-only Event Store (`Kafka + Vitess`) |
| **Processing** | End-of-Day batch jobs | Continuous real-time event streaming |
| **DB Scaling** | Vertical (bigger mainframes) | Horizontal sharding via Vitess |
| **FX Conversion** | Daily desk rate + markup | Internal FX liquidity router with spot rates |
| **Auditability** | Digging through backups & logs | Replaying the event stream to any timestamp |

{% alert(note=true) %}
With an append-only event log, auditing an account state from three days ago at an exact second doesn't require restoring backups — you just replay events up to that timestamp.
{% end %}

---

## What Happens in Roughly 80 Milliseconds

I tried piecing together the chain of events when you pay in a currency you don't even hold in a vault yet. From the tap at the terminal to the `OK` beep, the budget is roughly 80 milliseconds:

{% crt() %}
```
[ POS Terminal ]
       | (ISO 8583 Authorization Request)
       v
[ Mastercard / Visa Network ]  (< 20 ms)
       |
       v
[ Finagle Edge Gateway ]
       |
       +---> [ FX Engine ]       (live spot conversion: a few ms)
       +---> [ Fraud / ML ]      (geolocation & anomaly scoring)
       +---> [ Vitess Shards ]   (atomic multi-currency debit)
       |
       v
[ 00 Approved ] --------> Terminal beeps OK
       |
       +---> [ Kafka ] -> Push notification to phone + ClickHouse analytics
```
{% end %}

What's neat is how much of it runs in parallel rather than waiting sequentially:
1. The terminal sends an encrypted **ISO 8583** packet over Visa/Mastercard to the nearest edge gateway.
2. That gateway — built on Twitter's **Finagle** RPC framework in **Scala** — verifies signatures and fans the request out.
3. If your local currency vault is empty, the internal FX router checks live order books and picks the best conversion path in a few milliseconds.
4. At the same time, fraud models check basic sanity signals: does the terminal's country roughly line up with your phone's last ping, is the time since your last purchase physically plausible, and does the merchant category look normal?
5. Next, **Vitess** (sharded MySQL) executes an atomic debit and writes the clearing leg without risking lost or double-spent funds.
6. Response code `00 (Approved)` goes back to the terminal, while **Apache Kafka** asynchronously fires off the push notification and feeds analytics.

### Why Scala, Vitess, and ClickHouse

Before looking into it, I half expected either trendy NoSQL hype or massive Oracle enterprise middleware. Instead, the stack is surprisingly pragmatic:

```scala
// Simplified look at parallel risk & FX checks in Scala + Finagle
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

- **Scala & Finagle:** Static typing and non-blocking `Future` composition make it much harder for edge cases like missing currency pairs or rounding glitches to slip into production unnoticed.
- **Vitess:** Easily the most interesting piece to me. Originally built at YouTube to scale MySQL, it solves a real problem: you can't throw bank balances into eventually-consistent NoSQL when you need strict **ACID** guarantees, yet a single MySQL instance won't handle 50 million users. Vitess shards MySQL horizontally (by `user_id` or `account_id`) while keeping relational consistency.
- **ClickHouse:** When you open the spending analytics tab in the app, that query doesn't touch the transactional ledger. Columnar ClickHouse crunches aggregations separately so analytics never slow down card swipes.

---

## The Flip Side: When an Algorithm Is Judge and Jury

The deeper I read into how these systems stay so lean, the clearer the trade-off became.

A traditional bank pays thousands of branch staff and compliance analysts. If a business receives an unusual transfer, someone calls you, asks for an invoice, and clears it. A hyper-automated fintech runs with a tiny fraction of that headcount per million users — which is how it keeps everyday accounts nearly free.

{% alert(warning=true) %}
When a transaction trips an automated AML/KYC heuristic, there isn't a relationship manager reviewing context. An algorithm makes the call — and when in doubt, it freezes the entire account immediately.
{% end %}

That's where all the horror stories come from: your card stops working, support starts with a chatbot, and even human agents are often legally prohibited from telling you why (anti-tipping-off laws). If you happen to be a false positive, untangling it can drag on for weeks.

---

## Why This Stuck With Me

Going through all of this reinforced something I've noticed even on much smaller projects (like working on check-in logic and database rules for [4Fit](/projects/4fit/)): **architecture isn't just backend trivia — it directly dictates the user experience**. What feels like "instant magic" on the phone screen is really the downstream effect of how the data is modeled underneath.

At the same time, it's a sobering reminder of what happens when we automate away the human fallback. Processing 99.5% of global payments in 80 ms is incredible engineering. But that remaining 0.5% — when a regular person gets locked out of their rent money by a statistical threshold — is where you see whether a system was designed with empathy for failure modes or not.

---

## Related

- [4Fit: Mobile Fitness App](/projects/4fit/) — how I handled offline check-in queues and PostgreSQL Row Level Security in practice.
- [Interesting Finds](/interesting/) — *CMU Database Group* lectures and other systems and database resources.
