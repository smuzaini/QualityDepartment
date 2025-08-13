# Glossary – Quality Department

This glossary defines the key terms and technical phrases used in our systems, dashboards, and documentation.

---

### ✅ Core Terms

- **Metric**  
  A measurable data point that reflects system performance or health.

- **Component**  
  A logical or physical part of the Vision system (e.g., Stream Platform, AI Module, Ingestor).

- **Observation Platform**  
  Our internal web-based system used to view categorized metrics, alerts, and health summaries.

- **Grafana**  
  An open-source dashboard tool used temporarily to visualize InfluxDB metrics.

- **InfluxDB**  
  A time-series database used to store all metric values with timestamps.

---

### 📊 Metrics & Monitoring

- **Dropped Frames**  
  Number of video frames lost before processing. May indicate network congestion or CPU load.

- **Frame Delay**  
  Time between frame capture and completion of processing (in ms).

- **Threshold**  
  A set value that, when crossed, triggers an alert or indicates an issue.

- **Alert Rule**  
  Logic that determines when to notify the team about abnormal conditions.

- **Recovery Action**  
  A pre-defined step to mitigate or restart a failing service or component.

---

### 🛠 Workflow Concepts

- **System Study**  
  The process of reviewing a component’s architecture to understand where metrics should be placed.

- **Metric Brainstorming**  
  An internal session to list possible useful metrics for a system — before feasibility is confirmed.

- **Integration Guide**  
  Documentation explaining how metrics are accessed, via APIs, logs, or databases.

- **Validation Layer**  
  Lightweight testing added to confirm that outputs from a component are accurate and trustworthy.

---

> 💡 You can expand this glossary at any time as new tools, systems, or terminology is introduced.
