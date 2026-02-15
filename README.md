# Fluid Focus

A productivity app that **reduces signal-to-noise**: one micro-step at a time, powered by AI and voice.

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Run Ollama** (local LLM — no API keys)

   Install [Ollama](https://ollama.com) and pull a model:

   ```bash
   ollama pull llama3.2
   ```

   Keep Ollama running (it usually runs in the background). The app uses `http://localhost:11434` by default.

3. **Run the app**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

   **Optional:** To use a different model or Ollama URL, create `.env.local`:

   ```env
   OLLAMA_BASE_URL=http://localhost:11434
   OLLAMA_MODEL=llama3.2
   ```

## Flow

1. **Input** — Type or use the **microphone** (Web Speech API). Two kinds of input:
   - **Productivity** (e.g. *"I need to study for math"*) → AI returns steps → **Focus Mode** (card stack).
   - **Knowledge** (e.g. *"How do I make pasta?"*) → AI returns an answer → **Knowledge Card** view.
2. **Focus Mode** — One card at a time; **Done** squishes and advances; **I got distracted** recalibrates.
3. **Knowledge Card** — Single card with the answer; **New question** returns to input.

## Stack

- Next.js (App Router), Tailwind CSS, Framer Motion, Lucide React, Zustand, **Ollama** (local LLM, no API keys), Web Speech API.
