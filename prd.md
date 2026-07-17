# BlockPy Product Requirements Document

**Document status:** Draft v1.0  
**Product:** BlockPy  
**Owner:** Emmanuel Paul Maah  
**Last updated:** 2026-07-15  
**Repository:** https://github.com/Emmanuel-PaulMaah/blockpy

---

## 1. Executive Summary

BlockPy is an interactive Python learning platform for beginners. Learners construct programs with visual blocks, see the equivalent Python code, execute the program in a browser, and immediately observe the result inside a 2D world.

The product is built around a tight learning loop:

> **Build with blocks → inspect Python → run → observe → receive feedback → revise**

The existing MVP proves the core interaction: Blockly-based program construction, generated code, browser-side Python execution, and a 2D delivery-robot world. The production product will expand this into a structured curriculum containing lessons, each with two or three progressively harder exercises.

BlockPy should not become a generic block editor or a passive video course. Its commercial value comes from combining:

1. A structured Python curriculum.
2. Visually meaningful programming exercises.
3. Immediate execution and assessment.
4. A gradual transition from blocks to real Python.
5. Measurable learner progress.
6. A curriculum-authoring system that allows new lessons to be shipped quickly.

Development will happen in three phases:

- **Phase 1 — Learning Core:** Prove the lesson system, exercise engine, curriculum, assessment, progress persistence, and production-quality learner experience.
- **Phase 2 — Commercial Platform:** Add accounts, cloud progress, payments, analytics, content operations, support tooling, and public launch readiness.
- **Phase 3 — Scale and Expansion:** Add teacher/classroom capabilities, richer worlds, adaptive learning, creator tooling, localization, and scalable distribution.

---

## 2. Product Vision

### 2.1 Vision statement

Make the transition from “I understand what code is supposed to do” to “I can write Python myself” concrete, visual, and achievable for complete beginners.

### 2.2 Product promise

A learner should be able to open BlockPy with no prior programming experience and, within one session:

- construct a working program;
- see how visual instructions map to Python syntax;
- understand why the program behaved as it did;
- correct a mistake through feedback;
- complete a meaningful challenge;
- feel capable of progressing toward text-based Python.

### 2.3 Product thesis

Beginner programmers struggle because syntax, control flow, state, execution, and debugging are introduced simultaneously. BlockPy reduces this cognitive load by making program behavior visible and by introducing syntax as a representation of an idea the learner has already expressed through blocks.

The 2D world is not decoration. It is the observable state of the learner’s program. Every programming concept should have a visible consequence.

### 2.4 Long-term positioning

BlockPy should sit between introductory block environments and conventional text-first Python courses.

It is:

- more structured and Python-focused than an open-ended block sandbox;
- more interactive than a video or article course;
- more approachable than a conventional code editor;
- more transferable than a proprietary block-only environment.

---

## 3. Goals and Non-Goals

### 3.1 Business goals

1. Validate that learners repeatedly complete interactive Python lessons.
2. Convert engaged free learners into paying subscribers or course purchasers.
3. Build a reusable curriculum engine rather than hardcoding every exercise.
4. Keep content production inexpensive enough for a solo developer or small team.
5. Establish a platform that can later support schools, teachers, and additional courses.

### 3.2 Learner goals

1. Understand foundational Python concepts.
2. Connect blocks to equivalent Python syntax.
3. Practice solving problems rather than copying answers.
4. Receive specific, actionable feedback.
5. Progress from blocks toward editable text-based Python.
6. Retain progress across sessions and devices.

### 3.3 Phase 1 product goals

- Deliver at least six complete lessons.
- Give every lesson two or three exercises.
- Provide deterministic exercise validation.
- Save progress locally.
- Support a complete anonymous learning journey.
- Instrument the main learning funnel.
- Meet baseline accessibility, reliability, and performance standards.

### 3.4 Non-goals for Phase 1

- Full classroom management.
- Real-time collaboration.
- User-generated public courses.
- Native mobile applications.
- A general-purpose Python IDE.
- Arbitrary package installation in Pyodide.
- Multiplayer worlds.
- AI-generated curriculum.
- Complex 3D environments.

### 3.5 Non-goals for the overall product

BlockPy will not attempt to replace professional Python development tools. It teaches transferable programming knowledge and then hands learners off to conventional coding environments.

---

## 4. Target Users

### 4.1 Primary persona: Independent beginner

**Profile**

- Age roughly 13 and above.
- Little or no programming experience.
- Learning voluntarily through a laptop or desktop browser.
- May have tried tutorials but found syntax abstract or frustrating.

**Needs**

- Immediate results.
- Clear progression.
- Low setup friction.
- Help that explains errors without giving away every answer.
- Confidence that the learned syntax is real Python.

### 4.2 Secondary persona: Parent purchasing for a learner

**Needs**

- A clear curriculum.
- Evidence of progress.
- Safe, distraction-free use.
- Transparent pricing.
- Confidence that the product teaches durable skills.

### 4.3 Future persona: Teacher or coding-club instructor

**Needs**

- Assign lessons.
- View class progress.
- Identify blocked learners.
- Control pacing.
- Use the product without technical setup.

Teacher workflows are Phase 3 unless a strong early B2B opportunity justifies pulling them forward.

---

## 5. Core Learning Model

### 5.1 Curriculum hierarchy

```text
Course
└── Unit
    └── Lesson
        ├── Concept explanation
        ├── Worked interactive example
        ├── Exercise 1
        ├── Exercise 2
        ├── Exercise 3 (optional challenge)
        └── Lesson summary
```

### 5.2 Lesson structure

Each lesson teaches one primary concept and may reinforce previously introduced concepts.

A lesson contains:

- a learner-facing title;
- a concise learning objective;
- an explanation using visual examples;
- one worked interaction;
- two required exercises;
- one optional or advanced exercise where appropriate;
- hints that reveal progressively;
- completion criteria;
- a summary showing the Python learned.

### 5.3 Exercise progression

Each lesson should use the following difficulty pattern:

#### Exercise 1 — Isolated concept

- Minimal world.
- Limited toolbox.
- Direct objective.
- One obvious use of the new concept.

#### Exercise 2 — Applied concept

- More world state.
- Requires combining the new concept with prior knowledge.
- Allows multiple valid solutions.

#### Exercise 3 — Transfer challenge

- Less prescriptive.
- May introduce efficiency constraints.
- Requires the learner to recognize when the concept is useful.
- Optional in early lessons if it would create unnecessary friction.

### 5.4 Instructional principles

1. **One new abstraction at a time.**
2. **Behavior before syntax.** Learners first understand what a construct does.
3. **Visible state.** World changes should reveal program execution.
4. **Immediate, specific feedback.** “The robot hit a wall on step 4” is better than “Incorrect.”
5. **Productive failure.** Incorrect attempts should remain inspectable and replayable.
6. **Multiple valid solutions.** Validation should assess outcomes and concepts without requiring an exact block sequence unless the lesson explicitly demands it.
7. **Fading scaffolding.** Blocks, hints, pseudocode, and starter code reduce over time.
8. **Retrieval and reuse.** Later exercises reuse earlier concepts.
9. **Code transfer.** Every lesson ends by reinforcing the generated Python.
10. **No accidental success.** A learner should not pass a loop exercise solely by duplicating movement blocks.

