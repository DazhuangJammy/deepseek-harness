---
description: "记录持久化类型更改及其兼容性确认。"
kind: persistence-change
---

# 2026-11-26-expert-refinement-attribution

[English](2026-11-26-expert-refinement-attribution.md) | 中文

## 概述

将 fork 的 expert-refinement 来源 kind 重新确认为上游 2026-11-24-session-auto-resume-source 记录之后的终端转换。细化子 Agent 涉及的四个携带消息的根会暴露该仅用于归因的 kind；该 kind、其字面判别值以及所有读取方的处理方式都没有变化。

## 目录

- [声明](#declaration)
- [兼容性](#compatibility)
- [验证](#verification)
- [开发备注](#dev-note)

<a id="declaration"></a>
## 声明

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
## 兼容性

新增的 kind 除字面判别值外不携带任何字段，因此不认识它的读取方会保留消息，并在没有投影的情况下推导出对话记录。该 kind 不会被校验、回放或作为权威数据。本记录仅在上游 latest-reminder 来源记录之上增加这个仅用于归因的 expert-refinement kind；该上游记录已确认同一批根上 session auto-resume 来源 kind，因此支持策略不变：旧读取方沿用它们对未知来源 kind 已有的保留行为，且不隐含任何迁移或降级支持。

<a id="verification"></a>
## 验证

pnpm run verify-persistence-changes 仅报告这四项归属 kind 的新增，均在上游 latest-reminder 来源记录之后归类为 same-version。pnpm run gen-persistence-catalog 与 pnpm run verify-persistence-formats --write 可在合并后的工作树中干净重新生成。pnpm run typecheck 与 agent-preset-registry 的专家套件在合并后的工作树上通过。

<a id="dev-note"></a>
## 开发备注

无。
