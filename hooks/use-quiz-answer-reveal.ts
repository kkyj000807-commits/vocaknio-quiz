import { useLayoutEffect, useRef } from "react";
import { Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

/** Animate only a fresh reveal on the current card. Restoring or revisiting an
 * answered card stays still, and persistence never waits for an animation. */
export function useQuizAnswerReveal(id: string | undefined, index: number, answered: boolean) {
  const progress = useSharedValue(1);
  const previousAnswer = useRef<{ id: string | undefined; index: number; answered: boolean } | null>(null);
  useLayoutEffect(() => {
    const previous = previousAnswer.current;
    previousAnswer.current = { id, index, answered };
    if (id && previous?.id === id && previous.index === index && !previous.answered && answered) {
      progress.value = 0;
      progress.value = withTiming(1, { duration: 210, easing: Easing.out(Easing.cubic), reduceMotion: ReduceMotion.System });
    } else {
      progress.value = 1;
    }
  }, [id, index, answered, progress]);
  return useAnimatedStyle(() => ({ opacity: progress.value }));
}
