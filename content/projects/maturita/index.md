---
title: "Maturita: Open Study Portal"
description: "Free, structured graduation exam notes open to anyone — currently covering Czech, English, and IT subjects and steadily expanding."
date: 2024-05-10
weight: 20
---

<div class="project-meta-box">
  <div class="project-meta-links">
    <a href="https://sdragonex.github.io/Maturita/" target="_blank" rel="noopener noreferrer" class="btn-action primary">
      <svg class="svg-icon" viewBox="0 0 24 24"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
      <span>Live Site</span>
    </a>
    <a href="https://github.com/SDragonex/Maturita" target="_blank" rel="noopener noreferrer" class="btn-action secondary">
      <svg class="svg-icon fill" viewBox="0 0 24 24"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/></svg>
      <span>GitHub Repository</span>
    </a>
  </div>
  <div class="project-meta-specs">
    <div>Type: <strong>Static Study Portal</strong></div>
    <div>Stack: <strong>Zola, Pagefind, Python, SCSS</strong></div>
    <div>Status: <strong>Continuously Updated</strong></div>
  </div>
</div>

<figure class="project-doc-preview" data-lightbox-src="/images/projects/maturita.jpg" data-lightbox-alt="Maturita — study portal preview" role="button" tabindex="0" aria-label="Zoom Maturita preview">
  <img src="/images/projects/maturita.jpg" alt="Maturita — study portal preview" loading="lazy" decoding="async" referrerpolicy="no-referrer" />
</figure>

## Why I Started It

Studying for high school graduation exams (*Maturita*) usually means digging through scanned notebooks, outdated slides, and messy shared drives full of dead links and half-broken notes.

**Maturita** is a free, open study portal meant for any student preparing for graduation — not tied to a single school. Right now it covers **Czech literature, English, and IT subjects** (since it grew out of notes around SŠTE Brno), and everything lives on GitHub so anyone can use it or contribute notes for other subjects over time.

---

## What's Inside So Far

| Section | Scope | Focus |
| :--- | :--- | :--- |
| **Czech Literature** | 97 works | Context and breakdowns of Czech and world books for the oral exam |
| **Networking & Programming** | 26 topics | OSI/ISO, TCP/IP, routing, switching, OOP, and data structures |
| **Application Software** | 26 topics | Linux, Windows, virtualization, Docker, databases, and SQL |
| **English** | 20 topics | Technical vocabulary, everyday topics, and speaking prompts |
| **Graduation Thesis** | 7 guides | System planning, documentation, and defense preparation |

---

## How It Runs

Everything is completely static on GitHub Pages with no backend to maintain:

* **Zola + SCSS:** Compiles hundreds of Markdown notes in under a second.
* **Pagefind Search:** Generates static WebAssembly search shards right into the browser so full-text search works instantly without a server.
* **Pre-Deploy Checks:** A short Python script verifies internal links and frontmatter before publishing, and anyone can open a pull request to fix typos or add new topics.
