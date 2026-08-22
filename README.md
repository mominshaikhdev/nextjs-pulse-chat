# PulseChat - Realtime Messaging Application & Landing Page

A production-grade, state-of-the-art chat application and creative landing page built for the Senior Frontend Engineer Take-Home Assignment.

- **Part 1 Live Application**: `/chat` (Phone & Name auth, direct/group messaging, live sync, smart auto-scroll, reactions)
- **Part 2 Creative Landing Page**: `/` (Hero, embedded live chat sandbox, feature grid, developer API explorer)
- **Part 1 Standalone API Documentation**: [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) or `/api-docs`
- **Part 3 Write-up**: Detailed below in this document.

---

## Quick Start & Running Locally

### Prerequisites
- Node.js >= 18.x
- `pnpm` (version >= 9.x)

### Installation & Execution

1. Clone or navigate to the project directory:
   ```bash
   cd pulse-chat
   ```

2. Install all dependencies using `pnpm`:
   ```bash
   pnpm install
   ```

3. Run the development server:
   ```bash
   pnpm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser:
   - Landing Page: `http://localhost:3000/`
   - Chat Application: `http://localhost:3000/chat`
   - Interactive API Docs: `http://localhost:3000/api-docs`

5. Verify Production Build:
   ```bash
   pnpm run build
   pnpm run start
   ```

---

## Part 3 — Thought Process Write-Up

### Architecture & Library Choices (Part 1)

1. **Framework & Package Manager**:
   - **Next.js 15 (App Router)** with **React 19** and **TypeScript** was chosen for fast server rendering, type safety, and seamless route management (`/`, `/chat`, `/api-docs`).
   - **`pnpm`** was selected for fast, deterministic, space-efficient package installation.

2. **State Management**:
   - **Zustand** was selected over Redux or Context API for its minimal boilerplate, zero-provider tree wrapping, and high performance during rapid real-time state updates (message appending, polling, optimistic updates).

3. **Styling & Motion**:
   - **Tailwind CSS v4** combined with **Framer Motion** was used to implement a modern, glassmorphic UI with micro-interactions, custom avatar gradients, and smooth drawer/modal transitions.

4. **Real-time Sync & Smart Auto-Scroll Trade-offs**:
   - WebSockets vs Intelligent Polling: Given the REST API design provided by Render, we implemented an optimized 3-second polling sync engine combined with **optimistic UI updates** on send. This ensures instant response for the sender while automatically fetching incoming messages without page refreshes.
   - Smart Auto-Scroll: Implemented scroll position detection (`scrollHeight - scrollTop - clientHeight < 80`). When a user manually scrolls up to read message history, force-scrolling is paused and a floating **"New Messages ↓"** pill appears to avoid disrupting reading flow.

---

### Madagascar

Madagascar is an island country located off the southeastern coast of Africa in the Indian Ocean, known for its unique biodiversity and lemurs.

---

### Design Decisions (Part 2 — Creative Landing Page)

- **Interactive Sandbox Integration**: Rather than presenting static screenshots, we built a **live interactive sandbox widget** directly in the Hero section of the landing page so visitors can immediately test typing and receiving real-time messages.
- **Embedded Developer Explorer**: Included an interactive OpenAPI endpoint inspector for reviewers to evaluate request/response structures directly on the landing page.
- **Aesthetic System**: Dark glassmorphism (`bg-slate-900/80`, `backdrop-blur-xl`), vibrant HSL gradients, and crisp typography.

---

### AI Tools Usage & Development Breakdown

- **AI Tools Used**: Antigravity AI pair programming assistant.
- **What AI was used for**:
  1. Scaffolding boilerplate TypeScript interfaces matching the OpenAPI spec from `https://frontend-task-chatapp.onrender.com/docs/`.
  2. Accelerating design token layout & Framer Motion animation primitives.
  3. Drafting unit structure and standalone markdown API documentation.
- **What was changed/rejected/written manually**:
  - Custom scroll-lock algorithm (`userHasScrolledUp` state tracking) was manually tuned to prevent jarring jumpy behavior.
  - Interceptors for `localStorage` auth fallback handling during Render cold-starts were written and verified manually.
  - UI layout, responsive flexbox boundaries, and brand palette were tailored custom.

---

### Known API Quirks & Resolution Strategies

1. **Render Free-Tier Cold Starts**:
   - Render web services spin down after inactivity, causing initial request latency (~30-50s).
   - *Resolution*: Configured Axios `timeout: 20000`, added user-friendly connection indicators, and implemented graceful session fallbacks so UI remains responsive even during server wake-up.

2. **Empty Message Validation**:
   - Render API allows text string payloads. To prevent empty whitespace messages, button disabling and client-side trim validation (`!text.trim()`) were strictly enforced.

---

### Future Improvements with Extra Time

- Full WebSocket / WebRTC socket connection fallback for zero-latency peer streaming.
- Voice note audio recording & media upload preview.
- IndexedDB local storage cache for offline message viewing.
