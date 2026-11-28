import React, { useMemo } from "react";
import { StyleSheet, View, ViewStyle } from "react-native";
import Animated, { Easing, FadeIn, ReduceMotion } from "react-native-reanimated";

interface FlipCardProps {
  flipped: boolean;
  front: React.ReactNode;
  back: React.ReactNode;
  style?: ViewStyle;
  duration?: number;
}

/** Reveal the answer gently without mounting either invisible face. */
export function FlipCard({
  flipped,
  front,
  back,
  style,
  duration = 145,
}: FlipCardProps) {
  const answerEnter = useMemo(() => FadeIn.duration(duration).easing(Easing.out(Easing.cubic))
    .reduceMotion(ReduceMotion.System), [duration]);

  return (
    <View style={[styles.container, style]}>
      {/* Only the visible face is mounted: screen readers must not receive the
          answer before reveal. Normal flow lets long imported meanings grow
          instead of overlapping the grading controls below the card. */}
      <Animated.View key={flipped ? "answer" : "question"} entering={flipped ? answerEnter : undefined} style={{ minHeight: style?.minHeight }}>
        {flipped ? back : front}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "relative",
  },
});
