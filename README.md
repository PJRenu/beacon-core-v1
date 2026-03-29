# ⬡ BEACON Core v1.0

**B**ehavioral **E**xplainable **A**I for **C**itizen **O**utreach **N**etworks

A knowledge-aware, explainable financial dialogue system combining a **Neo4j Knowledge Graph** with a **RAG pipeline** to provide verified guidance on Indian government schemes — with source citations and confidence scores.

---

## 🏗️ Architecture

```
User Query
    │
    ▼
┌─────────────────────────────────────────────┐
│           FastAPI Backend                    │
│                                             │
│  ┌─────────┐   ┌──────────┐   ┌──────────┐ │
│  │   NLP   │──▶│    KG    │──▶│   RAG    │ │
│  │Processor│   │  Manager │   │ Pipeline │ │
│  └─────────┘   └──────────┘   └──────────┘ │
│  Intent Det.   Neo4j Query    LLM + Citations│
└─────────────────────────────────────────────┘
    │
    ▼
┌─────────────────┐
│  React Frontend │  Chat UI + Citation Cards
│  + Scheme Panel │  + Reasoning Trace
└─────────────────┘
```

## 📋 Prerequisites

| Tool | Version | Purpose |
|------|---------|---------|
| Python | 3.10+ | Backend |
| Node.js | 18+ | Frontend |
| Docker | 24+ | Neo4j (optional) |
| Neo4j | 5.x | Knowledge Graph |

---

## 🚀 Quick Start

### Step 1: Start Neo4j (via Docker — easiest)

```bash
# From the beacon/ root directory
docker-compose up -d

# Wait ~20 seconds, then verify:
# Open http://localhost:7474 in your browser
# Login: neo4j / beacon_password
```

**Without Docker** — install Neo4j Community Edition from https://neo4j.com/download/

### Step 2: Backend Setup

```bash
cd beacon/backend

# Copy and configure environment
cp .env.example .env
# Edit .env: set NEO4J_PASSWORD=beacon_password (matches docker-compose)

# Option A: Use the startup script
chmod +x start.sh
./start.sh

# Option B: Manual
python3 -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python3 main.py
```

The API will start at **http://localhost:8000**
- API Docs (Swagger): http://localhost:8000/docs
- Health check: http://localhost:8000/health

The KG will be automatically seeded with 4 schemes (PMAY, PMJDY, MUDRA, PM-KISAN).

### Step 3: Frontend Setup

```bash
cd beacon/frontend

npm install
npm start
```

Frontend runs at **http://localhost:3000**

---

## ⚙️ Configuration (.env)

```env
# Neo4j
NEO4J_URI=bolt://localhost:7687
NEO4J_USER=neo4j
NEO4J_PASSWORD=beacon_password

# Optional: HuggingFace for LLM generation
# Without this key, BEACON uses deterministic rule-based generation
HUGGINGFACE_API_KEY=hf_your_key_here
LLM_MODEL=mistralai/Mistral-7B-Instruct-v0.2

# Embedding model (auto-downloaded ~90MB)
EMBEDDING_MODEL=sentence-transformers/all-MiniLM-L6-v2
```

### HuggingFace API Key (Optional)
BEACON works without an LLM key using rule-based generation. For full LLM-powered responses:
1. Create a free account at https://huggingface.co
2. Go to Settings > Access Tokens
3. Create a token with `inference` permissions
4. Add to `.env`: `HUGGINGFACE_API_KEY=hf_...`

---

## 🗄️ Knowledge Graph Schema

```
(:Scheme)
  ─[:HAS_ELIGIBILITY]──▶ (:Eligibility)
  ─[:PROVIDES_BENEFIT]──▶ (:Benefit)
  ─[:REQUIRES_DOCUMENT]──▶ (:Document)
```

### Scheme Node Properties
| Property | Type | Description |
|----------|------|-------------|
| id | String | PMAY, PMJDY, MUDRA, PMKISAN |
| name | String | Short scheme name |
| full_name | String | Complete official name |
| category | String | Housing/Banking/Business/Agriculture |
| ministry | String | Responsible ministry |
| portal | String | Official website URL |
| source_doc | String | Source document name |
| source_authority | Float | 0.0-1.0 authority score |

