# Contributing to the LiveStage website

For a new result, follow the [submission guide](.agents/skills/submit-livestage-result/SKILL.md) and the [versioning rules](https://livestage.lexmount.io/versioning). Include the exact agent version, task set, scoring rules and public evidence. Review the [security policy](SECURITY.md) before uploading files.

For a dashboard change, run the [local preview checks](README.md#local-preview) and verify the affected pages in English and Chinese on a phone and a desktop. Include a regression case for a bug fix. Check counts against the source data when changing a score display.

Open a pull request with a title such as `fix: show the sample size next to each score`. Describe what changed for readers and how you checked it. Submit changes to tasks, adapters or scoring in the [runner repository](https://github.com/lexmount/livestage).

## Comparison articles

Add each new comparison to [articles.json](reports/articles.json) with its own ID,
benchmark IDs and both translations. Set `official` to `true` to list it first
and protect it. Keep the same ID when correcting text or updating links.
To withdraw an official report, remove its entry and add its exact ID to
`retired` in the same PR. Run `node scripts/articles.mjs origin/main` to check
the change against the published list.