---

## 6. Initial Curriculum

### 6.1 Course: Python Foundations Through Worlds

#### Unit 1 — Programs and movement

**Lesson 1: Sequences**

- Objective: Understand that statements run in order.
- Exercise 1: Reach a nearby target.
- Exercise 2: Turn a corner and deliver.
- Exercise 3: Follow a short multi-turn route.

**Lesson 2: Debugging and execution**

- Objective: Read execution state and correct an incorrect sequence.
- Exercise 1: Fix an extra movement.
- Exercise 2: Correct a wrong turn.
- Exercise 3: Repair an incomplete delivery route.

#### Unit 2 — Repetition

**Lesson 3: Repeat loops**

- Objective: Repeat one or more actions efficiently.
- Exercise 1: Move several tiles using a repeat block.
- Exercise 2: Deliver along a straight street.
- Exercise 3: Trace a repeated path pattern.

**Lesson 4: Nested repetition**

- Objective: Recognize repeated groups inside a larger repeated pattern.
- Exercise 1: Navigate a square.
- Exercise 2: Visit repeated blocks of houses.
- Exercise 3: Produce a compact solution under a block limit.

#### Unit 3 — Decisions

**Lesson 5: Boolean conditions**

- Objective: Use world queries to make decisions.
- Exercise 1: Move only when the path is clear.
- Exercise 2: Deliver only when standing on a destination.
- Exercise 3: Navigate a route with environmental state.

**Lesson 6: If/else**

- Objective: Choose between two behaviors.
- Exercise 1: Turn when blocked.
- Exercise 2: Choose a route based on a marker.
- Exercise 3: Solve a small maze using a repeated decision.

#### Unit 4 — Data

**Lesson 7: Variables**

- Objective: Store and update values.
- Exercise 1: Track delivered packages.
- Exercise 2: Use a variable as a loop count.
- Exercise 3: Maintain fuel or score state.

**Lesson 8: Comparisons and counters**

- Objective: Compare values and control behavior from state.
- Exercise 1: Stop after a target count.
- Exercise 2: Deliver until packages are exhausted.
- Exercise 3: Optimize a route under a resource constraint.

#### Unit 5 — Reuse

**Lesson 9: Functions**

- Objective: Define and call a reusable action.
- Exercise 1: Create `turn_around()`.
- Exercise 2: Create `deliver_and_move()`.
- Exercise 3: Use a function across multiple route segments.

**Lesson 10: Parameters**

- Objective: Make reusable behavior configurable.
- Exercise 1: Move a specified number of tiles.
- Exercise 2: Deliver a specified number of packages.
- Exercise 3: Build and reuse a parameterized route helper.

#### Unit 6 — Transition to text

**Lesson 11: Reading Python**

- Objective: Predict behavior by reading generated Python.
- Exercises focus on selecting, ordering, and correcting Python snippets.

**Lesson 12: Writing Python**

- Objective: Edit or write Python directly while retaining the 2D execution environment.
- Exercise 1: Fill a missing command.
- Exercise 2: Modify a loop.
- Exercise 3: Complete a small program without blocks.

### 6.2 Curriculum launch scope

Phase 1 must ship at least Lessons 1–6, totaling 12–18 exercises. Lessons 7–12 may be completed during late Phase 1 or early Phase 2 depending on measured learner progression and content production speed.

---

## 7. Core User Experience

### 7.1 Primary learner flow

```text
Landing page
→ Start free
→ Optional onboarding
→ Course map
→ Lesson introduction
→ Exercise workspace
→ Run program
→ Observe execution
→ Receive feedback
→ Revise
→ Complete exercise
→ Continue to next exercise
→ Complete lesson
→ View progress
```

### 7.2 Exercise workspace layout

Desktop-first layout:

```text
┌──────────────────────────────────────────────────────────────┐
│ Lesson title · Exercise 2 of 3       Progress       Account  │
├──────────────────────────────┬───────────────────────────────┤
│ Objective and instructions   │                               │
├──────────────────────────────┤            2D world           │
│                              │                               │
│ Blockly workspace            │                               │
│                              ├───────────────────────────────┤
├──────────────────────────────┤ Run · Pause · Step · Reset    │
│ Python / Pseudocode tabs     │ Feedback · Hints · Events     │
└──────────────────────────────┴───────────────────────────────┘
```

Responsive behavior:

- Tablet: switchable workspace and world panels.
- Small screens: supported for lesson reading and progress, but editing may show a “best on a larger screen” notice during Phase 1.
- Full mobile exercise editing is not a launch requirement.

### 7.3 Run controls

Required controls:

- Run.
- Pause.
- Resume.
- Step one instruction.
- Restart execution.
- Reset exercise workspace.
- Execution-speed control.

The learner must be able to replay the same attempt without changing the program.

### 7.4 Code display modes

- Python is visible by default after the first block is placed.
- Pseudocode is available as a tab or optional scaffold.
- Generated Python updates in near real time.
- Corresponding block and Python line should highlight during execution when technically feasible.
- Lessons 11–12 introduce editable Python mode.

### 7.5 Feedback states

Every run ends in one of these states:

- Success.
- Goal partially completed.
- Runtime error.
- World-rule violation.
- Program ended before goal completion.
- Infinite or excessive execution stopped by the system.
- Concept requirement not met.

Feedback must identify:

1. What happened.
2. Where it happened.
3. What the learner should inspect next.

Example:

> The robot reached the final house, but your solution used four separate `move_forward()` blocks. This exercise is about repetition. Replace the repeated blocks with one loop.

### 7.6 Hint system

Hints reveal progressively:

1. Conceptual prompt.
2. Structural suggestion.
3. Partial solution shape.
4. Full guided solution only after repeated unsuccessful attempts or explicit learner choice.

Hint usage is recorded for analytics and future adaptive behavior, but does not prevent completion.

### 7.7 Completion experience

On completion, show:

- concise success state;
- final block solution;
- equivalent Python;
- the concept demonstrated;
- optional efficiency or alternative-solution note;
- next exercise action.

Avoid heavy gamification in Phase 1. Completion should feel satisfying without obscuring learning.

---

## 8. Functional Requirements

### 8.1 Course and lesson navigation

**FR-1:** The product must display courses, units, lessons, and exercise progress.  
**FR-2:** Locked content must clearly show prerequisites.  
**FR-3:** Learners must be able to resume the last active exercise.  
**FR-4:** Completed exercises must remain replayable.  
**FR-5:** Lessons may contain two or three exercises.  
**FR-6:** Course content must be addressable through stable URLs.

### 8.2 Blockly workspace

**FR-7:** Each exercise defines its own toolbox.  
**FR-8:** Exercises can provide starter blocks.  
**FR-9:** Exercises can restrict block categories, block counts, and specific constructs.  
**FR-10:** Workspace state must persist between reloads.  
**FR-11:** The learner can reset to the authored starter state.  
**FR-12:** Invalid or disconnected blocks must be handled predictably.  
**FR-13:** Undo and redo must work.  
**FR-14:** Workspace serialization must be versioned.

