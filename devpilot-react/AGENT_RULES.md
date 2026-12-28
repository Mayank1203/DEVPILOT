# DevPilot Frontend Rules
- Pure React 19 + Vite 6 + TypeScript 5.8 + Tailwind CSS v4 (`@tailwindcss/vite`). NO Next.js.
- Path alias `@/*` -> `./src/*`.
- `lucide-react` v1 removed `Github`. NEVER import `Github` from `lucide-react`; use `GitHubIcon` from `@/components/icons/BrandIcons`.
- Strict TypeScript (`noUnusedLocals: true`): leave ZERO unused imports or variables.
- Backend runs at `import.meta.env.VITE_API_BASE_URL || "http://localhost:8080"` with HttpOnly cookie auth (`DEVPILOT_SESSION`). Every `fetch` MUST include `credentials: "include"`.
- Only create or edit the files listed in the current step. Do not rewrite untouched files.
