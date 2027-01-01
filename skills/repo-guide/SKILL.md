---
name: repo-guide
description: "Guides an agent through Smart Business Assistant Builder: read the repo instructions, run the app in project/, and use the existing lint and build checks."
---

# Smart Business Assistant Builder

1. Read [AGENTS.md](../../AGENTS.md).
2. Read [README.md](../../README.md). Also read the preserved original README at [project/README.md](../../project/README.md).
3. Use the application in `project/`:
   1. `cd project && npm install`
   2. Provide `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as required by `project/src/lib/supabase.ts`.
   3. `npm run dev` and open the local URL (the original README names `http://localhost:5173`).
   4. Sign up or sign in with email and password (Supabase auth in the current code).
   5. Add an API key when prompted. The settings UI asks for an OpenRouter API key; the original README describes an OpenAI API key.
   6. Configure the assistant (name, company, personality, purpose, optional brand voice, offerings, calendar link, knowledge, website URLs, model).
   7. Generate the system prompt, optionally refine it, then copy or download it.
4. Run the existing checks from `project/`: `npm run lint` and `npm run build`. There is no `npm test` script.
5. Finish with the four-line completion report defined in [AGENTS.md](../../AGENTS.md).
