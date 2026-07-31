# SuiteScope — NetSuite Requirement & Effort Estimator

SuiteScope is a **Chrome extension (Manifest V3)** that helps junior NetSuite functional consultants capture better software requirements during discovery meetings and produce a **preliminary effort estimate** plus a downloadable Spanish **prerequirement** document.

The UI is fully in **Spanish**. Source code, comments, and technical docs are in **English**.

> **Important:** SuiteScope generates *preliminary* estimates only. Results must be reviewed by an experienced developer before committing to dates or costs.

---

## Product description

During discovery, consultants answer simple functional questions (users, triggers, records, volume, external connections, existing customizations, errors, security, testing, acceptance criteria). SuiteScope maps those answers—through a transparent **rule-based engine**—to:

- Potential technical components (for optional developer review)
- Complexity factors
- Risks
- Missing information / follow-up questions
- Assumptions
- Three-point effort ranges (optimistic / most likely / pessimistic)
- Confidence level
- A downloadable UTF-8 TXT prerequirement

The questionnaire avoids SuiteScript jargon. Technical recommendations appear only in the optional section **Posible enfoque técnico**.

---

## Prerequisites

- Node.js 20+ (recommended)
- npm 10+
- Google Chrome (or Chromium) for loading the unpacked extension

---

## Installation

```bash
npm install
```

---

## Development commands

```bash
# Start Vite + CRX dev server (hot reload for the extension)
npm run dev

# Unit tests (Vitest)
npm test

# Watch tests
npm run test:watch

# TypeScript check only
npm run typecheck

# Production build
npm run build
```

---

## Production build

```bash
npm install
npm run build
```

Output directory: **`dist/`**

This folder is a loadable Manifest V3 extension.

---

## How to load the unpacked extension

1. Run `npm run build`.
2. Open Chrome and go to `chrome://extensions`.
3. Enable **Developer mode**.
4. Click **Load unpacked**.
5. Select the project’s `dist` directory.
6. Pin **SuiteScope** from the toolbar and open the popup (~780×580).

---

## Architecture overview

```text
src/
  components/          # Shared UI (options, criteria, dialogs, Ko-fi button)
  config/
    questions.ts       # Sections & functional questions (Spanish UI copy)
    estimationRules.ts # Rule table: answers → effort/risks/tech/follow-ups
    defaultSettings.ts # Default multipliers and labels
    technicalComponents.ts
  models/              # TypeScript domain types
  services/
    storageService.ts  # chrome.storage.local persistence
    estimationService.ts
    exportService.ts   # TXT prerequirement generation
    importService.ts   # JSON import validation/sanitization
  stores/appStore.ts   # Pinia app state (projects, navigation, autosave)
  utils/               # Answer helpers, PERT math, filename sanitization
  views/               # Welcome, project info, questionnaire, review, results, settings, about
  styles/main.css      # Dark/light enterprise theme
manifest.config.ts     # MV3 manifest (permissions: storage only)
```

**Design principles**

- Business rules live in `config/` and `services/`, not in Vue templates.
- No backend, no external APIs, no analytics, no remote scripts.
- Pinia centralizes project draft + settings so closing the popup does not lose progress (autosave to `chrome.storage.local`).

---

## Storage behavior

- Key: `suitescope_data` in `chrome.storage.local`
- Stores: projects (recent history capped), current project id, estimation settings, theme
- In non-extension contexts (tests/dev without Chrome), falls back to `localStorage` / memory
- **No data is transmitted** to external servers

Privacy message shown in the UI:

> Tus requerimientos y configuraciones se almacenan únicamente en este navegador. SuiteScope no envía información a servidores externos.

---

## Estimation model

### Rule engine

Each answer can contribute:

- Base hours / phase adjustments  
- Complexity points  
- Uncertainty points  
- Risk flags  
- Technical component suggestions  
- Follow-up questions  
- Suggested acceptance criteria  
- Assumptions  
- Preliminary classification labels  

Rules are defined in `src/config/estimationRules.ts`.

### Three-point (PERT)

For each phase (after multipliers):

