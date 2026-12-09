---
title: "SuppleZ: Supplement & Biohacking Database"
description: "Why I built a zero-framework, local-first supplement database, interaction checker, and peptide calculator in plain JavaScript and IndexedDB."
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
      <span>Live Web</span>
    </a>
    <a href="https://github.com/SDragonex/SuppleZ" target="_blank" rel="noopener noreferrer" class="btn-action secondary">
      <svg class="svg-icon fill" viewBox="0 0 24 24"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/></svg>
      <span>GitHub Repository</span>
    </a>
  </div>
  <div class="project-meta-specs">
    <div>Architecture: <strong>Web App / PWA</strong></div>
    <div>Stack: <strong>Vanilla JavaScript, IndexedDB, Service Worker</strong></div>
    <div>Version: <strong>v4.0 / v4.1</strong></div>
  </div>
</div>

<figure class="project-doc-preview" data-lightbox-src="/images/projects/supplez.jpg" data-lightbox-alt="SuppleZ — supplement database preview" role="button" tabindex="0" aria-label="Zoom SuppleZ preview">
  <img src="/images/projects/supplez.jpg" alt="SuppleZ — supplement database preview" loading="lazy" decoding="async" referrerpolicy="no-referrer" />
</figure>

## Why I Built My Own Reference

Whenever you look up supplements, nootropics, or sleep aids online, you usually land in one of two places: a storefront pushing a "proprietary blend" with inflated claims, or a forum thread where one person swears by megadosing and the next says the exact opposite.

Even trickier is keeping track of **interactions** and **timing**. Knowing that caffeine pairs smoothly with L-theanine, whereas zinc competes with iron for absorption, or that combining 5-HTP with SSRIs carries real risk, shouldn't require opening five browser tabs every time. On top of that, I hated that nearly every tracking app forces account creation and sends personal health notes to a remote server.

**SuppleZ** came out of wanting one clean, ad-free notebook and lookup tool where your stack and logs stay strictly inside your own browser.

---

## Features Built Around Real Friction

Instead of a generic encyclopedia, the app focuses on four practical utilities I kept wishing existed in one place:

| Feature | What problem it solves | Concrete example |
| :--- | :--- | :--- |
| **Interaction Checker** | Highlights synergies, absorption conflicts, and critical warnings across your active stack | `Caffeine + L-theanine` (synergy), `Zinc vs. Iron` (space apart), `5-HTP + SSRI` (red flag) |
| **Circadian Schedule** | Sorts your daily stack into four timing blocks based on how compounds absorb | Fasted morning, breakfast with fats (`D3 + K2 + Omega-3`), pre-workout, evening |
| **Peptide Calculator** | Computes reconstitution concentration and dose volume with a visual `U-100` / `U-40` syringe scale | See the exact tick mark visually instead of doing vial math in your head |
| **Personal Journal** | Local dosage logs, cycles, and subjective notes with JSON export/import | Stored locally in `IndexedDB` — easy to back up anytime |

Entries are organized across nine categories (general health, performance, sleep, fat loss, hormones, nootropics, experimental compounds, steroids, and PCT), listing mechanism of action, half-life, and evidence quality so it's easy to separate well-studied compounds from hype.

---

## Why Plain JavaScript & IndexedDB Instead of React

For this project I deliberately avoided frameworks, bundlers, and npm dependencies. The whole codebase is straightforward browser modules (`database.json`, `interactions.js`, `calculator.js`, `db.js`, `script.js`, and `sw.js`).

```text
Open app -> Service Worker (cached UI shell)
                |
                +--> database.json (catalog + accent-insensitive search)
                +--> interactions.js (live conflict checks on your current stack)
                +--> IndexedDB (personal dosage log & cycles stored on device)
```

Keeping it dependency-free gives instant startup and full ownership over the data layer. After the initial online load (or installing it as a PWA), it also works offline on the go.

---

## Quick Disclaimer

{% alert(note=true) %}
SuppleZ is a personal reference tool and logbook, not medical advice. Categories and evidence tiers are meant for organizing published research and spotting basic interactions — always check with a doctor when dealing with medications or medical conditions.
{% end %}
