import { useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View, useWindowDimensions } from "react-native";
import { useColors } from "@/hooks/use-colors";
import { MIN_TOUCH_TARGET, SCROLL_END_PADDING, STUDY_PAGE_GUTTER } from "@/lib/layout";
import { grammarMap, grammarCounts, grammarChapters, grammarTopics, loadGrammar, saveGrammar,
  type GrammarProgress, type GrammarMark } from "@/lib/grammar-recall";

export function GrammarRecall({ onExit }: { onExit: () => void }) {
  const c = useColors();
  const { width, height, fontScale } = useWindowDimensions();
  const [large, setLarge] = useState(false);
  const [recall, setRecall] = useState(false);
  const [group, setGroup] = useState<number | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [all, setAll] = useState(false);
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
  const activeId = editing ?? topic?.id;
  const record = progress?.[activeId];
  const retry = grammarTopics.filter(t => progress?.[t.id]?.mark === "again");
  const dirty = (editing !== null || shown) && memo !== (record?.note ?? "");
  function move(next: typeof grammarTopics) {
    if (writing.current) return;
    setEditing(null); setRound(next); setPos(0); setShown(false); setDraft(""); setMemo(""); setNotice("");
  }
  async function write(edit: { note: string } | { mark: GrammarMark }) {
    if (writing.current || !activeId || !progress) return;
    writing.current = true;
    setBusy(true);
    try {
      const updated = await saveGrammar(activeId, record, edit);
      setProgress(updated);
      if ("mark" in edit) {
        setShown(false); setDraft(""); setMemo(""); setNotice("");
        setPos(pos + 1);
      } else {
        setEditing(null);
        setNotice("이 기기에 저장했습니다.");
      }
    } catch {
      setNotice("저장하지 못했습니다. 입력을 복사한 뒤 다시 열어 주세요.");
    } finally { writing.current = false; setBusy(false); }
  }
  const blocked = busy || dirty;
  const size = (large ? 19 : 16) + (width >= 700 ? 1 : 0);
  const cols = width >= 780 && fontScale <= 1.2 ? 3 : width >= (large ? 380 : 335) * fontScale ? 2 : 1;
  const section = group === null ? null : grammarMap[group];
  const selected = chapter === null ? null : grammarChapters[chapter];
  const items = grammarTopics.filter(t => t.chapter === chapter);
  const remaining = items.filter(t => !progress?.[t.id]?.mark);
  const summary = grammarCounts(grammarTopics, progress ?? {});
  const row = { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 } as const;
  const line = { ...row, justifyContent: "space-between" } as const;
  const card = { backgroundColor: c.surface, borderColor: c.border, borderWidth: 1, borderRadius: 16, padding: 14, gap: 10 };
  const text = { color: c.foreground, fontSize: size, lineHeight: size + 9 };
  const heading = { color: c.foreground, fontSize: size + 6, lineHeight: size + 15, fontWeight: "800" } as const;
  const small = { color: c.metadata, fontSize: size - 3, lineHeight: size + 4 };
  const field = { ...text, minHeight: Math.min(180, Math.max(100, height * 0.17)), padding: 12,
    borderWidth: 1, borderColor: c.border, borderRadius: 12, backgroundColor: c.card };
  const number = (n: number) => String(n).padStart(2, "0");
  function button(label: string, press: () => void, primary = false, disabled = false) {
    return <Pressable key={label} accessibilityRole="button" disabled={busy || disabled} onPress={press}
      style={({ pressed }) => ({ minHeight: MIN_TOUCH_TARGET, paddingVertical: 10, paddingHorizontal: 12,
        borderRadius: 12, justifyContent: "center", backgroundColor: primary ? c.primary : c.card,
        borderWidth: 1, borderColor: primary ? c.primary : c.border, opacity: disabled ? 0.5 : pressed ? 0.7 : 1 })}>
      <Text style={{ ...text, color: primary ? c.onPrimary : c.foreground, fontWeight: "600", textAlign: "center" }}>{label}</Text>
    </Pressable>;
  }
  function back() {
    if (blocked) return;
    if (round.length) move([]);
    else if (selected) { move([]); setChapter(null); }
    else if (section) { move([]); setGroup(null); }
    else onExit();
  }
  function memoEditor() {
    return <>
      <Text style={small}>내 메모 · 이 기기에 저장</Text>
      <TextInput accessibilityLabel="내 메모" multiline textAlignVertical="top" value={memo}
        placeholder="규칙이나 예외를 한 줄로 적어 보세요." placeholderTextColor={c.muted}
        onChangeText={value => { setMemo(value); setNotice(""); }} editable={!busy} style={field} />
      <View style={row}>
        {!!draft.trim() && !memo.endsWith(draft.trim()) && button("연습 내용 덧붙이기", () => {
          setMemo([memo, draft.trim()].filter(Boolean).join("\n")); setNotice("");
        })}
        {dirty && button("메모 저장", () => void write({ note: memo }), true, !memo.trim())}
        {(editing || dirty) && button("수정 취소", () => { setEditing(null); setMemo(record?.note ?? ""); setNotice(""); })}
      </View>
    </>;
  }
  const showTopics = !recall || shown;
  const nav = round.length ? "‹ 목록" : selected ? "‹ 단원" : section ? "‹ 전체" : "‹ 문풀";
  return <ScrollView key={topic?.id ?? (round.length ? "done" : (recall ? "r" : "m") + (chapter ?? "g" + group))}
    keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets
    contentContainerStyle={{ padding: width >= 700 ? 20 : STUDY_PAGE_GUTTER, paddingBottom: SCROLL_END_PADDING, gap: 14 }}>
    <View style={line}>
      {button(nav, back, false, dirty)}
      <Text accessibilityRole="header" style={{ ...text, fontWeight: "800" }}>문법 201</Text>
      {button(large ? "기본 글자" : "큰 글자", () => setLarge(!large))}
    </View>
    {!round.length && <View style={{ flexDirection: "row", padding: 4, gap: 4, borderRadius: 14, backgroundColor: c.card }}>
      {["암기", "인출"].map((label, i) => {
        const active = recall === (i === 1);
        return <Pressable key={label} accessibilityRole="button" accessibilityState={{ selected: active }}
          disabled={blocked || active || !progress} onPress={() => { move([]); setRecall(i === 1); }}
          style={{ flex: 1, minHeight: 46, justifyContent: "center", alignItems: "center",
            borderRadius: 11, backgroundColor: active ? c.primary : c.card }}>
          <Text style={{ ...text, fontWeight: "700", color: active ? c.onPrimary : c.metadata }}>{label}</Text>
        </Pressable>;
      })}
    </View>}
    {!!notice && <Text accessibilityLiveRegion="polite" style={small}>{notice}</Text>}
    {progress && (topic ? <>
      <Text style={small}>인출 · {grammarChapters[topic.chapter].title} · {pos + 1}/{round.length}</Text>
      <Text style={heading}>{topic.id}  {topic.title}</Text>
      <Text style={small}>규칙과 예외를 말하거나 써 보세요.</Text>
      <TextInput accessibilityLabel="이번 인출" placeholder="이번 인출 · 임시 연습장" placeholderTextColor={c.muted}
        multiline textAlignVertical="top" value={draft} onChangeText={setDraft} style={field} />
      {!shown ? button("내 메모와 대조", () => { setMemo(record?.note ?? ""); setShown(true); }, true)
        : <>
          {memoEditor()}
          <Text style={small}>평가하면 다음으로 넘어가며 임시 연습장이 비워집니다.</Text>
          <View style={{ flexDirection: "row", gap: 10 }}>
            <View style={{ flex: 1 }}>{button("다시 보기", () => void write({ mark: "again" }), false, dirty)}</View>
            <View style={{ flex: 1 }}>{button("기억남", () => void write({ mark: "known" }), true, dirty)}</View>
          </View>
        </>}
    </> : round.length ? <>
      <Text style={heading}>이번 인출을 마쳤어요</Text>
      <Text style={text}>이번 범위 · 기억남 {grammarCounts(round, progress).known}/{round.length}</Text>
      {retry.length > 0 && button("다시 볼 항목 전체 · " + retry.length, () => move(retry), true)}
      {button("전체 구조", () => { move([]); setChapter(null); setGroup(null); })}
    </> : selected ? <>
      <Text style={small}>{section?.name}   /   {items.length}항목</Text>
      <Text style={heading}>{number((chapter ?? 0) + 1)}  {selected.title}</Text>
      {recall && <>
        <Text style={text}>목차를 보기 전에 세부 항목 {items.length}개를 떠올려 보세요.</Text>
        {remaining.length > 0 && remaining.length < items.length &&
          button("남은 항목 이어서 · " + remaining.length, () => move(remaining), true)}
        {button("첫 항목부터 인출", () => move(items), remaining.length === items.length)}
        {button(shown ? "세부 목차 접기" : "세부 목차 확인", () => setShown(!shown))}
      </>}
      {showTopics && items.map(t => recall
        ? button(t.id + "  " + t.title + (progress[t.id]?.mark === "again" ? " · 다시 보기" :
          progress[t.id]?.mark === "known" ? " · 기억남" : ""), () => move([t]))
        : <View key={t.id} style={card}>
          <Text style={{ ...text, fontWeight: "700" }}>{t.id}  {t.title}</Text>
          {editing === t.id ? memoEditor() : <>
            {progress[t.id]?.note && <Text selectable style={text}>{progress[t.id].note}</Text>}
            <Pressable accessibilityRole="button" accessibilityLabel={t.id + " 메모"} disabled={blocked}
              style={{ minHeight: MIN_TOUCH_TARGET, justifyContent: "center" }}
              onPress={() => { setEditing(t.id); setMemo(progress[t.id]?.note ?? ""); setNotice(""); }}>
              <Text style={{ ...small, color: c.primary, fontWeight: "700" }}>{progress[t.id]?.note ? "메모 수정" : "＋ 메모"}</Text>
            </Pressable>
          </>}
        </View>)}
    </> : section ? <>
      <Text style={heading}>{section.name}</Text>
      <Text style={small}>{recall ? "장을 골라 세부 항목부터 떠올려 보세요." : "장을 골라 목차와 내 메모를 함께 읽으세요."}</Text>
      {section.chapters.map((ch, i) => {
        const count = grammarCounts(ch.topics, progress);
        return <Pressable key={ch.title} accessibilityRole="button"
          onPress={() => { move([]); setChapter(section.start - 1 + i); }} style={card}>
          <Text style={{ ...text, fontWeight: "700" }}>{number(section.start + i)}  {ch.title}</Text>
          <Text style={small}>{recall ? "기억남 " + count.known + " · 다시 보기 " + count.again + " · 미평가 " + count.remaining
            : ch.topics.length + "항목 · 메모 " + ch.topics.filter(t => progress[t.id]?.note).length}</Text>
        </Pressable>;
      })}
    </> : <>
      <View style={line}>
        <Text style={heading}>전체 구조</Text>
        <Text style={small}>{grammarChapters.length}장 · {grammarTopics.length}항목</Text>
      </View>
      <View style={{ gap: 6 }}>
        <Text style={small}>인출 기준 · 기억남 {summary.known}   다시 보기 {summary.again}   미평가 {summary.remaining}</Text>
        <View style={{ flexDirection: "row", height: 7, backgroundColor: c.border, borderRadius: 4, overflow: "hidden" }}>
          <View style={{ width: `${100 * summary.known / grammarTopics.length}%`, backgroundColor: c.success }} />
          <View style={{ width: `${100 * summary.again / grammarTopics.length}%`, backgroundColor: c.warning }} />
        </View>
      </View>
      {recall && retry.length > 0 && button("다시 볼 항목 전체 · " + retry.length, () => move(retry), true)}
      <View style={{ ...row, alignItems: "stretch", justifyContent: "space-between" }}>
        {grammarMap.map((unit, i) => {
          const count = grammarCounts(unit.topics, progress);
          return <View key={unit.start} style={{ ...card, width: cols === 3 ? "32.4%" : cols === 2 ? "48.6%" : "100%",
            padding: width > 420 ? 14 : 10, gap: 5 }}>
            <Pressable accessibilityRole="button" accessibilityLabel={unit.name}
              style={{ gap: 6, flexGrow: 1, minHeight: MIN_TOUCH_TARGET }}
              onPress={() => setGroup(i)}>
              <Text style={{ ...small, fontWeight: "700", color: c.primary }}>{number(unit.start)}–{number(unit.end)}장  ›</Text>
              <Text style={{ ...text, fontWeight: "800", flexGrow: 1 }}>{unit.name}</Text>
              <Text style={small}>{recall ? "기억남 " + count.known + "/" + unit.topics.length :
                unit.topics.length + "항목 · 메모 " + unit.topics.filter(t => progress[t.id]?.note).length}</Text>
            </Pressable>
            {all && unit.chapters.map((ch, j) =>
              <Pressable key={ch.title} accessibilityRole="button" onPress={() => {
                setGroup(i); setChapter(unit.start - 1 + j);
              }} style={{ minHeight: MIN_TOUCH_TARGET, justifyContent: "center", borderTopWidth: 1, borderColor: c.border }}>
                <Text style={text}>{number(unit.start + j)}  {ch.title}</Text>
              </Pressable>)}
          </View>;
        })}
      </View>
      {button(all ? "목차 접기" : "24장 전체 목차 펼치기", () => setAll(!all))}
    </>)}
  </ScrollView>;
}
