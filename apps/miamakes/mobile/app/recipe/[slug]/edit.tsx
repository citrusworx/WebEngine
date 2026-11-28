import { useLocalSearchParams } from "expo-router";
import { RecipeFormScreen } from "@/components/RecipeFormScreen";

export default function EditRecipeScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  return <RecipeFormScreen slug={slug} />;
}