### 8.3 Code generation

**FR-15:** Every supported block must generate valid Python.  
**FR-16:** Generated Python must use a stable learner-facing world API.  
**FR-17:** Generated code must be deterministic for a given workspace.  
**FR-18:** Code formatting must be readable and pedagogically appropriate.  
**FR-19:** Pseudocode generation must be optional and independently testable.  
**FR-20:** Generated code must include source mapping from blocks to Python statements where possible.

### 8.4 Python execution

**FR-21:** Python must execute in an isolated browser runtime during Phase 1.  
**FR-22:** Execution must have a maximum instruction count and wall-clock timeout.  
**FR-23:** Execution must be cancellable.  
**FR-24:** Arbitrary network access must be disabled from learner code.  
**FR-25:** Runtime output, errors, and world actions must be captured as structured events.  
**FR-26:** Runtime initialization must expose loading, ready, and failed states.  
**FR-27:** A failed runtime load must offer retry guidance.

### 8.5 World engine

**FR-28:** Worlds must be defined as data rather than custom React logic per exercise.  
**FR-29:** The engine must support grid dimensions, terrain, entities, obstacles, goals, items, markers, and initial orientation.  
**FR-30:** World state transitions must be deterministic.  
**FR-31:** Execution must produce an ordered event log.  
**FR-32:** The renderer must replay events independently of Python execution.  
**FR-33:** The engine must support pause, resume, step, reset, and speed changes.  
**FR-34:** World rules must return machine-readable failure reasons.  
**FR-35:** The rendering layer must remain replaceable without changing curriculum definitions.

### 8.6 Assessment and validation

**FR-36:** Each exercise must support world-outcome validation.  
**FR-37:** Each exercise must support workspace/concept validation.  
**FR-38:** Validators must be composable and declarative.  
**FR-39:** Validation must distinguish required conditions from optional quality checks.  
**FR-40:** Multiple valid solutions must pass.  
**FR-41:** Validation results must map to learner-facing messages.  
**FR-42:** Authoring tests must prove that a known valid solution passes and known invalid solutions fail.

### 8.7 Progress

**FR-43:** Anonymous progress must persist locally in Phase 1.  
**FR-44:** Progress must track attempts, completions, hint usage, and last-opened content.  
**FR-45:** A learner must be able to clear local progress.  
**FR-46:** Phase 2 accounts must migrate anonymous local progress after sign-up.  
**FR-47:** Completion updates must be idempotent.

### 8.8 Accounts and billing

Phase 2 requirements:

**FR-48:** Email/password or passwordless authentication.  
**FR-49:** Optional Google sign-in.  
**FR-50:** Cloud progress synchronization.  
**FR-51:** Subscription or one-time course purchase support.  
**FR-52:** Checkout, billing portal, cancellation, and entitlement handling.  
**FR-53:** Graceful handling of failed payments.  
**FR-54:** Account deletion and data export.

### 8.9 Content management

**FR-55:** Lessons and exercises must be authored through typed definitions in Phase 1.  
**FR-56:** Content must have schema validation.  
**FR-57:** A preview route must load an unpublished exercise.  
**FR-58:** Phase 2 must add an internal authoring interface or structured content pipeline.  
**FR-59:** Published content must be versioned.  
**FR-60:** Learner progress must survive compatible content revisions.

### 8.10 Administration and support

Phase 2 requirements:

- Search learner accounts.
- Inspect entitlement and progress.
- Grant or revoke access.
- View failed exercise/runtime events.
- Issue refunds through the payment provider workflow.
- Feature-flag content and product capabilities.
- View content versions and publication state.

---

## 9. Domain Model

### 9.1 Core content types

```ts
export type PythonConcept =
  | "sequence"
  | "debugging"
  | "repeat-loop"
  | "nested-loop"
  | "boolean"
  | "condition"
  | "variable"
  | "comparison"
  | "function"
  | "parameter"
  | "text-code";

export interface CourseDefinition {
  id: string;
  slug: string;
  version: number;
  title: string;
  description: string;
  audience: string;
  unitIds: string[];
  status: "draft" | "published" | "archived";
}

export interface UnitDefinition {
  id: string;
  courseId: string;
  title: string;
  description: string;
  lessonIds: string[];
}

export interface LessonDefinition {
  id: string;
  unitId: string;
  slug: string;
  title: string;
  summary: string;
  primaryConcept: PythonConcept;
  prerequisiteLessonIds: string[];
  sections: LessonSection[];
  exerciseIds: string[];
  estimatedMinutes: number;
}

export interface ExerciseDefinition {
  id: string;
  lessonId: string;
  slug: string;
  version: number;
  title: string;
  objective: string;
  instructions: InstructionBlock[];
  difficulty: 1 | 2 | 3;
  world: WorldDefinition;
  toolbox: ToolboxDefinition;
  starterWorkspace?: SerializedWorkspace;
  starterPython?: string;
  execution: ExecutionPolicy;
  validators: ValidatorDefinition[];
  hints: HintDefinition[];
  solutionFixtures: SolutionFixture[];
  concepts: PythonConcept[];
}
```

### 9.2 World types

```ts
export interface WorldDefinition {
  id: string;
  renderer: "grid-2d";
  width: number;
  height: number;
  tiles: TileDefinition[];
  entities: EntityDefinition[];
  objectives: ObjectiveDefinition[];
  rules: WorldRuleDefinition[];
  theme?: string;
}

export interface WorldState {
  tick: number;
  entities: Record<string, EntityState>;
  objectives: Record<string, ObjectiveState>;
  variables: Record<string, number | string | boolean>;
  status: "idle" | "running" | "success" | "failure";
}

export interface RuntimeEvent {
  sequence: number;
  timestampOffsetMs: number;
  type: string;
  sourceBlockId?: string;
  sourceLine?: number;
  payload: Record<string, unknown>;
}
```

### 9.3 Validation types

```ts
export type ValidatorDefinition =
  | { type: "world.entityAt"; entityId: string; x: number; y: number }
  | { type: "world.allObjectivesComplete" }
  | { type: "world.noCollision" }
  | { type: "workspace.mustUseBlock"; blockType: string; min?: number }
  | { type: "workspace.disallowBlock"; blockType: string }
  | { type: "workspace.maxBlocks"; count: number }
  | { type: "workspace.mustUseConcept"; concept: PythonConcept }
  | { type: "runtime.maxActions"; count: number }
  | { type: "runtime.noError" };

export interface ValidationResult {
  passed: boolean;
  checks: ValidationCheckResult[];
  primaryFeedbackKey?: string;
}
```

### 9.4 Progress types

```ts
export interface ExerciseProgress {
  exerciseId: string;
  contentVersion: number;
  status: "not-started" | "in-progress" | "completed";
  attempts: number;
  successfulAttempts: number;
  hintsRevealed: number[];
  bestMetrics?: {
    blockCount?: number;
    actionCount?: number;
  };
  workspace?: SerializedWorkspace;
  firstStartedAt?: string;
  completedAt?: string;
  updatedAt: string;
}
```

