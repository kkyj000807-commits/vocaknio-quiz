import { useRouter } from "expo-router";
import { GrammarRecall } from "@/components/grammar-recall";
import { ScreenContainer } from "@/components/screen-container";

export default function GrammarScreen() {
  const router = useRouter();
  return (
    <ScreenContainer edges={["top", "right", "bottom", "left"]}>
      <GrammarRecall onExit={() => router.canGoBack() ? router.back() : router.replace("/")} />
    </ScreenContainer>
  );
}