### Eligibility Node Properties
| Property | Type | Description |
|----------|------|-------------|
| income_min/max | Integer | Annual income range (INR) |
| age_min/max | Integer | Age range |
| location_type | String | rural/urban/both |
| category | String | EWS/LIG/MIG/All/Farmers |

---

## 🔌 API Reference

### POST /chat
Main conversational endpoint.

```json
// Request
{
  "query": "Am I eligible for PMAY if I live in a village and earn 3 lakhs?",
  "session_id": "user-123",
  "user_profile": { "age": 35, "income": 300000, "location": "rural" }
}

// Response
{
  "answer": "✅ Based on PMAY guidelines... you ARE eligible.",
  "intent": "eligibility_check",
  "confidence": 0.923,
  "citations": [
    {
      "source_name": "PMAY Guidelines 2024, Ministry of Housing",
      "url": "https://pmaymis.gov.in",
      "similarity_score": 0.871,
      "authority_score": 0.98,
      "combined_score": 0.915,
      "last_updated": "2024-01-15",
      "excerpt": "..."
    }
  ],
  "entities": { "schemes": ["PMAY"], "income": 300000, "location": "rural" },
  "reasoning_trace": [
    "Intent detected: eligibility_check",
    "Entities extracted: {'schemes': ['PMAY'], 'income': 300000, 'location': 'rural'}",
    "Querying KG for scheme: PMAY",
    "Retrieved 842 chars of KG context",
    "Context-query similarity: 0.871",
    "Generating via rule-based system",
    "Final confidence: 0.923"
  ],
  "kg_data_used": true,
  "latency_ms": 234.5
}
```

### GET /schemes
List all available schemes.

### GET /schemes/{scheme_id}
Get complete scheme details (eligibility, benefits, documents).

### POST /eligibility-check
Structured eligibility check.

```json
// Request
{ "scheme_id": "PMAY", "age": 35, "income": 300000, "location": "rural" }

// Response
{ "is_eligible": true, "matching_criteria": [...], "validation": {...} }
```

---

## 📁 Project Structure

```
beacon/
├── docker-compose.yml        # Neo4j container
├── backend/
│   ├── main.py               # FastAPI app + routes
│   ├── kg_manager.py         # Neo4j operations
│   ├── kg_data.py            # Scheme data + Cypher schema
│   ├── nlp_processor.py      # Intent detection + entity extraction
│   ├── rag_pipeline.py       # RAG + citation generation
│   ├── requirements.txt
│   ├── .env.example
│   └── start.sh
└── frontend/
    ├── public/index.html
    ├── package.json
    └── src/
        ├── App.js             # Main app + chat logic
        ├── App.css            # Dark editorial design
        ├── index.js
        ├── utils/api.js       # Axios API calls
        └── components/
            ├── MessageBubble.js   # Chat message + metadata
            ├── CitationCard.js    # Source citation with scores
            ├── Sidebar.js         # Scheme list + sample queries
            └── SchemeModal.js     # Scheme detail popup
```

---

## 🧩 Extending the System

### Adding a New Scheme
Add an entry to `backend/kg_data.py` in the `SCHEME_DATA` list:

```python
{
  "id": "NEW_SCHEME",
  "name": "My New Scheme",
  ...
  "eligibility": [...],
  "benefits": [...],
  "documents": [...]
}
```

Then restart the backend — the KG will be re-seeded automatically.

### Adding Scheme Aliases (NLP)
In `backend/nlp_processor.py`, add aliases to `SCHEME_ALIASES`:

```python
SCHEME_ALIASES = {
  "NEW_SCHEME": ["new scheme", "my scheme", "alias here"],
  ...
}
```

---

## 🔧 Troubleshooting

| Issue | Solution |
|-------|---------|
| KG Offline | Check Neo4j is running: `docker-compose ps` |
| Port 7687 in use | `lsof -i :7687` and kill conflicting process |
| HF API timeout | Model loading takes 30-60s first time; retry |
| CORS error | Ensure backend is on port 8000, frontend on 3000 |
| Import error | Ensure venv is activated: `source .venv/bin/activate` |

---

## 📜 License

MIT License — Built for public good 🇮🇳