---

## 10. Technical Architecture

### 10.1 Current baseline

The current repository uses a Vite and React TypeScript frontend with Blockly, Monaco Editor, Konva/react-konva, and Zustand. The MVP describes a browser flow from blocks to pseudocode to Python to Pyodide execution and a delivery-robot visualization.

This is a valid foundation for Phase 1. The production architecture should evolve it incrementally rather than replace it prematurely.

### 10.2 Architectural principles

1. Separate curriculum content from rendering and execution logic.
2. Keep the world engine deterministic and testable without React.
3. Keep Python execution behind an adapter interface.
4. Treat the runtime event log as the boundary between execution and animation.
5. Use schemas and fixtures to make content safe to publish.
6. Keep Phase 1 frontend-first, but design data boundaries for a Phase 2 backend.
7. Prefer boring managed services over custom infrastructure.
8. Avoid microservices until real load or organizational needs justify them.

### 10.3 Recommended Phase 1 stack

- React + TypeScript.
- Vite.
- React Router.
- Blockly.
- Monaco Editor.
- Zustand for transient editor/runtime state.
- TanStack Query only when server state is introduced.
- Konva/react-konva for the existing 2D renderer, behind an adapter.
- Pyodide in a Web Worker.
- Zod for content and event schema validation.
- Vitest and React Testing Library.
- Playwright for end-to-end testing.
- ESLint and Prettier.
- Sentry for production errors.
- Product analytics provider such as PostHog.
- Static deployment through Vercel, Cloudflare Pages, or equivalent.

### 10.4 Recommended Phase 2 backend

For a solo developer, use a modular monolith and managed services:

- PostgreSQL.
- Supabase or a small application backend using Node/TypeScript.
- Managed authentication.
- Stripe for payments.
- Object storage for content assets.
- Transactional email provider.
- Server-side entitlement checks.
- Background jobs only where required for email, analytics processing, or maintenance.

A practical default is Supabase plus Stripe, unless deployment constraints or product traction justify a custom API service.

### 10.5 Runtime architecture

```text
Blockly workspace
      ↓
Workspace serializer
      ↓
Python generator ───────────→ Python display
      ↓
Execution request
      ↓
Pyodide Worker
      ↓
Restricted world API
      ↓
Structured runtime events
      ↓
Deterministic world reducer
      ↓
Animation/replay controller
      ↓
2D renderer + validation + feedback
```

### 10.6 Why a Web Worker is required

Pyodide execution must not block the main UI thread. The runtime should execute in a worker with:

- explicit initialization;
- request IDs;
- cancellation;
- timeout enforcement;
- structured messages;
- no direct UI mutation;
- a reset path if the interpreter becomes unhealthy.

### 10.7 Runtime API

Learner code should only interact with a stable, documented API:

```python
move_forward()
turn_left()
turn_right()
can_move_forward()
on_delivery_tile()
deliver_package()
get_package_count()
```

Later worlds can expose additional names, but old lesson APIs should remain compatible.

### 10.8 Execution safety

Even browser-side execution needs guardrails:

- run in a worker;
- stop after a maximum duration;
- stop after a maximum emitted action count;
- disable or omit network-capable helpers;
- do not expose secrets;
- reset the worker after fatal errors;
- sanitize console output before display;
- do not trust learner code or authored content.

### 10.9 State ownership

**Local component state**

- open panels;
- temporary UI controls;
- hover and selection state.

**Zustand application state**

- active exercise session;
- workspace snapshot;
- generated code;
- runtime state;
- event replay state.

**Persistent local storage**

- anonymous progress;
- last route;
- preferences;
- draft workspace state.

**Server state in Phase 2**

- accounts;
- entitlements;
- cloud progress;
- content publication state;
- billing metadata;
- administrative data.

### 10.10 Proposed repository structure

```text
src/
  app/
    App.tsx
    router.tsx
    providers.tsx

  curriculum/
    schemas/
    courses/
    units/
    lessons/
    exercises/
    registry.ts

  features/
    course-map/
    lessons/
    exercise-session/
    progress/
    hints/
    onboarding/
    account/
    billing/

  blockly/
    blocks/
    generators/
    toolboxes/
    serialization/
    source-map/

  runtime/
    runtime-client.ts
    runtime-types.ts
    pyodide/
      pyodide.worker.ts
      pyodide-adapter.ts
      python-world-api.ts

  world/
    engine/
      reducer.ts
      commands.ts
      selectors.ts
      rules.ts
    renderers/
      grid-2d/
    replay/
    world-types.ts

  assessment/
    validators/
    feedback/
    assessment-types.ts

  analytics/
    events.ts
    analytics-client.ts

  platform/
    storage/
    errors/
    feature-flags/

  test/
    fixtures/
    helpers/
```

---

## 11. Content Authoring System

### 11.1 Phase 1 approach

Author content in version-controlled TypeScript or JSON files validated by Zod. This is faster and safer than building a full CMS before the curriculum model stabilizes.

Every exercise must include:

- world definition;
- toolbox definition;
- starter workspace;
- objective and instructions;
- validators;
- feedback mappings;
- hints;
- at least one passing solution fixture;
- at least two failing solution fixtures;
- metadata such as difficulty and estimated time.

### 11.2 Content quality gates

An exercise cannot ship unless:

1. Schema validation passes.
2. The authored solution passes.
3. Known invalid solutions fail for the intended reason.
4. The generated Python is valid.
5. The exercise can be completed using only available blocks.
6. Instructions match actual world behavior.
7. Reset restores the exact authored state.
8. Keyboard and screen-reader labels exist for critical controls.
9. Analytics events include the exercise ID and content version.
10. A human playtest confirms the difficulty and feedback.

### 11.3 Preview tooling

Provide an internal route such as:

```text
/dev/exercises/:exerciseId
```

It should support:

- exercise selection;
- validator inspection;
- event-log inspection;
- instant reset;
- loading solution fixtures;
- simulated failure states;
- content-schema errors;
- performance metrics.

### 11.4 Phase 2 authoring interface

Build only after the schema proves stable. The interface should allow internal authors to:

- create and edit lessons;
- configure worlds visually;
- select allowed blocks;
- define validators;
- write hints and feedback;
- save drafts;
- preview exercises;
- run automated solution tests;
- publish a version.

---

## 12. Assessment and Feedback Design

### 12.1 Assessment layers

#### Outcome assessment

Did the world reach the required end state?

Examples:

- robot reached destination;
- every package was delivered;
- no collision occurred;
- resource stayed above zero.

#### Concept assessment

Did the learner use the intended construct?

Examples:

- used a repeat loop;
- used an if/else block;
- defined and called a function;
- did not manually duplicate a repeated action.

#### Quality assessment

Optional and non-blocking unless explicitly part of the challenge:

- fewer blocks;
- fewer runtime actions;
- avoided unnecessary turns;
- used a reusable function.

