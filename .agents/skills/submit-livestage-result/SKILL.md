---
name: submit-livestage-result
description: Prepare a paired LiveStage leaderboard submission from published benchmark evidence.
---

Keep reports local unless the user clearly asks for this report on the public
LiveStage site. Check the audience and edition before uploading, pushing a
branch or opening a PR. A request for analysis, a leaderboard update or an
internal share does not grant permission. LiveStage renders public study pages
from the results. If the user asked for scores alone, keep the linked study out
of the site submission. Follow [public report review](../../../CONTRIBUTING.md#public-reports).

Read the benchmark definition in benchmarks/catalog.json. Check the product builds, input digests, task IDs, scoring rules and per-metric denominators against the released report. Keep every graded failure. Exclude interrupted captures until the runner has a valid replacement.

For an authorized publication, link the published language editions in reports/metadata.json and bind the evidence with SHA-256. Use the shared LiveStage snapshot command. Add a protocol adapter in LiveStage for new evidence formats and test its denominators. Never copy study-specific numbers or findings into the site components. Keep recordings, credentials and private screen contents outside the submission.

Run npm ci, npm test, npm run build and npm run test:browser. Check the exported JSON and both language links before preparing the pull request.
