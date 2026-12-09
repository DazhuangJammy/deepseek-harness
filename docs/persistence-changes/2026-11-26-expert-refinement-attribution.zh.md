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
## 兼容性

新增的 kind 除字面判别值外不携带任何字段，因此不认识它的读取方会保留消息，并在没有投影的情况下推导出对话记录。该 kind 不会被校验、回放或作为权威数据。本记录仅在上游已确认同一批根上 session auto-resume 来源 kind 的记录之上，增加这个仅用于归因的 expert-refinement kind，因此支持策略不变：旧读取方沿用它们对未知来源 kind 已有的保留行为，且不隐含任何迁移或降级支持。

<a id="verification"></a>
## 验证

pnpm run verify-persistence-changes 仅报告这四项归属 kind 的新增，均在上游 session auto-resume 记录之后归类为 same-version。pnpm run gen-persistence-catalog 与 pnpm run verify-persistence-formats --write 可在合并后的工作树中干净重新生成。pnpm run typecheck 与 agent-preset-registry 的专家套件在合并后的工作树上通过。

<a id="dev-note"></a>
## 开发备注

无。
