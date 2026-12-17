import { useEffect, useRef, useState } from "react";
import { Image, Modal, Platform, Pressable, ScrollView, Text, TextInput, View, useWindowDimensions } from "react-native";
import { useColors } from "@/hooks/use-colors";
import { grammarReading } from "@/lib/grammar-reading";
import { MIN_TOUCH_TARGET, SCROLL_END_PADDING, STUDY_PAGE_GUTTER } from "@/lib/layout";
import { grammarColumns, printedTopicNumber, grammarCounts, grammarChapters, grammarTopics, loadGrammar, saveGrammar,
  compareMessage, logicChapters, logicColumns, logicTopics,
  type GrammarProgress, type GrammarMark } from "@/lib/grammar-recall";

export function GrammarRecall() {
  const [logic, setLogic] = useState(false);
  return <Outline key={String(logic)} logic={logic} onSubject={setLogic} />;
}

// On iOS the visible area can move as well as shrink. Never subtract keyboard height twice.
function EditorFrame({ children }: { children: React.ReactNode }) {
  const c = useColors();
  const [frame, setFrame] = useState({ top: 0, height: window.innerHeight });
  useEffect(() => {
    const viewport = window.visualViewport;
    function fit() {
      if (viewport && Math.abs(viewport.scale - 1) > 0.01) return;
      const height = viewport?.height ?? window.innerHeight;
      if (height > 0) setFrame({ top: Math.max(0, viewport?.offsetTop ?? 0), height });
    }
    fit();
    viewport?.addEventListener("resize", fit);
    viewport?.addEventListener("scroll", fit);
    window.addEventListener("resize", fit);
    return () => {
      viewport?.removeEventListener("resize", fit);
      viewport?.removeEventListener("scroll", fit);
      window.removeEventListener("resize", fit);
    };
  }, []);
  return <Modal transparent visible animationType="none">
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <View style={{ ...frame, position: "absolute", maxWidth: 760, width: "100%", alignSelf: "center",
        paddingHorizontal: 12, paddingVertical: 8, gap: 8 }}>
        {children}
      </View>
    </View>
  </Modal>;
}

