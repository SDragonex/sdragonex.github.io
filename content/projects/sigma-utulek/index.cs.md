---
title: "Sigma Útulek: Evidenční aplikace v C#"
description: "Týmový školní projekt v C# pro evidenci zvířat v útulku — procvičení OOP, oddělení vrstev a týmové spolupráce přes Git."
date: 2026-01-26
authors: ["Dany Chaker"]
weight: 50
---

<div class="project-meta-box">
  <div class="project-meta-links">
    <a href="https://github.com/SDragonex/sigma-utulek" target="_blank" rel="noopener noreferrer" class="btn-action primary">
      <svg class="svg-icon fill" viewBox="0 0 24 24"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/></svg>
      <span>GitHub repozitář</span>
    </a>
  </div>
  <div class="project-meta-specs">
    <div>Typ: <strong>Konzolová aplikace</strong></div>
    <div>Stack: <strong>C#, .NET, Git</strong></div>
    <div>Forma: <strong>Týmový projekt</strong></div>
  </div>
</div>

## O čem to je

**Sigma Útulek** vznikl jako týmový školní projekt v C#. Nešlo o žádný velký produkční web, ale o poctivou konzolovou aplikaci pro evidenci zvířat v útulku — od příjmu přes vyhledávání a filtrování až po zaznamenání adopce a práci se soubory.

Hlavní smysl nebyl ani tak v samotném výstupu do konzole, jako v tom naučit se psát kód v týmu, rozdělit si ho rozumně na vrstvy (`Model` / `Services` / `UI`), hlídat vstupy a nezamotat se při mergování větví a Pull Requestů na GitHubu.

## Co aplikace umí

* Evidence nových zvířat (druh, věk, pohlaví, zdravotní stav, datum příjmu a adopce).
* Přehledný výpis a vyhledávání nad kolekcí v paměti (`List<Zvire>`).
* Ukládání a načítání záznamů ze souboru, aby se data po vypnutí neztratila.
