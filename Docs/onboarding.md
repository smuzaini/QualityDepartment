# Onboarding Guide – Quality Department

Welcome to the Vision Department's Quality Team! This guide will help you get started, understand your responsibilities, and navigate the structure of our technical ecosystem.

---

## ✅ Our Mission

We build reliable, observable, and resilient systems. We focus on:
- Designing metrics and alerts
- Ensuring system outputs are accurate
- Building tools to help teams detect, recover, and grow confidently

---

## 📁 Repository Overview

All code, documents, and dashboards live in our GitLab repo:

quality-department/
├── strategy/ ← Vision, execution plan, priorities
├── metrics/ ← Finalized metric definitions
├── dashboards-track/ ← Short-term Grafana-based tracking
├── observation-platform/ ← Long-term internal system
├── other-projects/ ← Specialized QA initiatives
└── docs/ ← Guides, SOPs, glossary, onboarding


---

## 📌 Your First Steps

1. **Read the `strategy/technical-strategy-summary.md`**  
   Understand our current goals, philosophy, and what we’re building.

2. **Explore `dashboards-track/`**  
   See how we work with Grafana and collect metrics.

3. **Review `metrics/template.md`**  
   Learn how we define and standardize metrics.

4. **Ask which platform you’re assigned to (e.g. Stream, AI)**  
   Then study:
   - `dashboards-track/01-system-study/<platform>-overview.md`
   - `metrics/<platform>-platform-metrics.md`

5. **Check `docs/SOPs/`**  
   Follow instructions on using InfluxDB, submitting dashboards, or writing reports.

---

## 🧑‍💻 Access You’ll Need

- GitLab (main repo)
- Grafana (dashboard access)
- InfluxDB (metrics store — read-only)
- Figma or Draw.io (wireframes & flows)
- Slack/email for reaching system owners (POCs)

---

## 🧠 Tips

- Keep metric definitions clean and versioned.
- If a metric isn’t useful or measurable, document it anyway under “rejected.”
- Always update `findings.md` if a dashboard provides real insight.
- Ask questions early — alignment matters more than speed.

---

## 📬 Questions?

Ask Us 

--- 

## Document Will Be Updated Soon