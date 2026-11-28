import { Signal } from "@citrusworx/sigjs";
import type { Memory } from "@citrusworx/miamakes-shared";
import { createMemory, deleteMemory, listMemories, updateMemory } from "../api/memories";
import { currentUser } from "../auth/session";
import { formatDate } from "../format";
import { Render } from "../render";

function messageOf(reason: unknown, fallback: string): string {
  return reason instanceof Error ? reason.message : fallback;
}

/**
 * The stories behind a recipe. Anyone signed in may add one; only its author
 * may edit or delete it.
 */
export function MemoryThread(props: { recipeId: string }) {
  const memories = Signal<Memory[] | null>(null);
  const error = Signal("");
  const draft = Signal("");
  const pending = Signal(false);
  const editingId = Signal<string | null>(null);
  const editingDraft = Signal("");

  let addArea: HTMLTextAreaElement | null = null;
  let editArea: HTMLTextAreaElement | null = null;

  void listMemories(props.recipeId)
    .then((rows) => memories.set(rows))
    .catch((reason: unknown) => error.set(messageOf(reason, "Could not load the memories.")));

  async function add(event: Event): Promise<void> {
    event.preventDefault();
    const body = draft.get().trim();
    if (!body || pending.get()) {
      return;
    }

    pending.set(true);
    error.set("");
    try {
      const created = await createMemory(props.recipeId, body);
      memories.set([created, ...(memories.get() ?? [])]);
      draft.set("");
      if (addArea) {
        addArea.value = "";
      }
    } catch (reason) {
      error.set(messageOf(reason, "Could not add that memory."));
    } finally {
      pending.set(false);
    }
  }

  function beginEdit(memory: Memory): void {
    editingId.set(memory.id);
    editingDraft.set(memory.body);
  }

  async function saveEdit(memory: Memory): Promise<void> {
    const body = (editArea?.value ?? editingDraft.get()).trim();
    if (!body || pending.get()) {
      return;
    }

    pending.set(true);
    error.set("");
    try {
      const updated = await updateMemory(memory.id, body);
      memories.set((memories.get() ?? []).map((row) => (row.id === updated.id ? updated : row)));
      editingId.set(null);
      editingDraft.set("");
    } catch (reason) {
      error.set(messageOf(reason, "Could not save that memory."));
    } finally {
      pending.set(false);
    }
  }

  async function remove(memory: Memory): Promise<void> {
    if (!window.confirm("Delete this memory?")) {
      return;
    }

    pending.set(true);
    error.set("");
    try {
      await deleteMemory(memory.id);
      memories.set((memories.get() ?? []).filter((row) => row.id !== memory.id));
    } catch (reason) {
      error.set(messageOf(reason, "Could not delete that memory."));
    } finally {
      pending.set(false);
    }
  }

  return (
    <section class="mm-memories" stack gap="cozy">
      <div class="mm-section-heading">
        <h2 font="playfair-display">Memories</h2>
        <p>The stories that belong beside this recipe.</p>
      </div>

      <form class="mm-memory-form" onsubmit={(event: Event) => void add(event)}>
        <label class="mm-field">
          <span class="mm-field-label">Leave a memory</span>
          <textarea
            rows={3}
            placeholder="What does this recipe remind you of?"
            ref={(node: HTMLTextAreaElement) => {
              addArea = node;
            }}
            oninput={(event: Event) => {
              draft.set((event.currentTarget as HTMLTextAreaElement).value);
            }}
          ></textarea>
        </label>
        <div row gap="snug">
          <button
            type="submit"
            surface="mm-purple"
            disabled={() => (pending.get() ? true : undefined)}
          >
            {() => (pending.get() ? "Saving…" : "Add memory")}
          </button>
        </div>
      </form>

      <Render>
        {() => {
          const rows = memories.get();
          if (!rows) {
            return <p class="mm-note">Looking for memories…</p>;
          }
          if (rows.length === 0) {
            return <p class="mm-note">No memories yet. Be the first to add one.</p>;
          }

          const user = currentUser.get();
          const editId = editingId.get();

          return (
            <ol class="mm-memory-list">
              {rows.map((memory) => (
                <li class="mm-memory">
                  <div class="mm-memory-head">
                    <span class="mm-memory-author">{memory.author_name}</span>
                    <span class="mm-memory-date">{formatDate(memory.created_at)}</span>
                  </div>

                  {editId === memory.id ? (
                    <div class="mm-memory-edit" stack gap="snug">
                      <textarea
                        rows={3}
                        ref={(node: HTMLTextAreaElement) => {
                          editArea = node;
                          node.value = editingDraft.get();
                        }}
                        oninput={(event: Event) => {
                          editingDraft.set((event.currentTarget as HTMLTextAreaElement).value);
                        }}
                      ></textarea>
                      <div row gap="snug">
                        <button
                          type="button"
                          surface="mm-purple"
                          scale="sm"
                          disabled={() => (pending.get() ? true : undefined)}
                          onclick={() => void saveEdit(memory)}
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          scale="sm"
                          onclick={() => {
                            editingId.set(null);
                            editingDraft.set("");
                          }}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p class="mm-memory-body">{memory.body}</p>
                  )}

                  {user && user.id === memory.author_id && editId !== memory.id ? (
                    <div class="mm-memory-actions">
                      <button type="button" class="mm-text-button" onclick={() => beginEdit(memory)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        class="mm-text-button"
                        disabled={() => (pending.get() ? true : undefined)}
                        onclick={() => void remove(memory)}
                      >
                        Delete
                      </button>
                    </div>
                  ) : null}
                </li>
              ))}
            </ol>
          );
        }}
      </Render>

      <Render>
        {() => (error.get() ? <p class="mm-error" role="alert">{error.get()}</p> : null)}
      </Render>
    </section>
  );
}
