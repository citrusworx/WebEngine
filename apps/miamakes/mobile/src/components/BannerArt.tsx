import { LinearGradient } from "expo-linear-gradient";
import { Image } from "expo-image";
import type { ReactNode } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { banners, type BannerSpec } from "@/theme";

function pointsForAngle(angle: number) {
  const radians = (angle * Math.PI) / 180;
  const dx = Math.sin(radians);
  const dy = -Math.cos(radians);
  return {
    start: { x: 0.5 - dx / 2, y: 0.5 - dy / 2 },
    end: { x: 0.5 + dx / 2, y: 0.5 + dy / 2 },
  };
}

/**
 * The web banner art is a linear gradient plus a few nearly hard-edged radial
 * blobs. This renders the same layers with expo-linear-gradient and circles, so
 * the mobile shelf matches the CSS version without shipping bitmap art.
 *
 * `height` is a minimum: a long title or two stacked buttons grow the card
 * instead of clipping at the top. A warm scrim keeps white text readable over
 * the gradient and over a future photo.
 */
export function BannerArt(props: {
  surface: string;
  height?: number;
  radius?: number;
  photo?: string | null;
  scrim?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}) {
  const spec: BannerSpec = banners[props.surface] ?? banners["mm-photo-extra"];
  const { start, end } = pointsForAngle(spec.base.angle);
  const colors = spec.base.stops.map((stop) => stop.color) as [string, string, ...string[]];
  const locations = spec.base.stops.map((stop) => stop.at) as [number, number, ...number[]];

  return (
    <View
      style={[
        styles.frame,
        { minHeight: props.height ?? 220, borderRadius: props.radius ?? 0 },
        props.style,
      ]}
    >
      <LinearGradient
        colors={colors}
        locations={locations}
        start={start}
        end={end}
        style={StyleSheet.absoluteFill}
      />
      {spec.blobs.map((blob, index) => (
        <View
          key={`${props.surface}-${index}`}
          style={[
            styles.blob,
            {
              left: `${(blob.x - blob.size) * 100}%`,
              top: `${(blob.y - blob.size) * 100}%`,
              width: `${blob.size * 2 * 100}%`,
              backgroundColor: blob.color,
            },
          ]}
        />
      ))}
      {props.photo ? (
        <Image source={{ uri: props.photo }} style={StyleSheet.absoluteFill} contentFit="cover" />
      ) : null}
      {props.scrim === false ? null : (
        <LinearGradient
          colors={["rgba(20, 10, 10, 0.18)", "rgba(20, 10, 10, 0.58)"]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
      )}
      {props.children}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    overflow: "hidden",
  },
  blob: {
    position: "absolute",
    aspectRatio: 1,
    borderRadius: 9999,
  },
});
