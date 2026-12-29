# DevPilot

**Chat with your GitHub codebase using semantic search, streaming AI answers, and line-level source citations.**

DevPilot is a full-stack Retrieval-Augmented Generation (RAG) developer assistant that connects to your GitHub account, indexes your repositories into vector embeddings using PostgreSQL `pgvector`, and answers architecture and code questions in real time with clickable links to the exact files and line numbers on GitHub.

- **Live App:** [https://devpilotdashboard.vercel.app](https://devpilotdashboard.vercel.app)
- **Backend API:** [https://devpilot-zn7n.onrender.com](https://devpilot-zn7n.onrender.com)

---

## Features

- **GitHub OAuth2 Authentication:** Secure stateful authentication using Spring Security OAuth2 and `HttpOnly` session cookies (`DEVPILOT_SESSION`), paired with a Vercel reverse proxy for first-party (`same-origin`) cookie support across Chrome, Edge, Safari, and Incognito/InPrivate browsers.
- **Semantic Code Indexing (`pgvector`):** Fetches repository source files from GitHub, chunks code intelligently, generates vector embeddings, and tracks real-time indexing progress (`PENDING` → `INDEXING` → `READY`).
- **Streaming Grounded Answers (SSE):** Streams responses token by token over Server-Sent Events (`text/event-stream`) using Spring AI and Gemini, grounded strictly in your indexed repository chunks.
- **Line-Level GitHub Citations:** Every AI answer includes interactive citation chips (`FileName.ext:startLine-endLine`) that link directly to the exact line range on GitHub.
- **Repository Analytics & Command Palette:** Track indexing coverage percentage, total code chunks, and top languages across your repositories, or navigate anywhere instantly with `Ctrl + K` (`Cmd + K` on macOS).
- **Theme Support:** Built-in Light, Dark, and System themes with persistent local preference.

---

## Architecture & Tech Stack

DevPilot uses a decoupled React + Spring Boot architecture. In production, Vercel serves the React SPA and proxies `/api/*`, `/oauth2/*`, and `/login/oauth2/*` routes to the Dockerized Spring Boot backend on Render so session cookies remain first-party.

```text
┌────────────────────────────────────────────────────────────────────┐
│                        Browser (React 19 SPA)                      │
│                 [https://devpilotdashboard.vercel.app](https://devpilotdashboard.vercel.app)               │
└─────────────────────────────────┬──────────────────────────────────┘
                                  │ Same-Origin HTTPS (DEVPILOT_SESSION)
                                  ▼
┌────────────────────────────────────────────────────────────────────┐
│                      Vercel Edge & Reverse Proxy                   │
│  • /*               ──► React Static SPA (/index.html)             │
│  • /api/*           ──► [https://devpilot-zn7n.onrender.com/api/](https://devpilot-zn7n.onrender.com/api/)*   │
│  • /oauth2/*        ──► [https://devpilot-zn7n.onrender.com/oauth2/](https://devpilot-zn7n.onrender.com/oauth2/)*│
│  • /login/oauth2/*  ──► [https://devpilot-zn7n.onrender.com/](https://devpilot-zn7n.onrender.com/)...     │
└─────────────────────────────────┬──────────────────────────────────┘
                                  │
                                  ▼
┌────────────────────────────────────────────────────────────────────┐
│               Spring Boot 3 Backend (Java 21 · Render)             │
│  • Spring Security OAuth2 (GitHub Login & Session Management)      │
│  • Code Indexing Pipeline (GitHub Tree Fetcher + Code Chunker)     │
│  • RAG Chat Engine (SSE Streaming + Vector Similarity Search)      │
└───────┬─────────────────────────┬─────────────────────────┬────────┘
        │                         │                         │
        ▼                         ▼                         ▼
┌───────────────┐       ┌──────────────────┐      ┌──────────────────┐
│  GitHub API   │       │   PostgreSQL +   │      │    Spring AI     │
│  & OAuth2     │       │     pgvector     │      │  (Google Gemini) │
└───────────────┘       └──────────────────┘      └──────────────────┘
```

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript 5.8, Vite 6, Tailwind CSS v4, React Router v7, TanStack Query v5, Streamdown, Lucide Icons |
| **Backend** | Java 21, Spring Boot 3.x, Spring Security OAuth2 Client, Spring Data JPA, Spring AI |
| **Database** | PostgreSQL with `pgvector` extension |
| **Deployment** | Vercel (Frontend + Edge Rewrites), Docker & Render (Backend) |

---

## Project Structure

```text
DEVPILOT/
├── backend/                          # Java 21 + Spring Boot 3 RAG & OAuth2 API
│   ├── src/main/java/...             # Controllers, Services, Security, Vector Store, SSE Chat
│   ├── src/main/resources/
│   │   └── application.properties    # Server, Datasource, OAuth2, Cookie & AI configuration
│   ├── Dockerfile                    # Multi-stage container build for Render
│   └── pom.xml
│
└── devpilot-react/                   # React 19 + TypeScript + Vite Frontend
    ├── src/
    │   ├── components/
    │   │   ├── chat/                 # ChatComposer, ChatMessages, ChatSidebar, CitationChips, IndexingState
    │   │   ├── dashboard/            # RepoCard, RepoStatusBadge, LanguageBadge
    │   │   ├── icons/                # Custom SVG brand icons (DevPilotIcon, GitHubIcon)
    │   │   └── layout/               # AppShell, CommandPalette (Ctrl+K), RequireAuth
    │   ├── context/                  # ThemeProvider, ToastProvider
    │   ├── hooks/                    # TanStack Query hooks (use-auth, use-repos, use-chat)
    │   ├── lib/                      # API client (api.ts), SSE stream parser (stream-chat.ts), query keys
    │   └── pages/                    # HomePage, LoginPage, AuthCallbackPage, OverviewPage, DashboardPage, ChatPage, SettingsPage
    ├── vercel.json                   # Vercel reverse proxy & SPA rewrite rules
    ├── package.json
    └── vite.config.ts
```

---

## How to Use DevPilot

1. **Sign In with GitHub**
   - Visit [https://devpilotdashboard.vercel.app](https://devpilotdashboard.vercel.app) (or `http://localhost:5173` locally) and click **Sign in with GitHub**.
   - Authorize the GitHub OAuth app to grant access to your repositories. You will be redirected to `/dashboard/overview`.

2. **Sync Your Repositories**
   - Navigate to **Repositories** (`/dashboard`) in the left sidebar.
   - Click **Sync GitHub** to fetch your latest public and private repositories. Use the search bar, language dropdown, or status tabs (`ALL`, `READY`, `INDEXING`, `PENDING`, `FAILED`) to filter your list.

3. **Index a Repository**
   - Click **Index Now** on any repository card.
   - DevPilot fetches the repository's source files, splits them into semantic code chunks, and stores their vector embeddings in `pgvector`. Live progress (`filesProcessed / filesTotal`) updates automatically every 2.5 seconds until the status turns **`READY`**.
   - Click **Re-index** anytime after pushing new commits to refresh the embeddings.

4. **Chat with Your Codebase**
   - Click **Open Chat** on any `READY` repository (or select it from the sidebar / `Ctrl + K` Command Palette).
   - Pick one of the built-in starter prompts (*Architecture Overview*, *Auth & Security Flow*, *API Endpoints Map*, *Key Entry Points*) or ask any question about your code.
   - Watch the answer stream in real time, click **Stop** to abort generation mid-stream, **Copy Answer** to copy the Markdown response, or click any green **file citation chip** (e.g., `SecurityConfig.java:51-62`) to jump directly to those lines on GitHub.
   - Manage multiple conversations per repository from the left chat history sidebar.

---

## Local Development Setup

### Prerequisites

- **Java 21** and **Maven**
- **Node.js 20+** and **npm**
- **PostgreSQL 16+** with the **`pgvector`** extension enabled (or Docker)
- A **GitHub OAuth App** and a **Google AI Studio (Gemini) API Key**

### 1. Clone the Repository

```bash
git clone [https://github.com/Mayank1203/DEVPILOT.git](https://github.com/Mayank1203/DEVPILOT.git)
cd DEVPILOT
```

### 2. Start PostgreSQL with `pgvector`

```bash
docker run -d \
  --name devpilot-postgres \
  -e POSTGRES_DB=devpilot \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -p 5432:5432 \
  pgvector/pgvector:pg16
```

### 3. Configure a Local GitHub OAuth App

1. Go to **GitHub → Settings → Developer settings → OAuth Apps → New OAuth App**.
2. Set **Homepage URL** to `http://localhost:5173`.
3. Set **Authorization callback URL** to `http://localhost:8080/login/oauth2/code/github`.
4. Copy your **Client ID** and **Client Secret**.

### 4. Run the Spring Boot Backend

Set the required environment variables (or add them to `backend/src/main/resources/application.properties`):

```bash
export SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/devpilot
export SPRING_DATASOURCE_USERNAME=postgres
export SPRING_DATASOURCE_PASSWORD=postgres
export GITHUB_CLIENT_ID=your_github_client_id
export GITHUB_CLIENT_SECRET=your_github_client_secret
export GITHUB_REDIRECT_URI=http://localhost:8080/login/oauth2/code/github
export FRONTEND_URL=http://localhost:5173
export CORS_ALLOWED_ORIGINS=http://localhost:5173
export COOKIE_SAME_SITE=lax
export COOKIE_SECURE=false
export GEMINI_API_KEY=your_google_ai_studio_api_key
```

Start the backend server on `http://localhost:8080`:

```bash
cd backend
./mvnw spring-boot:run
```

### 5. Run the React Frontend

Create `devpilot-react/.env`:

```env
VITE_API_BASE_URL=http://localhost:8080
```

Install dependencies and start the Vite dev server on `http://localhost:5173`:

```bash
cd ../devpilot-react
npm install
npm run dev
```

---

## Production Deployment (Vercel + Render)

### 1. Vercel Reverse Proxy (`vercel.json`)

Place `vercel.json` at the root of your Vercel frontend directory so API and OAuth traffic is proxied through your Vercel domain (`same-origin`), preventing third-party cookie blocking in Chrome, Safari, and Incognito/InPrivate modes:

```json
{
  "rewrites": [
    {
      "source": "/api/:path*",
      "destination": "[https://devpilot-zn7n.onrender.com/api/:path](https://devpilot-zn7n.onrender.com/api/:path)*"
    },
    {
      "source": "/oauth2/:path*",
      "destination": "[https://devpilot-zn7n.onrender.com/oauth2/:path](https://devpilot-zn7n.onrender.com/oauth2/:path)*"
    },
    {
      "source": "/login/oauth2/:path*",
      "destination": "[https://devpilot-zn7n.onrender.com/login/oauth2/:path](https://devpilot-zn7n.onrender.com/login/oauth2/:path)*"
    },
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

### 2. Environment Variables

**Vercel (Frontend):**
- `VITE_API_BASE_URL` = `https://devpilotdashboard.vercel.app` *(points to Vercel so requests flow through the same-origin proxy)*

**Render (Backend):**
- `SPRING_DATASOURCE_URL` = `<your-hosted-postgres-jdbc-url>`
- `SPRING_DATASOURCE_USERNAME` = `<db-username>`
- `SPRING_DATASOURCE_PASSWORD` = `<db-password>`
- `GITHUB_CLIENT_ID` = `<production-github-oauth-client-id>`
- `GITHUB_CLIENT_SECRET` = `<production-github-oauth-client-secret>`
- `GITHUB_REDIRECT_URI` = `https://devpilotdashboard.vercel.app/login/oauth2/code/github`
- `FRONTEND_URL` = `https://devpilotdashboard.vercel.app`
- `CORS_ALLOWED_ORIGINS` = `https://devpilotdashboard.vercel.app`
- `COOKIE_SAME_SITE` = `none`
- `COOKIE_SECURE` = `true`
- `GEMINI_API_KEY` = `<your-gemini-api-key>`

### 3. GitHub OAuth Callback URL

In your production GitHub OAuth App settings, register the callback URL:

```text
[https://devpilotdashboard.vercel.app/login/oauth2/code/github](https://devpilotdashboard.vercel.app/login/oauth2/code/github)
```

---

## API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/oauth2/authorization/github` | Starts the GitHub OAuth2 login redirect flow |
| `GET` | `/api/auth/me` | Returns the currently authenticated GitHub user |
| `POST` | `/api/auth/logout` | Destroys the server session and clears `DEVPILOT_SESSION` |
| `GET` | `/api/repos?refresh=false` | Lists stored repositories (or syncs fresh data from GitHub when `refresh=true`) |
| `GET` | `/api/repos/{id}` | Retrieves details for a single repository |
| `POST` | `/api/repos/{id}/index` | Queues asynchronous code chunking and `pgvector` embedding |
| `GET` | `/api/repos/{id}/status` | Polls live indexing progress (`filesProcessed`, `filesTotal`, `chunkCount`) |
| `POST` | `/api/chat/sessions` | Creates a new chat session for a repository |
| `GET` | `/api/chat/sessions?repositoryId={id}` | Lists all chat sessions for a repository |
| `GET` | `/api/chat/sessions/{sessionId}` | Fetches message history and citations for a session |
| `POST` | `/api/chat/sessions/{sessionId}/messages` | Streams an AI response via SSE (`user_message`, `token`, `assistant_message`, `done`) |