### 12.2 Feedback priority

When several checks fail, report the most useful next issue rather than every issue simultaneously.

Suggested order:

1. Runtime error.
2. Invalid world action.
3. Program stopped before completing the goal.
4. Incorrect outcome.
5. Missing required concept.
6. Optional efficiency suggestion.

### 12.3 Error taxonomy

- `RUNTIME_SYNTAX_ERROR`
- `RUNTIME_EXCEPTION`
- `RUNTIME_TIMEOUT`
- `RUNTIME_ACTION_LIMIT`
- `WORLD_COLLISION`
- `WORLD_OUT_OF_BOUNDS`
- `WORLD_INVALID_ACTION`
- `OBJECTIVE_INCOMPLETE`
- `CONCEPT_NOT_USED`
- `BLOCK_LIMIT_EXCEEDED`
- `RUNTIME_UNAVAILABLE`

Every code maps to a default message and may be overridden by an exercise-specific message.

---

## 13. Progression and Motivation

### 13.1 Progress mechanics

Phase 1:

- exercise completion;
- lesson completion;
- unit completion;
- visible course percentage;
- resume state;
- optional stars for meeting quality goals.

### 13.2 Avoided mechanics

Do not prioritize:

- artificial daily streak pressure;
- random rewards;
- leaderboards for beginners;
- lives that block practice;
- excessive badges;
- punitive scoring for hint use.

### 13.3 Mastery model

A lesson is complete when all required exercises pass. A concept can later receive a simple confidence state derived from:

- required exercise completion;
- number of attempts;
- hint depth;
- performance on later retrieval exercises.

Adaptive mastery is Phase 3. Phase 1 only records the required data.

---

## 14. Commercial Model

### 14.1 Recommended launch model

Use a freemium course funnel:

- First unit or first three lessons free.
- Remaining foundational course behind payment.
- No credit card required to start.
- Account requested only when it creates value, such as cloud sync or purchase.

### 14.2 Pricing hypotheses to test

Do not lock pricing in this PRD. Test:

- one-time course purchase;
- monthly individual subscription;
- annual individual subscription;
- family plan;
- later classroom licenses.

For a first commercial release, one-time purchase or a simple monthly/annual subscription is operationally easier than complex credit systems.

### 14.3 Entitlements

Entitlements must be server-authoritative in Phase 2. The client may cache access state but cannot decide paid access independently.

### 14.4 Upgrade moments

Acceptable upgrade prompts:

- after completing meaningful free content;
- when opening a paid lesson;
- from the course map;
- from account settings.

Avoid interrupting an active exercise with a payment prompt.

---

## 15. Analytics and Success Metrics

### 15.1 North-star metric

**Weekly learners completing at least two exercises.**

This measures repeated learning behavior rather than visits or registrations.

### 15.2 Activation metric

A new learner is activated when they:

1. open an exercise;
2. run a program;
3. complete their first exercise.

Track activation completion and time to first success.

### 15.3 Learning funnel

```text
Landing viewed
→ Start clicked
→ First exercise opened
→ First program run
→ First exercise completed
→ First lesson completed
→ Second session started
→ Free unit completed
→ Upgrade viewed
→ Purchase completed
```

### 15.4 Core product metrics

- Landing-to-start conversion.
- First-run rate.
- First-exercise completion rate.
- Median time to first success.
- Attempts per completed exercise.
- Hint usage by exercise.
- Exercise abandonment rate.
- Lesson completion rate.
- Unit completion rate.
- Day-1 and day-7 return rate.
- Weekly active learners.
- Exercises completed per active learner.
- Free-to-paid conversion.
- Refund and cancellation rate.

### 15.5 Quality metrics

- Runtime initialization failure rate.
- Exercise run failure rate caused by product defects.
- Unhandled frontend error rate.
- P95 route load time.
- P95 time from Run click to first visible world action.
- Exercise reset failure rate.
- Progress-sync conflict rate in Phase 2.

### 15.6 Event taxonomy

Minimum events:

- `course_viewed`
- `lesson_started`
- `exercise_started`
- `workspace_changed`
- `program_run_started`
- `program_run_finished`
- `program_run_failed`
- `hint_revealed`
- `exercise_completed`
- `lesson_completed`
- `course_resumed`
- `upgrade_viewed`
- `checkout_started`
- `purchase_completed`

Do not emit the full learner program to third-party analytics by default. Record aggregate metadata such as block types and counts only after privacy review.

---

## 16. Non-Functional Requirements

### 16.1 Performance

- Initial shell should become interactive quickly on standard broadband.
- Pyodide may load lazily when the learner approaches or enters an exercise.
- Show deterministic runtime loading progress.
- Avoid blocking the main thread during execution.
- P95 Run-to-first-action target: under 500 ms after runtime initialization.
- Maintain smooth animation at 60 FPS on supported hardware where possible.

### 16.2 Reliability

- Exercise state must survive an accidental refresh.
- Runtime crashes must not lose workspace state.
- Reset must always return to a known state.
- Production errors must include release and exercise context.
- Core flows require end-to-end smoke tests before deployment.

### 16.3 Accessibility

Target WCAG 2.2 AA for learner-facing interfaces, recognizing Blockly’s own accessibility limitations.

Required:

- keyboard-accessible navigation and controls;
- visible focus states;
- semantic headings and landmarks;
- text alternatives for world objectives and status;
- non-color-only feedback;
- sufficient contrast;
- adjustable animation speed;
- reduced-motion support;
- screen-reader announcements for run status and validation feedback.

A fully keyboard-operable block editor may require staged work, but the rest of the product must not inherit that limitation.

### 16.4 Browser support

Phase 1:

- Current and previous major versions of Chrome, Edge, Firefox, and Safari on desktop.
- Best-effort tablet support.
- Explicit unsupported-browser state when WebAssembly or Worker capabilities are insufficient.

### 16.5 Security

- Strict Content Security Policy where compatible with Pyodide and workers.
- No secrets in the frontend.
- Dependency scanning.
- Lockfile committed; `node_modules` removed from version control.
- Automated security updates reviewed.
- Server-side authorization for all Phase 2 protected resources.
- Rate limiting for authentication and paid APIs.
- Secure webhook signature verification.
- Audit logs for administrative actions.

### 16.6 Privacy

- Collect the minimum learner data required.
- Clearly separate anonymous analytics from account data.
- Provide deletion and export for registered users.
- Do not sell learner data.
- Avoid unnecessary collection of age or school information.
- Conduct additional child-privacy review before explicitly marketing to children under applicable age thresholds.

### 16.7 Observability

Production must include:

- frontend error monitoring;
- release tracking and source maps;
- runtime initialization and execution telemetry;
- structured backend logs in Phase 2;
- uptime monitoring;
- alerting for checkout, auth, and exercise-run regressions;
- dashboards for activation, completion, runtime health, and revenue.

---

## 17. Testing Strategy

### 17.1 Unit tests

Cover:

- world reducer;
- world commands and rules;
- validators;
- Python generators;
- pseudocode generators;
- progress reducers;
- content schema validation;
- entitlement logic.

