---
title: "SuppleZ: Supplement & Biohacking Database"
description: "A clean web app for evidence-based supplements, nootropics, peptides, interaction checks, and personal protocol tracking without ads or accounts."
date: 2024-04-12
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

## Why I Built SuppleZ

Looking up supplements, nootropics, or sleep aids online usually ends up in one of two places: a storefront trying to sell a proprietary blend, or a forum thread where everyone swears by something different. On top of that, it's tedious to check absorption conflicts (like zinc competing with iron) or riskier interactions, and most health trackers force you to create an account.

**SuppleZ** is a straightforward reference and personal log without ads, affiliate links, or tracking. Everything you save stays locally in your browser via IndexedDB, and once opened or installed as a PWA, it keeps working offline too.

---

## What's Inside

* **Interaction Checker:** Flags helpful combinations (*caffeine + L-theanine*, *D3 + K2 + magnesium*), warns about timing/absorption conflicts (*zinc vs. iron*), and highlights serious contraindications.
* **Daily Timing Blocks:** Organizes compounds into practical windows — fasted morning, with meals/fats, pre-workout, or evening wind-down.
* **Peptide Reconstitution Calculator:** Computes concentration and dose volumes with a visual U-100 / U-40 syringe guide so you don't have to do mental math.
* **Catalog & Personal Log:** Substances grouped across categories (general health, performance, sleep, nootropics, hormones, peptides, etc.) with evidence tiers, plus a local dosage journal with JSON backup export/import.

---

## Under the Hood

It's written in plain JavaScript without React or big runtime dependencies. That keeps startup nearly instant, **IndexedDB** handles all local storage privately on the device, and a **Service Worker** caches the app once loaded so it works offline on the go.
