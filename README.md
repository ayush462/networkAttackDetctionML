# 🛡️ IRIS | Intelligent Network Risk Analysis

**IRIS** (Intelligent Risk Identification System) is a premium, high-fidelity forensic platform designed for real-time network threat simulation, lateral movement analysis, and automated risk scoring.

![IRIS Dashboard](file:///C:/Users/ayush/.gemini/antigravity/brain/94fe5fcd-ff77-4f66-881c-a7289eb8d8f3/media__1775213803043.png)

## 🚀 Key Features
- **Forensic Replay Engine**: Ingest raw PCAP/CSV telemetry and observe 30-60 second high-fidelity attack simulations.
- **Dynamic Topology Builder**: Architect custom enterprise perimeters (Star, Mesh, Bus, Ring) with mandatory Internet gateways.
- **ML Risk Scoring**: Real-time compromise probability calculation using the `LogisticPipe-3` ML pipeline.
- **Tactical Sequestration**: Isolate infected nodes instantly via the SOC Dashboard to terminate threat streams.
- **Admin Command Center**: Real-time hardware telemetry (CPU/RAM/Uptime) and a persistent Forensic Audit Log.

## 🛠️ Technology Stack
- **Frontend**: React 18, TailwindCSS (Monochrome Pro), D3.js (Topology Rendering).
- **Control Plane**: Node.js / Express (Auth & Persistence).
- **Analysis Engine**: FastAPI / Python (Scapy, NetworkX, Scikit-Learn).
- **Database**: SQLite3 (Forensic Buffer).

## 🚦 Getting Started

### 1. Prerequisites
- Node.js (v16+)
- Python 3.9+
- SQLite3

### 2. Installation
```bash
# Install Frontend Dependencies
cd frontend && npm install

# Install Node Server Dependencies
cd backend/node_server && npm install

# Install Python Engine Dependencies
cd backend/python_engine && pip install -r requirements.txt
```

### 3. Launch Strategy
You must run all three services concurrently for full situational awareness:

- **Frontend**: `npm run dev` (Port 5173)
- **Node Server**: `npm start` (Port 5000)
- **Python Engine**: `python ws_server.py` (Port 8000)

## 📖 Operational Workflow

Follow the **IRIS 4-Step Tactical Protocol** for a successful assessment:

1.  **Architect Topology**: Deploy your nodes in the Infrastructure Builder and define trust boundaries.
2.  **Core Synchronization**: (Crucial) Click **'Sync Infrastructure'** to commit your design to the live engine.
3.  **Telemetry Ingestion**: Upload your forensic PCAP or CSV stream in the Ingestion Center.
4.  **SOC Monitoring**: Monitor the Dashboard for red lateral movement paths and isolate infected nodes.

---

> [!TIP]
> Use the **Mesh Template** in the Infrastructure Builder for complex multi-path lateral movement simulations.

> [!IMPORTANT]
> The **Internet** node is mandatory in all topologies to provide a valid entry point for external threat vectors.

---
© 2026 IRIS Forensic Solutions | Intelligent Network Risk Analysis
