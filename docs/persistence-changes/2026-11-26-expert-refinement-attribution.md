---
description: "Records a persistence type transition and its compatibility acknowledgement."
kind: persistence-change
---

# 2026-11-26-expert-refinement-attribution

English | [中文](2026-11-26-expert-refinement-attribution.zh.md)

## Summary

Re-acknowledges the fork's expert-refinement source kind as the terminal transition after the upstream 2026-11-24-session-auto-resume-source record. The four message-bearing roots the refinement child touches expose that attribution-only kind; the kind, its literal discriminator, and every reader's handling of it are unchanged.

## Table of Contents

- [Declaration](#declaration)
- [Compatibility](#compatibility)
- [Verification](#verification)
- [Dev Note](#dev-note)

<a id="declaration"></a>
## Declaration

```yaml persistence-change
schemaVersion: 1
id: 2026-11-26-expert-refinement-attribution
baseline: false
changes:
  - root: "event:agent/inbox/spliced"
    previous: "2026-11-25-latest-reminder-source"
    after: "8b8e0b4ad4474fac69d2a4d568652e4746b37e039606c0005120ffbf11350666"
    decision: same-version
  - root: "event:developer/message"
    previous: "2026-11-25-latest-reminder-source"
    after: "e0caec8dcf033a0419e52204e2f3c8293ccf3483c8250f1962343dcd12682782"
    decision: same-version
  - root: "event:session/title-llm-request"
    previous: "2026-11-25-latest-reminder-source"
    after: "befd53a2da8df33b6aae921ad6dee8777ca6477662c3425f39de37fb12a1f87d"
    decision: same-version
  - root: "event:user/message"
    previous: "2026-11-25-latest-reminder-source"
    after: "e02fc12e8818bc8592bed201c8c2ae0c86150f2a55206c391c22a12199b327f6"
    decision: same-version
```

<a id="compatibility"></a>
## Compatibility

The added kind carries no fields beyond its literal discriminator, so a reader that does not know it preserves the message and derives the transcript without a projection. Nothing about the kind is validated, replayed, or authoritative. This record adds only the attribution-only expert-refinement kind on top of the upstream latest-reminder source record, which already acknowledges the session auto-resume source kind on the same roots, so the supported policy is unchanged: older readers apply the preservation they already apply to unknown source kinds, and no migration or downgrade support is implied.

<a id="verification"></a>
## Verification

pnpm run verify-persistence-changes reports only these four attribution-kind additions, each classified as same-version, after the upstream latest-reminder source record. pnpm run gen-persistence-catalog and pnpm run verify-persistence-formats --write regenerate cleanly from the merged tree. pnpm run typecheck and the agent-preset-registry expert suites pass against the merged tree.

<a id="dev-note"></a>
## Dev Note

None.
