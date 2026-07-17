import CodePane from "./components/CodePane";
import Workspace from "./components/Workspace";
import WorldView from "./components/WorldView";
import { useExerciseRuntime } from "./runtime-store";
import { sequenceExercises } from "./content/registry";

export default function App() {
  const exercise = useExerciseRuntime((state) => state.exercise);

  const selectExercise = useExerciseRuntime((state) => state.selectExercise);

  const phase = useExerciseRuntime((state) => state.phase);

  const result = useExerciseRuntime((state) => state.result);

  const pseudocode = useExerciseRuntime((state) => state.pseudocode);

  const worldState = useExerciseRuntime((state) => state.worldState);

  const events = useExerciseRuntime((state) => state.events);

  const activeEventIndex = useExerciseRuntime(
    (state) => state.activeEventIndex,
  );

  const stepForward = useExerciseRuntime((state) => state.stepForward);

  const stepBackward = useExerciseRuntime((state) => state.stepBackward);

  const resetRun = useExerciseRuntime((state) => state.resetRun);

  return (
    <main className="app">
      <header className="app-header">
        <div>
          <div className="eyebrow">Sequences · Exercise 1</div>

          <h1>{exercise.title}</h1>

          <p>{exercise.objective}</p>
        </div>

        <div className={`phase-badge phase-${phase}`}>{phase}</div>
      </header>

      <nav className="exercise-navigation">
        {sequenceExercises.map((candidate, index) => (
          <button
            key={candidate.id}
            type="button"
            className={
              candidate.id === exercise.id
                ? "exercise-button exercise-button-active"
                : "exercise-button"
            }
            onClick={() => selectExercise(candidate)}
          >
            {index + 1}. {candidate.title}
          </button>
        ))}
      </nav>

      <section className="workspace-grid">
        <article className="panel">
          <div className="panel-heading">
            <div>
              <span className="panel-number">1</span>
              Build
            </div>
          </div>

          <div className="panel-content">
            <Workspace exercise={exercise} />
          </div>
        </article>

        <article className="panel">
          <div className="panel-heading">
            <div>
              <span className="panel-number">2</span>
              Observe
            </div>
          </div>

          <div className="panel-content world-content">
            <WorldView world={exercise.world} state={worldState} />
          </div>

          <div className="playback-toolbar">
            <button
              type="button"
              onClick={stepBackward}
              disabled={events.length === 0}
            >
              Previous
            </button>

            <span>
              {events.length === 0
                ? "No run yet"
                : `${Math.max(activeEventIndex + 1, 0)} / ${events.length}`}
            </span>

            <button
              type="button"
              onClick={stepForward}
              disabled={events.length === 0}
            >
              Next
            </button>

            <button type="button" onClick={resetRun}>
              Reset run
            </button>
          </div>
        </article>

        <article className="panel">
          <div className="panel-heading">
            <div>
              <span className="panel-number">3</span>
              Inspect Python
            </div>
          </div>

          <div className="panel-content code-content">
            <CodePane />
          </div>

          <div className="learning-output">
            <section>
              <strong>Pseudocode</strong>

              <pre>{pseudocode || "Build a program to see pseudocode."}</pre>
            </section>

            <section>
              <strong>Feedback</strong>

              {!result && <p>Run your program to receive feedback.</p>}

              {result?.feedback.map((feedback, index) => (
                <div
                  key={`${feedback.code}-${index}`}
                  className={`feedback feedback-${feedback.kind}`}
                >
                  {feedback.message}
                </div>
              ))}
            </section>
          </div>
        </article>
      </section>
    </main>
  );
}
