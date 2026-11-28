import { useCallback, useLayoutEffect, useRef, type RefObject } from "react";
import type { LayoutChangeEvent, NativeScrollEvent, NativeSyntheticEvent, ScrollView } from "react-native";
import { Easing, ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from "react-native-reanimated";

export function quizAnswerScrollTarget(scrollTop: number, cardTop: number | null) {
  return cardTop !== null && scrollTop > cardTop + 24 ? Math.max(0, cardTop) : null;
}

/** Return to the combined passage/answer only if the learner scrolled past it. */
export function useQuizAnswerPosition(scrollRef: RefObject<ScrollView | null>) {
  const scrollTop = useRef(0);
  const cardTop = useRef<number | null>(null);
  const reducedMotion = useReducedMotion();
  const trackScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    scrollTop.current = event.nativeEvent.contentOffset.y;
  }, []);
  const trackCard = useCallback((event: LayoutChangeEvent) => {
    cardTop.current = event.nativeEvent.layout.y;
  }, []);
  const returnToPassage = useCallback(() => {
    const y = quizAnswerScrollTarget(scrollTop.current, cardTop.current);
    if (y !== null) scrollRef.current?.scrollTo({ y, animated: !reducedMotion });
  }, [scrollRef, reducedMotion]);
  return { trackScroll, trackCard, returnToPassage };
}

/** Animate only a fresh reveal on the current card. Restoring or revisiting an
 * answered card stays still, and persistence never waits for an animation. */
export function useQuizAnswerReveal(id: string | undefined, index: number, answered: boolean, onFreshAnswer?: () => void) {
  const progress = useSharedValue(1);
  const previousAnswer = useRef<{ id: string | undefined; index: number; answered: boolean } | null>(null);
  useLayoutEffect(() => {
    const previous = previousAnswer.current;
    previousAnswer.current = { id, index, answered };
    if (id && previous?.id === id && previous.index === index && !previous.answered && answered) {
      progress.value = 0;
      progress.value = withTiming(1, { duration: 210, easing: Easing.out(Easing.cubic), reduceMotion: ReduceMotion.System });
      onFreshAnswer?.();
    } else {
      progress.value = 1;
    }
  }, [id, index, answered, progress, onFreshAnswer]);
  return useAnimatedStyle(() => ({ opacity: progress.value }));
}
