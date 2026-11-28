import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Image } from "expo-image";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import type { Recipe, Visibility } from "@citrusworx/miamakes-shared";
import { uploadImage } from "@/api/media";
import { createRecipe, getRecipeBySlug, updateRecipe, type RecipeInput } from "@/api/recipes";
import { Button } from "./Button";
import { Field, inputStyle } from "./Field";
import { Screen } from "./Screen";
import { CATEGORIES } from "@/lib/categories";
import { mediaUrl } from "@/lib/media";
import { useSession } from "@/session/SessionProvider";
import { colors, fonts, radii, spacing } from "@/theme";

type Unit = "min" | "hr";

function toMinutes(amount: string, unit: Unit): number | null {
  if (!amount.trim()) {
    return 0;
  }
  const value = Number(amount);
  if (!Number.isFinite(value) || value < 0) {
    return null;
  }
  return Math.round(unit === "hr" ? value * 60 : value);
}

function messageOf(reason: unknown, fallback: string): string {
  return reason instanceof Error ? reason.message : fallback;
}

function UnitSwitch({ value, onChange }: { value: Unit; onChange: (unit: Unit) => void }) {
  return (
    <View style={styles.units}>
      {(["min", "hr"] as const).map((unit) => (
        <Pressable
          key={unit}
          accessibilityRole="button"
          accessibilityState={{ selected: value === unit }}
          onPress={() => onChange(unit)}
          style={[styles.unit, value === unit && styles.unitActive]}
        >
          <Text style={[styles.unitLabel, value === unit && styles.unitLabelActive]}>{unit}</Text>
        </Pressable>
      ))}
    </View>
  );
}

function LineEditor(props: {
  legend: string;
  placeholder: string;
  items: string[];
  onChange: (next: string[]) => void;
}) {
  return (
    <View style={styles.lineEditor}>
      <Text style={styles.legend}>{props.legend}</Text>
      {props.items.map((item, index) => (
        <View key={`${props.legend}-${index}`} style={styles.lineRow}>
          <TextInput
            style={[inputStyle.input, styles.lineInput]}
            value={item}
            onChangeText={(text) =>
              props.onChange(props.items.map((value, position) => (position === index ? text : value)))
            }
            placeholder={props.placeholder}
            placeholderTextColor={colors.textSoft}
          />
          <Button
            label="Remove"
            tone="ghost"
            small
            onPress={() =>
              props.onChange(
                props.items.length === 1
                  ? [""]
                  : props.items.filter((_, position) => position !== index),
              )
            }
          />
        </View>
      ))}
      <Button
        label={`Add ${props.legend === "Ingredients" ? "ingredient" : "step"}`}
        tone="ghost"
        small
        onPress={() => props.onChange([...props.items, ""])}
      />
    </View>
  );
}

