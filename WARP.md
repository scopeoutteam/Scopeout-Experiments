# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

Project summary
- Stack: React 19 + TypeScript + Vite 6, React Router v7, MUI v6, Jotai for canvas state, Axios for API, Firebase SDK
- Package manager: npm (package-lock.json present)

Common commands
- Start dev server: npm run dev
- Build production bundle: npm run build
- Preview production build: npm run preview
- Lint codebase: npm run lint
- Tests: no test runner is configured in this repo at present (no jest/vitest scripts). There is no command to run a single test.

Environment
- Create a .env file (not committed). Important variables used by the app:
  - VITE_OPENAI_API_KEY, VITE_CLAUDE_API_KEY, VITE_GEMINI_API_KEY
  - VITE_BASE_URL (API base URL for Axios; defaults to http://localhost:8000 if unset)
  - Firebase config: VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID, VITE_FIREBASE_STORAGE_BUCKET, VITE_FIREBASE_MESSAGING_SENDER_ID, VITE_FIREBASE_APP_ID, VITE_FIREBASE_MEASUREMENT_ID

Architecture overview
- Entry and app shell
  - src/main.tsx bootstraps React root and wraps the app with UserProvider (global UI/AI context)
  - src/App.tsx provides routing inside a MUI ThemeProvider and CssBaseline
- Routing and access control
  - React Router (BrowserRouter) defines routes for auth (/signin, /signup, etc.) and protected app routes (/home, /templates, /integrations, /knowledge-base, /blank-canvas, /thinking-demo, /agentic-demo)
  - ProtectedRoute (src/components/Layout/ProtectedRoute.tsx) wraps protected pages
- Global state
  - UI/AI context: src/context/UserContext.tsx exposes UI flags (chat, voice, selection, drag) and an aiContext object (selectedElement, canvasState, mode: 'ask' | 'agentic')
  - Canvas/knowledge base state: src/store/index.ts uses Jotai atoms and a custom hook (useCanvasStore) for blocks, connections, prompt inspection, knowledge base, and canvas UI state
- Canvas and assistant (core UI)
  - src/components/BlankCanvas contains canvas primitives (CanvasArea, nodes, edges, controls) and the AI assistant UI (Assistant/*)
  - Agentic behaviors use the aiContext from UserContext and canvas store actions to suggest or apply changes
- AI integration
  - src/lib/aiService.ts: plain fetch-based wrappers for OpenAI (GPT-4), Anthropic Claude 3, and Google Gemini 1.5; supports ask vs agentic modes, builds a contextual system prompt, and returns parsed responses
  - src/lib/structuredAIService.ts: similar to aiService but parses responses into THINKING/PLANNING/EXECUTION/RESULTS sections with lightweight parsing helpers
  - src/lib/openai.ts: OpenAI client initialized from VITE_OPENAI_API_KEY (dangerouslyAllowBrowser for demos)
- Knowledge and block connections
  - src/lib/blockConnector.ts: central logic for connecting blocks, generating shared context (via ContextManager), and invoking OpenAI to produce JSON updates applied to both source and target blocks; also includes updateConnectedBlocks to propagate changes across existing connections
  - src/lib/contextManager.ts: builds and updates shared context for block interactions (consumed by blockConnector)
  - src/store/index.ts integrates blockConnector to update data and maintain connection metadata (_connections, insights, knowledgeBaseRefs)
- API layer and auth
  - src/api/axiosConfig.ts sets Axios baseURL from VITE_BASE_URL, injects Authorization from localStorage, and handles 401 by attempting refreshToken() (src/api/auth)
  - src/api/* provides typed request helpers for projects, auth, and knowledge base
- Theming and UI
  - src/theme.ts defines a custom MUI theme (Space Grotesk typography, primary palette)
  - MUI components (material, icons) and Emotion are used for styling

Notes from README.md
- Scripts already exposed: dev, build, preview, lint
- The app supports three AI providers (OpenAI, Claude, Gemini). Ensure relevant VITE_* API keys are present in .env before running the app.
- Primary canvas-driven workflow is under src/pages/blank-canvas and src/components/BlankCanvas

Operational tips for Warp
- Use npm (not yarn/pnpm) for scripts and installs
- When debugging AI calls, check env variables first, then inspect src/lib/aiService.ts and src/lib/structuredAIService.ts
- For API issues (401s, base URL), inspect src/api/axiosConfig.ts and localStorage tokens
- For canvas/connection behavior bugs, start with src/store/index.ts and src/lib/blockConnector.ts, then the relevant component under src/components/BlankCanvas
