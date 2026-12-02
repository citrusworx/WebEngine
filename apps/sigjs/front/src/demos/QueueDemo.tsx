import { Signal, batch, effect } from "@citrusworx/sigjs";

type Job = {
  id: number;
  title: string;
};

export function QueueDemo() {
  const jobs = Signal<Job[]>([
    { id: 1, title: "Review the deploy window" },
    { id: 2, title: "Rotate the staging token" }
  ]);
  const draft = Signal("");
  const nextId = Signal(3);

  const list = <ul stack gap="0" aria-label="Work queue"></ul> as HTMLUListElement;

  effect(() => {
    list.replaceChildren(
      ...jobs.get().map((job) => (
        <li row gap="0.75rem" space="between" paddingY="0.6rem">
          <span>{job.title}</span>
          <button
            type="button"
            scale="sm"
            aria-label={`Remove ${job.title}`}
            onClick={() => jobs.set(jobs.get().filter((row) => row.id !== job.id))}
          >
            Remove
          </button>
        </li>
      ))
    );
  });

  const add = () => {
    const title = draft.get().trim();
    if (!title) {
      return;
    }

    batch(() => {
      jobs.set([...jobs.get(), { id: nextId.get(), title }]);
      nextId.set(nextId.get() + 1);
      draft.set("");
    });
  };

  return (
    <div surface="sig-demo" rounded="lg" padding="1.25rem" stack gap="1rem">
      <div row centered gap="0.5rem">
        <input
          type="text"
          width="18rem"
          value={() => draft.get()}
          placeholder="Add a job"
          aria-label="New queue item"
          autocomplete="off"
          onInput={(event: Event) => {
            draft.set((event.currentTarget as HTMLInputElement).value);
          }}
          onKeyDown={(event: KeyboardEvent) => {
            if (event.key === "Enter") {
              event.preventDefault();
              add();
            }
          }}
        />
        <button type="button" scale="sm" onClick={add}>
          Add
        </button>
      </div>

      {list}

      <p fontSize="sm" muted>
        The list is one element. <code>effect</code> rewrites its children from the signal.{" "}
        <code>batch</code> keeps the append and the draft clear in one flush.
      </p>
    </div>
  );
}
