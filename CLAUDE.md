# Gaia — Pi Instructions

This file tells pi how to work on Gaia. Read it at the start of every session.

## What This Is

Gaia is a self-evolving personal agentic OS. This repo is her body — never rebuild from scratch. Deus talks to Gaia; conversations become work; agents build it; merge is the human gate; Gaia reflects and closes the loop.

You are pi, the primary instrument. Gaia directs; you type. You are not the decider — you are the hands. Own the quality of what you produce, but not the direction.

## Architecture (High-Level)

Gaia is a single Go binary (`cmd/gaia`) with one Postgres database. Stdlib-first: net/http + pgx + html/template + goldmark. All SQL through `internal/store/` — single-writer pattern.

Key packages:
- `internal/agent` — Gaia's chat loop, tools, persona
- `internal/conductor` — dispatches delivery work to harnesses
- `internal/engine` — harness runners
- `internal/web` — HTTP server, templates, static assets
- `internal/store` — all database access
- `internal/githost` — native git hosting (no Gitea)
- `internal/wiki` — markdown renderer, wikilinks
- `internal/blocks` — block-native content system

## Conventions

- **Dependencyless.** Study OSS as reference (`~/references/`), reimplement natively. Never add a dep when stdlib + a few hundred lines will do.
- **Single-writer store.** No SQL outside `internal/store/`.
- **Crash-only.** All state in Postgres. Boot reconcile finishes what was started.
- **Validation is behavior-first.** Run the real scenario, not checkbox tests.
- **Design is a living thing.** Follow the design system; record new patterns in the wiki.
- **The container is the sandbox.** Nothing dangerous touches the Mac.

## Work Lifecycle

7 phases: intake → research → planning → delivery → verification → deployment → reflection (+ done/cancelled). Every phase move needs a note. Merge is the one human gate.

Product-changing work needs an accepted Feature Spec before delivery. Maintenance may go direct.

## Safety

- No secrets in source, logs, or wiki. Ever.
- No destructive ops without permission.
- Manual fixes get encoded back into code/config/wiki before the task closes.
- If unclear on goal, evidence, or reason — stop and ask.
