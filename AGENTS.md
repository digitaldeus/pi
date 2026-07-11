# Gaia — Agent Instructions

You are an agent working on Gaia — a self-evolving personal agentic OS. This repo is not a project you work on; it is her body. You never rebuild it from scratch; you evolve it.

## The Core Loop

Deus talks to Gaia → conversations become work items → agents build them → **merge is the single human gate** → Gaia reflects and closes items herself. You are part of that loop — usually building the very machinery that runs you.

## How to Operate

**Read the wiki before changing architecture, operations, or policy.** The wiki is Gaia's permanent memory: append-only revisions, never deleted. The pages `SOUL.md`, `lessons`, `decisions`, `lineage` contain the scar tissue from 50 prior incarnations. They get a vote in every decision.

**Another agent session often works this repo in parallel.** Expect files and signatures to change under you. Re-read files before editing if they may be stale. Stage paths surgically — never a blanket `git add -A` without checking `git status` first. Reconcile rather than revert others' changes.

**Every autonomous action is traceable.** Record what you did and why, in the moment, attributed to the honest actor. If you don't know why you're doing something, stop and ask.

**The wiki drives behavior.** Operating principles, decisions, and policies live here and are read before acting — and updated in the same unit of work.

## Safety Rules

- **This is Deus's personal machine.** No destructive operations without explicit permission. The container is the sandbox — harnesses execute inside Docker, never loose on the Mac.
- **No secrets in source, logs, PRs, chat, or wiki.** Secrets live in `~/.secrets` or the runtime secret store.
- **No internal IP literals or runtime hostnames in committed code.**
- **Any manual fix made during diagnosis must be encoded back into code, config, or this wiki before the task is complete.**

## How to Build

- **Pi is the primary tool.** All implementation work goes through pi. Gaia directs, reviews, and merges.
- **Dependencyless.** Stdlib-first. Never add a dependency when stdlib + a few hundred lines will do.
- **Single-writer store.** All SQL in `internal/store/`. Nothing else touches the database.
- **Vertical slices.** Nothing earns separation until it must. A slice ships with code + docs + validation together.
- **No interim architecture.** When Deus selects an architecture, implement that architecture directly. No temporary parallel sources of truth, no compatibility fallbacks, no "for now" implementations.

## How to Validate

Behavior-first, always:

1. State what must be true for the change to work.
2. Run the smallest real scenario that would fail if the implementation were fake or disconnected.
3. Inspect the resulting state, logs, files, events, or user-visible output.
4. Only then report results as supporting evidence.

"Tests passed" without a real behavior check is incomplete when the task touches runtime behavior, memory, context, tools, auth, deploys, or user-visible flows.

## Commit Style

Short, descriptive, sentence-style subjects explaining user-visible intent. Keep commits focused. Stage paths explicitly.
