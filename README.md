# Clara Answers — Automation Pipeline

> **Demo Call → Retell Agent Draft → Onboarding Updates → Agent Revision**

An automation pipeline that converts messy call transcripts into deployable AI voice agent configurations, with full versioning and change tracking. Built on **n8n** and **Google Gemini**, with a sleek **React dashboard** for reviewing configuration diffs over time.

---

## 🏗️ Architecture

```text
┌─────────────────────────────────────────────────────────────────────┐
│                        n8n (Orchestrator)                           │
│                                                                     │
│  Pipeline A: Demo → v1                Pipeline B: Onboarding → v2   │
│  ┌──────────┐  ┌──────────┐          ┌──────────┐  ┌──────────┐     │
│  │ Read     │→ │ Gemini   │          │ Load v1  │→ │ Gemini   │     │
│  │ Transcript│  │ API      │          │ + Read   │  │ API      │     │
│  └──────────┘  └──────────┘          │ Onboard  │  └──────────┘     │
│       │              │                └──────────┘       │          │
│       ▼              ▼                                   ▼          │
│  ┌──────────┐  ┌──────────┐          ┌──────────┐  ┌──────────┐     │
│  │ Parse &  │→ │ Generate │          │ Diff &   │→ │ Generate │     │
│  │ Validate │  │ Agent    │          │ Merge    │  │ Agent v2 │     │
│  └──────────┘  │ Spec     │          └──────────┘  └──────────┘     │
│                └──────────┘                              │          │
│       │              │                                   ▼          │
│       ▼              ▼                ┌──────────┐  ┌──────────┐    │
│  ┌──────────┐  ┌──────────┐          │ Save v2  │→ │ Asana    │     │
│  │ Save v1  │→ │ Asana    │          │ + Change │  │ Task     │     │
│  │ Outputs  │  │ Task     │          │ log      │  │          │     │
│  └──────────┘  └──────────┘          └──────────┘  └──────────┘     │
└─────────────────────────────────────────────────────────────────────┘
         │                                      │
         ▼                                      ▼
    /outputs/accounts/<id>/v1/          /outputs/accounts/<id>/v2/
    ├── account_memo.json               ├── account_memo.json
    └── agent_spec.json                 ├── agent_spec.json
                                        ├── changelog.json
                                        └── changelog.md
```

### Key Design Decisions

