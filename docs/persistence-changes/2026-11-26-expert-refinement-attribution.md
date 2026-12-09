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
    previous: "2026-11-24-session-auto-resume-source"
    after: "db76bc399dfd7fd5bb93d5bcbbafb4b11b7cbb509091c7fa7b42bfc92c6e5794"
    decision: same-version
  - root: "event:developer/message"
    previous: "2026-11-24-session-auto-resume-source"
    after: "95080371e144cee43e83f699f0dc6a877970fa2bd5503bd70aa45bcc28c20a77"
    decision: same-version
  - root: "event:session/title-llm-request"
    previous: "2026-11-24-session-auto-resume-source"
    after: "a6acca38e6a46dd3a4115a2e94c381ebf0f6ae34782f73122a1f4f1b62af48b1"
    decision: same-version
  - root: "event:user/message"
    previous: "2026-11-24-session-auto-resume-source"
    after: "1374e20f5f2defcd2ab85c607d21e0307e33a5c9feef0ca735b3853d3231d589"
    decision: same-version
```

<a id="compatibility"></a>
## Compatibility

The added kind carries no fields beyond its literal discriminator, so a reader that does not know it preserves the message and derives the transcript without a projection. Nothing about the kind is validated, replayed, or authoritative. This record adds only the attribution-only expert-refinement kind on top of the upstream records that already acknowledge the session auto-resume source kind on the same roots, so the supported policy is unchanged: older readers apply the preservation they already apply to unknown source kinds, and no migration or downgrade support is implied.

<a id="verification"></a>
## Verification

pnpm run verify-persistence-changes reports only these four attribution-kind additions, each classified as same-version, after the upstream session auto-resume record. pnpm run gen-persistence-catalog and pnpm run verify-persistence-formats --write regenerate cleanly from the merged tree. pnpm run typecheck and the agent-preset-registry expert suites pass against the merged tree.

<a id="dev-note"></a>
## Dev Note

None.
