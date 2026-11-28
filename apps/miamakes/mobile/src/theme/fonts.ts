import { useFonts } from "expo-font";

/**
 * Playfair Display and Poppins are read from the shared design folder so the
 * mobile app uses the same files the web theme was built from.
 */
export function useAppFonts() {
  return useFonts({
    "PlayfairDisplay-Regular": require("../../../design/fonts/Playfair_Display/static/PlayfairDisplay-Regular.ttf"),
    "PlayfairDisplay-Medium": require("../../../design/fonts/Playfair_Display/static/PlayfairDisplay-Medium.ttf"),
    "PlayfairDisplay-SemiBold": require("../../../design/fonts/Playfair_Display/static/PlayfairDisplay-SemiBold.ttf"),
    "Poppins-Regular": require("../../../design/fonts/Poppins/Poppins-Regular.ttf"),
    "Poppins-Medium": require("../../../design/fonts/Poppins/Poppins-Medium.ttf"),
    "Poppins-SemiBold": require("../../../design/fonts/Poppins/Poppins-SemiBold.ttf"),
  });
}
