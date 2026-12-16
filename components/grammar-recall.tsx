import { useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useColors } from "@/hooks/use-colors";
import { MIN_TOUCH_TARGET, SCROLL_END_PADDING, STUDY_PAGE_GUTTER } from "@/lib/layout";
import { grammarChapters, grammarTopics, loadGrammar, saveGrammar,
  type GrammarProgress, type GrammarMark } from "@/lib/grammar-recall";

export function GrammarRecall({ onExit }: { onExit: () => void }) {
  const c = useColors();
  const [progress, setProgress] = useState<GrammarProgress | null>(null);
  const [chapter, setChapter] = useState<number | null>(null);
  const [round, setRound] = useState<typeof grammarTopics>([]);
  const [pos, setPos] = useState(0);
  const [shown, setShown] = useState(false);
  const [draft, setDraft] = useState("");
  const [memo, setMemo] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const writing = useRef(false);
  useEffect(() => {
    let active = true;
    loadGrammar().then(value => { if (active) setProgress(value); },
      () => { if (active) setNotice("기록을 열지 못했습니다. 원본은 유지됩니다. 다시 들어와 주세요."); });
    return () => { active = false; };
  }, []);
  const topic = round[pos];
  const record = progress?.[topic?.id];
  const known = grammarTopics.filter(t => progress?.[t.id]?.mark === "known").length;
  const retry = grammarTopics.filter(t => progress?.[t.id]?.mark === "again");
  const dirty = shown && memo !== (record?.note ?? "");
  function move(next: typeof grammarTopics) {
    if (writing.current) return;
    setRound(next); setPos(0); setShown(false); setDraft(""); setMemo(""); setNotice("");
  }
  async function write(edit: { note: string } | { mark: GrammarMark }) {
    if (writing.current || !topic || !progress) return;
    writing.current = true;
    setBusy(true);
    try {
      const updated = await saveGrammar(topic.id, record, edit);
      setProgress(updated);
      if ("mark" in edit) {
        setShown(false); setDraft(""); setMemo(""); setNotice("");
        setPos(pos + 1);
      } else setNotice("이 기기에 저장했습니다.");
    } catch {
      setNotice("저장하지 못했습니다. 입력을 복사한 뒤 다시 열어 주세요.");
    } finally { writing.current = false; setBusy(false); }
  }
  function button(label: string, press: () => void, primary = false, disabled = false) {
    return <Pressable key={label} accessibilityRole="button" disabled={busy || disabled} onPress={press}
      style={{ minHeight: MIN_TOUCH_TARGET, padding: 12, borderRadius: 12, justifyContent: "center",
        backgroundColor: primary ? c.primary : c.card, borderWidth: 1, borderColor: primary ? c.primary : c.border,
        opacity: disabled ? 0.5 : 1, flexShrink: 1 }}>
      <Text style={{ fontSize: 15, lineHeight: 21, color: primary ? c.onPrimary : c.foreground, fontWeight: "600" }}>{label}</Text>
    </Pressable>;
  }
  const heading = { color: c.foreground, fontSize: 21, lineHeight: 29, fontWeight: "700" } as const;
  const small = { color: c.muted, fontSize: 14, lineHeight: 21 };
  const row = { flexDirection: "row", flexWrap: "wrap", gap: 8 } as const;
  const field = { color: c.foreground, fontSize: 16, lineHeight: 24, minHeight: 94,
    padding: 12, borderWidth: 1, borderColor: c.border, borderRadius: 12, backgroundColor: c.card };
  const selected = chapter === null ? null : grammarChapters[chapter];
  const items = grammarTopics.filter(t => t.chapter === chapter);
  const remaining = items.filter(t => !progress?.[t.id]?.mark);
  return <ScrollView key={topic?.id ?? (round.length ? "done" : chapter ?? "list")}
    keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets
    contentContainerStyle={{ padding: STUDY_PAGE_GUTTER, paddingBottom: SCROLL_END_PADDING, gap: 10 }}>
    <View style={row}>
      {topic || round.length ? button("‹ 목록", () => move([]), false, dirty)
        : selected ? button("‹ 전체 목차", () => setChapter(null)) : button("‹ 단어 문제로", onExit)}
      <Text style={[small, { alignSelf: "center" }]}>기억남 {known}/{grammarTopics.length} · 다시 보기 {retry.length}</Text>
    </View>
    {!!notice && <Text accessibilityLiveRegion="polite" style={small}>{notice}</Text>}
    {progress && (topic ? <>
      <Text style={small}>{grammarChapters[topic.chapter].title} · {pos + 1}/{round.length}</Text>
      <Text style={heading}>{topic.id}  {topic.title}</Text>
      <Text style={small}>규칙과 예외를 말하거나 써 보세요.</Text>
      <TextInput accessibilityLabel="이번 인출" placeholder="이번 인출 · 임시 연습장" placeholderTextColor={c.muted}
        multiline textAlignVertical="top" value={draft} onChangeText={setDraft} style={field} />
      {!shown ? button("내 메모와 대조", () => { setMemo(record?.note ?? ""); setShown(true); }, true)
        : <>
          <Text style={small}>내 메모 · 이 기기에만 저장</Text>
          <TextInput accessibilityLabel="내 메모" multiline textAlignVertical="top" value={memo}
            placeholder="다음에 대조할 핵심만 적기" placeholderTextColor={c.muted}
            onChangeText={value => { setMemo(value); setNotice(""); }} editable={!busy} style={field} />
          <View style={row}>
            {!!draft.trim() && !memo.endsWith(draft.trim()) && button("연습 내용 덧붙이기", () => {
              setMemo([memo, draft.trim()].filter(Boolean).join("\n")); setNotice("");
            })}
            {dirty && button("메모 저장", () => void write({ note: memo }), true, !memo.trim())}
            {dirty && button("수정 취소", () => { setMemo(record?.note ?? ""); setNotice(""); })}
          </View>
          <Text style={small}>스스로 평가하면 다음으로 넘어갑니다. 임시 연습장은 비워집니다.</Text>
          <View style={row}>
            {button("다시 보기", () => void write({ mark: "again" }), false, dirty)}
            {button("기억남", () => void write({ mark: "known" }), true, dirty)}
          </View>
        </>}
    </> : round.length ? <>
      <Text style={heading}>이번 인출을 마쳤어요</Text>
      {retry.length > 0 && button("다시 볼 항목 전체 · " + retry.length, () => move(retry), true)}
      {button("전체 목차", () => { move([]); setChapter(null); })}
    </> : selected ? <>
      <Text style={heading}>{selected.title}</Text>
      <Text style={small}>이 장의 세부 항목 {items.length}개를 떠올려 보세요.</Text>
      {remaining.length > 0 && remaining.length < items.length &&
        button("남은 항목 이어서 · " + remaining.length, () => move(remaining), true)}
      {button("첫 항목부터 인출", () => move(items), remaining.length === items.length)}
      {button(shown ? "세부 목차 접기" : "세부 목차 확인", () => setShown(!shown))}
      {shown && items.map(t => button(t.id + "  " + t.title +
        (progress[t.id]?.mark === "again" ? " · 다시 보기" : progress[t.id]?.mark === "known" ? " · 기억남" : ""), () => move([t])))}
    </> : <>
      <Text style={heading}>문법 인출 · 201</Text>
      {retry.length > 0 && button("다시 볼 항목 전체 · " + retry.length, () => move(retry), true)}
      {grammarChapters.map((ch, i) => button(String(i + 1).padStart(2, "0") + "  " + ch.title +
        "   " + ch.topics.filter(t => progress[t.id]?.mark === "known").length + "/" + ch.topics.length,
        () => { setShown(false); setChapter(i); }))}
    </>)}
  </ScrollView>;
}
