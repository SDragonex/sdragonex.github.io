---
title: "Impostor: Single-Phone Party Game"
description: "A single-phone pass-and-play party game in plain JS — why I skipped online lobbies, added Undercover mode, and generated audio in the browser."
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
      <span>Live Web</span>
    </a>
    <a href="https://github.com/SDragonex/Impostor" target="_blank" rel="noopener noreferrer" class="btn-action secondary">
      <svg class="svg-icon fill" viewBox="0 0 24 24"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/></svg>
      <span>GitHub Repository</span>
    </a>
  </div>
  <div class="project-meta-specs">
    <div>Architecture: <strong>Pass &amp; Play Party Game (PWA)</strong></div>
    <div>Stack: <strong>Vanilla JavaScript, Tailwind CSS, Service Worker</strong></div>
    <div>Status: <strong>Playable in Browser</strong></div>
  </div>
</div>

<figure class="project-doc-preview" data-lightbox-src="/images/projects/impostor.jpg" data-lightbox-alt="Impostor — party game preview" role="button" tabindex="0" aria-label="Zoom Impostor preview">
  <img src="/images/projects/impostor.jpg" alt="Impostor — party game preview" loading="lazy" decoding="async" referrerpolicy="no-referrer" />
</figure>

## Why I Avoided Room Codes and Accounts

You know how pub or cabin game nights usually go: someone suggests a quick deduction game, and two minutes later the momentum dies on setup. One person is out of storage, another forgot their password, someone has bad reception, and soon everyone is staring at their own screen instead of each other.

I built **Impostor** around the opposite idea — **one phone** right in the browser:

1. One person opens the link, taps in player names, and picks a category.
2. The phone goes around the table: each player privately peeks at their card and hides it before passing it along.
3. The phone stays on the table, and the whole round plays out face-to-face through clues, reactions, and bluffing.

---

## Mechanics That Keep Rounds Unpredictable

The standard loop ("one player gets a blank card, everyone else knows the word") is great at first, but regular groups quickly learn safe, generic clues. A few additions kept rounds fresh when playtesting with friends:

* **Undercover Mode:** Instead of getting no word, the infiltrator receives a closely paired word (*Coffee vs. Tea*, *Minecraft vs. Roblox*). For the first few clues they genuinely think they are on the main team — which makes their bluffing far more convincing until the clues start subtly clashing.
* **Final Guess:** Getting voted out on one awkward hint shouldn't end the suspense immediately. The accused player gets one last chance to flip the round by guessing the group's secret word.
* **Custom Decks & Modifiers:** You can keep your friend group's names saved locally, add inside-joke words, and toggle optional round twists (like one-word clues or questions only) while keeping score across the night.

---

## Keeping the Tech Simple

It's written in plain JavaScript with Tailwind CSS — no game framework or backend required. Two small implementation choices paid off well in real sessions:

* **Offline support for trips & cabins:** With a **Service Worker**, opening the page once (or adding it to a home screen as a PWA) means the game keeps working even without signal.
* **Generated sound cues:** Instead of bundling external MP3 files that lag or complicate offline caching, short feedback cues are generated directly by the browser using the **Web Audio API**.

{% alert(tip=true) %}
If you're trying it with a group for the first time, play two warm-up rounds in classic mode and then switch on **Undercover** — watching someone slowly realize they have the "wrong" word is half the fun.
{% end %}
