# Experimental AI-assisted QA workflow

This is a human-operated analysis protocol, not an autonomous agent and not a live AI execution. The example input and output are deliberately synthetic; they are not results for this application.

## Optional Claude Code

Install and authenticate Claude Code independently using its official documentation; this repository contains no credential. From the repository root, start Claude Code and provide `prompts/qa-analysis.md` along with the relevant requirements, acceptance criteria, risk register, execution reports, application logs and known issues. Do not send sensitive data. `CLAUDE.md` supplies project instructions. Copilot using a Claude model is not Claude Code.

Before sharing findings, a human must verify each cited source, distinguish observations from hypotheses, reproduce proposed defects, confirm confidence, reject fabricated evidence and approve any release decision. Never let a model run destructive commands or automatically modify production code.

The evaluation dataset in `evaluation/cases.json` is a synthetic rubric. No agent evaluation has been run; do not infer precision, recall or productivity gains from it.
