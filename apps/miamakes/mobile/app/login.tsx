import { useState } from "react";
import { useRouter } from "expo-router";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { Button } from "@/components/Button";
import { Field, inputStyle } from "@/components/Field";
import { Screen } from "@/components/Screen";
import { useSession } from "@/session/SessionProvider";
import { colors, fonts, radii, spacing } from "@/theme";

export default function LoginScreen() {
  const router = useRouter();
  const { signIn, user } = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(): Promise<void> {
    if (pending) {
      return;
    }
    if (!email.trim() || !password) {
      setError("Email and password are both required.");
      return;
    }

    setPending(true);
    setError("");
    try {
      await signIn({ email: email.trim(), password });
      router.replace("/recipes");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not sign in.");
      setPending(false);
    }
  }

  return (
    <Screen avoidKeyboard>
      <View style={styles.card}>
        <Text style={styles.eyebrow}>Welcome back</Text>
        <Text style={styles.title}>Sign in</Text>
        <Text style={styles.note}>
          Recipes and memories are shared with the people who have an account.
        </Text>
        {user ? (
          <Text style={styles.note}>You are signed in as {user.display_name}.</Text>
        ) : null}

        <Field label="Email">
          <TextInput
            style={inputStyle.input}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            autoComplete="username"
            textContentType="username"
            placeholder="mia@example.com"
            placeholderTextColor={colors.textSoft}
          />
        </Field>
        <Field label="Password">
          <TextInput
            style={inputStyle.input}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoComplete="current-password"
            textContentType="password"
          />
        </Field>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Button
          label={pending ? "Signing in…" : "Sign in"}
          disabled={pending}
          onPress={() => {
            void submit();
          }}
        />
        <Button label="Make an account" tone="ghost" onPress={() => router.push("/register")} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.xl,
    backgroundColor: colors.surface,
  },
  eyebrow: {
    color: colors.coralText,
    fontFamily: fonts.bodySemiBold,
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  title: {
    marginTop: -spacing.sm,
    color: colors.heading,
    fontFamily: fonts.heading,
    fontSize: 30,
  },
  note: {
    color: colors.textMuted,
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
});
