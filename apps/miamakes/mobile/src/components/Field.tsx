import type { ReactNode } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { colors, fonts, radii, spacing } from "@/theme";

export function Field(props: { label: string; hint?: string; children: ReactNode }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{props.label}</Text>
      {props.children}
      {props.hint ? <Text style={styles.hint}>{props.hint}</Text> : null}
    </View>
  );
}

export const inputStyle = StyleSheet.create({
  input: {
    minHeight: 46,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radii.sm,
    backgroundColor: "#ffffff",
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: 15,
  },
  multiline: {
    minHeight: 100,
    textAlignVertical: "top",
  },
});

const styles = StyleSheet.create({
  field: {
    gap: spacing.xs,
  },
  label: {
    color: colors.textMuted,
    fontFamily: fonts.bodyMedium,
    fontSize: 13,
  },
  hint: {
    color: colors.textSoft,
    fontFamily: fonts.body,
    fontSize: 12,
  },
});

export type TextInputStyle = typeof inputStyle;
export { TextInput };
