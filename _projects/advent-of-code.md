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

## CS & Systems Engineering Approach

Starting in 2026 (and working through the full backlog), I'm treating Advent of Code as an applied **Computer Science & Systems Development course** with agentic pair programming — explicitly avoiding external spoilers or solution lookups, and instead deriving every solution from first principles:

- **Algorithms & Data Structures:** hash maps, heaps, bitmasks, Union-Find, graph search (BFS/Dijkstra/A\*), dynamic programming, linear algebra, and symbolic execution.
- **Systems & Performance Craft:** complexity trade-offs, memory layout (`bytearray`, sparse vs. dense structures), profiling, and concurrency/parallelism trade-offs (when `multiprocessing` beats single-core vs. CPython GIL limits on `threading`).
- **Real-Life Applicability:** mapping every puzzle's technique to production engineering domains (compilers, routing, chip design, databases, robotics).

- **Goal / Pokédex Reward:** Conquer the **full Advent of Code backlog** from first principles to evolve Pikachu and unlock **Raichu (#026)** in the [Project Pokédex](/MyWebpage/pokedex/)! ⚡

## Structure

- `utils/` — standard-library helpers for reading puzzle inputs (`read_ints`, `read_lines`, `read_grid`, `read_blocks`), fetching inputs (`fetch.py`), submitting answers (`submit.py`), and a timed runner (`run.py`) with a **10-second hard timeout guard** to catch runaway brute-force or non-terminating cyclic solutions early.
- `YYYY/DD/` — per-day solutions (`pt1.py`, `pt2.py`) verified against official examples, plus concise `NOTES.md` write-ups capturing the CS reasoning and pitfalls.
