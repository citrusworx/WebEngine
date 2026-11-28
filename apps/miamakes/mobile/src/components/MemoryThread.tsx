import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import type { Memory } from "@citrusworx/miamakes-shared";
import { createMemory, deleteMemory, listMemories, updateMemory } from "@/api/memories";
import { Button } from "./Button";
import { Field, inputStyle } from "./Field";
import { formatDate } from "@/lib/format";
import { useSession } from "@/session/SessionProvider";
import { colors, fonts, radii, spacing } from "@/theme";

function messageOf(reason: unknown, fallback: string): string {
  return reason instanceof Error ? reason.message : fallback;
}

export function MemoryThread({ recipeId }: { recipeId: string }) {
  const { user } = useSession();
  const [memories, setMemories] = useState<Memory[] | null>(null);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingDraft, setEditingDraft] = useState("");

  useEffect(() => {
    let active = true;
    setMemories(null);
    void listMemories(recipeId)
      .then((rows) => {
        if (active) {
          setMemories(rows);
        }
      })
      .catch((reason: unknown) => {
        if (active) {
          setError(messageOf(reason, "Could not load the memories."));
        }
      });
    return () => {
      active = false;
    };
  }, [recipeId]);

  async function add(): Promise<void> {
    const body = draft.trim();
    if (!body || pending) {
      return;
    }

    setPending(true);
    setError("");
    try {
      const created = await createMemory(recipeId, body);
      setMemories([created, ...(memories ?? [])]);
      setDraft("");
    } catch (reason) {
      setError(messageOf(reason, "Could not add that memory."));
    } finally {
      setPending(false);
    }
  }

  async function saveEdit(memory: Memory): Promise<void> {
    const body = editingDraft.trim();
    if (!body || pending) {
      return;
    }

    setPending(true);
    setError("");
    try {
      const updated = await updateMemory(memory.id, body);
      setMemories((memories ?? []).map((row) => (row.id === updated.id ? updated : row)));
      setEditingId(null);
      setEditingDraft("");
    } catch (reason) {
      setError(messageOf(reason, "Could not save that memory."));
    } finally {
      setPending(false);
    }
  }

  async function remove(memory: Memory): Promise<void> {
    setPending(true);
    setError("");
    try {
      await deleteMemory(memory.id);
      setMemories((memories ?? []).filter((row) => row.id !== memory.id));
    } catch (reason) {
      setError(messageOf(reason, "Could not delete that memory."));
    } finally {
      setPending(false);
    }
  }

  function confirmDelete(memory: Memory): void {
    Alert.alert("Delete this memory?", undefined, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          void remove(memory);
        },
      },
    ]);
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Memories</Text>
      <Text style={styles.subtitle}>The stories that belong beside this recipe.</Text>

      <Field label="Leave a memory">
        <TextInput
          style={[inputStyle.input, inputStyle.multiline]}
          value={draft}
          onChangeText={setDraft}
          multiline
          placeholder="What does this recipe remind you of?"
          placeholderTextColor={colors.textSoft}
        />
      </Field>
      <Button
        label={pending ? "Saving…" : "Add memory"}
        tone="purple"
        disabled={pending}
        onPress={() => {
          void add();
        }}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {memories === null ? (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.purple} />
          <Text style={styles.note}>Looking for memories…</Text>
        </View>
      ) : memories.length === 0 ? (
        <Text style={styles.note}>No memories yet. Be the first to add one.</Text>
      ) : (
        <View style={styles.list}>
          {memories.map((memory) => (
            <View key={memory.id} style={styles.memory}>
              <View style={styles.memoryHead}>
                <Text style={styles.author}>{memory.author_name}</Text>
                <Text style={styles.date}>{formatDate(memory.created_at)}</Text>
              </View>

              {editingId === memory.id ? (
                <View style={styles.edit}>
                  <TextInput
                    style={[inputStyle.input, inputStyle.multiline]}
                    value={editingDraft}
                    onChangeText={setEditingDraft}
                    multiline
                  />
                  <View style={styles.row}>
                    <Button
                      label="Save"
                      tone="purple"
                      small
                      disabled={pending}
                      onPress={() => {
                        void saveEdit(memory);
                      }}
                    />
                    <Button
                      label="Cancel"
                      tone="ghost"
                      small
                      onPress={() => {
                        setEditingId(null);
                        setEditingDraft("");
                      }}
                    />
                  </View>
                </View>
              ) : (
                <Text style={styles.body}>{memory.body}</Text>
              )}

              {user && user.id === memory.author_id && editingId !== memory.id ? (
                <View style={styles.row}>
                  <Button
                    label="Edit"
                    tone="ghost"
                    small
                    onPress={() => {
                      setEditingId(memory.id);
                      setEditingDraft(memory.body);
                    }}
                  />
                  <Button
                    label="Delete"
                    tone="ghost"
                    small
                    disabled={pending}
                    onPress={() => confirmDelete(memory)}
                  />
                </View>
              ) : null}
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: spacing.xl,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.md,
  },
  title: {
    color: colors.heading,
    fontFamily: fonts.heading,
    fontSize: 26,
  },
  subtitle: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 21,
  },
  loading: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  note: {
    color: colors.textSoft,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 21,
  },
  error: {
    padding: spacing.md,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: "#f0c9c9",
    backgroundColor: "#fff1f1",
    color: "#a32b2b",
    fontFamily: fonts.body,
    fontSize: 13,
  },
  list: {
    gap: spacing.lg,
  },
  memory: {
    paddingLeft: spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: colors.purpleSoft,
    gap: spacing.xs,
  },
  memoryHead: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "baseline",
    gap: spacing.sm,
  },
  author: {
    color: colors.heading,
    fontFamily: fonts.bodySemiBold,
    fontSize: 14,
  },
  date: {
    color: colors.textSoft,
    fontFamily: fonts.body,
    fontSize: 12,
  },
  body: {
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 23,
  },
  edit: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
});
