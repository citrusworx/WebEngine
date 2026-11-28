import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from "react-native";
import { colors, fonts, radii, spacing } from "@/theme";

export type ButtonTone = "coral" | "purple" | "ghost" | "ghostLight";

export function Button(props: {
  label: string;
  onPress: () => void;
  tone?: ButtonTone;
  disabled?: boolean;
  small?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const tone = props.tone ?? "coral";

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: props.disabled === true }}
      disabled={props.disabled}
      onPress={props.onPress}
      style={({ pressed }) => [
        styles.base,
        props.small && styles.small,
        tone === "coral" && styles.coral,
        tone === "purple" && styles.purple,
        tone === "ghost" && styles.ghost,
        tone === "ghostLight" && styles.ghostLight,
        pressed && styles.pressed,
        props.disabled && styles.disabled,
        props.style,
      ]}
    >
      <Text
        style={[
          styles.label,
          props.small && styles.labelSmall,
          tone === "ghost" && styles.ghostLabel,
          tone === "ghostLight" && styles.ghostLightLabel,
        ]}
      >
        {props.label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 46,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "transparent",
  },
  small: {
    minHeight: 36,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  coral: {
    backgroundColor: colors.coralSolid,
  },
  purple: {
    backgroundColor: colors.purple,
  },
  ghost: {
    backgroundColor: "transparent",
    borderColor: colors.purple,
  },
  ghostLight: {
    backgroundColor: "transparent",
    borderColor: "rgba(255,255,255,0.8)",
  },
  pressed: {
    opacity: 0.85,
  },
  disabled: {
    opacity: 0.5,
  },
  label: {
    color: "#ffffff",
    fontFamily: fonts.bodyMedium,
    fontSize: 15,
  },
  labelSmall: {
    fontSize: 13,
  },
  ghostLabel: {
    color: colors.purple,
  },
  ghostLightLabel: {
    color: "#ffffff",
  },
});
