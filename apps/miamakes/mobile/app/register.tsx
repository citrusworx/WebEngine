import { useState } from "react";
import { useRouter } from "expo-router";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { Button } from "@/components/Button";
import { Field, inputStyle } from "@/components/Field";
import { Screen } from "@/components/Screen";
import { useSession } from "@/session/SessionProvider";
import { colors, fonts, radii, spacing } from "@/theme";

export default function RegisterScreen() {
  const router = useRouter();
  const { signUp, user } = useSession();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(): Promise<void> {
    if (pending) {
      return;
    }
    if (!displayName.trim() || !email.trim() || !password) {
      setError("Name, email, and password are all required.");
      return;
    }

    setPending(true);
    setError("");
    try {
      await signUp({
        display_name: displayName.trim(),
        email: email.trim(),
        password,
        ...(inviteCode.trim() ? { invite_code: inviteCode.trim() } : {}),
      });
      router.replace("/recipes");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not make that account.");
      setPending(false);
    }
  }

  return (
    <Screen avoidKeyboard>
      <View style={styles.card}>
        <Text style={styles.eyebrow}>Join the kitchen</Text>
        <Text style={styles.title}>Make an account</Text>
        <Text style={styles.note}>
          Everyone who signs in can read the shared recipes and leave a memory.
        </Text>
        {user ? (
          <Text style={styles.note}>You are signed in as {user.display_name}.</Text>
        ) : null}

        <Field label="Name">
          <TextInput
            style={inputStyle.input}
            value={displayName}
            onChangeText={setDisplayName}
            autoComplete="name"
            textContentType="name"
            placeholder="Mia"
            placeholderTextColor={colors.textSoft}
          />
        </Field>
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
        <Field label="Password" hint="At least 10 characters.">
          <TextInput
            style={inputStyle.input}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoComplete="new-password"
            textContentType="newPassword"
          />
        </Field>
        <Field label="Invite code" hint="Only needed when the kitchen is invite-only.">
          <TextInput
            style={inputStyle.input}
            value={inviteCode}
            onChangeText={setInviteCode}
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="Ask Mia for the code"
            placeholderTextColor={colors.textSoft}
          />
        </Field>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Button
          label={pending ? "Making your account…" : "Make an account"}
          disabled={pending}
          onPress={() => {
            void submit();
          }}
        />
        <Button label="I already have one" tone="ghost" onPress={() => router.push("/login")} />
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
