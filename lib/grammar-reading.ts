// Read-only paraphrases of confirmed lesson points. Not part of GrammarProgress.
type Reading = { cue: string; rule: string; contrast: string; check: string; recall: string };
const lessonOne: Partial<Record<string, Reading>> = {
  "001": {
    cue: "00:21:04 · 00:26:24",
    rule: "한국어의 ‘~을/를’만 보고 목적어를 붙이지 않는다. ‘차별하다’의 discriminate는 차별받는 대상을 against 뒤에 둔다.",
    contrast: "discriminate against women → 여성을 차별하다. women은 동사가 아니라 against에 연결된다.",
    check: "He wants to apologize. 여기서 이미 문장이 끝난다. 무엇을 사과하는지 덧붙일 때 for his mistake를 쓴다. for가 늘 필요한 것은 아니다.",
    recall: "against women에서 women을 목적어로 받는 말은 무엇인가? 이 덩어리를 빼도 왜 1형식이 성립하는가?",
  },
  "002": {
    cue: "00:58:19 · 01:10:30",
    rule: "동작을 어떻게 했는지가 아니라 주어가 어떤 상태였는지를 말하면 형용사를 쓴다.",
    contrast: "I was born poor. → 가난하게 태어났다. ‘가난하게’는 태어나는 방식이 아니라 당시 나의 상태다. 그래서 poorly가 아니라 poor다.",
    check: "prove를 보면 먼저 ‘무엇이 틀렸나?’를 묻는다. 증명하는 방식이 잘못됐다면 동작을 꾸민다. 이론이 틀렸음을 입증했다면 wrong은 목적어인 이론을 설명한다. 이론 자체가 틀린 것으로 드러났다면 이론이 주어이고, prove 뒤 형용사는 주격보어다.",
    recall: "prove가 보이면 무조건 목적어부터 찾는 버릇이 없는가? 주어와 보어만으로 ‘무엇이 어떠하다고 드러났다’를 말해 보자.",
  },
  "003": {
    cue: "01:20:31 · 01:27:36",
    rule: "한국어로 ‘~와’, ‘~에 관해’라고 해도 영어에서 전치사가 필요하다는 뜻은 아니다. 이때는 동사가 대상을 직접 받는다.",
    contrast: "Will you marry me? → 나와 결혼해 줄래? 결혼 상대인 me 앞에 with를 끼우지 않는다.",
    check: "discuss it with my parents → 부모님과 그것을 논의하다. 논의 대상 it 앞에는 about을 붙이지 않는다. with는 함께 논의할 사람을 연결한다.",
    recall: "둘 다 한국어로는 ‘~와’인데, 결혼 상대 앞에서는 with를 빼고 함께 의논할 사람 앞에서는 왜 남기는가?",
  },
  "004": {
    cue: "01:42:22 · 02:17:13",
    rule: "비슷하게 생긴 동사는 주어 스스로 움직이는지, 주어가 다른 대상을 움직이는지부터 가른다.",
    contrast: "해가 떠올랐다 → rise의 과거형 rose. 해가 무언가를 들어 올린 게 아니다. 반면 raise your hand에서는 들어 올리는 대상이 your hand다.",
    check: "일광욕을 하며 ‘누웠다’라면 눕힌 대상이 없다. 이때 lay는 자동사 lie의 과거형이다. 반면 ‘그 여자가 담요를 깐다’라면 담요가 목적어다. 타동사 lay를 고른 뒤에도 현재형·3인칭 단수이므로 lays까지 확인한다.",
    recall: "lay가 보이면 바로 타동사라고 정하지 말자. 누운 사람만 있는가, 내려놓은 물건도 있는가? 시제와 수까지 맞는가?",
  },
};

export function grammarReading(id: string, logic: boolean, recall: boolean, revealed: boolean) {
  return logic || (recall && !revealed) ? undefined : lessonOne[id];
}