### 17.2 Contract tests

- Runtime request/response messages.
- Runtime event schemas.
- Content version compatibility.
- Payment webhook payload handling.

### 17.3 Content tests

Every exercise runs automated fixtures:

- canonical valid solution;
- alternative valid solution where relevant;
- missing-goal solution;
- forbidden-shortcut solution;
- timeout or action-limit solution if applicable.

### 17.4 Component tests

- Exercise instructions.
- Run controls.
- Feedback states.
- Hint progression.
- Progress indicators.
- Purchase gates.

### 17.5 End-to-end tests

Critical paths:

1. Anonymous learner completes first exercise.
2. Progress persists after refresh.
3. Runtime error produces actionable feedback.
4. Exercise reset restores authored state.
5. Learner completes a lesson and unlocks the next.
6. Anonymous progress migrates after sign-up.
7. Paid checkout grants entitlement.
8. Returning paid learner accesses locked content.

### 17.6 Manual playtesting

Before a lesson ships, test with at least several target learners where possible. Observe rather than guide. Record:

- where instructions are misunderstood;
- where learners stop looking at generated Python;
- which feedback messages fail to unblock them;
- whether an unintended solution passes;
- whether block restrictions feel arbitrary;
- completion time and frustration points.

---

## 18. Delivery Plan

# Phase 1 — Learning Core

## 18.1 Objective

Transform the MVP into a stable, curriculum-driven learning product that can be publicly tested and used without an account.

## 18.2 Exit outcome

A learner can discover BlockPy, complete at least six lessons containing two or three exercises each, return later to preserved progress, and receive reliable assessment and feedback.

## 18.3 Scope

### Foundation and repository hygiene

- Remove committed `node_modules` from version control.
- Add linting, formatting, tests, and CI.
- Add environment configuration and release conventions.
- Add route structure and error boundaries.
- Add production error monitoring.

### Curriculum architecture

- Implement Course, Unit, Lesson, and Exercise schemas.
- Implement content registry and stable routes.
- Convert the current delivery scenario into a data-defined exercise.
- Add authoring fixtures and validation scripts.

### World and runtime

- Extract deterministic world reducer.
- Define runtime event protocol.
- Move Pyodide execution into a Web Worker.
- Add cancellation, timeout, and action limits.
- Add replay, step, pause, and speed controls.
- Add explicit runtime loading and failure states.

### Assessment

- Implement world validators.
- Implement workspace/concept validators.
- Implement prioritized feedback.
- Add progressive hints.
- Add exercise completion and optional quality metrics.

### Learner experience

- Course map.
- Lesson introduction and summary.
- Exercise navigation.
- Responsive desktop/tablet layout.
- Python and pseudocode tabs.
- Resume last activity.
- Local progress persistence.
- Basic onboarding.

### Curriculum

Minimum launch curriculum:

- Sequences.
- Debugging.
- Repeat loops.
- Nested loops.
- Boolean conditions.
- If/else.

Each lesson includes two required exercises and up to one challenge exercise.

### Analytics

- Define event taxonomy.
- Instrument activation and learning funnel.
- Add runtime health events.
- Build basic product dashboard.

### Quality

- Unit and content tests.
- Playwright critical paths.
- Accessibility pass.
- Browser compatibility pass.
- Performance budget.

## 18.4 Phase 1 workstreams

### Workstream A — Core engine

1. Define world data and state schemas.
2. Extract command execution from renderer.
3. Produce deterministic event logs.
4. Create playback controller.
5. Add validation hooks.
6. Write unit tests.

### Workstream B — Curriculum system

1. Define schemas.
2. Build content registry.
3. Build lesson/exercise routes.
4. Add preview tooling.
5. Add content fixture runner.
6. Migrate current level.

### Workstream C — Runtime

1. Define worker message protocol.
2. Load Pyodide in worker.
3. Expose restricted world API.
4. Capture errors and output.
5. Add cancellation and limits.
6. Add runtime health telemetry.

### Workstream D — Product UI

1. Course map.
2. Lesson page.
3. Exercise shell.
4. Feedback panel.
5. Hint panel.
6. Completion flow.
7. Progress UI.

### Workstream E — Curriculum production

1. Author Sequences lesson.
2. Author Debugging lesson.
3. Author Repeat Loops lesson.
4. Author Nested Loops lesson.
5. Author Boolean Conditions lesson.
6. Author If/Else lesson.
7. Test with learners and revise.

## 18.5 Phase 1 recommended build order

### Milestone 1 — One production exercise

- Repository cleanup.
- Engine/runtime boundary.
- One migrated exercise.
- Run/reset/replay.
- Deterministic validation.
- Automated happy-path test.

**Gate:** Existing delivery exercise works through the new architecture.

### Milestone 2 — One complete lesson

- Lesson and exercise routing.
- Two simpler sequence exercises plus migrated challenge.
- Local progress.
- Feedback and hints.
- Lesson completion.

**Gate:** A new user can complete a three-exercise lesson without assistance.

### Milestone 3 — Reusable curriculum engine

- Generic content schemas.
- Preview route.
- Fixture runner.
- Repeat Loops lesson built without engine changes.

**Gate:** A second lesson can be authored primarily through content definitions.

### Milestone 4 — Phase 1 curriculum and beta

- Six lessons.
- Analytics.
- Error monitoring.
- Accessibility and browser pass.
- Public beta landing page.

**Gate:** Phase 1 launch criteria met.

## 18.6 Phase 1 launch criteria

- At least six lessons and 12 required exercises published.
- Every exercise has passing and failing fixtures.
- No known P0 or P1 defects.
- Runtime initialization success rate meets target in beta traffic.
- First-exercise completion rate is measurable.
- Progress survives reload and browser restart.
- Core flow passes in all supported browsers.
- Error monitoring, analytics, and rollback process are active.
- Privacy policy and terms are published.

---

# Phase 2 — Commercial Platform

## 19.1 Objective

Turn the learning core into a sellable, supportable product with accounts, cloud progress, payments, operational tooling, and enough curriculum to justify purchase.

## 19.2 Exit outcome

Learners can pay, access premium content, sync progress across devices, manage their account, and receive a dependable production service. The owner can publish content, inspect product health, and support customers.

## 19.3 Scope

### Accounts

- Authentication.
- Anonymous-to-account progress migration.
- Profile and preferences.
- Account deletion and export.
- Cloud progress synchronization.

### Billing

- Stripe checkout.
- Subscription or one-time entitlement model.
- Billing portal.
- Webhooks.
- Failed-payment handling.
- Refund/support workflow.
- Regional tax handling through provider capabilities where applicable.

### Premium curriculum

Complete the initial Python Foundations course:

- Variables.
- Comparisons and counters.
- Functions.
- Parameters.
- Reading Python.
- Writing Python.

Target total: 10–12 lessons and 24–36 exercises.

### Content operations

- Draft/published content states.
- Internal authoring or controlled content pipeline.
- Versioned publication.
- Preview environments.
- Feature flags.

### Administration

