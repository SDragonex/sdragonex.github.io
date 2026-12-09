---
title: "Sigma Shelter: C# Console Registry"
description: "A team C# school project for managing animal shelter records — focused on OOP structure, layered code, and Git collaboration."
date: 2026-01-26
authors: ["Dany Chaker"]
weight: 50
---

<div class="project-meta-box">
  <div class="project-meta-links">
    <a href="https://github.com/SDragonex/sigma-utulek" target="_blank" rel="noopener noreferrer" class="btn-action primary">
      <svg class="svg-icon fill" viewBox="0 0 24 24"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/></svg>
      <span>GitHub Repository</span>
    </a>
  </div>
  <div class="project-meta-specs">
    <div>Type: <strong>Console Application</strong></div>
    <div>Stack: <strong>C#, .NET, Git</strong></div>
    <div>Format: <strong>Team Project</strong></div>
  </div>
</div>

## What It Is

**Sigma Útulek** started as a team school project in C#. Rather than a big web portal, it's a console application for keeping track of animals in a shelter — intake, searching, filtering, and recording adoptions.

The main goal was practicing how to split code cleanly across layers (`Model` / `Services` / `UI`), validate user input, and work smoothly in a team using Git branches and pull requests without stepping on each other's toes.

## Features

* Register animals with species, age, health notes, intake date, and adoption status.
* Search, list, and filter records stored in memory (`List<Zvire>`).
* Optional save/load support to keep records between runs.
