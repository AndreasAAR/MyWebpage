---
title: Swedish Regional Traffic Incident Predictor (WIP)
category: Data Engineering & ML
status: Work in Progress
order: 1
date: 2026-12-06
summary: End-to-end DuckDB + dbt lakehouse and LightGBM Poisson risk model predicting regional traffic incident risk across Sweden's 21 counties, combining fleet exposure, calendar/daylight dynamics, SMHI forecasts, and Polisen vehicle-type NLP.
tags:
  - Python
  - DuckDB
  - dbt
  - LightGBM
  - Poisson Regression
  - Leaflet.js
  - GitHub Actions
repo: https://github.com/AndreasAAR/traffic_accident_predictor
demo: https://andreasaar.github.io/traffic_accident_predictor/docs/
embed_url: https://andreasaar.github.io/traffic_accident_predictor/docs/?embed=1
embed_label: Interactive WIP Prototype · 21 Swedish Counties
embed_height: 920
---

> **Work in Progress:** This platform is actively accumulating live Swedish Police (`Polisen`) incident history and 10-day `SMHI` forecasts every 2–3 hours via GitHub Actions. Early model predictions and the Forecast vs. Actual track record will sharpen as multi-month seasonal history builds up.
>
> **Pokédex Quest:** Unlocking **Alolan Sandshrew (#027)** in the [Project Pokédex](/MyWebpage/pokedex/) once the 4-pillar all-cause model passes its multi-month validation benchmark.

---

## Overview & Direction

Originally prototyped around winter road hazards (*halka* / black ice), the platform is pivoting into an **all-cause Swedish Regional Traffic Incident Predictor** across Sweden's 21 counties (*län*) up to 10 days ahead.

Because most collisions happen on dry days—driven by commuter volume, rush-hour darkness, freight corridors, and holiday travel—risk is structured around **four additive log-rate pillars** in a Poisson count model:

1. **Regional Exposure & Multi-Class Fleet Mix:** Vehicle fleet exposure offsets (`log(vehicles)`) from Trafikanalys and SCB county demographics, expanding from passenger cars to heavy trucks, buses, motorcycles/mopeds, and A-traktorer.
2. **Swedish Mobility & Calendar Dynamics:** Weekday/weekend rhythms, Swedish public holidays (*röda dagar*), school breaks (*höstlov*, *sportlov*, *jultrafik*), and payday weekends (*löningshelg*).
3. **County-Latitude Daylight & Twilight:** Astronomical sunrise/sunset and rush-hour darkness across Sweden's steep north–south latitude gradient (Malmö to Luleå).
4. **SMHI Meteorological Hazards (Conditional Multiplier):** 10-day `snow1g` point forecasts (*halka* freeze-thaw transitions, snow intensity, freezing rain, wind gusts), isolated via a calm-weather counterfactual so users can see **weather lift vs. baseline risk**.

---

## Engineering Highlights

- **Zero-Daemon Local Lakehouse:** Raw JSON and Parquet partitions queried in-process by **DuckDB** and transformed through a 3-layer **dbt-duckdb** pipeline (Staging → Intermediate → Marts) standardized on Sweden's 21 county centroids.
- **Automated 24/7 Data Collection:** Scheduled GitHub Actions workflows poll the Polisen sliding-window API every 2 hours and archive content-hashed gzipped SMHI `snow1g` forecasts every 3 hours with concurrency-locked git persistence.
- **Full-Article Polisen NLP (91.2% Vehicle-Type Coverage):** While the Polisen API summary only names a vehicle type in `44.4%` of accidents, scraping and parsing the full editorial articles raises coverage to **`91.2%`** overall (**`94.5%`** excluding wildlife roundups) across `passenger_car`, `heavy_truck`, `bus`, `motorcycle_moped`, `tractor_work_vehicle`, `bicycle_scooter`, `pedestrian`, and `rail`—plus injury severity, road blockage, and highway (`E4`, `E6`, etc.) flags.
- **Poisson Count Modeling & Anti-Leakage:** LightGBM Poisson regressor using explicit exposure offsets (`exp(raw_score + init_score)`), strict chronological `TimeSeriesSplit` validation, and empirical per-county risk tiers ($P_{50}, P_{75}, P_{90}$).
- **Offline Test Suite & Audit Log:** 57 automated offline `pytest` unit tests logged to a local SQLite audit ledger (`data/ingestion_metadata.db`).

---

## What's Next on the Roadmap

- **Zero-API Feature Upgrades:** County-latitude daylight/twilight math and Swedish mobility calendar features in `dbt_project/`.
- **Multi-Class Fleet Exposure & Driver Decomposition:** Break down predicted county risk into *Calendar/Daylight* vs. *Weather* contributions and add a live observed Vehicle-Type & Severity tab.
- **Automated Daily Showcase Rebuild:** Scheduled GitHub Actions pipeline to refresh dbt marts, forward inference, and the embedded static map automatically.
- **Multi-Segment Models (60–90+ Day Gate):** Dedicated Poisson sub-models for Passenger Cars, Heavy Freight (`heavy_truck`/`bus`), and Vulnerable Road Users once sufficient seasonal history accumulates.
