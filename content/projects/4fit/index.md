---
title: "4Fit: Mobile Fitness App"
description: "How I built a cross-platform fitness app with Flutter and Supabase — tackling location-verified gym check-ins, offline sync, and PostgreSQL row-level security."
date: 2026-02-20
authors: ["Dany Chaker"]
insert_anchor_links: "heading"
weight: 10
---

<div class="project-meta-box">
  <div class="project-meta-links">
    <a href="https://samcejko.eu/4fit/" target="_blank" rel="noopener noreferrer" class="btn-action primary">
      <svg class="svg-icon" viewBox="0 0 24 24"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
      <span>Live Web</span>
    </a>
  </div>
  <div class="project-meta-specs">
    <div>Platform: <strong>iOS, Android &amp; Web Admin</strong></div>
    <div>Stack: <strong>Flutter, Dart, Supabase, PostgreSQL</strong></div>
    <div>Status: <strong>Closed Beta</strong></div>
  </div>
</div>

{% alert(note=true) %}
The landing page at `samcejko.eu/4fit/` is temporarily experiencing an outage. I'm keeping the link here while it's being restored and continuing work on the project notes.
{% end %}

## How It Started

Talking to friends who train regularly — and a few coaches — I noticed an odd gap. There are hundreds of apps for logging sets, reps, and macros, yet almost none address the three simple bottlenecks people actually hit around gyms:

1. **Staying consistent:** Motivation is easy in week one, but once it dips, most tools feel like extra paperwork instead of helping you protect a weekly habit.
2. **Trainer discovery & scheduling:** Finding a trustworthy local coach still means browsing random Instagram pages and losing hours in WhatsApp DMs just to agree on a time slot.
3. **Visibility for local gyms:** Smaller neighborhood gyms rarely have a clean spot to show their equipment, pricing, and accredited trainers together.

**4Fit** started as an attempt to connect those three sides — gym-goers, trainers, and gyms — in one high-contrast mobile app designed to be usable with one hand between sets.

---

## FitCheck, Basement Gyms, and Spoofed GPS

The core consistency loop is **FitCheck**: a quick attendance check-in that builds a weekly streak. On paper it sounds trivial — tap a button, increment a counter. Once I actually built it, two real-world edge cases showed up immediately.

First was **dead reception**. A surprising number of gyms sit in basements or concrete shells where mobile signal vanishes right at the locker room. If an attendance button throws a network error three times in a row, people simply stop using it.

Second was **keeping streaks honest**. If you can tap check-in from your couch or log five visits in one afternoon, the streak loses meaning. That led to a simple two-path check-in flow:

{% crt() %}
```
[ User taps FitCheck ]
         |
         +---> Proximity check (geolocator, ~100 m radius)
         +---> OS flag check for mocked / spoofed location
         |
         v
  Network available?
    |-- YES --> Direct write to Supabase + weekly goal update
    |-- NO  --> Queue locally in SQLite + SharedPrefs
                     |
                     v (when connection returns)
                Sync check-in with original timestamp
```
{% end %}

On top of the proximity check, streak progress ties to weekly attendance targets rather than raw tap counts — so checking in multiple times on the same afternoon doesn't game the system.

---

## Enforcing Permissions Inside PostgreSQL (RLS)

For the backend, I went with **Supabase** on top of **PostgreSQL**. It gave me authentication, real-time chat between clients and coaches, and a proper relational database without maintaining separate backend boilerplate.

The biggest engineering lesson here was simple: **filtering data in the mobile UI isn't security**. If a trainer should only see workout notes from clients they are actively coaching, the database itself has to enforce that boundary even if someone hits the API directly.

PostgreSQL **Row Level Security (RLS)** handles that cleanly right at the table layer:

```sql
-- Trainers can only read client workout logs after a confirmed active match
CREATE POLICY "trainers_read_matched_clients"
ON workout_logs
FOR SELECT
USING (
  auth.uid() = user_id
  OR EXISTS (
    SELECT 1 FROM coach_connections c
    WHERE c.client_id = workout_logs.user_id
      AND c.trainer_id = auth.uid()
      AND c.status = 'active'
  )
);
```

I also built a lightweight admin view with **Flutter Web** for reviewing trainer profiles and gym listings so core models and validation stayed in one codebase.

---

## Stack Breakdown

| Layer | Choice | Why it fit |
| :--- | :--- | :--- |
| **Mobile App** | [Flutter](https://flutter.dev/) (Dart) | Single codebase for iOS and Android without maintaining two parallel native apps |
| **Backend & DB** | [Supabase](https://supabase.com/) / PostgreSQL | Relational storage, real-time messaging, and row-level security policies |
| **Geolocation** | `geolocator` | 100m gym radius validation plus OS-level mock location detection |
| **Offline Queue** | SQLite &amp; SharedPrefs | Holds check-ins locally when basement gyms have zero signal |
| **Admin Portal** | Flutter Web | Desktop interface for verifying trainers and managing gym profiles |

---

## What I Took Away

4Fit taught me quickly that the dark-mode mobile UI is only the visible tip of the project. Spending time getting role permissions right in PostgreSQL, handling intermittent connectivity gracefully, and sharing data models cleanly across mobile and web mattered far more — and shaped how I think about system design in general.
