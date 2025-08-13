# 🧪 Other Projects – Vision Quality Department

This folder contains sandbox, research, and support projects related to quality assurance, observability, and real-time monitoring for the Vision system.

These projects are designed to:

- Simulate realistic pipelines for metric tracking
- Experiment with tools like Kafka, InfluxDB, Grafana, FastAPI, and Kubernetes
- Help us learn how to build scalable, observable AI and stream processing systems
- Feed directly into the designs and decisions used in our main observation platform

---

## 📦 Included Projects

### 1. `stream-simulation/` — Full AI Video Pipeline

A production-grade simulation of an AI-based stream platform, built for learning and experimentation.

**Includes:**
- Simulated camera streams (RTSP via FFmpeg/MediaMTX)
- AI worker with OpenCV drawing + metric generation
- FastAPI service exposing live metrics
- Kafka → InfluxDB pipeline
- Grafana dashboards
- Frame storage via MinIO (S3-style)
- Optional: Elasticsearch, Qdrant, Kubernetes deployment

📂 See full details in [`stream-simulation/README.md`](./stream-simulation/README.md)

---

## 🛠 Future Projects

| Folder                     | Purpose                              |
|----------------------------|--------------------------------------|
| `camera-position-monitoring/` | Detect if physical camera position has changed |

These will be added as the department evolves and explores new areas.

---

## 🤝 How to Contribute

These projects are for internal use, experimentation, and onboarding.  
They are not production-critical, but they help shape what becomes production later.

Feel free to:
- Create a new folder for a new research branch
- Add findings, configs, or tests
- Keep documentation clear and helpful for the next person

