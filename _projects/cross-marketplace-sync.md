---
title: Cross-Marketplace Listing Sync & Pricing Engine
category: Systems & Automation
status: Private
order: 4
date: 2026-11-19
summary: Personal automation system using a single marketplace as source of truth to synchronize secondhand listings, track seasonality and pricing floors, and manage polite, budgeted workflows.
tags:
  - Python
  - SQLite
  - Automation
  - GitHub Actions
  - pytest
---

## Overview

Selling personal secondhand items across multiple platforms quickly turns into repetitive manual bookkeeping: copying descriptions and photos, keeping prices aligned, remembering which items are seasonal, and avoiding stale listings after something sells.

To solve this for my own household items, I built a private Python automation system that treats one marketplace (Tradera) as the **single source of truth** for active inventory and buy-now pricing, and orchestrates low-frequency, draft-first synchronization and lifecycle tracking from there. In practice, it has turned out to be genuinely useful — saving hours of repetitive upkeep while keeping pricing and inventory consistent.

---

## Architecture & Engineering Highlights

While the implementation details are intentionally kept private, the system is built around several core software engineering patterns:

- **Single-Source-of-Truth State Management:** A lightweight SQLite state store tracks every item's lifecycle across platforms, ensuring idempotent draft creation, preventing duplicates, and cleanly recording when items are sold or retired.
- **Pricing & Seasonality Engine:** Combines reference buy-now pricing with gradual price degradation, hard floor protection, off-season price guards, and automated digest alerts when items become good seasonal candidates for consignment (e.g., Sellpy).
- **Budgeted, Respectful Execution:** Every scheduled run enforces strict item caps, short-circuit checks when no upstream changes exist, startup jitter, and independent per-platform rest intervals so activity stays minimal and human-paced.
- **Hybrid Orchestration & Observability:** Scheduled via GitHub Actions with support for a self-hosted runner, automated state persistence, email digests, and circuit-breaker notifications if an upstream session expires or needs attention.
- **Modular Structure & Testing:** Organized as a clean Python package (`src/`, `config/`, `tests/`) with a `pytest` suite covering pricing rules, seasonality logic, state transitions, and safety caps.

---

## Scope, Privacy & Ethics

This project is a **strictly personal, non-commercial endeavour** built to help manage my own listings.

Because marketplace automation sits in a sensitive area with respect to platform terms and load:
- The system is engineered around **low-frequency schedules**, **strict request budgets**, and **draft-first workflows** rather than high-volume automation.
- Both the **repository and the specifics of how platform interactions are implemented are kept private** so the code cannot be copied or misused for aggressive scraping.

It remains one of my favorite personal engineering projects — combining real-world utility with careful state design, automated testing, and responsible boundaries.
