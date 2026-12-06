---
title: Advent of Code
category: Algorithms
status: Active
order: 2
date: 2026-12-01
summary: Multi-year Advent of Code solutions in Python and Scala, with a 2026+ focus on first-principles CS reasoning and clean shared utilities.
tags:
  - Python
  - Scala
  - Algorithms
  - Data Structures
repo: https://github.com/AndreasAAR/AndreasAAR-AdventOfCode
---

## Overview

A multi-year repository of Advent of Code solutions spanning **2019–2026**, primarily written in Python (with a Scala exploration in 2023).

## 2026 Approach

Starting in 2026, I'm using agentic coding as a pair-programming and learning partner — explicitly avoiding external spoilers or solution lookups, and instead deriving solutions from first principles and computer science fundamentals (hash maps, heaps, modular arithmetic, complexity trade-offs).

- **Goal / Pokédex Reward:** If we finish Advent of Code 2026 successfully, we evolve Pikachu and add a **Raichu (#026)** to the [Project Pokédex](/MyWebpage/pokedex/)! ⚡

## Structure

- `utils/` — standard-library helpers for reading puzzle inputs (`read_ints`, `read_lines`, `read_grid`, `read_blocks`), fetching inputs (`fetch.py`), submitting answers (`submit.py`), and a timed runner (`run.py`) with a **10-second hard timeout guard** to catch runaway brute-force or non-terminating cyclic solutions early.
- `YYYY/DD/` — per-day solutions (`pt1.py`, `pt2.py`) verified against official examples, plus concise `NOTES.md` write-ups capturing the CS reasoning and pitfalls.