```text
Expected = (Optimistic + 4 × Most Likely + Pessimistic) / 6
```

Optimistic / pessimistic are derived from configurable factors applied to the most-likely hours. A risk buffer (%) is applied to the total. The UI emphasizes a **range**, not a single exact number.

### Confidence

Score decreases with:

- Unanswered / “No lo sé” answers  
- External dependencies without docs/test env/access  
- Missing Sandbox or examples  
- Undocumented existing customizations  
- Unknown volume  

Labels: **Alto / Medio / Bajo / Información insuficiente**.

If information is insufficient, SuiteScope states that a reliable estimate cannot be issued and recommends a technical discovery phase (configurable hours).

### Phases

- Análisis y aclaraciones  
- Diseño técnico  
- Configuración de NetSuite  
- Desarrollo  
- Integración (when applicable)  
- Manejo de errores  
- Pruebas y correcciones  
- Documentación  
- Despliegue  

---

## How to add questions

1. Open `src/config/questions.ts`.
2. Add a `QuestionDefinition` with `id`, `sectionId`, `type`, Spanish `text`, and `options` if needed.
3. Use `showWhen` for conditional branching (see existing external/customization questions).
4. Prefer option ids that estimation rules can match (stable English snake_case ids).
5. Optionally map new options in `estimationRules.ts`.
6. Add unit tests for any new branching behavior.

---

## How to modify estimation rules

1. Open `src/config/estimationRules.ts`.
2. Add or edit an entry in `ESTIMATION_RULES` with `questionId`, `optionIds`, and a `contribution` object.
3. Add risks to `RISK_DEFINITIONS`, follow-ups to `FOLLOW_UP_QUESTIONS`, etc., as needed.
4. Adjust defaults in `src/config/defaultSettings.ts` or via the Settings screen (runtime).
5. Cover changes with scenarios in `src/services/estimationService.test.ts`.

No UI component changes are required when only rules change.

---

## Ko-fi implementation

Manifest V3 CSP **does not allow** remotely hosted executable widgets such as:

```html
<script src="https://storage.ko-fi.com/cdn/widget/Widget_2.js"></script>
```

SuiteScope uses a **native Vue button** instead:

- Label: `Support me on Ko-fi`  
- Color: `#72a4f2`  
- URL: `https://ko-fi.com/E6W7243KBT`  
- Opens in a new tab **only on explicit click**  
- Placed on About/Support and as a small footer on the results screen  
- Extension remains fully usable without donating  

---

## Privacy considerations

- Offline after install  
- Local storage only  
- Permission: `storage` only  
- No NetSuite page injection  
- No `eval` / remote JS  
- No analytics or tracking  
- JSON imports are sanitized and validated  
- Delete project requires confirmation  

---

## Known limitations

- Estimates are **heuristic / rule-based**, not project accounting or guaranteed quotes.  
- Does not read live NetSuite data, scripts, or roles.  
- Technical recommendations are **suggestions** for developer validation.  
- Popup size is constrained by Chrome; dense layouts use internal scroll.  
- Recent project history is capped (default 20).  
- Collaborative multi-user editing is not supported (single browser profile storage).  
- Light theme is supported but dark mode is the default.  

---

## Future improvements

- Optional Suitelet companion for team-shared templates  
- Export to DOCX / PDF  
- Industry templates (Finance, Inventory, PSA)  
- Multi-language UI  
- Side panel mode for longer sessions  
- Import of client meeting notes as answer seeds (still local-only)  

---

## Testing

Vitest covers:

- Conditional question branching  
- Complexity / risk / confidence calculation  
- Three-point estimate math  
- TXT generation & filename sanitization  
- JSON import validation  
- Settings multipliers  
- Unknown-answer handling  

Representative scenarios:

1. Simple saved search  
2. Button that creates one record  
3. Large scheduled process  
4. External bidirectional integration  
5. Many unknown answers  
6. Undocumented customization dependency  

```bash
npm test
```

---

## License / support

Personal / team use as shipped. Support the author via Ko-fi if useful:  
https://ko-fi.com/E6W7243KBT
