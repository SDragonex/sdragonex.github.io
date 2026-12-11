+++
title = "The challenge to be viewed"
authors = ["Dany Chaker"]
date = 2025-10-21
updated = 2026-12-11
insert_anchor_links = "heading"
description = "Why I finally stopped tweaking templates, stopped recreating my GitHub Pages repo, and put a personal site online — and how it evolved since."
+++

{% crt() %}
```
                            _(_)_                          wWWWw   _  
                @@@@       (_)@(_)   vVVVv     _     @@@@  (___) _(_)_
               @@()@@ wWWWw  (_)\    (___)   _(_)_  @@()@@   Y  (_)@(_)
                @@@@  (___)     `|/    Y    (_)@(_)  @@@@   \|/   (_)\
                 /      Y       \|    \|/    /(_)    \|      |/      |
              \ |     \ |/       | / \ | /  \|/       |/    \|      \|/
              \\|//   \\|///  \\\|//\\\|/// \|///  \\\|//  \\|//  \\\|//
          ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
```
{% end %}

I honestly can't count how many times I deleted and recreated my `sdragonex.github.io` repository. For a long time I kept wanting a quiet corner of the internet outside social media — a place for my projects and notes that I actually control.

Each previous attempt died for pretty simple reasons: I'd try Jekyll, Hugo, React, or Svelte, spend a weekend tweaking themes and bilingual routing, get annoyed with how bloated it felt, or second-guess whether anything I had to write was worth putting out in public. Eventually I realized I was just using refactoring as an excuse not to hit publish.

So I settled on the [Duckquill](https://duckquill.daudix.one/) aesthetic on top of a lightweight static setup and stopped chasing perfection. It stays readable in both Czech and English, loads fast, and doesn't get in the way.

Right now I mostly just want a straightforward place where my projects, half-formed ideas, and technical notes live in one spot — written by me, without AI-generated fluff or trying to impress an algorithm.

---

## How the Site Evolved

Since that first post in October 2025, this minimal starting point turned into a proper bilingual static site shaped around what I actually wanted to keep here:

* **Custom Node.js build pipeline:** The site started on Zola, but as custom needs grew — Fuse.js search indexing, auto-generated PNG OpenGraph cards for every post and section, RSS/Atom feeds, and `llms.txt` — I moved the build to my own Node.js script with Sass compilation. It keeps Duckquill's lightweight look intact while giving me full control over every detail.
* **Project write-ups beyond bare links:** Alongside blog posts, the [Projects](/projects/) section now holds visual cards and technical breakdowns for apps like [4Fit](/projects/4fit/), [Maturita](/projects/maturita/), and [SuppleZ](/projects/supplez/).
* **More personal corners off the blog:** Beyond articles, there is now a dedicated [What I'm Into](/interests/) page covering training, heavy music, Berserk, and gaming, plus an [Interesting Finds](/interesting/) shelf built in the spirit of the small web.

The original rule still stands: it isn't meant to be a finished brochure, just an honest notebook that grows over time.

[_Flowers_](https://loveascii.com/flowershtm.html)

---

## Related

- [The Architecture of Inner Peace](/blog/the-architecture-of-inner-peace/) — on digital quiet and coming back to the small web.
- [Projects](/projects/) — overview of the apps and tools documented on the site.
- [Interesting Finds](/interesting/) — bookmarks, podcasts, and talks outside algorithmic feeds.
