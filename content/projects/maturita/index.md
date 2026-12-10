---
title: "Maturita: Open Study Portal"
description: "How I built an open study portal for 2027 graduation exams with Zola and Pagefind — turning messy shared drives into fast, searchable Markdown notes."
date: 2026-08-26
updated: 2026-10-28
authors: ["Dany Chaker"]
insert_anchor_links: "heading"
weight: 20
---

<div class="project-meta-box">
  <div class="project-meta-links">
    <a href="https://sdragonex.github.io/Maturita/" target="_blank" rel="noopener noreferrer" class="btn-action primary">
      <svg class="svg-icon" viewBox="0 0 24 24"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
      <span>Live Web</span>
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

## Why I Built a Website Instead of Another Shared Drive

Every year before Czech high-school graduation exams (*Maturita*), the same chaos repeats: five overlapping Google Drive folders, broken `.docx` exports, crooked phone photos of handwritten notebooks, and decade-old slides full of dead links. Reading that on a phone is miserable, and looking up a single concept means clicking through twenty separate files.

I wanted to turn those materials into a proper, open study site for **Maturita 2027** — free for anyone, regardless of which school they attend. Right now the notes center on what I'm studying at SŠTE Brno (Czech literature, English, networking, programming, and application software), but everything lives in plain Markdown on GitHub so other students can use it and expand it into more subjects over time.

---

## What's Inside So Far (160+ Study Pages)

Beyond the exam topics themselves, the site includes practical guides on how graduation rules work, a weekly study planner, and step-by-step methodology for both literary analysis and the graduation project defense:

| Section | Scope | Focus |
| :--- | :--- | :--- |
| **Czech Literature** | 97 works | Book summaries and oral-exam context designed to pair with reading actual excerpts |
| **Networking &amp; Programming** | 26 topics | OSI/ISO, TCP/IP, routing, switching, OOP, and data structures |
| **Application Software** | 26 topics | Linux, Windows, virtualization, Docker, databases, and SQL |
| **English** | 20 topics | Outlines, practical vocabulary, sample responses, and practice prompts |
| **Graduation Thesis** | 7 guides | Planning, technical documentation, and preparing for the defense |

---

## From Markdown to Instant Client-Side Search

I intentionally avoided backends or CMS dashboards that require hosting or maintenance. The entire portal compiles into static files deployed on GitHub Pages:

{% crt() %}
```
[ content/*.md + templates/ + sass/ + static/ ]
                      |
                      v
                [ Zola 0.23 ]  --> HTML in < 1 second
                      |
                      v
              [ Pagefind 1.5 ] --> Static search shards
                      |
                      v
            [ Python pre-deploy ] --> Link & frontmatter checks
                      |
                      v
              [ GitHub Pages ]
```
{% end %}

Two pieces made the biggest day-to-day difference:

* **Pagefind full-text search:** When you're on the bus trying to double-check TCP vs. UDP or recall a character from a novel, clicking through nested menus is slow. Pagefind splits the compiled HTML into tiny static index chunks so search runs instantly right inside the browser.
* **Lightweight pre-deploy checks:** With nearly two hundred interconnected pages, typos in internal links or frontmatter sneak in fast. A short Python script validates internal paths and metadata before deployment so broken links don't ship.

---

## Honest Current Status

{% alert(warning=true) %}
This portal is an active work in progress for the 2027 exam cycle. Literature summaries are study aids meant to complement reading the real texts — they haven't undergone a full teacher review yet, and students should still confirm official 2027 reading/topic lists with their own school.
{% end %}

I treat it like an open communal notebook: if you spot an error, outdated rule, or want to contribute topics for another subject, pull requests and issues on GitHub are always welcome.
