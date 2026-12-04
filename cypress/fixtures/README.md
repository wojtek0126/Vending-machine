# Fixtures

The test fixtures are the application's typed deterministic `seedState` in `src/data/seed.ts`. Tests clone and modify it per scenario before page load; no shared browser state is relied on.