- Account lookup.
- Entitlement inspection.
- Progress inspection.
- Support notes.
- Content publication controls.
- Product-health dashboard.

### Growth and conversion

- Free curriculum boundary.
- Upgrade screens.
- Pricing page.
- Checkout funnel analytics.
- Lifecycle email for unfinished lessons and onboarding, with consent controls.
- SEO-capable public lesson and concept pages where useful.

### Reliability and operations

- Database backups.
- Data migrations.
- Webhook replay strategy.
- Incident runbook.
- Staging environment.
- Deployment approvals and rollback.
- Support contact flow.

## 19.4 Phase 2 architecture additions

```text
Web app
  ├── Static curriculum and assets
  ├── Runtime worker
  └── API client
          ↓
Application backend / Supabase
  ├── Auth
  ├── Progress
  ├── Entitlements
  ├── Content metadata
  └── Admin operations
          ↓
PostgreSQL

Stripe
  ├── Checkout
  ├── Billing portal
  └── Signed webhooks → entitlement updates
```

## 19.5 Phase 2 launch criteria

- Paid purchase grants access reliably.
- Entitlements are server-authoritative.
- Anonymous progress migrates without loss.
- Account progress sync works across two devices.
- Refund and cancellation flows are documented.
- Payment, auth, and progress alerts are active.
- Full foundational course is available or has a clear published release schedule.
- Customer support process exists.
- Legal and privacy flows cover account and payment data.
- Conversion funnel is measurable end to end.

---

# Phase 3 — Scale and Expansion

## 20.1 Objective

Expand BlockPy from a single-course consumer product into a broader learning platform with differentiated pedagogy, classroom distribution, scalable content creation, and new learning environments.

## 20.2 Exit outcome

BlockPy supports multiple courses and audiences, can serve classrooms or cohorts, adapts learning support using collected evidence, and has tooling that allows content production beyond the original developer.

## 20.3 Scope options

Phase 3 should be prioritized from evidence rather than attempted all at once.

### Track A — Classroom product

- Teacher accounts.
- Class creation and join codes.
- Assignments.
- Learner roster.
- Progress dashboard.
- Exercise-level misconception reporting.
- Teacher preview mode.
- School billing and seat management.
- Privacy controls appropriate to education customers.

### Track B — Adaptive learning

- Concept mastery estimates.
- Retrieval exercises.
- Recommended review.
- Dynamic hints based on failure patterns.
- Optional AI tutor constrained to lesson context and learner state.
- Human-reviewed safety and pedagogical evaluation.

### Track C — Richer worlds

- Multiple themes and agents.
- Inventory and resource systems.
- Event-driven interactions.
- Coordinate-based worlds.
- Simple physics or simulation worlds.
- Data visualization exercises.
- Turtle-style drawing.

### Track D — Authoring platform

- Visual world editor.
- Block toolbox builder.
- Validator builder.
- Solution recording.
- Collaboration and review workflow.
- Content analytics by version.
- Trusted third-party creator program.

### Track E — Internationalization

- UI localization.
- Translated curriculum.
- Locale-aware pseudocode.
- Right-to-left layout where required.
- Regional pricing.

### Track F — Distribution

- School and coding-club partnerships.
- Cohort-based learning.
- Embeddable exercises.
- Public API or LMS integration.
- Certificates only after learning validity is established.

## 20.4 Phase 3 architecture considerations

Only introduce additional services when required by measured load or independent scaling needs. Candidate boundaries:

- content publishing;
- event/analytics pipeline;
- classroom reporting;
- AI tutoring;
- asynchronous grading for advanced text-code exercises.

The core exercise engine should remain a reusable package shared across learner, preview, authoring, and teacher experiences.

## 20.5 Phase 3 success criteria

Defined after Phase 2 data identifies the strongest expansion path. Candidate criteria include:

- classroom activation and weekly assignment completion;
- increased concept retention;
- reduced content production time;
- multiple profitable acquisition channels;
- successful launch of a second course;
- measurable learner transition to text-only Python.

---

## 21. Database Model for Phase 2

Suggested tables:

```text
users
profiles
courses
course_versions
units
lessons
lesson_versions
exercises
exercise_versions
exercise_progress
lesson_progress
user_entitlements
subscriptions
purchases
content_publications
feature_flags
admin_audit_logs
```

### 21.1 Important constraints

- Progress uniqueness on `(user_id, exercise_id)`.
- Content references include version.
- Completion writes are idempotent.
- Entitlements derive from verified purchase/subscription state.
- Administrative changes produce audit records.
- Soft deletion is used only where legally and operationally appropriate.

### 21.2 Anonymous progress migration

At account creation:

1. Read local anonymous progress.
2. Authenticate user.
3. Send progress records with content versions and timestamps.
4. Merge by most advanced status, then most recent compatible workspace.
5. Return canonical server progress.
6. Mark local migration complete.
7. Preserve a recovery copy temporarily in case of failure.

---

## 22. API Outline for Phase 2

```text
GET    /api/courses
GET    /api/courses/:courseId/progress
GET    /api/progress
PUT    /api/progress/exercises/:exerciseId
POST   /api/progress/migrate-anonymous
GET    /api/entitlements
POST   /api/billing/checkout
POST   /api/billing/portal
POST   /api/webhooks/stripe
DELETE /api/account
GET    /api/account/export
```

Admin endpoints must be separately authorized and audited.

---

## 23. CI/CD and Environments

### 23.1 Environments

- Local development.
- Preview per pull request.
- Staging.
- Production.

### 23.2 Pull-request checks

- Typecheck.
- Lint.
- Unit tests.
- Content schema validation.
- Exercise fixture tests.
- Production build.
- Critical Playwright smoke test.

### 23.3 Deployment policy

- Main branch deploys to staging or production depending on workflow.
- Database migrations are forward-compatible and reviewed.
- Releases include version metadata for error monitoring.
- Rollback path is tested.
- Feature flags protect risky curriculum or runtime changes.

---

## 24. Product Risks and Mitigations

### Risk 1: Learners focus on blocks and ignore Python

**Mitigation**

- Keep Python visible.
- Highlight matching Python during execution.
- Add prediction and reading exercises.
- Gradually remove block scaffolding.
- Measure Python-panel engagement.

### Risk 2: Exercises become repetitive robot mazes

**Mitigation**

- Introduce varied objectives, resources, entities, and themes.
- Use worlds to express state and data, not only navigation.
- Reserve richer world features for concepts that need them.

### Risk 3: Validation rejects valid creative solutions

**Mitigation**

- Prefer composable outcome validators.
- Require exact structure only for explicit concept checks.
- Add alternative solution fixtures.
- Monitor repeated “incorrect” outcomes near valid goal states.

### Risk 4: Pyodide startup is slow or unreliable

**Mitigation**

- Lazy preloading.
- Cache assets.
- Worker execution.
- Clear progress UI.
- Runtime health telemetry.
- Consider a lightweight interpreter or custom execution model only if evidence shows Pyodide blocks adoption.

### Risk 5: Curriculum production becomes the bottleneck

**Mitigation**

