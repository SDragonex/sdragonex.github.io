---
title: "4Fit: Mobile Fitness App"
description: "A cross-platform fitness app connecting gym-goers, trainers, and gyms — built with Flutter and Supabase."
date: 2024-06-15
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

## Why 4Fit Exists

Most fitness apps are just digital spreadsheets for logging sets and reps. In practice, people around gyms usually run into much simpler problems:

1. **Staying consistent:** After the initial motivation wears off, it's easy to drop out — and finding a good local coach is mostly guesswork.
2. **Trainer scheduling:** Coaches waste hours chasing clients across Instagram and WhatsApp DMs and juggling calendars manually.
3. **Connecting gyms and members:** Local gyms often lack an easy way to surface accredited coaches or keep members engaged.

**4Fit** puts all three in one place:

* **FitCheck:** Location-verified gym check-ins that track weekly streaks without tedious logging.
* **Trainer Discovery:** Filter trainers by location, specialty, and reviews — once you match, chat and scheduling open right inside the app.
* **Gym Directory:** Local gym map with pricing, equipment info, and resident coaches.

---

## How It's Built

| Part | Technology | Why this choice |
| :--- | :--- | :--- |
| **Mobile App** | [Flutter](https://flutter.dev/) (Dart) | Single codebase for iOS and Android with smooth native rendering |
| **Backend & Auth** | [Supabase](https://supabase.com/) | Relational PostgreSQL, Row Level Security (RLS), and real-time chat |
| **Geolocation (FitCheck)** | `geolocator` | 100m geofence radius checks with OS-level mock location detection |
| **Offline Queue** | SQLite &amp; SharedPrefs | Basement gyms often have zero reception — check-ins save locally and sync later |
| **Admin Portal** | Flutter Web | Desktop tool for reviewing trainer profiles and managing gym listings |

---

## A Few Engineering Notes

### FitCheck & Anti-Mocking
Habit streaks only stay meaningful if they reflect real gym visits. The client checks GPS proximity against the gym's coordinates and inspects Android/iOS flags for spoofed locations. Rewards are tied to realistic weekly goals rather than spamming check-ins.

### Database-Level Permissions (PostgreSQL RLS)
Workout logs and private messages aren't just filtered in the app UI — permissions are enforced directly inside PostgreSQL via **Row Level Security** policies so trainers only see client data after a mutual match.

### Built for One-Handed Gym Use
The interface uses a high-contrast dark theme and a simple bottom dock made for quick thumb navigation between sets.
