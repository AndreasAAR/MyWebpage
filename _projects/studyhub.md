---
title: StudyHub — Mobile-First Study & Workout PWA
category: Full-Stack & Personal Systems
status: Private
order: 5
date: 2026-12-21
summary: Zero-cost, mobile-first Progressive Web App and Google Apps Script bridge turning Google Sheets into an interactive spaced-repetition study hub and ABA/BAB double-progression workout tracker.
tags:
  - PWA
  - JavaScript
  - Google Apps Script
  - Service Worker
  - Spaced Repetition
---

## Overview

Staying consistent with technical reading, recall practice, and gym progression as a busy parent is mostly a **friction problem** — switching between spreadsheets, notes, quizzes, and workout logs on a phone breaks momentum.

**StudyHub** unifies daily learning and strength training into a single, zero-hosting-cost mobile PWA backed by a token-gated Google Apps Script API and Google Sheets as a human-inspectable data store.

---

## Key Capabilities

- **Focused Study Reader & Quiz Loop:** Renders structured Markdown lessons with zoomable Mermaid architecture diagrams, reading-time estimates, and 1-card shuffled quizzes (`single_select`, `multi_select`, and `open_ended`).
- **Spaced-Repetition Missed Bank & Exam Gate:** Failed questions are logged automatically for targeted 5-question recall drills and resurface together in end-of-arc finisher exams.
- **Multi-Track Learning:** Supports book/theory arcs, hands-on project sprints, quick tooling primers, curated tech news digests, and streak tracking with earned streak freezes.
- **ABA/BAB Workout Mode:** Automatically rotates odd/even `ABA` and `BAB` weeks, tracks per-set checkoffs, calculates compound warm-up weights, supports 1-tap double-progression level-ups, and includes a 14-day sick-pause safeguard.
- **Offline-Capable App Shell:** Uses a lightweight Service Worker (`sw.js`) and local draft persistence so active workouts and lessons survive flaky mobile connections.

---

## Architecture

- **Frontend:** Vanilla HTML/CSS/JS single-file PWA hosted on GitHub Pages with mobile-first touch targets and dark mode.
- **Backend Bridge:** Google Apps Script (`Code.gs`) exposing fail-closed, token-authenticated `doGet` / `doPost` endpoints with strict sheet-tab allowlists and `node:test` unit coverage.
- **Storage:** Structured tabs in Google Sheets for lessons, missed-question banks, streaks, workout plans, and historical lift logs.
