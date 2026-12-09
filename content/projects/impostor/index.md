---
title: "Impostor: Single-Phone Party Game"
description: "A browser pass-and-play social game with no downloads or accounts — one player doesn't know the secret word and has to bluff while everyone else tries to spot them."
date: 2024-03-05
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

## Why I Made It

When you're out with friends at a pub, cabin, or on a trip, most multiplayer party games kill the mood before round one even starts — everyone has to download a big app, sign up, and join room codes, and then everyone stares at their own phone instead of each other.

**Impostor** runs on **one shared phone** right in the browser:

1. Open the link, pick the player count, and start.
2. Pass the phone around — each player secretly checks their card and passes it on.
3. Put the phone down in the middle of the table and talk. The whole game happens face-to-face through clues and bluffing.

---

## Modes & Features

* **Classic Impostor:** One or more players don't know the secret word and have to figure out what everyone else is talking about without giving themselves away.
* **Undercover Mode:** Instead of a blank card, the infiltrator gets a closely related word (*Coffee vs. Tea*, *Minecraft vs. Roblox*). At first they don't even realize they're on the wrong side until clues start clashing.
* **Final Guess:** When a player gets voted out, they get one last shot to flip the win by guessing the real secret word.
* **Custom Decks & Modifiers:** Save recurring player names, build your own inside-joke word packs, enable round rules (like one-word clues or questions only), and keep score across the night.

---

## Simple Under the Hood

Built with plain JavaScript and Tailwind CSS — no game engines or backend needed. Once loaded or added to a home screen, a Service Worker lets it run offline too, and basic sound cues are generated directly by the browser so there are no extra audio files to download.
