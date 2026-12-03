---
description: "Records a persistence type transition and its compatibility acknowledgement."
kind: persistence-change
---

# 2026-11-26-expert-refinement-attribution

English | [中文](2026-11-26-expert-refinement-attribution.zh.md)

## Summary

Re-acknowledges the fork's expert-refinement source kind as the terminal transition after the upstream 2026-11-24-todo-reminder-source record. The four message-bearing roots the refinement child touches expose that attribution-only kind; the kind, its literal discriminator, and every reader's handling of it are unchanged.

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
    previous: "2026-11-24-todo-reminder-source"
    after: "ec898b260d29ae34c8151cf50211a18eecac00a1ac988f6b0fcfd2c59c9a1f37"
    decision: same-version
  - root: "event:developer/message"
    previous: "2026-11-24-todo-reminder-source"
    after: "fa0cebb70534d2eb4ea761b9d68dbf077773549a3d507251c34fce4a51fa0de7"
    decision: same-version
  - root: "event:session/title-llm-request"
    previous: "2026-11-24-todo-reminder-source"
    after: "0623ed1629e1fb0c8eeaa0ae359fdd3cf9e4b7c83a0bcef6810114effeca88de"
    decision: same-version
  - root: "event:user/message"
    previous: "2026-11-24-todo-reminder-source"
    after: "fe39c0d1c583f981cc2f7d351f72b679155ac587b9245bf062cbb0c202596732"
    decision: same-version
```

<a id="compatibility"></a>
## Compatibility

The added kind carries no fields beyond its literal discriminator, so a reader that does not know it preserves the message and derives the transcript without a projection. Nothing about the kind is validated, replayed, or authoritative. This record adds only the attribution-only expert-refinement kind on top of the upstream records that already acknowledge the cua input notices on the same roots, so the supported policy is unchanged: older readers apply the preservation they already apply to unknown source kinds, and no migration or downgrade support is implied.

<a id="verification"></a>
## Verification

pnpm run verify-persistence-changes reports only these four attribution-kind additions, each classified as same-version, after the upstream cua input notices record. pnpm run gen-persistence-catalog and pnpm run verify-persistence-formats --write regenerate cleanly from the merged tree. pnpm run typecheck and the agent-preset-registry expert suites pass against the merged tree.

<a id="dev-note"></a>
## Dev Note

None.