- Data-driven exercises.
- Preview tooling.
- Fixture-based validation.
- Reusable world patterns.
- Build authoring UI only after schema stabilization.

### Risk 6: Product is too broad for a solo developer

**Mitigation**

- Hold Phase 1 to one course and one world renderer.
- Avoid accounts and payments until learning retention is proven.
- Use managed services in Phase 2.
- Gate every Phase 3 track on evidence.

### Risk 7: Child-directed use introduces compliance complexity

**Mitigation**

- Initially position broadly for beginners rather than explicitly under-13 users.
- Minimize personal data.
- Obtain legal review before targeted child or school marketing.
- Add parent/teacher consent workflows when required.

### Risk 8: Generated Python is technically valid but pedagogically confusing

**Mitigation**

- Establish code-style rules.
- Test generated output as curriculum content.
- Avoid hidden boilerplate in learner-facing code.
- Keep world API names clear and stable.

---

## 25. Open Product Decisions

These decisions should be resolved through prototypes and beta data:

1. Is the best commercial model subscription, one-time purchase, or both?
2. How long should the free curriculum be before the paywall?
3. Should pseudocode remain visible by default after the first unit?
4. At what point should learners edit Python directly?
5. Is the delivery-robot theme strong enough for the entire first course, or should themes vary by unit?
6. Does block-level source highlighting materially improve learning?
7. What is the minimum viable mobile experience?
8. Does Pyodide startup materially damage activation on target devices?
9. Which learner age segment shows the strongest retention and willingness to pay?
10. Should the first paid offer be a course purchase or a broader membership promise?

---

## 26. Phase Gates and Decision Rules

### Gate from Phase 1 to Phase 2

Proceed when:

- the curriculum engine supports new lessons without engine rewrites;
- learners complete multiple exercises, not just the first;
- runtime reliability is acceptable;
- at least a small cohort returns for a second session;
- qualitative testing confirms learners understand the blocks-to-Python connection.

Do not proceed solely because the feature checklist is complete.

### Gate from Phase 2 to Phase 3

Proceed when:

- payment and support operations are stable;
- a meaningful number of learners complete paid content;
- retention identifies a strong user segment;
- one expansion path has clearer demand than the others;
- core content production and runtime systems are no longer major bottlenecks.

---

## 27. Immediate Engineering Backlog

### P0 — Establish the foundation

- Remove `node_modules` from Git and update `.gitignore`.
- Add ESLint, Prettier, Vitest, React Testing Library, and Playwright.
- Add CI for typecheck, test, and build.
- Add React Router.
- Add top-level error boundary.
- Add Zod.
- Add error monitoring and analytics adapters behind interfaces.

### P0 — Extract the engine

- Define `WorldDefinition`, `WorldState`, `RuntimeEvent`, and command types.
- Make world transitions pure and deterministic.
- Separate event replay from event production.
- Add unit tests for movement, turning, delivery, collision, and reset.

### P0 — Build the exercise schema

- Define curriculum types and Zod schemas.
- Add registry and lookup functions.
- Add exercise preview route.
- Migrate the existing exercise.
- Add solution fixtures.

### P0 — Harden Python execution

- Move Pyodide into a worker.
- Add request IDs and structured responses.
- Add timeout, action limit, cancel, and worker reset.
- Return block/source references in runtime events.

### P1 — Ship the first lesson

- Build course map and lesson route.
- Create three Sequence exercises.
- Add local progress.
- Add hints and feedback.
- Add completion flow.
- Test end to end.

### P1 — Prove reuse

- Create Repeat Loops lesson using the same engine.
- Add `mustUseConcept` and `maxBlocks` validators.
- Verify no lesson-specific component logic is needed.

### P1 — Beta readiness

- Build remaining Phase 1 lessons.
- Add instrumentation.
- Add accessibility basics.
- Add browser tests.
- Publish landing page and beta feedback flow.

---

## 28. Definition of Done

A feature is done when:

- requirements are implemented;
- types and schemas are updated;
- unit or integration tests cover core behavior;
- analytics events are defined where relevant;
- loading, empty, error, and success states exist;
- keyboard and accessibility behavior is reviewed;
- responsive behavior is reviewed;
- production errors are observable;
- documentation is updated;
- acceptance criteria pass in a preview environment.

An exercise is done only when its curriculum fixtures and human playtest pass.

---

## 29. Product Acceptance Criteria Summary

BlockPy reaches commercial-grade status when it can consistently deliver this experience:

1. A new learner understands what to do without external explanation.
2. Their blocks produce readable, correct Python.
3. Their program runs without freezing the interface.
4. The world accurately shows each action.
5. Incorrect solutions receive specific feedback.
6. Valid alternative solutions pass.
7. Progress is not lost.
8. Content can be added without changing core engine code.
9. Product and runtime failures are measurable and diagnosable.
10. Paid access, when introduced, is secure and supportable.
11. The learner gradually moves from blocks toward writing Python.

---

## 30. Final Build Strategy

The correct sequence is not “build all platform features, then write lessons.” It is:

```text
One hardened exercise
→ one complete lesson
→ a second lesson proving reuse
→ six-lesson learning beta
→ accounts and payment
→ full foundational course
→ evidence-driven expansion
```

The engine, curriculum, and feedback system are the product core. Accounts, billing, classroom features, AI, and richer worlds should be added only after the core learning loop produces repeat usage.

The immediate target is therefore clear:

> Convert the current delivery-robot MVP into a deterministic, data-driven exercise; wrap it in a three-exercise Sequences lesson; then build a Loops lesson without changing the engine.

That milestone proves BlockPy is becoming a scalable learning product rather than a collection of handcrafted demos.

---

## Appendix A — Initial Acceptance Tests

### Sequence exercise

- Given the learner places movement blocks in the correct order, when they run the program, then the robot reaches the destination and the exercise passes.
- Given the learner turns in the wrong direction, when execution reaches the boundary, then the program stops and feedback identifies the failed action.
- Given the learner refreshes the page, then their workspace and in-progress state are restored.

### Loop exercise

- Given the learner reaches the goal using a repeat loop, the exercise passes.
- Given the learner reaches the goal by duplicating movement blocks, the world validator passes but the concept validator fails with loop-specific feedback.
- Given the learner creates an excessive or infinite loop, execution is stopped without freezing the UI.

### Progress

- Given an anonymous learner completes an exercise, completion persists across browser restarts.
- Given a completed exercise is reopened, the learner may replay or reset it without losing completion status.

### Runtime

- Given Pyodide fails to initialize, the exercise displays a retryable error state.
- Given execution is cancelled, the worker stops and the world returns to a consistent state.
- Given the same initial world and event sequence, the final world state is identical.

---

## Appendix B — Source Baseline

At the time of this PRD, the public repository describes BlockPy as an MVP where learners drag blocks, see pseudocode and Python, execute in-browser through Pyodide, and watch a delivery robot move. Its visible source structure includes Blockly, components, engine, and levels directories, and its package configuration includes React, TypeScript, Blockly, Monaco, Konva/react-konva, and Zustand.
