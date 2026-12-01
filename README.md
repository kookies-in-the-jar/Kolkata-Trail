# Kolkata Trail

An AI-assisted travel companion for discovering Kolkata. Kolkata Trail combines a curated, gazette-style guide to the city with AI features: a conversational concierge, itinerary orchestration, voice transcription, and image (vision) analysis of places and field photographs.

Built for the buildathon theme "Discovering Kolkata Through AI & Innovation".

---

## Table of Contents

1. [Overview](#1-overview)
2. [Key Features](#2-key-features)
3. [System Architecture](#3-system-architecture)
4. [User Flow](#4-user-flow)
5. [AI Request Lifecycle](#5-ai-request-lifecycle)
6. [Domain Model](#6-domain-model)
7. [Frontend Structure](#7-frontend-structure)
8. [Backend Structure](#8-backend-structure)
9. [Repository Layout](#9-repository-layout)
10. [Tech Stack](#10-tech-stack)
11. [Getting Started](#11-getting-started)
12. [Configuration](#12-configuration)
13. [Design Notes](#13-design-notes)
14. [Limitations and Future Work](#14-limitations-and-future-work)
15. [Team](#15-team)

---

## 1. Overview

Planning a visit to Kolkata usually means stitching together scattered sources: heritage sites, food spots, transport options, and budgets. Kolkata Trail brings these into a single, editorial-style interface modelled on a printed gazette, and layers AI on top so a traveller can ask questions, build a route, speak instead of type, and upload photographs for analysis.

| Aspect | Description |
| --- | --- |
| Problem | Fragmented, hard-to-plan discovery of Kolkata for visitors |
| Solution | A curated gazette of landmarks, eateries and routes, with an AI concierge and itinerary engine |
| Users | Tourists, first-time visitors, and locals exploring their own city |
| AI provider | Groq (chat, transcription, vision) |

---

## 2. Key Features

| Feature | Description |
| --- | --- |
| Hero Gazette | Editorial landing view introducing the city and the trail |
| Vector Map | Interactive map of landmarks drawn as vectors |
| Itinerary Engine | Builds route trails with stops, embarkation and departure options |
| Parametric Deck | Controls to tune a trip (preferences, duration, budget) |
| Epicurean Stops | Curated eateries and food experiences |
| AI Concierge | Conversational assistant for questions about the city |
| Voice Input | Speech transcription so queries can be spoken |
| Vision Analysis | Analyses uploaded images and returns structured insights |
| Field Dispatch | Lets travellers record field memories from their journey |
| Budget Breakdown | Itemised budget lines for a planned trail |

---

## 3. System Architecture

The system has three layers: a React single-page frontend, an API backend that owns routing, data and AI orchestration, and an external AI provider.

```mermaid
flowchart LR
    subgraph Client["Browser"]
        UI["React + TypeScript SPA"]
        SVC["gazetteApi service"]
        UI --> SVC
    end

    subgraph Server["Backend"]
        ROUTER["API Router"]
        REPO["Gazette Repository<br/>curated city data"]
        AI["Groq AI Service"]
        CFG["Env Config"]
        ROUTER --> REPO
        ROUTER --> AI
        AI --> CFG
    end

    subgraph External["External Services"]
        GROQ["Groq API<br/>chat, transcription, vision"]
    end

    SVC -- "HTTP / JSON" --> ROUTER
    AI -- "HTTPS" --> GROQ
```

Responsibilities by layer:

| Layer | Responsibility |
| --- | --- |
| Frontend | Rendering, user input, form validation, map and itinerary visualisation |
| API Router | Maps HTTP endpoints to repository and AI operations |
| Gazette Repository | Source of curated landmarks, eateries, routes and budgets |
| Groq AI Service | Concierge replies, orchestration, transcription and vision analysis |
| Env Config | Reads secrets and settings from the environment |

---

## 4. User Flow

```mermaid
flowchart TD
    A([Open Kolkata Trail]) --> B[Read the Hero Gazette]
    B --> C{Choose how to plan}
    C -->|Browse| D[Explore Vector Map and Epicurean Stops]
    C -->|Customise| E[Adjust Parametric Deck]
    C -->|Ask| F[Chat with AI Concierge]
    C -->|Speak or upload| G[Voice input or image upload]

    E --> H[Itinerary Engine builds a route trail]
    F --> H
    G --> I[Transcription or Vision analysis]
    I --> H
    D --> H

    H --> J[Review stops, embarkation and departure options]
    J --> K[View budget breakdown]
    K --> L[Save field memories in Field Dispatch]
    L --> M([Trip complete])
```

---

## 5. AI Request Lifecycle

The sequence below shows a typical concierge or orchestration request. Voice and vision requests follow the same shape, with a transcription or image step before the model call.

```mermaid
sequenceDiagram
    actor User
    participant UI as React Frontend
    participant API as API Router
    participant Repo as Gazette Repository
    participant AI as Groq AI Service
    participant Groq as Groq API

    User->>UI: Ask a question or request a route
    UI->>UI: Validate input
    UI->>API: POST request with payload
    API->>Repo: Fetch relevant city data
    Repo-->>API: Landmarks, eateries, routes
    API->>AI: Build prompt with context
    AI->>Groq: Model request
    Groq-->>AI: Model response
    AI-->>API: Structured result
    API-->>UI: JSON response
    UI-->>User: Render answer, route or analysis
```

AI operations and their result types:

| Operation | Result type |
| --- | --- |
| Concierge conversation | ConciergeResult |
| Trip orchestration | OrchestrationResult |
| Speech to text | TranscriptionResult |
| Image understanding | VisionResult |

---

## 6. Domain Model

Core data structures shared between the repository and the API responses.

```mermaid
classDiagram
    class RouteTrail {
        stops
        budget
        embarkation
        departure
    }
    class RouteStop
    class MapLandmark
    class Eatery
    class EmbarkationOption
    class DepartureOption
    class BudgetLineItem
    class FieldMemory
    class VisionAnalysis

    RouteTrail "1" --> "many" RouteStop : contains
    RouteTrail "1" --> "many" BudgetLineItem : costs
    RouteTrail "1" --> "many" EmbarkationOption : starts with
    RouteTrail "1" --> "many" DepartureOption : ends with
    RouteStop --> MapLandmark : located at
    RouteStop --> Eatery : may include
    FieldMemory --> VisionAnalysis : may attach
```

The relationships above are a conceptual summary of the model types. Exact fields are defined in `src/types/gazette.ts` on the frontend and in the `GazetteModels` class on the Java backend.

---

## 7. Frontend Structure

The frontend is a React and TypeScript single-page application built with Vite.

```mermaid
flowchart TD
    MAIN["main.tsx"] --> APP["App.tsx"]
    APP --> HEADER["Header"]
    APP --> HERO["HeroGazette"]
    APP --> MAP["KolkataVectorMap"]
    APP --> DECK["ParametricDeck"]
    APP --> ENGINE["ItineraryEngine"]
    APP --> FOOD["EpicureanStops"]
    APP --> FIELD["FieldDispatchSection"]
    APP --> BACKDESK["BackendDeskSection"]
    APP --> MODALS["Modals"]

    ENGINE --> API["services/gazetteApi.ts"]
    FIELD --> API
    BACKDESK --> API
    DECK --> VALID["utils/formValidation.ts"]
    FIELD --> VALID
    HERO --> IMG["ResilientImage"]
    FOOD --> IMG
    API --> TYPES["types/gazette.ts"]
    MAP --> DATA["data/kolkataData.ts"]
    FOOD --> DATA
```

| Module | Purpose |
| --- | --- |
| `components/` | Presentational and feature sections of the page |
| `services/gazetteApi.ts` | Single point of contact with the backend |
| `types/gazette.ts` | Shared TypeScript types for API payloads |
| `data/kolkataData.ts` | Static curated content used by the interface |
| `utils/formValidation.ts` | Input validation for forms |
| `components/ResilientImage.tsx` | Image component that handles load failures gracefully |

---

## 8. Backend Structure

The repository contains backend code for the API and AI orchestration. The Java sources are organised under the package `com.kolkatatrail`, and a TypeScript server (`server.ts`, `store.ts`) and a root `server.js` are also present.

```mermaid
flowchart TD
    MAINJ["KolkataTrailServer"] --> ROUTER["http.ApiRouter"]
    ROUTER --> REPO["data.KolkataGazetteRepository"]
    ROUTER --> AI["ai.GroqAiService"]
    AI --> CFG["config.EnvConfig"]
    AI --> JSON["json.MiniJson"]
    ROUTER --> JSON
    REPO --> MODELS["model.GazetteModels"]
    AI --> MODELS
```

| Package | Role |
| --- | --- |
| `KolkataTrailServer` | Application entry point; starts the HTTP server |
| `http.ApiRouter` | Defines endpoints and dispatches requests |
| `data.KolkataGazetteRepository` | Provides curated gazette data |
| `ai.GroqAiService` | Integrates with Groq for concierge, orchestration, transcription and vision |
| `config.EnvConfig` | Loads environment-based configuration |
| `json.MiniJson` | Lightweight JSON parser and serialiser |
| `model.GazetteModels` | Domain types such as routes, stops, eateries and budgets |

---

## 9. Repository Layout

```text
Kolkata-Trail/
|-- .env.example                 Environment variable template
|-- .gitignore
|-- Kolkata-Trail.code-workspace VS Code workspace
|-- README.md
|-- index.html                   Vite HTML entry
|-- metadata.json
|-- package.json
|-- package-lock.json
|-- tsconfig.json
|-- vite.config.ts
|-- server.js                    Node server entry
|
|-- Backend/
|   |-- README.md                Backend notes
|   |-- server.ts                TypeScript server
|   |-- store.ts                 TypeScript data store
|   `-- out/com/kolkatatrail/    Compiled Java classes
|       |-- KolkataTrailServer
|       |-- ai/                  GroqAiService and result types
|       |-- config/              EnvConfig
|       |-- data/                KolkataGazetteRepository
|       |-- http/                ApiRouter
|       |-- json/                MiniJson
|       `-- model/               GazetteModels
|
|-- Frontend/
|   `-- README.md                Frontend notes
|
|-- ai/
|   `-- readme.md                AI integration notes
|
|-- design/
|   |-- Calcutta__Curated_Journey___Architectural_Gazette.html
|   `-- prompt.txt               Design prompt and reference
|
`-- src/
    |-- main.tsx                 React entry
    |-- App.tsx                  Root component
    |-- index.css
    |-- assets/images/           Landmark and food photography
    |-- components/              UI sections
    |-- data/kolkataData.ts      Curated content
    |-- services/gazetteApi.ts   API client
    |-- types/gazette.ts         Shared types
    `-- utils/formValidation.ts  Validation helpers
```

---

## 10. Tech Stack

| Area | Technology |
| --- | --- |
| Frontend | React, TypeScript, Vite, CSS |
| Backend | Java (package `com.kolkatatrail`), Node.js and TypeScript server |
| AI | Groq API for language, speech and vision models |
| Data | Curated in-repo gazette data |
| Design | Editorial gazette layout, prototyped in `design/` |
| Tooling | npm, VS Code workspace |

---

## 11. Getting Started

### Prerequisites

- Node.js 18 or later and npm
- A Groq API key
- A JDK, only if you intend to build or run the Java backend

### Installation

```bash
git clone https://github.com/kookies-in-the-jar/Kolkata-Trail.git
cd Kolkata-Trail
npm install
```

### Environment setup

```bash
cp .env.example .env
```

Open `.env` and add your Groq API key. See [Configuration](#12-configuration).

### Run in development

```bash
npm run dev
```

The application is then available at the address printed in the terminal, typically `http://localhost:5173` for Vite.

### Build for production

```bash
npm run build
```

Refer to `Backend/README.md` and `Frontend/README.md` for layer-specific instructions.

---

## 12. Configuration

All secrets are provided through environment variables. Never commit a real `.env` file.

| Variable | Purpose |
| --- | --- |
| `GROQ_API_KEY` | Authenticates requests to the Groq API |

`.env.example` is the authoritative list of supported variables.

---

## 13. Design Notes

- The interface follows an architectural gazette aesthetic, with editorial typography and print-inspired layout.
- The original design reference is stored in `design/`, along with the prompt used to produce it.
- Images use a resilient wrapper component so the page degrades gracefully if an asset fails to load.
- A single API client (`gazetteApi.ts`) isolates all network calls, which keeps components free of transport logic.

---

## 14. Limitations and Future Work

| Area | Current state | Possible next step |
| --- | --- | --- |
| Data | Curated, static content | Connect to live sources for hours, prices and events |
| AI | Depends on a single provider | Add fallbacks and response caching |
| Persistence | Limited storage of user memories | Add accounts and a database |
| Coverage | Selected landmarks and eateries | Expand to more neighbourhoods |
| Language | English interface | Add Bengali and Hindi |
| Offline use | Requires connectivity | Offline-friendly maps and saved trails |
---

## Acknowledgements

Landmark and food photography in `src/assets/images/` is used for demonstration purposes. Replace or credit images appropriately before any public release.
