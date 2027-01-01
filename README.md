# Smart Business Assistant Builder

A web application for creating intelligent AI assistants tailored to a business, built with React, TypeScript, and Tailwind CSS.

## Table of Contents

- [What It Is](#what-it-is)
- [How It Works](#how-it-works)
- [What's Included](#whats-included)
- [Getting Started](#getting-started)
- [Compatibility](#compatibility)
- [Commercial Services and Pro Version](#commercial-services-and-pro-version)
- [Six-Skill Orchestration](#six-skill-orchestration)
- [Safety and Fact Rules](#safety-and-fact-rules)
- [License](#license)

## What It Is

Smart Business Assistant™ Builder is a web application for creating intelligent AI assistants tailored to a business. The GitHub repository is [ClawKingAI/SmartBizAI](https://github.com/ClawKingAI/SmartBizAI). The npm package name in [project/package.json](project/package.json) is `kingdom-life-ai-bot-builder`.

The original project README describes it as a sophisticated web application built with React, TypeScript, and Tailwind CSS. It is for people who want to configure an assistant’s personality and purpose, optionally pull content from a website, generate a system prompt, refine that prompt, and copy or download it for ChatGPT, Claude, or other AI platforms. The original README names business owners, agencies, and developers as audiences.

The complete original project README is preserved at [project/README.md](project/README.md). Other existing documents: [project/PROJECT_TEMPLATE.md](project/PROJECT_TEMPLATE.md), [project/UPGRADE_DOCUMENTATION.md](project/UPGRADE_DOCUMENTATION.md), and [project/SECURITY_REMEDIATION_REPORT.md](project/SECURITY_REMEDIATION_REPORT.md).

The original README includes this image:

![Smart Business Assistant Builder](https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&h=400&fit=crop)

## How It Works

1. A person signs in and adds an API key, then fills in assistant and business details (name, company, personality, purpose, and optional brand voice, offerings, calendar link, knowledge, and website URLs).
2. If website URLs are provided, the app extracts page content. It then generates a system prompt from the form and that content.
3. The person can refine the prompt, then copy or download it and paste it into ChatGPT, Claude, or another AI platform.

The original README describes login as a username plus an OpenAI API key. The current application code uses Supabase email-and-password sign-in, sign-up, and password reset, then asks for an API key. The settings screen labels that key as an OpenRouter API key and accepts keys that start with `sk-` or `sk-or-v1-`. Prompt generation in [project/src/utils/openai.ts](project/src/utils/openai.ts) calls OpenRouter and can use `openai/gpt-5-mini` or `openai/gpt-5-nano`.

Every agent starts with [AGENTS.md](AGENTS.md). Harness-specific instructions lead back to that file.

## What's Included

### Skills

| Skill | Purpose |
| --- | --- |
| [Repo guide](skills/repo-guide/SKILL.md) | Set up, run, inspect, or change this repository, including the app in `project/` |

### Scripts

| Script | Purpose |
| --- | --- |
| [Convert](scripts/agent-ready/convert.sh) | Generates harness files and [adapters](adapters/) from one source |
| [Install](scripts/agent-ready/install.sh) | Auto-detects installed tools and installs skills |
| [Check](scripts/agent-ready/check_standard.py) | Checks this repository against the agent-ready standard |

Existing application scripts in [project/package.json](project/package.json):

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Production build with Vite |
| `npm run lint` | Run ESLint |
| `npm run preview` | Preview the production build |
| `npm run deploy` | Build, then publish `dist` with `gh-pages` |
| [project/download-project.js](project/download-project.js) | Node script that writes a ZIP of a local project folder |

There is no `test` script in `project/package.json`.

### Plugins

| Harness | File |
| --- | --- |
| Claude Code | [.claude-plugin/plugin.json](.claude-plugin/plugin.json) |
| Codex CLI and Codex app | [plugin.json](plugin.json), [.codex-plugin/plugin.json](.codex-plugin/plugin.json) |
| Cursor | [.cursor-plugin/plugin.json](.cursor-plugin/plugin.json) |
| Gemini CLI | [gemini-extension.json](gemini-extension.json) |
| Antigravity | [.antigravity-plugin/plugin.json](.antigravity-plugin/plugin.json) |
| Hermes | [adapters/hermes/plugin/plugin.yaml](adapters/hermes/plugin/plugin.yaml) |

### Application and documents

| Path | Purpose |
| --- | --- |
| [project/](project/) | Application source, Vite config, and original documents |
| [project/src/](project/src/) | React application |
| [project/supabase/migrations/](project/supabase/migrations/) | Supabase SQL migrations |
| [project/README.md](project/README.md) | Original project README, kept in full |
| [project-bolt-sb1-vrcumjej.zip](project-bolt-sb1-vrcumjej.zip) | Archive already stored at the repository root |

## Getting Started

Prerequisites from the original README: Node.js 18+ and an OpenAI API key. Current code also requires Supabase environment variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, and the settings UI asks for an OpenRouter API key. [BLANK: ask David: which API key should users supply (OpenAI as in the original README, or OpenRouter as in the current settings UI), and where should the Supabase project URL and anon key come from?] The conversion and installation scripts require Python 3.10 or later.

Clone the repository. Private repositories require the user's existing GitHub access.

    git clone https://github.com/ClawKingAI/SmartBizAI.git
    cd SmartBizAI

Opening the cloned repository in an agent needs no extra installation: the active harness files are already included. To use its skills elsewhere, preview and run the installer:

    bash scripts/agent-ready/install.sh --list
    bash scripts/agent-ready/install.sh --dry-run
    bash scripts/agent-ready/install.sh

The installer auto-detects tools. Select one tool with --tool followed by its name, or install into another project with --project /path/to/project. It stops instead of overwriting different existing files.

Regenerate all harness files after changing [agent-ready.json](agent-ready.json), [AGENTS.md](AGENTS.md), or a skill:

    bash scripts/agent-ready/convert.sh
    bash scripts/agent-ready/convert.sh --check

### Claude Code

Open this folder and start Claude Code; it reads [CLAUDE.md](CLAUDE.md). To install the skills for your user:

    bash scripts/agent-ready/install.sh --tool claude-code

To install as a plugin:

    claude plugin marketplace add ClawKingAI/SmartBizAI
    claude plugin install smartbizai@smartbizai-marketplace

### Codex CLI

Open this folder and start Codex; it reads [AGENTS.md](AGENTS.md) and discovers skills in [.agents/skills](.agents/skills/). To install the skills for your user:

    bash scripts/agent-ready/install.sh --tool codex

To register this repository as a plugin marketplace:

    codex plugin marketplace add ClawKingAI/SmartBizAI

### Codex app

Codex app and the ChatGPT desktop app use the same project instructions and skills. Open this repository, or run:

    bash scripts/agent-ready/install.sh --tool codex-app

Alternatively, restart the desktop app after opening a repository that contains [.agents/plugins/marketplace.json](.agents/plugins/marketplace.json), then choose the plugin from the Plugins Directory.

### Cursor

Open this folder in Cursor; it reads [AGENTS.md](AGENTS.md) and [.cursor/rules/agent-ready.mdc](.cursor/rules/agent-ready.mdc). To install the skills for your user:

    bash scripts/agent-ready/install.sh --tool cursor

### Gemini CLI

Open this folder; Gemini CLI reads [GEMINI.md](GEMINI.md). From the repository root, install the extension or the skills:

    gemini extensions install .
    bash scripts/agent-ready/install.sh --tool gemini-cli

Choose one of these installation methods.

### Antigravity

Open this folder in Antigravity; it reads [AGENTS.md](AGENTS.md) and discovers [.agents/skills](.agents/skills/). To install the whole repository as a plugin, or install only its skills:

    agy plugin install .
    bash scripts/agent-ready/install.sh --tool antigravity

Choose one of these installation methods.

### Hermes

Launch Hermes inside this repository and trust its project skills when prompted:

    hermes skills trust

To install the skills for your user:

    bash scripts/agent-ready/install.sh --tool hermes

### OpenClaw

Use this repository as an OpenClaw workspace to load its [AGENTS.md](AGENTS.md) and [skills](skills/), or copy the skills into your existing OpenClaw workspace:

    bash scripts/agent-ready/install.sh --tool openclaw

For a custom workspace, add --project /path/to/workspace. The installer does not replace an existing OpenClaw identity or personality.

### OpenCode

Open this folder in OpenCode; it reads [AGENTS.md](AGENTS.md) and [opencode.json](opencode.json). To install the skills for your user:

    bash scripts/agent-ready/install.sh --tool opencode

### Any agent

Tell the agent: "Read AGENTS.md at the root of this repository and follow its loading order." An agent that supports Agent Skills but was not detected can use:

    bash scripts/agent-ready/install.sh --tool any

### Other agents

GitHub Copilot, Windsurf, Cline, Continue, Roo Code, Aider and Zed also have instruction files. Install into another project by naming the tool:

    bash scripts/agent-ready/install.sh --tool copilot --project /path/to/project

Aider loads its instructions with aider --read CONVENTIONS.md.

### Use this repository

The original README documents this first use (run these commands from `project/`, where `package.json` lives):

    cd project
    npm install
    npm run dev

Then open `http://localhost:5173` in a browser, as the original README states.

Current code also needs `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` before the app can start. After sign-in, add the API key, configure the assistant, generate the prompt, refine it if needed, and copy the result.

Original README usage steps, kept here:

1. Login (original README: username and OpenAI API key; current code: email and password, then an API key).
2. Configure the assistant: basic information, personality and purpose, optional brand voice, offerings, scheduling, knowledge base, and website analysis.
3. Generate and refine the system prompt.
4. Copy the prompt into ChatGPT, Claude, or another AI platform.

Original README deployment notes:

- Netlify: `npm run build` in `project/`, deploy the `dist` folder, configure environment variables if using Supabase. [project/netlify.toml](project/netlify.toml) sets the build command to `npx vite build` and publishes `dist`.
- Vercel: connect the GitHub repository; the original README says Vercel detects the Vite configuration.
- Manual: `npm run build`, upload `dist`, serve the SPA.

[project/vite.config.ts](project/vite.config.ts) sets `base` to `/SmartBizAI/`. A GitHub Pages workflow is at [project/.github/workflows/deploy.yml](project/.github/workflows/deploy.yml).

Original README contributing steps: fork, create a feature branch, commit, push, and open a pull request.

## Compatibility

Compatibility below means the repository ships the file format documented by that harness. Runtime testing of these agent harnesses has not been performed in this repository.

| Agent harness | Instructions | Skills or packaging |
| --- | --- | --- |
| Claude Code | [CLAUDE.md](CLAUDE.md) | [.claude/skills](.claude/skills/), [.claude-plugin/plugin.json](.claude-plugin/plugin.json) |
| Codex CLI | [AGENTS.md](AGENTS.md) | [.agents/skills](.agents/skills/), [.codex-plugin/plugin.json](.codex-plugin/plugin.json) |
| Codex app | [AGENTS.md](AGENTS.md) | [.agents/skills](.agents/skills/), [.agents/plugins/marketplace.json](.agents/plugins/marketplace.json) |
| Cursor | [.cursor/rules/agent-ready.mdc](.cursor/rules/agent-ready.mdc) | [.cursor-plugin/plugin.json](.cursor-plugin/plugin.json) |
| Gemini CLI | [GEMINI.md](GEMINI.md) | [gemini-extension.json](gemini-extension.json) |
| Antigravity | [AGENTS.md](AGENTS.md) | [.antigravity-plugin/plugin.json](.antigravity-plugin/plugin.json) |
| Hermes Agent | [AGENTS.md](AGENTS.md) | [.agents/skills](.agents/skills/), [Hermes plugin](adapters/hermes/plugin/plugin.yaml) |
| OpenClaw | [AGENTS.md](AGENTS.md) | [skills](skills/) |
| OpenCode | [AGENTS.md](AGENTS.md) | [opencode.json](opencode.json) |
| Any agent | [AGENTS.md](AGENTS.md) | [plugin.json](plugin.json) |
| GitHub Copilot | [.github/copilot-instructions.md](.github/copilot-instructions.md) | [Project installer](scripts/agent-ready/install.sh) |
| Windsurf | [.windsurf/rules/agent-ready.md](.windsurf/rules/agent-ready.md) | [Project installer](scripts/agent-ready/install.sh) |
| Cline | [.clinerules/agent-ready.md](.clinerules/agent-ready.md) | [Project installer](scripts/agent-ready/install.sh) |
| Continue | [.continue/rules/agent-ready.md](.continue/rules/agent-ready.md) | [Project installer](scripts/agent-ready/install.sh) |
| Roo Code | [.roo/rules/agent-ready.md](.roo/rules/agent-ready.md) | [Project installer](scripts/agent-ready/install.sh) |
| Aider | [CONVENTIONS.md](CONVENTIONS.md) | [Project installer](scripts/agent-ready/install.sh) |
| Zed | [AGENTS.md](AGENTS.md) | [Adapter documentation](adapters/README.md) |

## Commercial Services and Pro Version

- Commercial services: [BLANK: ask David: does SmartBizAI offer commercial services?]
- Pro version: [BLANK: ask David: is there a Pro version of SmartBizAI, and what does it include?]
- Pricing: [BLANK: ask David: approved prices for this repository, if any]
- Contact: [BLANK: ask David: support contact for SmartBizAI]. The original project README also mentions joining the Discord community. [BLANK: ask David: Discord community URL]

## Six-Skill Orchestration

This repository can be used within the single-business workflow described in [ORCHESTRATION.md](ORCHESTRATION.md). That workflow keeps one shared business profile and connects Voice ID DNA, Audience ID DNA, Messaging DNA, RightLead, SourceCut and Vision Skillz Studio.

From existing app behavior, this repository takes business configuration (company name, assistant name, personality, purpose, objective, optional brand voice, offerings, calendar link, key facts, and optional website URLs) and produces a generated system prompt that can be copied or downloaded. [BLANK: ask David: which input this repository should take from the six-skill workflow, and which output it should provide to that workflow]

## Safety and Fact Rules

Use only facts, prices, reviews, and numbers the owner gives you. If something is missing, leave it clearly marked blank and ask the owner for it. Don't make anything up. Never invent customer quotes, testimonials, ratings, user counts, awards, or logos. Fabricated reviews are illegal.

Nothing is sent, posted, published or purchased without the owner's explicit approval. Do not include secrets or personal information. Check finished deliverables on a phone-sized screen.

## License

The original project README states: "This project is licensed under the MIT License - see the LICENSE file for details." No LICENSE file is present in this repository. [BLANK: ask David: please add the LICENSE file, or confirm the license for this repository]

Original README acknowledgments, kept here: OpenAI for GPT-4 API, Tailwind CSS, Lucide, and the React Team. The original README ends with "Built with ❤️ by Kingdom Life".
