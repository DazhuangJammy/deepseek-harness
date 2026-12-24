---
description: "Agent-preset surfaces for the Web GUI: picker visibility and default settings, the new-session chip, the session-header label, and preset roster management; for users and maintainers of agent composition."
kind: "package-reference"
---

# @deepseek-ai/dsh-client-ui-agent-preset

English | [中文](README.zh.md)

## Summary

Use this package to choose the agent preset for a new Web GUI session, manage conversation experts, and review local expert-prompt refinements. Coding Tools in General Settings show or hide the mode picker without changing running or historical sessions. Experts reuse the preset composition and add a welcome message, prompt editor, version history, and an assistant-message action that shows a child Agent run before opening an editable side-by-side proposal in the right Sidebar. If the deployment provides no presets, the mode controls stay hidden and every session uses the host composition.

## Table of Contents

- [Use this package](#use-this-package)
- [Understand the implementation](#understand-the-implementation)
- [Further Exploration](#further-exploration)
- [Model Experience](#model-experience)
- [Known Limitations and Deferred Work](#known-limitations-and-deferred-work)
- [Dev Note](#dev-note)

-----

<a id="use-this-package"></a>
## Use this package

The section heading and introduction form one group above the rosters; built-in and custom rosters retain a larger separation than their internal card spacing.

Settings shows the built-in and custom card groups with default highlighting and card-body selection; a group without presets is omitted, except the custom group, which keeps its Creator entry on screen. Coarse-pointer devices show complete card descriptions; other devices clamp descriptions to four lines with the full text available on hover. Every card offers “View configuration”, which opens the preset's declared plugin list as read-only YAML in the Loader's own dialect (`!!js` conditions included); a failed preset stays readable because its diagnostic points into that YAML. Escape closes only the viewer and returns focus to its card; leaving Settings clears the viewer, and a late read does not reopen it. The page edits nothing: the Creator entry starts a Creator-mode task that authors or overrides a preset as a bundle, offered while the `cordis` preset is on the roster and a conversation flow exists.

With Coding Tools off in General Settings, the new-session picker and Settings roster offer Standard, Chat, Creator, and custom presets; turning them on also offers PTC and Minimal. Default selection and the Creator entry remain available in both states. Choosing a healthy default also synchronizes the blank session on the current new-task surface. Creator starts a new task using the `cordis` preset.

A Session that already has turns and records no preset, such as an imported DeepSeek chat, shows the same picker in its composer tool row beside the access mode. It names the preset the Host composed the Session's Agent under, and a pick takes effect at once. The picker stays until a turn starts under the recorded preset; the session header then names it. While the picker is shown, the header carries no preset label. In a composer row of 620px or less the picker shows its glyph without the preset name, so the row stays on one line; the name remains its accessible name.

A notice above that picker says that the Session can switch modes before it continues, and names Standard mode and Chat mode. It appears in every such Session until the user closes it or picks a preset from the composer picker; either one is stored in the browser's `localStorage` under `dsh.agent-preset.composer-notice-dismissed` and keeps the notice away from every Session in that browser. Leaving the Session or starting a turn removes the notice without dismissing it. The notice covers part of the composer's editor, so a click on the notice focuses the editor, and that click or the first input in the editor hides the notice in that Session until the page reloads, also without dismissing it. The notice hides while the picker's menu is open, and it does not appear when the roster lacks Standard mode or Chat mode. In a composer row of 460px or less the notice starts at the row's start edge instead of centering on the picker.

Turning Coding Tools off clears all unapplied choices through the existing Developer tools subscription. Once the off value is accepted, every authenticated browser resets a saved built-in PTC or Minimal default to Standard. Saved Standard, Creator, and custom defaults (including named PTC or Minimal overrides) stay unchanged. The user can select an available preset again after turning Coding Tools off. Existing sessions keep their selected mode; New Session uses the current default. An existing mode's label remains visible even when that mode is absent from the menu. Turning Coding Tools back on does not restore the old default or cleared choice. If Standard is missing or broken, the default remains unchanged and an error is shown.

The shipped roster contains `standard`, `ptc`, `minimal`, `cordis`, and `chat`. The `chat` preset keeps the normal Session transcript and model route, uses Standard mode's shell and filesystem tools for uploaded files, and omits skills, project instructions, runtime context, and compaction.

### Managing the roster

The settings section lists the roster as cards in two groups: shipped presets first, then the ones this deployment declared itself. Each card carries the preset's display copy, its id, and a badge naming its state, and a broken preset adds the host's reason on the badge, in a tooltip, and in an alert the disabled card body cannot carry. A row the shipped copy knows about also offers Mode explanation and How to use, which open that preset's curated guidance; Minimal's guide explains image reading, automatic history compaction, and the idle-session `/compact` command. Choosing a healthy non-default card makes it the user default for later sessions; if the current new-task surface already reuses a blank session, that explicit Settings action carries the same preset to that exact blank session through the existing selection path. Started and historical sessions remain unchanged. A card is disabled while a policy write is in flight; a failed write keeps the prior preference and shows an error. A broken preset cannot be selected at all.

Reading a declaration is the one thing this page offers beyond choosing: every card keeps a viewer action that opens the preset's declared child plugin list as YAML in a read-only dialog, and a broken preset stays readable because that declaration is where its diagnostic points. The Custom group ends with a Creator-mode entry whenever the deployment composes the conversation flow the draft needs; it stages the self-referential `cordis` preset and starts a new task.

### The conversational entry

When the roster carries the self-referential `cordis` preset, its dashed add-card stages `cordis` and starts a new session — the section closes the settings panel and the new-session chip's own applier composes the blank session the workspace flow produces.

### Experts

The composer's add menu opens a searchable expert picker. Expert list stays first, Add expert stays directly below it, and the expert rows follow. Experts never appear in the Agent preset picker or Settings roster. Each expert row keeps its version beside the name and pins Edit to the far edge, revealing it on hover or keyboard focus; touch layouts keep Edit visible. Selecting an expert applies its managed Chat composition to the current blank Session without displaying its prompt as a user message. The blank conversation shows the expert's welcome message as the first-message cue. Expert list, Add expert, and Edit replace an open refinement review with the requested management page; the expert-list page also provides Add expert. Add expert assigns a hidden stable identifier automatically. Add and edit show the optional icon, name, welcome message, prompt, and version history fields in the right Sidebar. An unchanged edit keeps Save expert disabled; changing any field enables it, saving locks the fields, and a successful write changes the disabled action to Saved until the next edit. Saving changed prompt text applies the resulting version to the current Session when it runs that expert; other open Sessions keep their installed prompts. Selecting a version opens the same highlighted side-by-side prompt comparison in read-only mode; name, icon, and welcome-message edits persist without creating a version entry.

Each finalized assistant message in an expert Session carries an Optimize expert prompt action. The action expands the right Sidebar immediately and reuses the normal conversation view to show the child Agent's context, compact Chinese task, reasoning, skill loads, and tools without a composer. The complete expert prompt and conversation evidence use the existing collapsed Context injection row instead of a user bubble. Reasoning uses the normal collapsed disclosure and live one-line preview. The final candidate is the child's bare JSON assistant message; the Host parses its `summary`, `revisedPrompt`, and `reasons` fields before showing the review. A Stop prompt optimization button remains at the run header's far edge during startup and execution; it aborts the start or disposes the published child. A changed candidate renders the complete current and proposed prompts side by side with word-level highlighting and Chinese change reasons. The proposed prompt remains directly editable and recomputes its highlights before acceptance; a no-change candidate states why. Keep current prompt dismisses the candidate. Accept new version is the only action that writes it.

-----

**Let the agent create a plugin** in the Plugins page's **Add plugin** arrow menu enters the same Creator flow as Settings. It submits no message and preserves unsent drafts. While the roster loads or Creator is unavailable, the menu item is disabled with an explanation. Both entries show a Toast with the reason if the Host refuses the preset switch.

Entering Creator selects `cordis` for the receiving blank Session without changing the new-task default or Coding Tools setting. If no workspace or blank Session is bound yet, the choice waits for that binding. After the choice is applied, the Creator Session keeps its preset; a later newly created Session uses the configured default, such as Standard.

On Desktop, the optional [product analytics](../product-analytics/README.md) service receives `agent_preset_switch` when a direct mode-picker choice moves to a different built-in preset: an unbound choice counts once it is staged for the next Session, and a choice for the bound Session counts once the Host applies it. The event carries the source and target categories mapped from the preset id (`cordis` is `creator`; `chat`, `ptc`, `minimal`, and `standard` keep their ids; any other id is `other`) and the Coding Tools setting known at the choice. Custom targets, refused choices, choices the Host settles on another preset, default changes and their blank-Session synchronization report nothing, and neither does a choice made while the source mode or Coding Tools setting is unknown. Custom preset ids and names are not collected.

Parallel preset descriptions start at the same distance below their headings. Shorter descriptions leave spare space below, keeping the card footers aligned without vertically centering the descriptions.

<a id="understand-the-implementation"></a>
## Understand the implementation

<details>
<summary>Implementation internals — click to expand</summary>

The settings section writes the Host's existing `agent-preset-registry` namespace through `settings.update`, and its make-default action writes `selectedDefault`. After that write, the Host roster supplies the effective default, and the chip controller's `agentPresets/select` path carries it to the same still-blank session; expert selection uses that same guarded path. `agentPresets/list` supplies the roster and marks the current default, and `agentPresets/read` one declaration's YAML for the viewer; the picker, blank-session synchronization and read-only session label use recorded preset identities; while a Session records none, the composer picker reads the preset its Agent is composed under through `agentPresets/composed`, and the composer picker shows in place of the label while the `agentPresetSelectable` projection is true and `sessionListMetadata` records a started turn. Both values change in the frame of a Session's first `turn/start`, so a new Session goes from the new-session picker to the label without showing the composer picker. Expert management uses the typed expert endpoints and one shared browser store. The expert store keys optimization state by Session, so two open conversations cannot exchange candidates. During optimization, the store retains the observed child generation under `controllerOperation` without changing the selected main Session, and the renderer-injected `FixedSessionSlotView` binds the existing conversation slot to that retained reference; every exit from the running state releases it. The existing command menu owns expert search and selection; the right Sidebar owns management and review. [`dsh-client-connection`](../connection/README.md) authenticates all of these Host methods with the same browser session. The section re-reads on its own actions, `settings/document-updated`, and `connection/reset`. When the roster cannot be read, the session label reads `agentPresets/label` for the recorded preset's display metadata; a shipped preset keeps its localized name and a named override keeps its own.

`CreatePluginMenuItem` contributes to `plugins.add.actions` using the shared roster store. Its selection calls the owner's `onDismiss()` before the same `startCreatorDraft` callback exposed to Settings as `creatorDraft`. That callback stages `cordis` through `AgentPresetSeatController`, except when the main blank Session lists a different preset (navigation then opens another blank and leaves that one unchanged), and opens the task through `uiWorkspace.startSession` with explicit draft preservation and `agentPreset: 'cordis'`, so the Host composes the reused blank or new Session under Creator; without a target Workspace, the staged choice applies when a Session binding becomes available. The choice is consumed once applied. Both Coding Tools states use the same picker and selection store, and `AgentPresetSeat` renders refusals through the shared `Toast` component.

`AgentPresetSeatController.select()` and `apply()` return the attempt's outcome: `applied` when the Host commits the staged preset, `staged` while no Session is current, `unchanged` when busy, without a stage, for a Session whose preset is fixed or already matches, or when the Host settles on another preset, and `refused` with the bare Host reason. A started Session never takes the stage, which names the next new Session's preset; a pick made on one whose preset can still change goes to the Host directly. The chip's injected `select` reports `agent_preset_switch` from that outcome and returns only the refusal reason.

</details>

-----

<a id="further-exploration"></a>
## Further Exploration

Read these pages when the preset surface is not enough. They move from the browser surfaces to the preset domain and the composition model.

- [dsh-agent-preset-registry](../../preset/agent-preset-registry/README.md) — the host registry and composition the surfaces read.
- [ui-conversation](../ui-conversation/README.md) — declares the hero and session-header slots the chip and label fill.
- [ui-settings](../ui-settings/README.md) — the settings shell that hosts the roster section.
- [Client package map](../README.md) — adjacent browser UI packages.

-----

<a id="model-experience"></a>
## Model Experience

Indirectly, through the selected preset and the one-shot child Agent documented by [`dsh-agent-preset-registry`](../../preset/agent-preset-registry/README.md); progress and comparison rendering add no model-visible content of their own.

#### KV Cache effect

Changing picker visibility, defaults, unsaved editor fields, or an unaccepted candidate does not alter a running Session's prefix. Saving changed expert prompt text or accepting a refinement changes only the addressed Session's later requests through the Host workflow; an ordinary branch uses the current expert version. Each applied version starts reuse from its new prefix.

## Known Limitations and Deferred Work

<a id="known-limitations-and-deferred-work"></a>


These limits define the current preset surfaces. They are current package constraints, not a general composition comparison or a task backlog.

- **A preset that publishes no metadata is listed by id** — display text is optional, so a declaration that names nothing deliberately falls back to its id rather than presenting itself identically to its source. The resolution itself is the shared `presetDisplayText` fold from [`dsh-agent-preset-registry/display`](../../preset/agent-preset-registry/README.md), which the Settings plugin list inlines over this plugin’s dictionaries to show shipped presets in the active locale without translating user-authored metadata.
- **The page is a reader, not an author** — the browser composes no preset: it selects a default, toggles picker visibility, and reads declarations. Authoring happens in a composition file outside the browser, so the roster re-reads on this page's own actions, `settings/document-updated`, and `connection/reset`, and nothing on the wire announces a disk edit.

<a id="dev-note"></a>
### Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

None.

</details>

**Runtime invariant:** No companion is published. This is a browser-side surface plugin whose node half owns no event stream or mutable runtime data; the roster and the settings write are host contracts covered there.
