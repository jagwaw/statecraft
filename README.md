# Statecraft

**Live demo:** [statecraft-lyart.vercel.app](https://statecraft-lyart.vercel.app/) · **Source:** [github.com/jagwaw/statecraft](https://github.com/jagwaw/statecraft)

**Thesis:** Most broken product UI is bad state modeling, not bad CSS.

## Problem

Teams sketch screens first and discover dead ends, unreachable steps, and illegal transitions late — or in production.

## Approach

Model **states** and **transitions** first, analyze the graph for gaps, preview the flow interactively, then export a typed `useFlowMachine()` skeleton (and optional Mermaid).

```mermaid
flowchart LR
  subgraph model [Model]
    E[Editor]
    A[Analysis]
  end
  subgraph validate [Validate]
    P[Preview runner]
    X[Export]
  end
  E --> A
  E --> P
  E --> X
  A --> E
  P --> E
```

## Key decisions

| Decision | Rationale |
| -------- | --------- |
| States/transitions before UI | Thesis: bad flows, not bad CSS |
| `FlowDocument` + `schemaVersion` | Safe JSON import/export |
| Analysis on draft | Catch issues before Apply |
| Preview blocks illegal transitions | Mirrors real state machines |
| `isTerminal` on states | Distinguish success dead ends from gaps |
| Composable export, not codegen to disk | Paste-friendly MVP |

## Run locally

Requires **Node 20+** (see `.nvmrc`).

```bash
nvm use
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy (Vercel)

1. Push to GitHub.
2. Import the repo in [Vercel](https://vercel.com) — framework preset **Nuxt** is auto-detected (`vercel.json`).
3. Build command: `npm run build` · Node **20.x**
4. Deploy.

## Built-in examples

| Flow | Focus |
| ---- | ----- |
| **Checkout** | Multi-step flow + payment failure recovery |
| **File upload** | Progress, error, retry |
| **Verification** | Review loop + resubmission |

Load from the **Example flow** picker, then **Apply changes** after edits.

## Illegal transition demo

Use this to show why state modeling matters before UI polish:

1. Load **Checkout** and open **Preview**.
2. From **Cart**, note enabled actions (e.g. “Continue to shipping”) vs grayed-out ones (e.g. “Payment succeeded”).
3. Click a **disabled** action such as **Payment succeeded**.
4. The preview shows: *“Illegal transition: that action is not allowed from the current state.”*
5. Walk the happy path: Cart → Shipping → Payment → Place order → Processing → Payment succeeded → Confirmation.

Disabled buttons are intentionally clickable so the error surfaces — production UI would hide them; the machine still must not allow the event.

## Manual test checklist

- [ ] All three examples load without analysis issues
- [ ] Editor Apply / Discard works; Save persists across refresh
- [ ] Analysis flags unreachable, dead-end, and missing-target issues on draft
- [ ] Preview: only valid transitions advance state; illegal click shows error
- [ ] Preview: Arrow keys focus actions; `1`–`9` trigger numbered actions
- [ ] Export: copy composable + Mermaid matches current draft
- [ ] Mobile: main path usable (editor stack, preview, analysis)
- [ ] `prefers-reduced-motion`: no essential information in motion only

## Limitations

- List editor, not a visual node canvas
- No auth, backend, or import from production code
- Export is a skeleton — you wire real UI and side effects
- Analysis is graph-based, not business-rule complete

## File tree

```text
app.vue
assets/css/main.css
components/flow/
  AnalysisIssueGroup.vue
  FlowAnalysisPanel.vue
  FlowEditor.vue
  FlowExamplePicker.vue
  FlowExportPanel.vue
  FlowMessageBanner.vue
  FlowPreviewPanel.vue
  FlowToolbar.vue
composables/
  useFlowStore.ts
  useFlowPreview.ts
  useFlowAnalysis.ts
constants/
content/flows/          # checkout, file-upload, verification
types/
utils/
  flow-analyze.ts
  flow-export-composable.ts
  flow-export-mermaid.ts
  flow-examples.ts
  flow-mutate.ts
  flow-parse.ts
  flow-preview.ts
```