function Outline({ logic, onSubject }: { logic: boolean; onSubject: (value: boolean) => void }) {
  const topics = logic ? logicTopics : grammarTopics;
  const chapters = logic ? logicChapters : grammarChapters;
  const columns = logic ? logicColumns : grammarColumns;
  const c = useColors();
  const { width, height, fontScale } = useWindowDimensions();
  const [large, setLarge] = useState(false);
  const [recall, setRecall] = useState(false);
  const scroll = useRef<ScrollView>(null);
  const lastY = useRef(0);
  const restoreY = useRef<number | null>(null);
  const returnChapter = useRef<number | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [savedNote, setSavedNote] = useState<string | null>(null);
  const [listFloor, setListFloor] = useState(0);
  const [compact, setCompact] = useState(false);
  const [imageOpen, setImageOpen] = useState(false);
  const [zoom, setZoom] = useState(false);
  const imageWidth = zoom ? 1120 : Math.min(880, width) - (width >= 700 ? 40 : 24);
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
    loadGrammar(logic).then(value => { if (active) setProgress(value); },
      () => { if (active) setNotice("기록을 열지 못했습니다. 원본은 유지됩니다. 다시 들어와 주세요."); });
    return () => { active = false; };
  }, [logic]);
  const topic = round[pos];
  const activeId = editing ?? topic?.id;
  const record = progress?.[activeId];
  const retry = topics.filter(t => progress?.[t.id]?.mark === "again");
  const dirty = (editing !== null || shown) && memo !== (record?.note ?? "");
  function move(next: typeof grammarTopics) {
    if (writing.current) return;
    setListFloor(0); setSavedNote(null);
    setEditing(null); setRound(next); setPos(0); setShown(false); setDraft(""); setMemo(""); setNotice("");
  }
  function openMemo(id: string) {
    // Preserve the visible list even when shortening its last note would
    // otherwise clamp the scroll offset. Discard the floor on navigation.
    if (Platform.OS === "web") {
      const list = scroll.current?.getScrollableNode() as HTMLElement | undefined;
      if (list) setListFloor(list.scrollTop + list.clientHeight);
    }
    setSavedNote(null); setEditing(id); setMemo(progress?.[id]?.note ?? ""); setNotice("");
  }
  async function write(edit: { note: string } | { mark: GrammarMark }) {
    if (writing.current || !activeId || !progress) return;
    writing.current = true;
    setBusy(true);
    try {
      const updated = await saveGrammar(activeId, record, edit, logic);
      setProgress(updated);
      if ("mark" in edit) {
        setShown(false); setDraft(""); setMemo(""); setNotice("");
        setPos(pos + 1);
      } else {
        setSavedNote(editing);
        setEditing(null);
        setNotice(editing ? "" : "이 기기에 저장했습니다.");
      }
    } catch {
      setNotice("저장하지 못했습니다. 입력을 복사한 뒤 다시 열어 주세요.");
    } finally { writing.current = false; setBusy(false); }
  }
  const blocked = busy || dirty;
  const size = (large ? 19 : 16) + (width >= 700 ? 1 : 0);
  const twoColumns = width >= (large ? 800 : 680) * fontScale;
  const selected = chapter === null ? null : chapters[chapter];
  const items = topics.filter(t => t.chapter === chapter);
  const remaining = items.filter(t => !progress?.[t.id]?.mark);
  const summary = grammarCounts(topics, progress ?? {});
  const row = { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 } as const;
  const line = { ...row, justifyContent: "space-between" } as const;
  const card = { backgroundColor: c.surface, borderColor: c.border, borderWidth: 1, borderRadius: 16, padding: 14, gap: 10 };
  const text = { color: c.foreground, fontSize: size, lineHeight: size + 9 };
  const heading = { color: c.foreground, fontSize: size + 6, lineHeight: size + 15, fontWeight: "800" } as const;
  const small = { color: c.metadata, fontSize: size - 3, lineHeight: size + 4 };
  const field = { ...text, minHeight: Math.min(180, Math.max(100, height * 0.17)), padding: 12,
    borderWidth: 1, borderColor: c.border, borderRadius: 12, backgroundColor: c.card };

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
    else if (selected) {
      restoreY.current = lastY.current;
      returnChapter.current = chapter;
      move([]);
      setChapter(null);
    }

  }
  function memoEditor() {
    if (editing && Platform.OS === "web") {
      const current = topics.find(t => t.id === editing)!;
      return <EditorFrame>
        <Text numberOfLines={2} style={{ ...text, fontWeight: "700" }}>
          {logic ? logicChapters[current.chapter].label : printedTopicNumber(current.id) + "  " + current.title}
        </Text>
        <TextInput autoFocus accessibilityLabel="내 메모" multiline textAlignVertical="top" value={memo}
          placeholder={logic ? "핵심 메시지를 원문대로 적으세요." : "규칙과 예외를 적으세요."}
          placeholderTextColor={c.muted} onChangeText={value => { setMemo(value); setNotice(""); }}
          editable={!busy} style={{ ...field, minHeight: 0, flex: 1 }} />
        {!!notice && <Text accessibilityLiveRegion="polite" style={small}>{notice}</Text>}
        <View style={line}>
          {button("수정 취소", () => { setEditing(null); setMemo(record?.note ?? ""); setNotice(""); })}
          {button("메모 저장", () => void write({ note: memo }), true, !dirty || !memo.trim())}
        </View>
      </EditorFrame>;
    }
    return <>
      <Text style={small}>내 메모 · 이 기기에 저장</Text>
      <TextInput accessibilityLabel="내 메모" multiline textAlignVertical="top" value={memo}
        placeholder={logic ? "기억할 메시지를 원문대로 적어 보세요." : "규칙이나 예외를 한 줄로 적어 보세요."} placeholderTextColor={c.muted}
        onChangeText={value => { setMemo(value); setNotice(""); }} editable={!busy} style={field} />
      <View style={row}>
        {!logic && !!draft.trim() && !memo.endsWith(draft.trim()) && button("연습 내용 덧붙이기", () => {
          setMemo([memo, draft.trim()].filter(Boolean).join("\n")); setNotice("");
        })}
        {dirty && button("메모 저장", () => void write({ note: memo }), true, !memo.trim())}
        {(editing || dirty) && button("수정 취소", () => { setEditing(null); setMemo(record?.note ?? ""); setNotice(""); })}
      </View>
    </>;
  }
  function reading(id: string) {
    const point = grammarReading(id, logic, recall, shown);
    return point && <View style={{ gap: 8, borderLeftWidth: 3, borderColor: c.primary, paddingLeft: 12 }}>
      <Text style={{ ...small, color: c.primary, fontWeight: "700" }}>기본 회독 · 101 1강</Text>
      <Text selectable style={{ ...text, fontWeight: "600" }}>{point.rule}</Text>
      <Text selectable style={text}>{point.contrast}</Text>
      <Text selectable style={text}><Text style={{ fontWeight: "700" }}>시험 포인트  </Text>{point.check}</Text>
      <Text selectable style={text}><Text style={{ fontWeight: "700" }}>인출  </Text>{point.recall}</Text>
      <Text style={small}>{point.cue}</Text>
    </View>;
  }
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const showTopics = !recall || shown;
  const nav = round.length ? "‹ 목록" : selected ? "‹ 목차" : "";
  return <ScrollView key={topic?.id ?? (round.length ? "done" : (recall ? "r" : "m") + (chapter ?? "toc"))}
    ref={scroll}
    onScroll={!selected && !round.length ? event => { lastY.current = event.nativeEvent.contentOffset.y; } : undefined}
    scrollEventThrottle={16}
    onContentSizeChange={() => {
      if (restoreY.current !== null && !selected && !round.length) {
        // A quick tap can precede the last scroll event. After a resize the old
        // offset can also refer to a different column. Prefer the actual chapter.
        const anchor = typeof document !== "undefined" && returnChapter.current !== null
          ? document.getElementById("gp-chapter-" + returnChapter.current) : null;
        if (anchor?.scrollIntoView) anchor.scrollIntoView({ block: "nearest", inline: "nearest" });
        else scroll.current?.scrollTo({ y: restoreY.current, animated: false });
        returnChapter.current = null;
        restoreY.current = null;
      }
    }}
    keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets
    scrollEnabled={!(editing && Platform.OS === "web")}
    contentContainerStyle={{ minHeight: listFloor, padding: width >= 700 ? 20 : STUDY_PAGE_GUTTER, paddingBottom: SCROLL_END_PADDING, gap: 14 }}>
    {!nav && <View style={row}>
      {["문법 목차", "논리 목차"].map((label, i) => <View key={label} style={{ flex: 1 }}>
        {button(label, () => onSubject(i === 1), logic === (i === 1))}
      </View>)}
    </View>}
    <View style={line}>
      {!!nav && button(nav, back, false, dirty)}
      <Text accessibilityRole="header" style={{ ...text, fontWeight: "800" }}>{logic ? "논리 · 로직트리" : "문법 GP 목차"}</Text>
      {!recall && !selected && imageOpen
        ? button(zoom ? "한눈에" : "확대", () => setZoom(!zoom))
        : button(large ? "기본 글자" : "큰 글자", () => setLarge(!large))}
    </View>
    {!round.length && <View style={{ flexDirection: "row", padding: 4, gap: 4, borderRadius: 14, backgroundColor: c.card }}>
      {["암기", "인출"].map((label, i) => {
        const active = recall === (i === 1);
        return <Pressable key={label} accessibilityRole="button" accessibilityState={{ selected: active }}
          disabled={blocked || active || !progress} onPress={() => { move([]); setImageOpen(false); setZoom(false); setRecall(i === 1); }}
          style={{ flex: 1, minHeight: 46, justifyContent: "center", alignItems: "center",
            borderRadius: 11, backgroundColor: active ? c.primary : c.card }}>
          <Text style={{ ...text, fontWeight: "700", color: active ? c.onPrimary : c.metadata }}>{label}</Text>
        </Pressable>;
      })}
    </View>}
    {!!notice && !(editing && Platform.OS === "web") && <Text accessibilityLiveRegion="polite" style={small}>{notice}</Text>}
    {progress && (topic ? <>
      <Text style={small}>인출 · {logic ? logicChapters[topic.chapter].page + "쪽" : grammarChapters[topic.chapter].title} · {pos + 1}/{round.length}</Text>
      <Text style={heading}>{logic ? logicChapters[topic.chapter].label : printedTopicNumber(topic.id) + "  " + topic.title}</Text>
      <Text style={small}>{logic ? "핵심 메시지를 그대로 말하거나 써 보세요." : "규칙과 예외를 말하거나 써 보세요."}</Text>
      <TextInput accessibilityLabel="이번 인출" placeholder="이번 인출 · 임시 연습장" placeholderTextColor={c.muted}
        multiline textAlignVertical="top" value={draft} onChangeText={setDraft} style={field} />
      {!shown ? button("내 메모와 대조", () => { setMemo(record?.note ?? ""); setShown(true); }, true)
        : <>
          {logic && record?.note && !!draft.trim() && <Text accessibilityLiveRegion="polite" style={text}>{compareMessage(record.note, draft)}</Text>}
          {reading(topic.id)}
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
      {button("전체 구조", () => { move([]); setChapter(null); })}
    </> : selected ? <>
      <Text style={heading}>{columns.flat()[chapter!].label}</Text>
      {logic && <Text style={small}>교재 {logicChapters[chapter!].page}쪽</Text>}
      {recall && logic && button("메시지 인출", () => move(items), true)}
      {recall && !logic && <>
        <Text style={text}>목차를 보기 전에 세부 항목 {items.length}개를 떠올려 보세요.</Text>
        {remaining.length > 0 && remaining.length < items.length &&
          button("남은 항목 이어서 · " + remaining.length, () => move(remaining), true)}
        {button("첫 항목부터 인출", () => move(items), remaining.length === items.length)}
        {button(shown ? "세부 목차 접기" : "세부 목차 확인", () => setShown(!shown))}
      </>}
      {showTopics && items.map(t => recall
        ? button(printedTopicNumber(t.id) + "  " + t.title + (progress[t.id]?.mark === "again" ? " · 다시 보기" :
          progress[t.id]?.mark === "known" ? " · 기억남" : ""), () => move([t]))
        : <View key={t.id} style={card}>
          <Text style={{ ...text, fontWeight: "700" }}>{logic ? t.title : printedTopicNumber(t.id) + "  " + t.title}</Text>
          {editing === t.id && Platform.OS !== "web" ? memoEditor() : <>
            {grammarReading(t.id, logic, recall, shown) && <>
              <Pressable accessibilityRole="button" accessibilityLabel={t.id + " 기본 회독"}
                accessibilityState={{ expanded: !!expanded[t.id] }} disabled={blocked}
                style={{ minHeight: MIN_TOUCH_TARGET, justifyContent: "center" }}
                onPress={() => setExpanded(prev => ({ ...prev, [t.id]: !prev[t.id] }))}>
                <Text style={{ ...text, color: c.primary, fontWeight: "700" }}>기본 회독 {expanded[t.id] ? "▴" : "▾"}</Text>
              </Pressable>
              {expanded[t.id] && reading(t.id)}
              {!!progress[t.id]?.note && <Text style={small}>내 메모</Text>}
            </>}
            {progress[t.id]?.note && <Text selectable style={text}>{progress[t.id].note}</Text>}
            <Pressable accessibilityRole="button" accessibilityLabel={t.id + " 메모"} disabled={blocked}
              style={{ flexDirection: "row", minHeight: MIN_TOUCH_TARGET, alignItems: "center", gap: 8 }}
              onPress={() => openMemo(t.id)}>
              <Text style={{ ...small, color: c.primary, fontWeight: "700" }}>{progress[t.id]?.note ? "메모 수정" : "＋ 메모"}</Text>
              {savedNote === t.id && <Text accessibilityLiveRegion="polite" numberOfLines={1}
                style={{ ...small, flex: 1, textAlign: "right" }}>이 기기에 저장했습니다.</Text>}
            </Pressable>
          </>}
        </View>)}
      {editing && Platform.OS === "web" && memoEditor()}
    </> : <>
      <View style={line}>
        <Text style={small}>{logic ? "20장 · 메시지 " + topics.filter(t => progress[t.id]?.note).length + "/20" : grammarChapters.length + "장 · " + grammarTopics.length + "항목"}</Text>
        {!logic && !recall && <View style={row}>
          {!imageOpen && button(compact ? "세부 목차" : "장 제목만", () => setCompact(!compact))}
          {button(imageOpen ? "장별 학습" : "목차 이미지", () => { setZoom(false); setImageOpen(!imageOpen); })}
        </View>}
      </View>
      {recall && <>
        <Text style={small}>기억남 {summary.known}   다시 보기 {summary.again}   미평가 {summary.remaining}</Text>
        <View style={{ flexDirection: "row", height: 7, backgroundColor: c.border, borderRadius: 4, overflow: "hidden" }}>
          <View style={{ width: `${100 * summary.known / topics.length}%`, backgroundColor: c.success }} />
          <View style={{ width: `${100 * summary.again / topics.length}%`, backgroundColor: c.warning }} />
        </View>
        {retry.length > 0 && button("다시 볼 항목 전체 · " + retry.length, () => move(retry), true)}
      </>}
      {logic && recall && topics.some(t => progress[t.id]?.note) && button("내 메시지 이어서 인출", () => {
        const saved = topics.filter(t => progress[t.id]?.note);
        const pending = saved.filter(t => !progress[t.id]?.mark);
        move(pending.length ? pending : saved);
      }, true)}
      {!recall && imageOpen ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={zoom} style={{ flexGrow: 0 }}>
          <Pressable accessibilityRole="button" accessibilityLabel={zoom ? "목차 이미지 축소" : "목차 이미지 확대"}
            onPress={() => setZoom(!zoom)}>
            <Image source={require("@/assets/images/grammar-gp-outline.png")} resizeMode="contain"
              accessibilityLabel="문법 GP 목차 01장부터 24장까지" style={{ width: imageWidth, height: imageWidth * 2620 / 1560 }} />
          </Pressable>
        </ScrollView>
      ) : <View style={{ flexDirection: twoColumns ? "row" : "column", backgroundColor: c.surface,
        padding: twoColumns ? 16 : 10, gap: twoColumns ? 16 : 14 }}>
        {columns.map((column, side) => (
          <View key={side} style={{ flex: twoColumns ? 1 : undefined, minWidth: 0, gap: compact || recall ? 0 : 14,
            borderLeftWidth: side && twoColumns ? 1 : 0, borderStyle: "dotted",
            borderLeftColor: c.dim, paddingLeft: side && twoColumns ? 16 : 0 }}>
            {column.map(ch => (
              <Pressable key={ch.index} nativeID={"gp-chapter-" + ch.index} accessibilityRole="button" accessibilityLabel={ch.label}
                onPress={() => {
                  if (logic && recall) move([logicTopics[ch.index]]);
                  else { move([]); setChapter(ch.index); }
                }}
                style={({ pressed }) => ({ minHeight: MIN_TOUCH_TARGET, justifyContent: "center",
                  backgroundColor: pressed ? c.card : "transparent", gap: 2 })}>
                {logic ? <View style={{ ...row, flexWrap: "nowrap" }}>
                  <Text style={{ ...small, fontVariant: ["tabular-nums"] }}>{String(ch.index + 1).padStart(2, "0")}</Text>
                  <Text style={{ ...text, flex: 1, fontWeight: "700" }}>{ch.title}</Text>
                  <Text style={small}>{logicChapters[ch.index].page}쪽</Text>
                </View> : <Text style={{ alignSelf: "flex-start", maxWidth: "100%", color: c.foreground, fontWeight: "800",
                  backgroundColor: c.border, fontSize: size - 1, lineHeight: size + 6 }}>{ch.label}</Text>}
                {logic ? (recall && progress[ch.topics[0].id]?.mark &&
                  <Text style={small}>{progress[ch.topics[0].id].mark === "again" ? "다시 보기" : "기억남"}</Text>)
                  : recall ? <Text style={small}>기억남 {grammarCounts(ch.topics, progress).known}/{ch.topics.length}</Text>
                  : !compact && ch.topics.map(t => (
                    <View key={t.id} style={{ flexDirection: "row", alignItems: "flex-start", gap: 5 }}>
                      <Text style={{ fontSize: size - 2, lineHeight: size + 4, color: c.metadata,
                        fontVariant: ["tabular-nums"], minWidth: (size - 2) * 2.1 }}>{printedTopicNumber(t.id)}</Text>
                      <Text style={{ flex: 1, fontSize: size - 2, lineHeight: size + 4, color: c.foreground }}>{t.title}</Text>
                    </View>
                  ))}
              </Pressable>
            ))}
          </View>
        ))}
      </View>}
    </>)}
  </ScrollView>;
}