export function RecipeFormScreen({ slug }: { slug?: string }) {
  const router = useRouter();
  const { user, ready } = useSession();
  const editing = Boolean(slug);

  const [name, setName] = useState("");
  const [author, setAuthor] = useState("Mia");
  const [description, setDescription] = useState("");
  const [nutrition, setNutrition] = useState("");
  const [category, setCategory] = useState("entrees");
  const [visibility, setVisibility] = useState<Visibility>("shared");
  const [before, setBefore] = useState("");
  const [prep, setPrep] = useState("0");
  const [cook, setCook] = useState("0");
  const [prepUnit, setPrepUnit] = useState<Unit>("min");
  const [cookUnit, setCookUnit] = useState<Unit>("min");
  const [ingredients, setIngredients] = useState<string[]>([""]);
  const [steps, setSteps] = useState<string[]>([""]);
  const [recipeId, setRecipeId] = useState("");
  const [loading, setLoading] = useState(editing);
  const [forbidden, setForbidden] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [photoBase64, setPhotoBase64] = useState("");
  const [photoPreview, setPhotoPreview] = useState("");
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const [photoRemoved, setPhotoRemoved] = useState(false);

  useEffect(() => {
    if (!slug || !ready) {
      return;
    }

    let active = true;
    setLoading(true);

    void getRecipeBySlug(slug)
      .then((recipe: Recipe) => {
        if (!active) {
          return;
        }
        if (!user || recipe.owner_id !== user.id) {
          setForbidden(true);
          setLoading(false);
          return;
        }
        setRecipeId(recipe.id);
        setName(recipe.name);
        setAuthor(recipe.author || "Mia");
        setDescription(recipe.description);
        setNutrition(recipe.nutrition);
        setCategory(recipe.category || "entrees");
        setVisibility(recipe.visibility);
        setBefore(recipe.before_you_begin || "");
        setPrep(String(recipe.prep_minutes));
        setCook(String(recipe.cook_minutes));
        setPrepUnit(recipe.prep_minutes >= 60 && recipe.prep_minutes % 60 === 0 ? "hr" : "min");
        setCookUnit(recipe.cook_minutes >= 60 && recipe.cook_minutes % 60 === 0 ? "hr" : "min");
        setIngredients(recipe.ingredients.length ? recipe.ingredients : [""]);
        setSteps(recipe.steps.length ? recipe.steps : [""]);
        setPhotoUrl(recipe.photo_url);
        setPhotoPreview("");
        setPhotoBase64("");
        setPhotoRemoved(false);
        setPhotoError("");
        setLoading(false);
      })
      .catch((reason: unknown) => {
        if (active) {
          setError(messageOf(reason, "Could not open that recipe."));
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [slug, ready, user]);

  async function choosePhoto(): Promise<void> {
    if (photoBusy) {
      return;
    }

    setPhotoError("");
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setPhotoError("Photo access is needed to choose a picture.");
      return;
    }

    setPhotoBusy(true);
    try {
      const picked = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.9,
      });
      if (picked.canceled || !picked.assets[0]) {
        return;
      }

      const context = ImageManipulator.manipulate(picked.assets[0].uri);
      context.resize({ width: 1600 });
      const rendered = await context.renderAsync();
      const saved = await rendered.saveAsync({
        compress: 0.8,
        format: SaveFormat.JPEG,
        base64: true,
      });

      if (!saved.base64) {
        setPhotoError("Could not prepare that image.");
        return;
      }

      setPhotoBase64(saved.base64);
      setPhotoPreview(saved.uri);
      setPhotoRemoved(false);
    } catch {
      setPhotoError("Could not read that image.");
    } finally {
      setPhotoBusy(false);
    }
  }

  function removePhoto(): void {
    setPhotoUrl(null);
    setPhotoBase64("");
    setPhotoPreview("");
    setPhotoRemoved(true);
  }

  async function save(): Promise<void> {
    if (saving) {
      return;
    }

    const recipeName = name.trim();
    if (!recipeName) {
      setError("Give the recipe a name.");
      return;
    }

    const prepMinutes = toMinutes(prep, prepUnit);
    const cookMinutes = toMinutes(cook, cookUnit);
    if (prepMinutes === null || cookMinutes === null) {
      setError("Times need to be numbers, like 15 min or 1 hr.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      let finalPhotoUrl = photoUrl;
      if (photoRemoved) {
        finalPhotoUrl = null;
      }
      if (photoBase64) {
        const uploaded = await uploadImage({
          data: photoBase64,
          contentType: "image/jpeg",
        });
        finalPhotoUrl = uploaded.url;
      }

      const payload: RecipeInput = {
        name: recipeName,
        author: author.trim(),
        description: description.trim(),
        nutrition: nutrition.trim(),
        category: category.trim() || "entrees",
        before_you_begin: before.trim(),
        prep_minutes: prepMinutes,
        cook_minutes: cookMinutes,
        ingredients: ingredients.map((item) => item.trim()).filter(Boolean),
        steps: steps.map((item) => item.trim()).filter(Boolean),
        visibility,
        photo_url: finalPhotoUrl,
      };

      const saved = recipeId ? await updateRecipe(recipeId, payload) : await createRecipe(payload);
      router.replace(`/recipe/${saved.slug}`);
    } catch (reason) {
      setError(messageOf(reason, "Could not save that recipe."));
      setSaving(false);
    }
  }

  if (!ready) {
    return (
      <Screen>
        <View style={styles.loading}>
          <ActivityIndicator color={colors.purple} />
          <Text style={styles.note}>Checking your session…</Text>
        </View>
      </Screen>
    );
  }

  if (!user) {
    return (
      <Screen>
        <View style={styles.gate}>
          <Text style={styles.gateTitle}>Sign in to add a recipe</Text>
          <Text style={styles.note}>Recipes are shared between the people who have an account.</Text>
          <Button label="Sign in" onPress={() => router.push("/login")} />
        </View>
      </Screen>
    );
  }

  if (loading) {
    return (
      <Screen>
        <View style={styles.loading}>
          <ActivityIndicator color={colors.purple} />
          <Text style={styles.note}>Bringing the recipe in from the kitchen…</Text>
        </View>
      </Screen>
    );
  }

  if (forbidden) {
    return (
      <Screen>
        <View style={styles.gate}>
          <Text style={styles.gateTitle}>Only the owner can edit this recipe</Text>
          <Text style={styles.note}>Ask whoever added it, or add your own version.</Text>
          <Button label="Back to recipes" onPress={() => router.replace("/recipes")} />
        </View>
      </Screen>
    );
  }

  const photoSource = photoPreview || mediaUrl(photoUrl);

  return (
    <Screen avoidKeyboard>
      <View style={styles.photoField}>
        <Text style={styles.legend}>Photo</Text>
        {photoSource ? (
          <Image source={{ uri: photoSource }} style={styles.photoPreview} contentFit="cover" />
        ) : (
          <Text style={styles.note}>
            No photo yet. A good photo makes the card and the recipe page.
          </Text>
        )}
        <View style={styles.row}>
          <Button
            label={photoBusy ? "Preparing…" : "Choose photo"}
            tone="ghost"
            small
            disabled={photoBusy}
            onPress={() => {
              void choosePhoto();
            }}
          />
          {photoSource ? (
            <Button label="Remove photo" tone="ghost" small onPress={removePhoto} />
          ) : null}
        </View>
        {photoError ? <Text style={styles.error}>{photoError}</Text> : null}
      </View>

      <Field label="Name of recipe">
        <TextInput
          style={inputStyle.input}
          value={name}
          onChangeText={setName}
          placeholder="Sunday cinnamon rolls"
          placeholderTextColor={colors.textSoft}
        />
      </Field>

      <Field label="Author">
        <TextInput
          style={inputStyle.input}
          value={author}
          onChangeText={setAuthor}
          placeholder="Mia"
          placeholderTextColor={colors.textSoft}
        />
      </Field>

      <Field label="Description">
        <TextInput
          style={[inputStyle.input, inputStyle.multiline]}
          value={description}
          onChangeText={setDescription}
          multiline
          placeholder="What makes this one worth making?"
          placeholderTextColor={colors.textSoft}
        />
      </Field>

      <Field label="Category">
        <View style={styles.chips}>
          {CATEGORIES.map((shelf) => (
            <Pressable
              key={shelf.id}
              accessibilityRole="button"
              accessibilityState={{ selected: category === shelf.id }}
              onPress={() => setCategory(shelf.id)}
              style={[styles.chip, category === shelf.id && styles.chipActive]}
            >
              <Text style={[styles.chipLabel, category === shelf.id && styles.chipLabelActive]}>
                {shelf.label}
              </Text>
            </Pressable>
          ))}
        </View>
        <TextInput
          style={inputStyle.input}
          value={category}
          onChangeText={setCategory}
          placeholder="or a new short name, like desserts"
          placeholderTextColor={colors.textSoft}
          autoCapitalize="none"
        />
      </Field>

      <Field label="Visibility" hint="Shared reaches everyone signed in. Private stays yours.">
        <View style={styles.segmented}>
          {(["shared", "private"] as const).map((value) => (
            <Pressable
              key={value}
              accessibilityRole="button"
              accessibilityState={{ selected: visibility === value }}
              onPress={() => setVisibility(value)}
              style={[styles.segment, visibility === value && styles.segmentActive]}
            >
              <Text
                style={[styles.segmentLabel, visibility === value && styles.segmentLabelActive]}
              >
                {value === "shared" ? "Shared" : "Private"}
              </Text>
            </Pressable>
          ))}
        </View>
      </Field>

      <Field label="Before you begin">
        <TextInput
          style={[inputStyle.input, inputStyle.multiline]}
          value={before}
          onChangeText={setBefore}
          multiline
          placeholder="What should be true before the first step?"
          placeholderTextColor={colors.textSoft}
        />
      </Field>

      <Field label="Nutrition notes">
        <TextInput
          style={[inputStyle.input, inputStyle.multiline]}
          value={nutrition}
          onChangeText={setNutrition}
          multiline
          placeholder="Optional. A sentence is plenty."
          placeholderTextColor={colors.textSoft}
        />
      </Field>

      <View style={styles.timeRow}>
        <View style={styles.timeField}>
          <Field label="Prep">
            <TextInput
              style={inputStyle.input}
              value={prep}
              onChangeText={setPrep}
              keyboardType="number-pad"
              placeholder="20"
              placeholderTextColor={colors.textSoft}
            />
          </Field>
        </View>
        <UnitSwitch value={prepUnit} onChange={setPrepUnit} />
        <View style={styles.timeField}>
          <Field label="Cook">
            <TextInput
              style={inputStyle.input}
              value={cook}
              onChangeText={setCook}
              keyboardType="number-pad"
              placeholder="35"
              placeholderTextColor={colors.textSoft}
            />
          </Field>
        </View>
        <UnitSwitch value={cookUnit} onChange={setCookUnit} />
      </View>

      <LineEditor
        legend="Ingredients"
        placeholder="1 cup flour"
        items={ingredients}
        onChange={setIngredients}
      />
      <LineEditor
        legend="Steps"
        placeholder="Stir until it smells right"
        items={steps}
        onChange={setSteps}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.actions}>
        <Button
          label={saving ? "Saving…" : editing ? "Save changes" : "Save recipe"}
          disabled={saving}
          onPress={() => {
            void save();
          }}
        />
        <Button label="Cancel" tone="ghost" onPress={() => router.back()} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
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
  gate: {
    gap: spacing.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
  },
  gateTitle: {
    color: colors.heading,
    fontFamily: fonts.heading,
    fontSize: 24,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipActive: {
    backgroundColor: colors.purple,
    borderColor: colors.purple,
  },
  chipLabel: {
    color: colors.textMuted,
    fontFamily: fonts.bodyMedium,
    fontSize: 13,
  },
  chipLabelActive: {
    color: "#ffffff",
  },
  segmented: {
    flexDirection: "row",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.sm,
    overflow: "hidden",
  },
  segment: {
    flex: 1,
    paddingVertical: spacing.sm,
    alignItems: "center",
    backgroundColor: colors.surface,
  },
  segmentActive: {
    backgroundColor: colors.purple,
  },
  segmentLabel: {
    color: colors.textMuted,
    fontFamily: fonts.bodyMedium,
    fontSize: 14,
  },
  segmentLabelActive: {
    color: "#ffffff",
  },
  timeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "flex-end",
    gap: spacing.sm,
  },
  timeField: {
    flexGrow: 1,
    minWidth: 96,
  },
  units: {
    flexDirection: "row",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.sm,
    overflow: "hidden",
    marginBottom: 1,
  },
  unit: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
  },
  unitActive: {
    backgroundColor: colors.purpleSoft,
  },
  unitLabel: {
    color: colors.textMuted,
    fontFamily: fonts.bodyMedium,
    fontSize: 12,
  },
  unitLabelActive: {
    color: colors.purpleStrong,
  },
  lineEditor: {
    gap: spacing.sm,
  },
  legend: {
    color: colors.heading,
    fontFamily: fonts.heading,
    fontSize: 20,
  },
  lineRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  lineInput: {
    flex: 1,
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
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    paddingTop: spacing.sm,
  },
  photoField: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  photoPreview: {
    width: "100%",
    aspectRatio: 4 / 3,
    borderRadius: radii.lg,
    backgroundColor: colors.surfaceMuted,
  },
});
