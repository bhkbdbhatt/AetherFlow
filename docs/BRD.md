# AetherFlow AI — Business Requirements (BRD)

## Decision to support

Before releasing an assistant, the team needs to know which behavior changed, what evidence supports the change and who approved it. A score copied from a dashboard loses its meaning if reviewers cannot identify the tested version or distinguish a simulation from a measured result.

The current application supports rehearsing that review. Using it to authorize a production release requires the controls in the [product requirements](PRD.md).

## Stakeholders and outcomes

| ID | Stakeholder | Business need | Evidence of success |
| --- | --- | --- | --- |
| BR-1 | Business author and AI engineer | Agree on expected behavior before testing | An example conversation and expected outcome tied to a versioned assistant |
| BR-2 | QA and security reviewers | Investigate a failed check without reconstructing the test manually | A reviewer can replay the case and inspect a redacted trace and verdict |
| BR-3 | Release lead | Determine whether a candidate can ship | A decision tied to a candidate, completed run, policy and named approver |
| BR-4 | Product and communications leads | Keep public claims consistent with approved changes | Each draft references the approved changelog and remains private until review |
| BR-5 | Data owner | Limit access to prompts, transcripts and account data | Access tests, a documented retention period and evidence of deletion |

## Measuring value

| Measure | Calculation | Owner |
| --- | --- | --- |
| Review cycle time | Median elapsed time from candidate submission to decision, including blocked candidates | Release lead |
| Reproducible failures | Failed cases replayable from recorded inputs divided by failed cases sampled | QA lead |
| Evidence coverage | Approved candidates with a complete decision record divided by approved candidates | Release lead |
| Escaped regressions | Confirmed regressions first detected after release per released candidate | Engineering lead |

Collect a baseline from the existing review process before setting improvement targets. Compare similar suites and release sizes; report sample counts and exclude synthetic runs. An empty denominator means insufficient data. No measured time savings or compliance certification is established here.

## Constraints and ownership

Use synthetic examples until the data owner approves provider processing and retention. Provider calls incur usage costs; agree on a run budget before enabling automated retries. The release lead retains approval authority. A failed or incomplete check requires investigation before publication.

See the [FRD](FRD.md) for verifiable conditions and the [HLD](HLD.md) for current limitations.
