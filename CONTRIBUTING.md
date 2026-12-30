# Contributing to the LiveStage website

For a new result, follow the [submission guide](.agents/skills/submit-livestage-result/SKILL.md) and the [versioning rules](https://livestage.lexmount.io/versioning). Include the exact agent version, task set, scoring rules and public evidence. Review the [security policy](SECURITY.md) before uploading files.

For a dashboard change, run the [local preview checks](README.md#local-preview) and verify the affected pages in English and Chinese on a phone and a desktop. Include a regression case for a bug fix. Check counts against the source data when changing a score display.

Open a pull request with a title such as `fix: show the sample size next to each score`. Describe what changed for readers and how you checked it. Submit changes to tasks, adapters or scoring in the [runner repository](https://github.com/lexmount/livestage).

## Public reports

For optional reports or source material, use the list of links under
`evaluations[resultId][providerId]` in `reports/metadata.json`. Include the
measured result version. Use one `link` decision for
`reference/<resultId>/<providerId>`. Comparison articles only need benchmark
IDs. Keep private attachments out of forks and pull requests.

Keep reports local by default. Publish only when the user clearly asks for that
edition on the public LiveStage site. An evaluation, draft, internal share or
score update alone grants no permission. Check before uploading or pushing to
this public repository. The site builds study pages directly from the results.

Read the proposed report, the studies in [metadata](reports/metadata.json)
and the [comparison articles](reports/articles.json) that share a benchmark.
Check the runs, tasks, methods, scoring and conclusions. Reuse an existing
report for the same analysis. Correct the same ID for an erratum. Keep earlier
editions available when a new analysis warrants a separate report.

New publications need `official: true`, benchmark IDs and both languages.
Official articles appear first. Keep existing dates, language links, benchmark
coverage and official status. Only an explicit withdrawal request allows an
article ID in `retired`. Include a separate `retire` decision for it.

In the PR body, summarize the user's public request without private quotes or
links. The submitting agent and independent reviewer must verify the scope of
that request and compare the reports themselves. If either check is inconclusive,
keep the report private.

Use one line per publication. For example, a new study with one earlier report:

```text
Report review: {"id":"demo-v2","action":"add","publicRequest":"The owner requested a public LiveStage study of the second trial.","reason":"New trial with a different task set.","compared":{"demo-v1":"The first trial covered only browser tasks."}}
```

Use `update` for corrections and `promote` only when the user requests official status. List each overlapping ID for additions, promotions,
expanded coverage and new measurements. Use an empty `compared` object when
no comparison is required. For changed benchmark report links or the shared
comparison digest, use `link` with ID `benchmark/<benchmark-id>` or `comparison`.

The [PR workflow](.github/workflows/pr-title.yml) pins Webstone Site's report
and title checks. The build and deployed site run independently. To check a PR
locally, use that revision in a neighboring checkout and keep the PR text outside
the repository.

```sh
node scripts/review-publications.mjs origin/main HEAD ../webstone-site ../pr-body.md
```
