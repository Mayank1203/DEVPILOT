# devPilot

**devPilot** is a full-stack, AI-powered developer assistant that lets you connect your GitHub repositories, index your codebase, and ask questions through a streaming Retrieval-Augmented Generation (RAG) chat interface with source citations.

## Key Features

- **GitHub OAuth & Repo Sync:** Authenticate with GitHub, browse your repositories from a dashboard, and sync repository metadata and source files.
- **Automated Code Indexing:** Filters relevant source files, chunks code intelligently, and stores embeddings in a vector store for fast semantic search.
- **Citation-Backed RAG Chat:** Retrieves relevant code context from the vector store, builds grounded prompts, maps exact code citations, and streams real-time completions from an LLM provider.
- **Persistent Chat & Caching:** Saves chat sessions and repository state in an application database, paired with client-side query caching for a responsive UI.

## Architecture Overview

- **Frontend (TypeScript / React / Next.js):** Login, repository dashboard, and streaming chat pages with a client-side query cache.
- **Backend API (Java):** Handles GitHub OAuth authentication, user management, repository syncing, and chat orchestration.
- **Code Indexing Pipeline:** Fetches source via the GitHub API, filters files, chunks code, and writes embeddings to the vector store.
- **RAG & Streaming Engine:** Performs vector search, maps code citations, constructs prompts, and streams responses from the LLM provider.
```[cite: 1]

---

### Suggested GitHub Topics (Tags)
`rag` `ai-assistant` `code-search` `github-oauth` `java` `nextjs` `typescript` `vector-search` `llm` `developer-tools`[cite: 1]
