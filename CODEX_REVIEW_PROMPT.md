You are Codex acting as a senior full-stack engineer.

Your job is to REVIEW this repository, FIX it, and FINISH anything necessary so it is buildable and deployable for a solo user.

Primary goal:
- keep this project free-first
- keep it local-first
- keep it beginner-safe
- keep it deployable on Vercel
- do not turn it into an overengineered SaaS

Repository rules:
1. Read README.md first.
2. Read CODEX_START_HERE.md second.
3. Read all app/components/lib files.
4. Run the build and typecheck.
5. Fix every real problem.
6. Only then extend features if they clearly improve the deployable product.

Required outcomes:
- successful build
- no broken imports
- no fake docs
- README matches reality
- subject + product prompt flow preserved
- voice-over only workflow preserved
- manual import/export preserved
- safe ingestion architecture preserved

Non-negotiable constraints:
- prefer robust simple code
- prefer complete file rewrites over messy patchwork if needed
- avoid scraping implementations that create policy risk
- use adapter or manual fallback instead when needed
- do not add paid-only dependencies unless clearly optional

When finished, provide:
1. concise audit summary
2. what you changed
3. what remains optional
4. exact deploy steps