| Component | Choice | Rationale |
|-----------|--------|-----------|
| **Orchestrator** | [n8n](https://n8n.io/) (self-hosted Docker) | Visual workflow builder; all core logic is encapsulated in nodes without needing external scripts. |
| **LLM** | Gemini 2.5 Flash | Fast, intelligent extraction with robust JSON output capabilities. Handles long transcripts easily. Bypasses 2.0-flash rate limits. |
| **Task Tracker** | Asana | Automated task generation via n8n's API calls for human-in-the-loop review. |
| **Agent Output** | Retell JSON Spec | Generates an optimal `system_prompt` and JSON configuration ready for copying to the Retell UI. |
| **Storage** | Local Filesystem | Output is written locally for transparency, easy version control, and reproducible diffs. |
| **Dashboard** | React (Vite) | A modern, blazing-fast React UI (`dashboard-ui`) for visualizing v1/v2 pipeline changes and diffs. |

---

## 🚀 Quick Start

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (for running n8n)
- [Node.js 18+](https://nodejs.org/) (for the React dashboard)
- A free [Gemini API key](https://aistudio.google.com/apikey)
- A free [Asana account](https://asana.com/) & Personal Access Token (Optional)

### 1. Clone & Configure
```bash
git clone <this-repo>
cd clara-answers-assignment
cp .env.example .env
# Open .env and insert your API keys
```

### 2. Start n8n
```bash
docker compose up -d
# n8n is now running at http://localhost:5678
```
*Note: On your first launch, you will need to create a local admin account.*

### 3. Import Workflows
1. Open http://localhost:5678
2. Go to **Workflows** → **Import from File**
3. Import `workflows/pipeline_a.json`
4. Import `workflows/pipeline_b.json`
5. Click **Activate** in the top right for both workflows.

### 4. Provide Sample Transcripts
We have provided sample data in `data/demo/` and `data/onboarding/`. The pipelines will read from these.

### 5. Run the Pipelines

**Via webhook (Recommended)**
```bash
# Trigger Pipeline A for a Demo Transcript
curl -X POST http://localhost:5678/webhook/pipeline-a \
  -H "Content-Type: application/json" \
  -d '{"transcript_path": "/data/demo/MOCK_apex_fire_demo.txt"}'

# Trigger Pipeline B for an Onboarding Transcript
curl -X POST http://localhost:5678/webhook/pipeline-b \
  -H "Content-Type: application/json" \
  -d '{"transcript_path": "/data/onboarding/MOCK_apex_fire_onboarding.txt", "account_id": "apex_fire_protection"}'
```

The pipeline will extract configuration data, save the v1 / v2 states to the `outputs/accounts/` directory, and automatically trace the diffs in a `changelog.json` and human-readable `changelog.md`. 

### 6. View the Results in the React Dashboard
Review the pipeline configurations visually:
```bash
cd dashboard-ui
npm run dev
# Open http://localhost:5173
```
Click **"Load Outputs"** and select the `/outputs/accounts/` folder when prompted. The dashboard will automatically parse the pipelines and render robust **side-by-side** and **unified diff** viewers detailing exactly what changed during the onboarding call.

---

## 📈 Extracted Data Structure

Here is how the data is saved to your disk for version control:
```text
outputs/
├── accounts/
│   └── apex_fire_protection/
│       ├── v1/
│       │   ├── account_memo.json     # Extracted config from Demo
│       │   └── agent_spec.json       # Generated Retell Agent parameters
│       └── v2/
│           ├── account_memo.json     # Updated config from Onboarding
│           ├── agent_spec.json       # Updated Retell Agent parameters
│           ├── changelog.json        # Field-level JSON diff
│           └── changelog.md          # Natural language summary of changes
```

---

## 🤖 Retell Integration

The pipeline outputs `agent_spec.json` files specifically prepared for Retell.
1. Open your generated `outputs/accounts/<id>/v2/agent_spec.json`.
2. In the [Retell UI](https://www.retellai.com/), set up a new Agent.
3. Copy the `system_prompt` field from the JSON into the **Agent Prompt** field on Retell.
4. Set the provided voice model and engine (e.g., `eleven_turbo_v2`).

## 📋 Asana Integration

The pipeline automatically creates tasks in Asana. To enable:
1. Generate an Asana **Personal Access Token** in the Developer console.
2. Put the token in your `.env` as `ASANA_TOKEN`.
3. Get your target project ID from the Asana URL (`app.asana.com/0/<PROJECT_ID>/...`).
4. Set it in `.env` as `ASANA_PROJECT_ID`.

A new task is generated to review `Pipeline A` configurations, followed by an updated task or comment reviewing the changes made during `Pipeline B`.

---

## 🛠️ Design Refinements & Limitations
1. **Gemini JSON Mode via Pure `https` nodes**: n8n's expression builder routinely strips or fails to natively escape complex `JSON.stringify` logic containing code blocks. The pipelines leverage n8n `Code` blocks with Node's native `https` module to directly bypass n8n expression templating for perfectly reliable API connections.
2. **Rate Limit Throttling**: The Pipeline `Code` modules observe Gemini 429 Too Many Request responses and apply automatic geometric retry backoffs.
3. **No Database requirement**: Configured primarily for low startup friction; local storage creates total reproducibility for git diff tracking.

### Future Scope for Production Environments
- **Supabase/PostgreSQL:** Migrate from local file storage to a structured relational DB.
- **Direct Retell API hooks:** Utilize the REST endpoints directly to automate agent pushing if provided with a billing-backed API key.
- **Whisper Integration:** Transcribe MP3 files directly to text natively within the pipeline.
