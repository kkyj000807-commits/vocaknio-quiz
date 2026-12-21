# FINETUNE 현행 스냅샷

### 2026-12-21 L88 · L86 문맥 15건 재개 / lock 29064 session 1344
- 402b2cd2c6c58be035d81ac4a49544749230110a 기준. L86 5개 해시/HEAD/원격 일치. data/context-swaps.json, tests/public-book-v301.test.ts, docs/WORKING_CONTEXT.md만. 501·601·APP002 각 5, 고유 3030/4933(잔여 1903). L86 preview/영향 68/ESLint/security exit 0 동일 입력, verify-project 1055 PASS 1 SKIP exit 0 재개 성공. Production 및 운영 검증 별도.
- 문항 627개 불변. output/dec21-L88-school-draft.json 별도 비공개: 건국·경희·가천 지문 어휘 기반 새 문장 6건(선지 24개, ID/본문 중복·근거·정답 연결 확인 exit 0) 앱 미연결. 다음: 후보 6건 의미 재검토·앱 연결 및 06427/09198/850011036. 출제 의도 표시 승인 대기 별도.

### 2026-12-21 19:16:34 KST L86 · BLOCKED / lock 4212 session 42026
- 2026-12-21 19:29:04 KST L87 재확인 · LOCK 27464/74815. L86 기준 402b2cd2, 후보 해시 5/5·원격 두 SHA·운영 release/quiz/JS 일치(exit 0). 입력 NO_CHANGE, 물리 627/commit 14080 MiB → BLOCKED_RESOURCE. 검사·빌드·배포 미실행, 양쪽 3072 MiB 이상 시 dec21L86Pending부터 재개.
- 기존 운영 402b2cd2c6c58be035d81ac4a49544749230110a → b0fa83b472db840ccb4f2499a95503d7d3c061aa (3015/4933). 일시 오류 후 일반/캐시 우회 release 및 index·quiz·JS 200 확인. 미배포 후보는 A 소유 data/context-swaps.json, tests/public-book-v301.test.ts, 이 문서. V501 828/1395, V601 783/1654, APP001 758/800, APP002 1000/1439. 15건 추가 → 고유 3030/4933. 627문항 불변. output/dec21-L86-{manifest,context-candidate}.json 참조.
- preview 15 sense/9090 문장/실제 카드, 영향 68, ESLint·security·diff exit 0. verify 시작 전 RAM 보호 exit 12 (재측정 물리 1325/commit 14251 MiB). 양쪽 3072 이상일 때 A-latest.dec21L86Pending 입력 해시·HEAD·원격 확인 → 단일 worker 전체 검증/빌드/감사/격리 Chrome/배포. 브라우저·운영 후보 NOT_VERIFIED. 다음 06427/09198/850011036.
- 별도 output/dec21-L86-intent-draft.json: 출제 의도 추론 초안 627개 문항 키·밑줄·정답·기존 묶음 일치 검사 exit 0. 외부/공식 의도 검증 아님. UI 확인 대기, 배포 제외.

### 2026-12-21 17:58:53 KST L85 DEPLOYED · 교재 문맥 해설 15건
- 402b2cd2c6c58be035d81ac4a49544749230110a → b0fa83b472db840ccb4f2499a95503d7d3c061aa Actions 50764941637 success. Clean 1.0/1.29 Production + audit + private probes 358. Local Chromium 15/15 lessons, 70 scopes + 5 items, wrong/recap/fresh start/previous/reload & V301 upgrade ×3; live release+9 assets, 70 scopes and six lesson samples read-only. Physical devices, SSOT NOT_VERIFIED. L84 resolved; next 06411/09187/850011021. 627 intent UI separate.

### 2026-12-21 L85 · 문맥 해설 15건 · lock 7604 session 52879
- 60027a4c7007c6fa07f82a14b66725d78cee6b65 기준. L84 초안 편집 후 study-only. V501 823/1395, V601 778/1654, APP001 758/800, APP002 995/1439. 고유 3015/4933(+15; 잔여1918), 학교·공통 문항 627 불변. 다음: study-06411, study-09187, final-word:850011021. APP001 근거 미확인 42 보류. UI 출제 의도 별도.
- data/context-swaps.json, tests/public-book-v301.test.ts. content-preview 최초 moil 명세 불일치 exit 1 → 명세를 뜻에 맞춰 정정 후 15 sense/9045 문장/실제 카드 일치 exit 0. 영향 68, ESLint, security, diff --check, verify-project 1055 PASS 1 SKIP (auth.logout) exit 0. Production/운영은 별도 검증.

### 2026-12-21 14:22:36 KST L84 문맥 15건 후보만 · BLOCKED / lock 22740 session 88496
- 60027a4c7007c6fa07f82a14b66725d78cee6b65 운영 일치. output/dec21-L84-{context-candidate,manifest}.json. 미연결 V501 5/V601 5/APP002 5, 기존 카드 ID·뜻·OEWN·문장 9045 중복·학교 627 고유 지문 검사 exit 0. 운영 3000 그대로. 정답·소스 데이터·앱·학습 기록 변경 없음.
- 물리 2012 / commit 15681 MiB. 각 3072 이상에서 편집 검토·실제 연결·릴리스 검사 필요. 다음 06411/09187/850011021. 출제 의도 표시 확인 대기 별도. A-latest.dec21L84CandidatePending.

### 2026-12-21 13:10:54 KST L82 DEPLOYED · 밑줄·정답·문맥 동의어
- 60027a4c7007c6fa07f82a14b66725d78cee6b65 → cf08d458cce7fc11704e09e983ba1f3002f25d93 Actions 50726075577 success. Clean 1.0/1.29 Production + audit + private probes 358. Local Chrome 70 scopes + 5 items, wrong/recap/fresh start/previous/reload & V301 upgrade ×3; solitary/languid cluster reveal + 301 evidence above footer. Live release+9 assets; disposable Chrome scope/count read-only; delivered cluster checked offline, no network writes. Main JS +13,365 B. Physical devices, SSOT, independent review of every paraphrase NOT_VERIFIED. Next: remaining L80 content gaps.

### 2026-12-21 L82 · 문맥 동의어 / lock 28708 session 39431
- 355425938e3e6dfe04401ed49f9ed9de927cc5ac 기준. 학교별·공통 예상/변형 627개 기존 문항의 밑줄·정답·추가 영어 풀이(고유 599개)와 공통 뜻을 채점 후 묶음으로 표시. 301·502 근거 있는 제목 / 비교 어휘 별도. 추가 표현은 문맥 참고용, 모든 문장에 문법적으로 호환됨을 뜻하지 않음. 원문·정답·개인기록 변경 없음.
- components/official-logic-practice.tsx, data/school-answer-families.json, lib/official-exam-images.ts, tests/official-exam-images.test.ts. preview 627 / 3000 unchanged, 영향 118, ESLint 0 errors 5 warnings, security, diff, verify-project 1055 PASS 1 SKIP (auth.logout) exit 0. Production 및 운영은 별도 검증.

### 2026-12-21 12:17:21 KST L81 DEPLOYED · 연도/문제 수·압축 복습 후 처음부터·선지 위치
- 355425938e3e6dfe04401ed49f9ed9de927cc5ac → 3ea7e12453089ec7a378c1197864a31739393b2a Actions 50719984622 success. Clean 1.0/1.29 Production + audit + private probes 358. Local Chrome 70 scopes + 5 items, wrong/recap/fresh start/previous/reload & V301 upgrade ×3; live release+9 assets and public disposable read-only scope/count navigation. Physical devices, SSOT NOT_VERIFIED. Next: contextual focus/answer synonyms.

### 2026-12-21 L81 · 연도·문항 수·새 회차·선지 범주 / lock 28708 session 39431
- c22f3ca16fc6361d3d29bb4b963c6a859ebf62dd 기준. 기출 동의어 연도 펼침, 선택 범위 앞 5/10/20/30 또는 전체, 압축 복습 후 원래 범위 첫 문항부터 답 가리기. 새 회차 표시와 저장된 오답·복습일 분리. 채점 후 전체 교재·숙어·APPENDIX 표제어 위치, 미수록은 범주제외. 문항·채점·저장키 불변.
- components/official-logic-practice.tsx, components/quiz-choice-meta.tsx, lib/official-exam-images.ts, lib/quiz-book-reference.ts, tests/learning-evidence-ui.test.tsx, tests/official-exam-images.test.ts. 영향 117, ESLint 0 errors/5 warnings, security, diff, verify-project 1054 PASS/1 SKIP, preview 627/3000 unchanged exit 0. Production/격리/공개 검증 별도.

### 2026-12-21 11:47:00 KST L80 DEPLOYED · 독해 어휘 변형 6 / 교재 해설 17
- c22f3ca16fc6361d3d29bb4b963c6a859ebf62dd → 07ec8daf6b114f78fa4efa8a5c7ba381bd80c572 Actions 50716508319 success. Clean Production 1.0 / 1.29, audit, private 358 probes, local Chrome 70 scopes + new 6 answers/retries, 17/17 new lessons, V301 upgrade ×3, public release + 9 assets, 70 scopes and 6 prompts + 6 lesson samples read-only exit 0. Physical devices, SSOT NOT_VERIFIED.

### 2026-12-21 L80 · 검증 재개 / lock 28708 session 39431
- 기준 f007c387b2f90c8f1a0b5dec64169a5dca967b78. 검증 입력 해시 13/13 동일. 아래 L80의 preview/영향 71/ESLint/security 재사용. 물리 가용 3315 MiB, commit 여유 16044 MiB. 단일 worker node scripts/verify-project.mjs exit 0, 1053 PASS / 1 SKIP. 이전 자원 차단 해소. 빌드/웹/배포는 별도 확인.

- L80 최근 자원 확인: 2026-12-21 10:25:12 KST · lock 22436 session 64004 · 물리 615 / commit 16165 MiB. BLOCKED. 입력·운영 불변, 각 3072MiB 이상에서 전체 검사부터 재개. A-latest.passagePracticeL80ResourceLatest.

### 2026-12-21 04:08:02 KST L80 BLOCKED · lock 29212 session 85075
- L80 입력 13/13 및 L79 운영 SHA 불변. 가용 물리 2334 / commit 여유 16406 MiB. 전체 검사·빌드·화면·배포 미실행. 두 수치 3072MiB 이상에서 아래 L80 검증부터 재개. A-latest.passagePracticeL80Resource20261221_0406.
- 2026-12-21 05:13:32 KST 재확인 · lock 6204 session 38596. 물리 1524 / commit 15892 MiB, 같은 차단·재개 조건. L80 해시 13/13 일치, L79 운영 유지. A-latest.passagePracticeL80Resource20261221_0513.

### 2026-12-21 L80 · 독해 어휘 변형 6 / 문맥 해설 17 · lock 20248 session 94227
- 기준 f007c387b2f90c8f1a0b5dec64169a5dca967b78 (Pages 0caeb39e59015ec1447b8e1da2d0f1ac25448430). 건국대 2025 38번, 경희대 2023 31번, 가천대 2025 31번 지문 어휘 각 2개로 새 문장과 오답 근거 작성. 621→627. 개인 원문 13교 52회차 358 및 별도 44 보존. 후보 38 중 건국 38·경희 31/36 원문 확인, 원답 승격 없음. 기출 지문·사진·개인 기록 미포함. 오답 노트 기본 접힘 및 채점 근거 우선 노출은 기존 L77/78 유지.
- V501 818/1395, V601 773/1654, APP001 758/800, APP002 990/1439. 고유 3000/4933(+17, 잔여1933), 기존 ID/정답/저장 키 불변. 다음: study-06398, study-09180, final-word:850011008. 06394/06397 및 APP001 잔여 42 근거 확인 전 보류. 실기기·SSOT·학습 효과 NOT_VERIFIED.
- data/{school-vocabulary,school-choice-contrasts,school-answer-families,context-swaps}.json, tests/{official-exam-images,public-book-v301}.test.ts. preview/impact 71/ESLint/security/diff exit 0. 3GiB 미만으로 전체 검사 시작 전 안전 중단(exit 12).
- BLOCKED 가용 물리 2925 MiB / commit 여유 16508 MiB. L79 운영 유지. 전체 verify·Production·감사·Chrome·배포 미실행. 다음: output/dec21-L80-manifest.json 및 context-candidate, 외부 A-latest.passagePracticeL80Pending20261221 해시/HEAD/원격 대조 후 두 수치 각 3072MiB 이상에서 단일 작업자 verify-project → 검증 7파일만 commit → clean Production / content-pages.cjs approved 검증 후 기존 Pages. 내용 추가 전 이 묶음부터 완료.

### 2026-12-21 02:30:37 KST L79 DEPLOYED · 기출 동의어 예상 6 / 교재 해설 17
- f007c387b2f90c8f1a0b5dec64169a5dca967b78 → 0caeb39e59015ec1447b8e1da2d0f1ac25448430 Actions 50656919828 success. Clean 1.0 / 1.29 Production + audit + private 358 probes pass. Controller exit 1 first: QA expected redundant 근거: prefix; exact heading/body check split per L77 UI. Same artifact recheck exit 0, local Chrome 70 scopes, 6/6 answers/exclusions/retry + 17/17 swaps, compact wrong and footer visibility. V301 upgrade 20 questions restored across 3 viewports. Public release + assets match, 6/6 prompts, 6 sample cards read-only. Next see L79 below.

### 2026-12-21 L79 · 학교 예상 어휘 및 교재 문맥 / lock 9772 session 84743
- c4d66fe9ac0610c32e04c7cf1bc8cff73c6ac4d5 → 건국대·경희대·가천대 2027 자체 예상 2개씩(615→621, 출처·예상 범위 68→70). 6개 모두 교재의 문맥 해설과 같은 뜻으로 별도 장면을 작성. 공개 원문 아님·빈도/적중률 주장 없음. 원문 13교 52회차 358개 별도 보존, 후보 38개 미승격.
- V501 812/1395, V601 767/1654, APP001 758/800, APP002 985/1439. 고유 2983/4933(+17, 잔여1950), 기존 ID/정답/저장 불변. 다음: study-06394(미연결)·06395, study-09176, final-word:850011006. APP1 잔여42 근거 확보 시. 실기기, SSOT, 학습 효과 NOT_VERIFIED.
- preview/impact 71/ESLint (5 import warnings)/security/diff/verify-project exit 0. 전체 1053PASS/1SKIP. 신규 clean Production/감사·실화면·Pages 대기.

### 2026-12-21 02:07:34 KST L78 DEPLOYED · 기출 동의어 채점 근거 가림
- c4d66fe9ac0610c32e04c7cf1bc8cff73c6ac4d5 → 1829400cb90aae73dc24af1411bb9e6100606894 Actions 50654463574 success. Clean 1.0 / 1.29 build, output/privacy audit, 68 scopes, compact wrong re-open, reload, colors, V301 upgrade ×3, remote HTML, JS, CSS, study and release match. Delivered isolated offline Chrome 360x680 languid reason y511..603, next y610. Local 390x844 PASS. Physical Safari/Samsung, SSOT, Shorts NOT_VERIFIED. No learner records used. Next: actual device acceptance.

### 2026-12-21 L78 · 기출 동의어 작은 화면 근거 가림 / lock 13500 session 70878
- base d165466ec999b050e2c6e164e026cff57935b765; components/official-logic-practice.tsx, docs/WORKING_CONTEXT.md. After a new graded choice only, scroll just the necessary distance to the word and evidence above navigation; reduced motion. QA requires full text above next button.
- preview, impact 70, ESLint, security, diff, verify-project exit 0 1053 pass / 1 skip. Pending Production, Chromium UI and Pages. Physical devices NOT_VERIFIED.

### 2026-12-21 01:57:22 KST L77 DEPLOYED · 학교 해설/오답 접기
- d165466ec999b050e2c6e164e026cff57935b765 → 74fe5d03c608f3b3d30595c36962abf7389d3467 Actions 50653356607 success. Clean Production, output audit, privacy, 68 scopes, 360/800/1280 Chromium, compact wrong reopen + grading, V301 upgrade ×3, public release + assets, offline delivered languid check exit 0. Follow-up: small screens need scroll for evidence. Real device and SSOT NOT_VERIFIED.

### 2026-12-21 L77 / ed4997ce7597c93115bc7d2ff0b5fe7699976420 / lock 13500 session 70878. 학교 동의어: 본문 근거 우선, 인출 2개는 상세 뒤, 301/502 위치별 연관어, 오답 목록 접기·첫 문항 바로 복습. 80문항 85개 제외 근거 수정. 교재 v1.7.4 조회: 615 중 301/502 위치 연결 506 (450/153 중복 포함), 제목 매칭 206. 기출 원본·채점·기록 변경 없음.
- components/exam-feedback.tsx, components/official-logic-practice.tsx, data/school-choice-contrasts.json, tests/official-exam-images.test.ts, lib/quiz-book-reference.ts, docs/WORKING_CONTEXT.md. preview, impact 115, ESLint, security, diff exit 0. verify exit 2 test fixture corrected; targeted 20, ESLint, diff, verify-project exit 0: 1053 pass/1 skip. Pending clean Production + browser QA + Pages. Physical devices and video NOT_VERIFIED.

### 2026-12-21 01:34:39 KST L76 DEPLOYED
- ed4997ce7597c93115bc7d2ff0b5fe7699976420 → 78323a75c080244eb67c804dd082a92ff36f7e7f, Actions 50650938424 success. Production 1.0/1.29 clean, build 01:29:54 KST. https://kkyj000807-commits.github.io/vocaknio-quiz/
- Red exclusions, direction tags + 39 new explanations. Production audit, local Chrome disposable profiles: light/paper/dark answers, no pre-answer leaks, CAU dialogue feedback and finish, 68 scopes, restore and upgrade V301 across phone, tablet, desktop. Public assets verified; delivered app graded offline in isolated profile. Release command exit 0. Physical devices and independent semantic review of all 1845 exclusions NOT_VERIFIED. No real learner answers.

### 2026-12-21 L76 · 기출 동의어 오답 방향과 명암 구분
- Base 2fe933e1e8729bcefe77d874c1b5e8327daebc88, lock PID 35784/session 60409. 정답 초록, 선택 오답 진한 빨강·제외 빨강. 615문항 오답 1845개 분류 {"근거 부족":20,"문맥과 무관":338,"반대 방향":340,"초점 차이":868,"시점·기간":66,"정도 차이":29,"대상·역할":14,"부정 → 긍정":106,"긍정 → 부정":49,"범위·조건":15}. 채점 뒤 해설 전용, 독립 의미 검수나 학습 효과 보장 아님.
- 학습용 자체 보충: 중앙대 대화 11 및 건국대·공통 convivial 2, 오답 39개 근거 보완. 원문·기존 답안·공개범위·기록 불변. 변경: components/official-logic-practice.tsx, tests/official-exam-images.test.ts, docs/WORKING_CONTEXT.md, lib/official-exam-images.ts, data/school-choice-contrasts.json.
- Preview, 영향 69, ESLint, security:audit, verify-project(type + 1052 pass, auth.logout 1 skip) exit 0. Production gates pending.

### 2026-12-21 01:23:29 KST L75 DEPLOYED
- 2fe933e1e8729bcefe77d874c1b5e8327daebc88 → d1a0c44d7d48c63493cf552fcf5a600b66828e63, Actions 50649739026 success. Production 1.0/1.29 clean, build 01:18:51 KST.
- Local Chrome viewport finish paths (single CAU 2026, 2 forecast gap, pass, recap, school/year, home), binary recall + no second rating, prior V301 session restored phone/tablet/desktop. Production build, audit and live asset match, scope navigation and 68 scopes read-only exit 0. Physical devices unverified. Next: red exclusions + sense-specific contrast notes.

### 2026-12-21 L75 · 기출 동의어 인출·종료 이동
- Base 21482d6334a7ab47c38225ba96669af58992a93c, lock PID 35784/session 60409. 학교별 기출 동의어 인출 2개, preChoice 있으면 중복 질문 없음. 과거 hesitant 보존·압축 대상 유지. 본문·정답·저장 형식 변경 없음.
- 중앙대 2026 생활영어 1문제, 압축 1문제의 양쪽 이동 불가 재현. 하단 범위·남은 문제·결과, 선택 목록 점수/패스/복습/학교·연도/홈 이동. 변경: components/official-logic-practice.tsx, tests/official-exam-images.test.ts, docs/WORKING_CONTEXT.md.
- Preview, 영향 68, ESLint, security:audit, verify-project(type + 1051 pass, auth.logout 1 skip) exit 0. Production gates pending.

### 2026-12-21 01:05:45 KST · L74 DEPLOYED
- Source 21482d6334a7ab47c38225ba96669af58992a93c, Pages 342c515bf8c8563fca16b506d75f11aa32eeb6e0, Actions 50647763039 success, Production 01:00:03 KST 1.0 / 1.29 clean. https://kkyj000807-commits.github.io/vocaknio-quiz/
- 2027 예상 27, 선지별 한글 뜻, 정답/내 오답/제외 표시, 압축 복습·선지 가리기. 승인 7개 파일. Production build/audit, privacy check, QA, atomic push, release/assets and public read-only browser all exit 0.
- Local Chromium: light/paper/dark, 27 answers + guides, skip and recall, blind retry, refresh, compression, 390/800/1280 upgraded V301 session restored. Live: 68 scopes, 27 read-only, 11 dialogue incl 2 forecasts. No real learner answers. No physical device or SSOT confirmation. PDF keys 27/27. Next: Hongik 2017 original if available.

### 2026-12-21 L74 · 학교별 예상·선지 뜻·오답 구분·압축 복습
- Base 6fde946af0b465869d670d59cb0ce988aa1ebf97, lock PID 2916/session 51266. 기출 동의어: 중앙대 9(대화 2 포함)·가천대 8·홍익대 10 자체 예상 추가, 원문 및 개인 파일 제외. 2017–26 대표 자료 29개 학교-연도(홍익대 2017 미확인), 실제 출제 예측률 아님.
- 588→615, 2460 선지 뜻. 정답/내 오답/제외를 두 곳에서 기호·색으로 구분. 기존 저장 경로에 선택 전 인출만 선택적으로 보존. 선지 가리기·압축 복습, 통계 재확인 이동 제거(기록 보존).
- Preview, 영향 55, ESLint(기존 경고 5), security:audit, verify-project(type + 1051 pass, auth.logout 1 skip) exit 0. Clean build, audit, browser and Pages pending. 실기기 및 SSOT 미확인.

### 2026-12-21 00:38:24 KST L73 DEPLOYED
- 6fde946af0b465869d670d59cb0ce988aa1ebf97 → 664c83082d8c7a7b0de05ab72c6d057c4cede007; GitHub Actions 50644907590 success. 588 authored exercises (19 added); 206 groups. Three schools 204 drills incl. 9 CAU dialogue. 29 school-years in private archive; Hongik 2017 missing. Not exhaustive. 1088/2352 option occurrences have unambiguous book scope across 413 prompts. Existing IDs, study bytes and private materials preserved.
- Fresh clean production, output/private audit, 19 local graded explanations, ratings, skip, blind retry, previous data and session upgrade, Chromium phone/tablet rotation/desktop checks exit 0. Live read-only release and 9 assets, 65 source scopes, dialogue subset, 19 additions exit 0. Real devices, full 10-year conversion and master sync not verified. Next: Hongik 2017 if accessible and deeper earlier-year coverage.

### 2026-12-21 L73 verified source, production pending
- 19 new vocabulary adaptations (including 9 CAU conversation drills) with 19 source-term matches, 588 public exercises, 206 study groups, 65 source-year/undated views. No exam scans/keys published. Hongik 2017 not obtained. Old years not exhaustive.
- Added skip with wrong-review scheduling, optional recall on the same graded attempt, chapter display after grading, CAU dialogue filter. Same keys; no record regrading. Original learner data untouched.
- Base 0638e0630303c9cbfe48d9062ba0f4ea0b262100; preview, related 53 after correcting fixture, ESLint, security:audit, verify-project all exit 0 (1049 passed 1 skip). Next: production audit, browser & Pages gates.

### 2026-12-21 00:21:52 KST L72 DEPLOYED
- 함께 외울 예상 어휘 / 뜻 가리기: 569 public drills, 187 authored topics, 674 distinct word/gloss pairs, 130 source option labels. Not measured probabilities. Private originals not included.
- Source 0638e0630303c9cbfe48d9062ba0f4ea0b262100 → gh-pages 235b05e37743694dd95f5d83e8d891c2c81b4b8a, Actions 50643107601 success. Preview, impact 51, ESLint (5 warnings), audit, verify-project (1047 passed 1 skipped), clean production, output audit, Chromium local and live release/9 assets/51 source-year checks exit 0. Real devices unverified. Next: school review controls and source extensions.

### 2026-12-21 00:16 KST · L72 소스 검증 완료 / 배포 대기

- 기출 동의어 569개 정답 후 범주187종 674표현, 뜻 가리기. 공개 자체 제작, 선지 등장 표기130어휘(정답·출제 전망 아님), 실제 문항·정답 ID 불변. private 10개년 29/30개 학교-연도 확보(홍익대 2017 미확보); 공개 원문 없음. preview0 / 영향51 / eslint 0(기존5경고) / security0 / verify-project 1047 pass 1 skip exit0 222.56s. 다음 신규 Production 및 로컬/운영 확인.

### 2026-12-20 23:55:07 KST · L71 DEPLOYED · 기출 동의어 정답과 내 오답 구분

- source 4e4b436172f07b07cd269567f55f5d772e045e89, Pages 0117ca9437d22d568ad732c6a60ac66c50a2c673, Actions 50640187578 success. 운영 release 및 9자산 동일, 51범위/점수색/고정 이동 read-only PASS. 새 Production 및 감사0(494파일/468동일, private358 probes 없음), 밝은·미색·다크 채점/재시도/선지 위치/51범위 restore + V301 이전 세션 3 Chromium viewport 통과. 실기기 미검증. output/dec20-L71-{dark,paper}.png. 다음: 같은 범주 암기어·중앙/홍익/가천 10개년 근거 확인. 개인 자료·Cloudflare 불변.

### 2026-12-20 23:49 KST · L71 기출 동의어 채점 구분 (소스 검사 통과, 배포 대기)

- L70 2c5d8ee 기준 components/official-logic-practice.tsx: 채점 후 정답 ✓/내 오답 ✕, 선지·근거·해설 강조, 미확인 정답 중립, 재시도 가림, 선택지 표시 너비 고정. 569문제, 정답·저장·개인 자료 불변.
- preview0, 영향 50 PASS, ESLint0, security0, verify-project 1046 PASS/1 SKIP exit0 220.83s. 새 빌드/산출물 감사·격리 로컬 테마/복습/복원·Pages 확인 전.

### 2026-12-20 23:39:43 KST · L70 DEPLOYED · 기출 동의어 일반 문풀 UI 통일 + 반복 출제 어휘 15문항

- source 2c5d8ee4d8aed33fd2d5e731e422140484bfbb1e / Pages 7ba211c4a34c532b9c694f2186a1bb835bd03b73 / Actions 50638599051 success. 공통 예상24→39, 전체554→569(526 dated/43 undated), 51 출처연도 범위. 기존 문항 내용/ID/정답 그대로. 15문항의 출처 관찰 근거·원본 식별/사전 대조는 output/dec20-L70-manifest.json; 독립 새 문맥과 정답·선지별 뜻/배제·번역. 적중률 주장이 아님.
- 학교/출처연도 가로 스크롤, 진행률+정오답, 일반 카드형 선지/고정 크기, 이전·다음 하단 고정, 정답 뒤 표제어 발음/본문 해석/정답 근거/선지별 차이. 저장 경로와 이전 기출 원문 루트 및 로컬 팩 그대로.
- preview0(최초 로컬 manifest clue 오기재 exit1 정정)·영향50PASS·ESLint0(기존5 warnings)·security0·verify-project1046PASS/1SKIP exit0(216.80s). 새 Production/감사0, 494산출물/468동일, private image358 불포함. 격리 360×680/800×1280/1280×800 회전, 선지 채점 전후 기하 위치 동일/고정 하단, 51출처·15문항 전정답/개별 해설·오답 재풀이·새로고침·기존 private auto-link PASS. 다크390×844 화면 시각 검사(배경 rgb(7,8,15), 가로 넘침 없음, 고정 다음 버튼44px) 별도 PASS, 캡처 output/dec20-L70-school-dark*.png.
- 이전 V301 세션 업그레이드 복원 3 Chromium viewport PASS, coldReady1994/1880/1850ms, reload1260/1230/1213ms, heap130/139/138MiB. 공개9자산 동일,51범위/15문항/고정 이동 read-only 확인, controller exit0. builtAt 2026-12-20T14:34:39.201Z, bundle25016800→25047019bytes. 실제 iPhone/Galaxy/가청 음성/SSOT/시험 효과 미검증, 실제 사용자 기록·Cloudflare 불변.


### 2026-12-20 23:34 KST · L70 기출 동의어 UI 통합 및 재등장 어휘 예상 15문항 (검증 완료 / Production 대기)

- 현재 운영 L69 840425e/PAGES 5e3f835. 공통 예상 세트 24→39, 학교·공통 공개 자체 제작 554→569(526 dated/43 undated; 51 출처연도 범위). 기존 검수 출처 레이블의 서로 다른 원문 위치에서 반복 관찰된 어휘 15개(conspicuous~assuage)를 새 문맥으로 작성. 문제당 정답 하나/오답 3개 개별 뜻 및 배제 이유/번역/결정 근거와 품사·다의어·강도 구분. 출처 중복 제거 후 관찰 근거만 사용하며 예상 확률·적중률을 주장하지 않음. OEWN2025 15 표제어, assuage·convoluted·exponential growth 별도 Cambridge 검수. 비공개 기출 원문·정답 승격 없음, 이전 554문항 내용/ID/정답 불변.
- 일반 예문 동의어와 같은 카드·번호·진행바·정오답 색/라벨, 학교·연도 가로 스크롤, 문제 이동 고정 하단 버튼, 채점 전후 52px 선지 최소 높이와 테두리 유지. 해설은 정답 표현/본문 해석/정답 근거/선지별 차이, 표제어 기존 발음 버튼 재사용. 저장 journal/기존 기출 이미지 경로/복습키 불변. 기존 문맥 해설 2966/4933 그대로.
- 관련 테스트 50 PASS, ESLint0(기존5 import/first warnings), security0, preview first exit1(로컬 manifest clue 값에 why 잘못 기재)→정확 clue 수정 exit0, 기존 문항 전체 동일 및 569개 고유 문장 검증. 전체 verify-project exit0: 105files PASS/1SKIP, 1046PASS/1SKIP, 216.80s, peak private2837MiB. lock PID35580/session36591. 다음 깨끗한 소스 커밋→새 Production과 감사→직접 학교/연도·정오답/복원·선지 위치/고정 이동·태블릿 회전 검사→기존 Pages 확인. 실기기/실제 가청 음성/SSOT/시험 적중 효과 NOT_VERIFIED.


### 2026-12-20 23:13:42 KST · A L69 DEPLOYED · 우선학교 독해 어휘 변형22 + 문맥 해설64

- 기준 1d9583c → source 840425e734d589c4ac6c8e86de79201a12b7dfa4 → Pages 5e3f835d680c133dd63c4b0542fbb4f9ed6f6ba6, Actions 50635811726 success. 건대2026 7·경희2026 7·가천2026 8, 실제 출처 3쪽(밑줄3/선지7/기타 지문12), 독립 새 문장. 532→554(526 dated/28 undated), 51 출처 범위. 채점 뒤 번역·본문 근거·선지별 뜻·개별 배제. 개인358팩·319 공식정답 미확인 유지, 한양2024/25 원본 불일치 보류.
- V501 805/1395, V601 763/1654, APPENDIX001 758/800, 002 979/1439. 전용 해설 2966/4933 고유 ID(60.13%, 잔여1967), 신규64/64카드. 보류20(신규18/기존2), 큐392 고유 미연결. APP1 42 및 기존1146 비교 설명 후보 별도 미완료. 기존 ID·원뜻·정답 계약·저장키·학습 기록 불변.
- 영향50PASS·ESLint0(기존5 warnings)·security0. verify-project 실제 exit75(회귀 자원 admission), 동일 입력 8 데이터 감사+타입 PASS 재사용, 정확한 마지막 회귀 재개 1045PASS/1SKIP(217.42s) exit0, 통합 10단계 PASS. clean Production/감사 exit0, 494산출물/468동일, private image358 probe 불포함. 격리360px Chromium 51출처·오답/복습/새로고침·private pack·22문항·64카드 PASS. 이전 V301 20문항(1응답,2번 위치) 390×844/800×1280 회전/1280×854 복원 PASS; coldReady2076/1925/1862ms, reload1338/1274/1288ms, sampled JS heap139/139/138MiB. 공개9자산 동일, 51출처·22문항·6카드 읽기전용 PASS, controller exit0.
- builtAt 2026-12-20T14:07:43.896Z, bundle 24894851→25016800bytes(+121949), 원격 stable 및 Pages 및 공개 release 일치; main 오래된 1bf27b9, root dirty d98d4dc(배포 전 원격보다120커밋 뒤) 제외. 보존 web 출력58개·468/494 동일: 반복 비용은 여전히 문제, 동일 입력 PASS 재사용 및 관련 검수 묶음 확대. 실제 실기기 Safari/Samsung·합성 음성·SSOT·학습 효과 NOT_VERIFIED.
- 다음 study-06389/09174/final-word:850000798/850011003 이후, 시험 우선/원출처 근거 대조, APP1 42 새 근거만. Cloudflare 보류.


### 2026-12-20 23:06 KST · A L69 통합 검증 완료 / Production 대기

- L69 미배포 후보의 소유 5개 파일/manifest/candidate 및 지정9개 입력 해시 동일, 기준1d9583c5bbd4159771293e3b630ea864195546c7 / Pages7c84dc671dc6a0edcad42a508438f611acb91c40 원격·일반 공개 release 일치. lock PID31400/session46966, root dirty 제외. 신규 콘텐츠 추가 작성 없음.
- 이전 preview exit0·영향50 PASS·ESLint0(기존5 warnings)·security0·verify-project의 8 데이터 감사와 전체 타입 PASS 근거를 그대로 재사용. verify-project 원래 실행은 마지막 회귀 admission에서 exit75였으며 이를 exit0으로 보고하지 않음. 이번 물리4216MiB 회복 후 정확히 동일한 마지막 회귀 단계 runMonitoredNode(['node_modules/vitest/vitest.mjs','run'],{cwd:process.cwd(),label:'전체 회귀 테스트',kind:'test',focused:false}), Vitest 4 worker limits1 실행. admission4047MiB/commit18683MiB, 105 files PASS/1 SKIP, 1045 PASS/1 SKIP(217.42s) exit0, peak private2996MiB. 따라서 통합 검증 10단계 모두 통과(이전9단계, 이번1단계)했고 동일 소유 해시 재대조 모두 일치. 실제 운영은 아직 L68.
- 후보 고유2966/4933(60.13%)·신규64해설, 학교554(+22)·526 dated/28 undated·51 출처 범위, 보류 큐392. 기존 ID·원뜻·정답·학습 기록 불변. 다음 승인 소스 커밋→새 Production/감사→격리·공개 검증. 물리4349MiB/commit18798MiB. Cloudflare 보류, 실제 기기·음성·SSOT·학습효과 NOT_VERIFIED.


### 2026-12-20 22:00 KST · A L69 재개 검증 / 전체 타입 PASS · 회귀 admission BLOCKED

- L69 소유 데이터·테스트·문서 5 SHA256, candidate/manifest 2 SHA, 로컬9개 입력 SHA, 기준1d9583c/Pages7c84dc6 및 실제 release 일치. lock PID9144/session69075, root dirty 제외. 새 콘텐츠·소스 커밋·배포 없음. 영향50·ESLint·security·preview 동일 입력 근거 재사용.
- 시작 물리3416MiB, verify-project 8 데이터 단계 모두 PASS 및 타입 PASS (admission3213MiB/commit18785MiB, sampled peak private1983MiB). 전체 회귀 직전2981MiB/commit18458MiB <3072MiB, exit75. 3159MiB 회복 관측 후 동일 verify 마지막 단계만 정확히 재개(runMonitoredNode, Vitest run, focused=false, worker1), admission3056MiB/commit18519MiB로 exit75. 추가 반복하지 않음. 검증 명령 전체 exit75이며 새 전체 회귀·Production·브라우저·배포 미실행.
- L69 후보 22문항/64해설, 고유2966/4933(60.13%); 공개판 L68의 532문항/2902해설 그대로. 다음 정확한 후보/소유 해시 유지 확인 및 충분히 지속되는 가용 물리·commit 각각3072MiB 이상에서 남은 전체 회귀 단계부터 진행(verify 전체 결과는 개별 실행 상태 정확히 구분), 이후 승인 소스 커밋→새 Production/감사→격리/공개 확인. Cloudflare 보류.


### 2026-12-20 21:11 KST · A L69 영향검사 완료 / BLOCKED_RESOURCE · 미배포 후보

- 기준 1d9583c5bbd4159771293e3b630ea864195546c7 / Pages 7c84dc671dc6a0edcad42a508438f611acb91c40, lock PID9968/session42295. 건대2026 7·경희2026 7·가천2026 8: 실제 로컬358팩 SHA 일치 원문 3쪽 시각 대조(밑줄3/인쇄 선지7/기타 지문12). 독립 새 문장/유일정답·번역·근거·선지별 배제. 후보 532→554(526 dated/28 undated, 51 출처 범위), 건대86–92/경희96–102/가천91–98. 원문 및 공식정답 승격 없음, 319 공식정답 미확인·한양2024/25 원본 불일치 유지.
- V501 805/1395(+27)·V601 763/1654(+21)·APPENDIX001 758/800(변경 없음)·002 979/1439(+16), 후보 고유2966/4933(60.13%, 잔여1967), 신규64/64카드, 8898 고유 문장/대체문. 정확한 OEWN sense/POS·원뜻과 대체 표현별 비교/관사/구문 검토. 84 후보 중20 보류(신규18/기존2), 큐392 고유 미연결 linked0. APP1 기존42는 새 근거 없는 동일 검수 반복하지 않음. 이전1146 비교 설명 후보 별도 미완료.
- Candidate SHA feb2032ed876e1c4c49a817bfb1f612838645edffa2ea49ab357e64032ddb673, manifest b0c14b95ddf43a16635d6cf5e15c199bbf46bda5a916d57febbc8b5d89f808ee. preview exit0, 영향50PASS, ESLint0(기존5 warnings), security0. 전체 verify 첫 8개 데이터/출제 감사 PASS, 전체 타입 admission 물리3042MiB/commit18963MiB로 기준3072MiB 미달 exit75. 물리3140MiB로 개선 확인 후 1회 재시도, 8개 감사 PASS 후 타입 admission3013MiB/commit18980MiB로 exit75. 현재3060MiB; 추가 재시도·전체 회귀·새 Production·브라우저·공개 반영 미실행. 실제 운영은 L68(1d9583c / Pages7c84dc6) 그대로.
- 현 후보의 소유 데이터/테스트 4파일 SHA256은 A-latest.contextL69Blocked20261220. docs/WORKING_CONTEXT.md는 이 체크포인트 외 사용자 변경 없음; root dirty 제외. 다음에는 정확한 SHA 및 동일 후보를 확인해 물리/commit 각각 3072MiB 이상 지속 확보 시 verify→커밋→새 Production/감사/격리 실제 화면/구세션 복원/Pages. L69 배포 전 새 batch 작성 금지. 배포 후 study-06389/09174/final-word:850000798/850011003 이후. 원뜻/ID·정답 계약/학습 기록/원자료 불변. 실제 Safari/Samsung·음성·SSOT·학습 효과 NOT_VERIFIED, Cloudflare 보류.


### 2026-12-20 20:16:56 KST · A L68 DEPLOYED · 우선학교 독해 어휘 변형21 + 문맥 해설62

- 기준 c5a9d32 → source 1d9583c5bbd4159771293e3b630ea864195546c7 → Pages 7c84dc671dc6a0edcad42a508438f611acb91c40, Actions 50617992986 success. 건대·경희·가천2022 각7(실제 출처 3페이지, 선지5/기타지문16; 경희 antiquated/avaricious·가천 speculating on 밑줄 표현은 기존 출제 중복 제외), 독립 새 문장. 511→532(504 dated/28 undated), 51 출처 범위 동일, 채점 뒤 번역/근거/선지별 뜻·배제. 개인358팩·319 공식정답 미확인 유지.
- V501 778/1395, V601 742/1654, APPENDIX001 758/800, 002 963/1439. 전용 해설 2902/4933 고유 ID(58.83%, 잔여2031), 신규62/62카드, 8706 고유 문장/대체문. 보류22(신규21/기존1), 큐374 고유 미연결. APP1 남은42는 동일 근거의 반복 작업 제외. 원뜻·정답 계약/학습 기록 불변. 기존1146 비교 설명 후보 별도 미완료.
- 영향50PASS, 전체1045PASS/1SKIP(219.23s), ESLint0(기존5 warnings), security0, clean Production/감사 exit0, 494산출물/468동일, private image358 probe 불포함. 격리360px Chromium 51출처 범위·연도 이동·오답/복습/새로고침·private pack·21문항·62카드 PASS. 이전 V301 세션 복원390×844/800×1280 회전/1280×854 PASS, coldReady1945/1833/1924ms, reload1224/1641/1744ms, sampled JS heap138/138/139MiB. 공개9자산 byte 동일, 51출처·21문항·6카드 읽기전용 PASS. builtAt 2026-12-20T11:10:56.684Z, bundle24779277→24894851bytes(+115574), 원격 및 일반 release 일치.
- 다음 study-06352/09150/final-word:850000798/850010970 이후, 남은 시험 우선 신규 어휘 출처 범위 중복 제외. APP1 42 새 근거만 재검토. 한양2024/25 원본 불일치, 실제 Safari/Samsung·음성·SSOT·학습 효과 NOT_VERIFIED. Cloudflare 보류.


### 2026-12-20 · L68 영향·통합 검증 완료 / Production 대기

- 기준 c5a9d32467813c7e46e7e75b9168aee30b5aa4ac / Pages 7bf5577fba8e44254a592496c2a1d525894bc923, lock PID27916/session94815. 건대·경희·가천2022 각7: 실제 로컬358팩 SHA 일치 원문 3쪽 시각 대조(기타 지문 16개/인쇄 선지 5개; 경희 antiquated/avaricious·가천 speculating on 기존 출제와 중복이어서 재추가하지 않음). 새 문장/유일정답·번역·근거·선지별 배제, 511→532(504 dated/28 undated, 51 출처 범위), 건대79–85/경희89–95/가천84–90. 원문 및 공식정답 승격 없음, 319 공식정답 미확인·한양2024/25 원본 불일치 유지.
- V501 778/1395(+24)·V601 742/1654(+19)·APPENDIX001 758/800(변경 없음)·002 963/1439(+19), 고유2902/4933(58.83%, 잔여2031), 신규62/62카드, 8706 고유 문장/대체문. 정확한 OEWN sense/POS·원뜻과 대체 표현별 비교/관사/대체 구문 검토. 84 후보 중22 보류(신규21/기존1), 큐374(고유 미연결 linked0), APP1의 기존42는 새 근거 없는 동일 항목 재검수 안 함. 기존1146 비교 설명 후보 별도 미완료. 다음 study-06352/09150/final-word:850000798/850010970 이후.
- Candidate SHA 7de2621288c36d30f1ad6286e23622caa0db653b1c4f3798962d3e4b32765c78, manifest 0990b35253125d69726815cd0c829227afedd005a1c16e20fb56dcb30bdfa305. preview exit0, 영향50PASS, ESLint0(기존5 warnings), security0, 전체 verify-project1045PASS/1SKIP 219.23s(exit0). 다음 깨끗한 Production/감사/격리 실제 화면/구세션 복원/Pages 운영 확인. 기존 학습 ID·MASTER·저장키·원뜻·정답 불변. Physical Safari/Samsung·음성·SSOT·학습 효과 NOT_VERIFIED, Cloudflare 보류.


### 2026-12-20 19:12:19 KST · A L67 DEPLOYED · 우선학교 독해 어휘 변형18 + 문맥 해설65

- 기준 945ac1d → source c5a9d32467813c7e46e7e75b9168aee30b5aa4ac → Pages 7bf5577fba8e44254a592496c2a1d525894bc923, Actions 50611752441 success. 건대·경희·가천2022 각6(실제 출처 3페이지, 밑줄3/선지4/기타지문11), 독립 새 문장. 493→511(483 dated/28 undated), 51 출처 범위 동일, 채점 뒤 번역/근거/선지별 뜻·배제. 개인358팩·319 공식정답 미확인 유지. 가천 indefeasible 중복 추가 제외.
- V501 754/1395, V601 723/1654, APPENDIX001 758/800, 002 944/1439. 전용 해설 2840/4933 고유 ID(57.57%, 잔여2093), 신규65/66카드(공유1), 8520 고유 문장/대체문. APP1 43 보류 재확인, 공유 nostrum 재검수 연결, 남은42. 신규19 보류/큐353 고유 미연결. 원뜻·정답 계약/기록 불변. 기존 1146 비교 설명 후보 별도 미완료.
- 영향50PASS, 전체1045PASS/1SKIP(219.98s), ESLint0(기존5 warnings), security0, clean Production/감사 exit0, 494산출물/468동일, private image358 probe 불포함. 격리360px Chromium 51출처 범위·연도 이동·오답/복습/새로고침·private pack·18문항·66카드 PASS. 이전 V301 세션 복원390×844/800×1280 회전/1280×854 PASS, coldReady1845/1947/1835ms, reload1264/1239/1245ms, sampled JS heap138/138/138MiB. 공개9자산 byte 동일, 51출처·18문항·8카드 읽기전용 PASS. builtAt 2026-12-20T10:06:21.802Z, bundle24673032→24779277bytes(+106245), 원격 및 일반 release 일치.
- 다음 study-06316/09126/final-word:850000798/850010940 이후. APP1 남은42는 새 근거가 생긴 경우만 재검토. 한양2024/25 원본 불일치, 실제 Safari/Samsung·음성·SSOT·학습 효과 NOT_VERIFIED. Cloudflare 보류.


### 2026-12-20 · L67 영향·통합 검증 완료 / Production 대기

- 기준 945ac1db18fda848b89c90d62f4e7372a9de059a / Pages 804bcffac07c541564344968a91797d6efe75dc7, lock PID23152/session64839. 건대·경희·가천2022 각6: 실제 로컬358팩 SHA 일치 원문 3쪽 시각 대조(3개 밑줄 표현/4개 선지/11개 기타 지문), 새 문장과 유일정답, 번역/근거/각 선지의 개별 배제. 493→511(483 dated/28 undated, 51 출처 범위), 건대73–78/경희83–88/가천78–83. 원문 및 공식정답 승격 없음; 가천 indefeasible 기존 출제 확인으로 중복 추가 제외, 319 공식정답 미확인·한양2024/25 원본 불일치 유지.
- V501 754/1395(+26)·V601 723/1654(+18)·APPENDIX001 758/800(+1)·002 944/1439(+21). 고유2840/4933(57.57%, 잔여2093), 신규65/66카드(공유1 nostrum), 8520 고유 문장/대체문. 정확한 OEWN sense/POS·원뜻, 두 대체 표현 비교 및 구문 확인. 84 후보 중19 신규 보류(정확한 의미/품사·전문근거 부족 등), APP1 미연결43의 보류 근거 재확인 및 공유1 재검수 연결; APP1 남은42. L51–L67 보류 큐353(고유 미연결, linked0), 기존1146 비교 설명 후보 별도 미완료. 다음 study-06316/09126/final-word:850000798/850010940 이후; APP1은 새 근거 있는 항목만 진전.
- Candidate SHA dd44f9f04743a6599fadc0797f9d22ba216cbfd7a5f473073c0b2eb7693f9783, manifest b9eb911aacb818e3822a562a7695aa99be1f5aff9cd5587fbdfb2d3f65f82905. preview exit0, 영향50PASS, ESLint0(기존5 warnings), security0, 전체 verify-project1045PASS/1SKIP 219.98s(exit0). 다음 깨끗한 Production/감사/격리 실제 화면/구세션 복원/Pages 운영 확인. 기존 학습 ID·MASTER·저장키·원뜻·정답 불변. Physical Safari/Samsung·음성·SSOT·학습 효과 NOT_VERIFIED, Cloudflare 보류.


### 2026-12-20 18:13:11 KST · A L66 DEPLOYED · 우선학교 독해 어휘 변형16 + 문맥 해설76

- 기준 138b189 → source 945ac1db18fda848b89c90d62f4e7372a9de059a → Pages 804bcffac07c541564344968a91797d6efe75dc7, Actions 50606041506 success. 건대2023 6·경희5·가천5(실제 출처 4페이지, 밑줄3/선지2/기타지문11), 독립 새 문장. 477→493(465 dated/28 undated), 51 출처 범위 동일, 정답 위치 다양화, 채점 뒤 번역/근거/선지별 뜻·배제. 개인358팩·319 공식정답 미확인 유지.
- V501 728/1395, V601 705/1654, APPENDIX001 757/800, 002 923/1439. 전용 해설 2775/4933 고유 ID(56.25%, 잔여2158), 신규76/80카드(공유4), 8325 고유 문장/대체문. 기존 보류9 재검수 연결, 보류32(신규17/기존15), 미연결335. APP1 남은43, 원뜻·정답/기록 계약 불변. 기존 비교 설명 후보 별도 미완료.
- 영향50PASS, 전체1045PASS/1SKIP(216.76s), ESLint0(기존5 warnings), security0, clean Production/감사 exit0, 494산출물/468동일, private image358 probe 불포함. 격리360px Chromium 51출처 범위·연도 이동·오답/복습/새로고침·private pack·16문항·80카드 PASS. 이전 V301 세션 복원390×844/800×1280 회전/1280×854 PASS, coldReady1959/1802/1810ms, reload1218/1229/1311ms, sampled JS heap138/138/138MiB. 공개9자산 byte 동일, 51출처·16문항·14카드 읽기전용 PASS. builtAt 2026-12-20T09:07:06.894Z, bundle24552716→24673032bytes(+120316), 원격 및 일반 release 일치.
- 다음 study-06280/09102/final-word:850000798/850010909 이후. APP1 마지막 확인 후 앞부분 미연결에서 이전 보류 사유에 새 근거가 생긴 것만 재검토. 한양2024/25 원본 불일치, 실제 Safari/Samsung·음성·SSOT·학습 효과 NOT_VERIFIED. Cloudflare 보류.

### 2026-12-20 · L66 영향·통합 검증 완료 / Production 대기

- 기준 138b189a1454e96dc2d95012b74fb41b67954214 / Pages 58e830e6cd7947e5e52745d89864a80aaaedbd74, lock PID31632/session10680. 건대2023 6·경희2023 5·가천2023 5: 실제 로컬358팩의 SHA와 원문 4페이지 인쇄 표현 확인(밑줄3/선지2/기타지문11), 독립 새 문장·정답·영한 번역/결정 근거/선지별 개별 배제. 477→493(465 dated/28 undated, 51 선택 범위), 건대67–72/경희78–82/가천73–77. 정답 위치 불규칙, 원문/공식정답 승격 없음, 개인358팩·319 공식정답 미확인, 한양2024/25 원본 불일치 보류.
- V501 728/1395(+25)·V601 705/1654(+21)·APPENDIX001 757/800(+9)·002 923/1439(+25), 고유2775/4933(56.25%, 잔여2158), 신규76/80카드(공유4), 8325 고유 문장/대체문. 정확한 원뜻·OEWN sense/POS·모든 대체 표현 비교/관사·구문 확인. 기존 보류9 재검수 연결, 108 후보 중32 고유 보류(신규17/기존15), 보류 큐335(미연결 linked0). APP1 43 미연결; 798까지 순차 검토 도달, 끝 확인 후 보류와 앞부분 미연결을 증거별로 분리하고 동일 근거 실패 자동 반복 금지. 기존 1146 비교 설명 후보 별도 미완료. 다음 study-06280/09102/final-word:850000798/850010909 이후.
- Candidate SHA 9366d0e8d656da37afa8dc58c3fbc32169d94ac03f8ccba2bdf984e811d0c83d, manifest e7890d1ce304c0606325ff5221e4107ec8fe0248fde89d1c0d6a2bdfbf79fee8. preview exit0, 영향50PASS, ESLint0(기존5 warnings), security0, 전체 verify-project1045PASS/1SKIP 216.76s(exit0). 다음 clean Production/감사/격리 실제 화면/구세션 복원/Pages 운영 확인. 기존 학습 ID·MASTER·저장키·원뜻·정답 불변. Physical Safari/Samsung·음성·SSOT·학습 효과 NOT_VERIFIED, Cloudflare 보류.

### 2026-12-20 17:15:42 KST · A L65 DEPLOYED · 우선학교 독해 어휘 변형15 + 문맥 해설79

- 기준 1c4c423 → source 138b189a1454e96dc2d95012b74fb41b67954214 → Pages 58e830e6cd7947e5e52745d89864a80aaaedbd74, Actions 50600588759 success. 건대·경희·가천 2024 각5(3페이지 실제 출처; 밑줄4/선지4/기타지문7) 독립 새 어휘 변형. 462→477(449 dated/28 undated), 51 선택 범위 유지, 정답 위치 불규칙, 채점 후 번역/근거/선지별 뜻과 배제. 개인358팩·319 공식정답 미확인 불변.
- V501 703/1395, V601 684/1654, APPENDIX001 748/800, 002 898/1439. 전용 해설 2699/4933 고유 ID(54.71%, 잔여2234), 신규79/93카드(공유14), 8097 고유 문장/대체문. 보류23(신규20/기존3), 현행 미연결327, APP1 남은52. 원뜻·정답 계약/학습키 보존. 기존 1146 비교 설명 후보는 별도 미완료.
- 영향50PASS, 전체1045PASS/1SKIP(218.40s), ESLint0(기존5 warnings), security0, clean Production/감사 exit0, 494산출물/468동일, private image358 probe 불포함. 격리360px Chromium 51출처 범위·연도 이동·오답/복습/새로고침·private pack·15문항·93카드 PASS. 이전 V301 세션 복원390×844/800×1280 회전/1280×854 PASS, coldReady1974/1795/1793ms, reload1206/1213/1314ms, sampled JS heap127/138/137MiB. 공개9자산 byte 동일, 51출처·15문항·34카드 읽기전용 PASS. builtAt 2026-12-20T08:08:52.811Z, bundle24433772→24552716bytes(+118944), 원격/일반 release 일치.
- 다음 study-06244/09078/final-word:850000563/850010882 이후. APP1 52 미연결, 한양2024/25 원본 불일치, 실제 Safari/Samsung·음성·SSOT·학습 효과 NOT_VERIFIED, Cloudflare 보류.

### 2026-12-20 · L65 영향·통합 검증 완료 / Production 대기

- 기준 1c4c423a856307dd08b50e8684609b89cd5ef9c7 / Pages 44a1046e57adf4cf28ab4152e487c31aabb044a0, lock PID35084/session34378. 건대·경희·가천2024 각5: 실제 로컬 358팩 sourceSha256과 원문 3페이지 인쇄 표현 대조(밑줄4/선지4/기타지문7), 새 문장·정답·영한 번역/결정 근거/선지별 배제. 건대2024 파일은 5쪽이라 최초 p6 조회 exit1, 페이지 수 확인 명령 __file__ 누락 exit1 수정 후 p4·경희p6·가천p9 대조 성공. 정답 위치 불규칙 배치, 기존462→477(449 dated/28 undated, 51 선택 범위), 건대62–66/경희73–77/가천68–72. 원문 및 공식정답 승격 없음, 개인358팩·319 공식정답 미확인, 한양2024/25 원본 불일치 보류.
- V501 703/1395(+28)·V601 684/1654(+20)·APPENDIX001 748/800(+17)·002 898/1439(+28), 고유2699/4933(54.71%, 잔여2234), 신규79/93카드(공유14), 8097 고유 문장/대체문. 정확한 OEWN sense/POS·원뜻 및 문맥별 표현 차이/관사/대체 구문 확인. 108 후보 중23 고유 보류(신규20/기존3), 보류큐327(미연결 고유, linked0), APP1 남은52. 이전 비교 누락 후보 별도 유지; 다음 study-06244/09078/final-word:850000563/850010882 이후.
- Candidate SHA dd8267eaa6c22cbb1b5576f371a2cc9b8db2c2a5f225c70ab91e57020c99feec, manifest 29db91706304badcc6636e0218f226c3a1bb5005bcf6f9bfe17c0f5348fad476. preview exit0, 영향50PASS, ESLint0(기존5 warnings), security0, 전체 verify-project1045PASS/1SKIP 218.40s(exit0). 다음 clean Production/감사/격리 실제 화면/구세션 복원/Pages 운영 확인. 기존 학습 ID·MASTER·저장키·원뜻·정답 불변. Physical Safari/Samsung·음성·SSOT·학습 효과 NOT_VERIFIED, Cloudflare 보류.

### 2026-12-20 16:08:27 KST · A L64 DEPLOYED · 우선학교 독해 어휘 변형15 + 문맥 해설75

- 기준 f580db3 → source 1c4c423a856307dd08b50e8684609b89cd5ef9c7 → Pages 44a1046e57adf4cf28ab4152e487c31aabb044a0, Actions 50594657260 success. 건대·경희·가천 2025 각5(실제 출처 3페이지; 인쇄 밑줄3/선지4/기타지문8) 독립 새 어휘 변형. 기존447→462(434 dated/28 undated), 51 선택 범위 유지. 채점 뒤 번역/근거/각 선지 뜻 및 개별 배제. 개인358팩·319 공식정답 미확인 불변.
- V501 675/1395, V601 664/1654, APPENDIX001 731/800, 002 870/1439. 전용 해설 2620/4933 고유 ID(53.11%, 잔여2313), 신규75/83카드(공유8), 7860 고유 문장/대체문. 기존 보류3개 재검수 연결, 현행307 미연결 보류, APP1 남은69. 관사·대체 구문 재검토 및 대체 표현별 설명 확인. 1146 기존 비교 설명 미언급 후보는 별도 미완료.
- 영향50PASS, 전체1045PASS/1SKIP(216.51s), ESLint0(기존5 warnings), security0, clean Production/감사 exit0, 494산출물/468동일, private image358 probe 불포함. 격리360px Chromium 51출처 범위·연도 이동·오답/복습/새로고침·private pack·15문항·83카드 PASS. 이전 V301 세션 복원390×844/800×1280 회전/1280×854 PASS, coldReady2044/1864/1877ms, reload1249/1212/1254ms, sampled JS heap137/138/138MiB. 공개9자산 byte 동일, 51출처·15문항·21카드 읽기전용 PASS. builtAt 2026-12-20T07:02:14.847Z, bundle24324988→24433772bytes(+108784), 원격/일반 release 재확인.
- 다음 study-06208/09054/final-word:850000499/850010855 이후. 동일 입력 재처리·정답 위치 규칙적 배치 지양. APP1 69 미연결 및 기존 비교 설명 후보는 별도 증거 대조. 한양2024/25 원문 불일치, 실제 Safari/Samsung·음성·SSOT·학습 효과 NOT_VERIFIED, Cloudflare 보류.

### 2026-12-20 · L64 영향·통합 검증 완료 / Production 대기

- 기준 f580db3a10663e792a483c271c3aa37df9d3ce34 / Pages 1fadfe8fdaa7e139f553a2b1cab8622310de7681, lock PID19312/session34176. 건대2025 5·경희2025 5·가천2025 5: 기존 로컬 358팩의 3개 원문 페이지 SHA 및 실제 인쇄 표현 대조(밑줄3/선지4/기타지문8), 독립 새 문장·정답·번역·결정 근거·개별 배제. 기존447개 그대로 → 462(434 dated/28 undated, 51 선택 범위), 건대57–61/경희68–72/가천63–67. 원문 및 공식정답 승격 없음, 개인358팩·319 정답 미확인, 한양2024/25 원본 불일치 보류.
- V501 675/1395(+24)·V601 664/1654(+22)·APPENDIX001 731/800(+12)·002 870/1439(+25), 고유2620/4933(53.11%, 잔여2313), 신규75/83카드(공유8), 7860 고유 문장/대체문. L64 초안의 관사·자연스러운 대체 구문을 재검토 수정, 모든 대체 표현별 뜻·판별 차이와 OEWN exact sense/POS 확인. 108 후보 중29 고유 보류(신규27/기존2), 이전 보류3개 검수 연결→보류큐307(미연결 고유, 검증 0 linked). APP1 69 카드 남음. 별도 기존 why 1146개 비교 누락 선별은 미완료 유지. 다음 study-06208/09054/final-word:850000499/850010855 이후.
- Candidate SHA 62baccdcc32a5bf1c5e1fb5823fd657bde8eda9b004224096f6142e98f175a14, manifest eb36f4023984ddc7d24a513f9199b58bdf9c4de2fdc24e9246b528dfcbf05e96. preview exit0, 영향50PASS, ESLint0(기존5 warnings), security0, verify-project 전체1045PASS/1SKIP 216.51s exit0. 새 Production/감사/격리 실제 화면/기존 V301 세션 복원/Pages 공개 확인 대기. 기존 학습 ID·MASTER·저장키·원뜻·공식정답 불변. 실제 Safari/Samsung·SSOT·음성·효과 NOT_VERIFIED; Cloudflare 보류.

### 2026-12-20 · A L64 진행 감사 — 운영 L63 재확인 / 내용 초안 보존

- 현재 통합 HEAD/원격 stable/공개 release source f580db3a10663e792a483c271c3aa37df9d3ce34 및 Pages 1fadfe8fdaa7e139f553a2b1cab8622310de7681 일치, sourceDirty=false. 기존 루트 d98d4dc dirty 제외. 최신 L63 기존 검증 1045 PASS/1SKIP/Actions 50583972877 success는 같은 SHA 범위에서 재사용. 이번 감사 신규 회귀·빌드·배포 없음.
- 447 고유 학교 문항, 419 출처연도/28 미표기, 정답·해설·선지 구조 및 표시 불일치0. 2545/4933 전용 해설(51.59%; 잔여2388), 283 미연결 보류. **기존 해설 1146개에서 두 대체 표현 중 하나 이상 why에 직접 미언급(기계 선별), 실제 abate/about-face/tack/acting 표본에서 대체 표현별 설명 누락 확인.** 채운 수와 의미·해설 품질 완료는 구분. 새 내용뿐 아니라 기존 설명의 질을 보완할 우선 검토 대상으로 남김.
- 작업 방식: 공통 조정기 재사용·연도 필터 운영 확인은 개선. *web 출력52개 6,128,530,800 bytes(5.71GiB), 번들 L57 23,710,036→L63 24,324,988 bytes. 기존 산출물 보존; 동일 입력 불필요 재검사 방지, 관련 콘텐츠 묶음으로 필수 게이트. 실제 Safari/Samsung·음성 청취·SSOT/효과 미검증. GP001–004 운영, 005–120 미완료. 이전 누적표 C16/P16/U16/D16·FT-MULTI는 후속 운영 증거 연결, 미검증 경계 유지.
- L64 검증 전 초안75/108 후보와 3개 원문 리드, output/dec20-L64-prepared-review.json SHA256 C7011BA2A94B6044BC63F961A3C8D0F175D364801298BB981E5F5095C34EE19E. 소스에 합치지 않고 다음 이어서 검수; 기존 진행 포인터 및 보류 유지. 전용 감사 보고서 2026-12-20-A-workflow-audit-L63.md. lock 35212/session25097. Cloudflare 보류.

### 2026-12-20 14:05:36 KST · A L63 DEPLOYED · 우선학교 독해 어휘 변형14 + 문맥 해설80

- 기준 7da024d → source f580db3a10663e792a483c271c3aa37df9d3ce34 → Pages 1fadfe8fdaa7e139f553a2b1cab8622310de7681, Actions 50583972877 success. 건대5·경희5·가천4(2026 실제 출처 3페이지, 인쇄 밑줄8/선지1/기타지문5) 독립 새 어휘 문항. 기존433→447(419 dated/28 undated), 51 선택 범위 동일. ID·정답·저장키 보존, 채점 뒤 번역/결정 근거/모든 선지 뜻과 개별 배제. 개인358팩·319 공식정답 미확인 유지, 원문 공개 없음.
- V501 651/1395, V601 642/1654, APPENDIX001 719/800, 002 845/1439. 전용 해설2545/4933 고유 ID(51.59%, 잔여2388), 신규80/88카드(공유8), 7635 고유 문장/대체문. APP1 앞부분 미연결 재검토15 + 공유6 연결, 남은81 카드. 검토 보류28(신규27/기존1), 현행 L51~63 보류283. 범위/원뜻/정답 계약 보존.
- 영향50PASS, 전체1045PASS/1SKIP(215.80s), ESLint0(기존5 warnings), security0, clean Production/감사 exit0, 494산출물/468동일, private image358 probe 불포함. 격리360px Chromium 51출처 범위·연도 이동·오답/새로고침/직접 복습·기존 private pack, 새14 문항 채점·해설·88 카드 PASS. 이전 V301 세션 갱신 복원390×844/800×1280 회전/1280×854 PASS: coldReady1755/1875/1893ms, sampled JS heap126/137/137MiB. 공개9자산 byte 동일, 51출처·14문항·21카드 읽기전용 PASS. builtAt 2026-12-20T04:59:23.748Z, 번들24207883→24324988bytes(+117105), 원격/일반 release 재확인.
- 다음: study-06172/09030/final-word:850000355/850010831 이후 검수. APP1의 미연결81 재검토 지속. 한양2024/25 원본 불일치, 실제 Safari/Samsung/SSOT/효과 NOT_VERIFIED, Cloudflare 보류.

### 2026-12-20 · L63 영향·통합 검증 완료 / Production 대기

- 기준 7da024dd78e0f5aea801b8baf171e1e816ecb9f8 / Pages ca88e96a993c6f0609a8b9b76b7021afea96d426, lock PID21076/session58795. 건대2026 5·경희대2026 5·가천대2026 4: 3개 실제 원문 페이지 sourceSha256 기존 로컬358팩 일치, 인쇄 표현 대조(밑줄8/선지1/기타지문5). 영어 새 문장·선지, 채점 뒤 번역/근거/개별 배제. 기존433개 보존 → 447(419 dated/28 undated, 51범위), 건대52–56/경희63–67/가천59–62. 원본/공식정답 승격 없음, 개인 원문·319 공식정답 미확인 보존, 한양2024/25 SHA 불일치 보류.
- V501 651/1395(+31)·V601 642/1654(+18)·APPENDIX001 719/800(+21)·002 845/1439(+18), 전용 해설 고유2545/4933(51.59%, 잔여2388), 신규80/88카드(공유8), 7635 고유 문장/대체문. APP1 첫 24개 미연결 후보 재대조로15 검수 승격 및 공유6 연결; 남은81 카드. 검토28 보류(신규 고유27, 기존1), L51–63 미연결 보류283. 다음 study-06172/09030/final-word:850000355/850010831 이후; 동일 근거 실패는 보류 지속.
- Candidate SHA c70fe5136d0fed3dc076c43b7ce818f42cefdb168dde8660d2ab8bb6d6e29031, manifest 6b6faf2884fdff8fc361ff21d830c17880655af18ab9c4bb86daff597bb6cda6. preview exit0, 영향50PASS, ESLint0(기존5 warnings), security0, 전체1045PASS/1SKIP 215.80s exit0. 다음 clean source commit → 새 Production/audit → 51범위·14문항·88카드·기존 세션 복원·공개 배포 및 확인. SSOT/실기기/학습 효과 미검증, Cloudflare 보류.

### 2026-12-20 13:05:57 KST · A L62 DEPLOYED · 우선학교 독해 어휘 변형13 + 문맥 해설73

- 기준 17dfb6c → source 7da024dd78e0f5aea801b8baf171e1e816ecb9f8 → Pages ca88e96a993c6f0609a8b9b76b7021afea96d426, Actions 50578829329 success. 건대5·경희4·가천4(2026 실제 출처 3페이지, 인쇄 밑줄8/선지1/기타지문4) 독립 새 어휘 문항. 기존420→433(405 dated/28 undated), 51 선택 범위 동일. ID·정답·저장키 보존, 채점 뒤 번역/결정 근거/모든 선지 뜻과 개별 배제. 개인358팩·319 공식정답 미확인 유지, 원문 공개 없음.
- V501 620/1395, V601 624/1654, APPENDIX001 698/800, 002 827/1439. 전용 해설2465/4933 고유 ID(49.97%, 잔여2468), 신규73/87카드(공유14), 7395 고유 문장/대체문. 새 보류22, 현행 L51~62 보류256. APP001 순차 끝 850000800 도달, 미연결102 별도 검토 필요.
- 영향50PASS, 전체1045PASS/1SKIP(215.32s), ESLint0(기존5 warnings), security0, clean Production/감사 exit0, 494산출물/468동일, private image358 probe 불포함. 격리 360px Chromium 51출처 범위·연도 이동·오답/새로고침/직접 복습·기존 private pack 및 새13 채점·해설/87 카드 PASS. 이전 V301 세션 갱신 복원390×844/800×1280 회전/1280×854 PASS: coldReady2014/1866/1812ms, sampled JS heap138/137/137MiB. 공개9자산 byte 동일, 51출처·13문항·34카드 읽기전용 PASS. builtAt 2026-12-20T03:59:34.866Z, 번들24105416→24207883bytes(+102467), 원격/일반 release 재확인.
- 다음: study-06136/09006/APP1 START/final-word:850010807 이후 검수. APP1의 남은102는 근거 보류 목록과 대조, 동일 근거 실패 자동 승격 금지. 한양2024/25 원본 불일치, 실제 Safari/Samsung/SSOT/효과 NOT_VERIFIED, Cloudflare 보류.

### 2026-12-20 · L62 영향·통합 검증 완료 / Production 대기

- 기준 17dfb6cb483ee3a727fe14f0cee5c5b1b8cfa997 / Pages 7fdee5dcb6c5ae108aac57b63c8b87e57dfd9bc7, lock PID26336/session66981. 건대2026 5·경희대2026 4·가천대2026 4: 3개 원문 페이지와 로컬 358팩 sourceSha256 일치 및 실제 인쇄 표현 확인(밑줄8/선지1/기타지문4). 새 영어 문맥으로 단어 선택·채점 후 번역/근거/각 선지 뜻과 개별 배제 제공. 기존420개 · set/hash/문항/정답/저장키 보존 → 433(405 dated/28 undated, 51 범위), 건대47–51/경희59–62/가천55–58. 원기출 정답으로 승격하지 않음. 개인 원문·319 공식정답 미확인 보존; 한양2024/25 SHA 불일치 보류.
- V501 620/1395(+23)·V601 624/1654(+21)·APPENDIX001 698/800(+17)·002 827/1439(+26), 전용 해설 고유2465/4933(49.97%, 잔여2468), 신규73/87카드(공유14), 고유7395 문장/대체문. 22 보류; L51–62 미연결 보류256. APPENDIX001 끝 850000800까지 순차검토 도달, 미연결102는 앞선 보류 및 누락 재검토 필요. 다음 study-06136/09006/APP1 START/final-word:850010807 이후, 동일 보류 이유의 후보 반복 승격 금지. 기존 문맥 조회 helper START 명시적 재시작 지원(ignored 작업용).
- Candidate SHA 1d863b926a621ad5f19c12908fcdc00eb282775e204b3f2ea2a9c1e7656f4694, manifest 6ed1854a59e9f393b0b52adabf0f0227e72677033eccb11f2fb06494e8344fe2. preview exit0, 영향50PASS, ESLint0(기존5 warnings), security0, 전체1045PASS/1SKIP 215.32s exit0, verify admission RAM4789/commit19973 MiB. 변경 범위 두 데이터, 정확한 수 회귀 두 테스트, 상태 문서만. 다음 clean source commit → 새 Production/audit → 51범위·13문항·87카드·기존 세션 복원·공개 배포 및 확인. SSOT/실기기/학습 효과 미검증, Cloudflare 보류.

### 2026-12-20 12:10:46 KST · A L61 DEPLOYED · 우선학교 독해 어휘 변형 9 + 문맥 해설82

- 기준 ba3c800f3 → source 17dfb6cb483ee3a727fe14f0cee5c5b1b8cfa997 → Pages 7fdee5dcb6c5ae108aac57b63c8b87e57dfd9bc7, Actions 50574015839 success. 기존 학교별 411문항 보존 + 건대4/경희2/가천3(2026 실제 출처·새 문장, 인쇄 선지 1개 포함), 총420(392 dated/28 undated; 51 선택 범위). 기존 ID·정답·저장키 그대로. 영어 선택 → 채점 뒤 한글 번역, 근거, 각 선지 뜻·개별 배제. 비공개 358팩 및 공식정답 미확인319 유지, 원문 공개 안 함.
- V501 597/1395, V601 603/1654, APPENDIX001 681/800, 002 801/1439. 해설 2392/4933 고유 ID(48.49%, 잔여2541), 신규82/100 연결(공유18), 7176 고유 문장/대체문. 새 보류26, 현행 L51~61 보류234. 원뜻·순서·출제 의미 계약 변경 없음.
- 영향50 PASS, 전체1045 PASS/1SKIP(217.71s), ESLint0(기존5 warnings), security0, clean Production/감사 exit0, 494 산출물·468 동일, 비공개 이미지358 probe 불포함. 로컬 360px Chromium 51 출처 범위·연도 이동·오답/새로고침/직접 복습·기존 private pack, 새9 전부 채점/해설·100 해설 카드 PASS. 이전 V301 세션 갱신 복원390×844/800×1280 회전/1280×854: coldReady1837/1917/1821ms, sampled JS heap136/137/137MiB. 공개9자산 byte 일치, 51출처·9문항·41카드 읽기 전용 PASS. Release builtAt 2026-12-20T03:03:50.974Z, bundle 24005040→24105416bytes(+100376), remote stable/Pages/plain release 재확인.
- 다음: study-06100/08982/final-word:850000789/850010783 이후 검수 계속. 한양2024/25 원본 불일치 보류, 실제 Safari/Samsung/SSOT/학습 효과 NOT_VERIFIED, Cloudflare 보류.

### 2026-12-20 · L61 영향·통합 검증 완료 / Production 대기

- 기준 ba3c800f43bb97dfe6309670d460f56dca0f0179 / Pages 65b998225b2cbfee74566a421db28c861a1b74c4, lock PID22256/session6981. 건국대2026 독해 어휘 변형4, 경희대2026 2, 가천대2026 3(인쇄 선지 기반 1 포함): 개인 원문 3페이지의 실제 표기 및 sourceSha256을 기존 로컬 358 pack과 대조하고 별도 영어 문장·단어 선택지·번역·결정 근거·오답별 이유 신규 작성. 기존411개·set/hash/문항 ID/정답/저장키 보존 → 420개(392 출처연도 및 28 미표기, 51 범위 동일), 새 문항 번호 건대43–46/경희57–58/가천52–54. 원기출 정답으로 승격 없음. 한양2024/25 원본 불일치·미검증319개 유지, 비공개 원문은 로컬에만.
- V501 597/1395(+22)·V601 603/1654(+19)·APPENDIX001 681/800(+26)·002 801/1439(+33). 전용 문맥 해설 2392/4933 고유 ID(+82, 48.49%), 잔여2541. 신규100 카드(공유18), 고유7176 명시 문장/대체문. 26개 보류; L51–61 미연결 보류234 별도 큐. 기존 교재·뜻·정답·발음·학습 기록 수정 없음.
- Candidate SHA 11d123f4e172bd8dbcdef2452b488a71e2b2a8996aa744b1b784d580dd202f3f, manifest bd1ecdb2e36ee37c991e7af507fd82e0686b28bc6763f772bff45bb77576901c. preview exit0 twice(원문 출처 역할만 명확화), 영향50 PASS, ESLint0(기존5 warning), security0, verify-project exit0(1045 PASS/1SKIP, 217.71s, RAM4913/commit20089MiB admission). 변경 범위 data/context-swaps.json, data/school-vocabulary.json, 관련 기존 정확한 수 회귀 2파일, 상태 문서. 기존 content-school-qa의 출처 연도 gate를 기존 기능 변경 없이 새 콘텐츠에도 재사용. 다음 clean source commit → 새 Production → 51범위·9문항·100카드·복원·공개 확인. SSOT/실기기/학습 효과 미검증, Cloudflare 보류.

### 2026-12-20 11:07:49 KST · A L60 DEPLOYED · 학교별 출처 연도 직접 선택 + 71 전용 해설

- 50cb0f3 → ba3c800f43bb97dfe6309670d460f56dca0f0179 → Pages 65b998225b2cbfee74566a421db28c861a1b74c4, Actions 50568475632 success. 학교별 직접 진입의 411개 자체 문항 그대로(383 출처연도 표기·28미표기)이며 기존 2027 대비 set/hash/number/정답/저장키를 바꾸지 않은 51개 실제 출처 연도/미표기 범위 표시 필터. 범위별 첫 미풀이·풀이 수·다시 볼 목록만 달라짐. 저장 시 기존 전체 set identity 유지. 별도 업로드/파일 선택 없이 바로 풀이; 기존 private pack actual year 및 직접 오답 target 보존. 개인358원본·319 공식정답 미확인 그대로, 새 학교 문항0.
- V501 575/1395·V601 584/1654·APPENDIX001 655/800·002 768/1439, 전용 문맥 해설 2310/4933 고유 ID(46.83%), 잔여2623. 71 exact sense/POS 검수 원뜻 및 독립 정의·직역·의역·예문·문맥 대체문/판별 근거 추가, 새87 카드(공유16), 총6930 고유 문장/대체문. 신규37 보류, L51~60 미연결 보류208 별도 큐.
- 영향50 PASS, 전체1045 PASS/1SKIP(new 2), ESLint0(기존5 warning), security0, 새 clean Production/감사 exit0(494파일/468 동일), private358 이미지 비공개 probe. 격리 Chromium 360px all51 출처 범위 선택·정확한 문항수 및 첫/다음 문제, 연도 전환·새로고침·해당 범위 오답 복원/직접 복습·기존 팩 자동 연결 PASS; 87 해설 카드 정의/직역/의역/대체문·해석/가림 PASS. 이전 V301 20문제 복원390×844/800×1280 회전/1280×854 PASS, coldReady1917/1862/1840ms, sampled heap126/138/134MiB. 공개9자산 byte 동일, 51출처 범위 읽기전용·38카드 샘플, builtAt 2026-12-20T02:01:20.356Z, 번들23931226→24005040bytes(+73814).
- 다음: source-year 재작업 금지, 실제 출처 범위 입력 변경 시 새 기대 count 및 동일 검증 재사용; study-06064/08958/final-word:850000765/850010759 이후 문맥 및 판별력 높은 원문 어휘 변형 계속, 한양2024/25 원본 불일치 보류. 실제 Safari/Samsung·SSOT·학습 효과 NOT_VERIFIED, Cloudflare 보류.

### 2026-12-20 · L60 출처 연도 직접 선택 + 3범위 해설 후보

- 기준 50cb0f3 / Pages 3a73930, 잠금 PID2072/session73769. 기존 411개 공개 자체 문항의 학교별 출처 연도를 실제 origin 라벨에서만 분리(383연도표기·28미표기, 51개 학교/연도 범위). 공개 canonical set.year=2027/문항번호/hash/정답/기존 저장 identity 불변. ExamQuestions에서 범위 내 표시/풀이 수/다시 볼 목록만 필터링; 선택 변경 시 기존 기록 기반 첫 미풀이 위치, direct review 목표 및 비공개 팩의 actual set.year 선택/기존 원문 이미지/비공개 정답 보존. 연도 없는 예상 문항 별도(공통 예상은 가짜 날짜 없음). 새 학교 문항 없음: 전체411개 byte/data 동일, 개인358 원본 및 319 공식정답 미확인 유지. 파일 불러오기 강요 없이 공개 학교/출처 연도 직접 풀이 의도.
- 문맥 V501 575/1395(+21)·V601 584/1654(+11)·APPENDIX001 655/800(+27)·002 768/1439(+28). 고유2310/4933(+71), 잔여2623, 6930 고유 문장/대체문, 새87 연결(공유16). 108 후보 중37 보류(9 exact 미발견, 8 전문/의료 정의 추가 검증, 20 뜻·대체 정밀성), L51~60 보류 고유 미연결208 별도 큐. 원뜻/출제 정답/ID 변경 없음.
- Candidate SHA 63330622aee29b61849cc184e1c3c66460763b9c0c73af3ec57568878d48d233 / manifest e87c9591c8575afc6409afb96a086a79ce9724e4fa5147f1f2bebe10537e9cd6. 기존 preview append-only/data equality exit0, 영향50 PASS(신규 출처 파티션 및 기존 identity/기록 회귀2), ESLint exit0(기존 warning5), security 0, 전체1045 PASS/1SKIP(216.10s) exit0. 기존 content-pages helper는 manifest flag에만 대응하는 정확한 허용 파일 블랍 검사와 source-year 브라우저 인수 검증으로 확장, 릴리스 포크 없음. 다음 새 clean Production·감사, 51범위 직접 풀이/필터 기록 복원·private팩/기존 직접 복습·87카드/V301 복원→공개 확인. 실제 Safari/Samsung·SSOT·학습 효과 NOT_VERIFIED, Cloudflare 보류.

### 2026-12-20 10:02:21 KST · A L59 DEPLOYED · 20 독해 어휘 변형 + 80 전용 해설

- 07fa309 → 50cb0f35472b5d4034b7297b80f44eca04bca43b → Pages 3a739301441ca9bd0af360b621ee7d17ff37a3c2, Actions 50562482598 success. 2026 건국6·경희10·가천4, 원자료 4페이지 해시·시각 대조 및 해당 표현 기반 독립 문장, 영어 선지와 개별 해설. 정확한 짧은 원문 근거/페이지/인쇄 역할은 로컬 manifest에만 보관. 한양2024/25 hash mismatch 보류, 실제 기출 답안 미승격. 13교 및 공통 총411문항, 기존391·개인358원본·319 공식정답 미확인 및 ID/저장키/기록 보존.
- 전용 문맥 해설 2239/4933 고유 ID(45.39%)·미연결2694. V501 554/1395·V601 573/1654·APPENDIX001 628/800·002 740/1439, 신규96 카드(공유16), 80 exact sense/POS·교재 원뜻·독립 정의/직역/의역/예문·대체 표현·차이. 28 보류, L51~59 현행 미연결 보류큐171.
- 영향11 PASS, ESLint0(기존경고5), 보안0, 전체1043 PASS/1SKIP, 새 clean Production/감사 exit0(494파일/468 동일), private358 이미지 비공개 probe. 격리 Chromium 360px 새20문항 전체 채점·개별 정오 이유/저장 복원/오답 복습·팩 자동 연결 및 96카드 정의·대체문/해석/가림 PASS. V301 이전20문제 복원 390×844/800×1280 회전/1280×854 PASS, coldReady2024/1920/1838ms, sampled heap129/137/137MiB; 공개9자산 byte 동일 및 20문항 읽기전용/38카드 샘플. builtAt 2026-12-20T00:55:59.190Z, 번들23819752→23931226bytes(+111474). 공통 helper 재사용, 새 helper 복제 없이 동작.
- 다음: 사용자 요구된 출처 연도 직접 선택을 기존 2027 세트/ID/정답/저장 identity 불변인 표시 필터로 분리해 실제 연도/직접 복습 검증(Private 팩의 set.year 선택 기존 유지). 별도 게이트 필수. 문맥 계속 study-06028/08934/final-word:850000741/850010735 이후, 보류큐와 원본 보존. 실제 Safari/Samsung·SSOT·효과 NOT_VERIFIED, Cloudflare 보류.

### 2026-12-20 · L59 reading vocabulary + 3범위 해설 후보

- 기준 07fa309 / Pages 610e476, 잠금 PID4520/session34913. 건국2026 6쪽·경희2026 8/9쪽·가천2026 10쪽, 원본 해시 4페이지 및 시각 대조. 실제 지문/인쇄 선택지의 표현으로 자기 제작 영어 문장·새 밑줄·선지·해설 20개(건국6·경희10·가천4); 독해 유형 자체가 아니라 어휘 문제만. 개별 원문 짧은 근거/인쇄 역할/페이지는 로컬 manifest에만, 원문 답안 미승격(특히 unsubstantiated는 인쇄 대안). 이전391→411개 고유 문장, 개인358 원본·319 공식정답 미확인 보존. 한양2024/25 로컬 PDF checksum 불일치 보류, 기존 자료·정답 수정 없음.
- V501 554/1395(+25)·V601 573/1654(+15)·APPENDIX001 628/800(+28)·002 740/1439(+28). 고유2239/4933(+80), 잔여2694, 6717 서로 다른 문장/대체문, 새96 연결(공유16). 108 후보 중28 보류(8 exact 미발견, 7 의료정의 추가 검증, 13 의미/POS/대체 정밀성); L51~59 보류 고유 미연결171 현재 큐. 정확 OEWN sense/POS, 교재 원뜻, 독립 영영 정의·직역·자연스러운 의역, 예문·대체문 및 문맥 차이 검수. 기존 출제용 정답과 기록/ID 불변.
- Candidate SHA aabbd51d18801f22132296a49ee5e5fcb27db224add70d28e3fb2d11937f7c59 / manifest b1abb506f9e5bb2ef19988775334dd6d05b815e4ad226e126c3bf5ffaf08f85f. 기존 content-preview 2회(두 번째는 로컬 출처 근거 보강, 같은 source 데이터) exit0; 영향11 PASS, ESLint0(기존 warning5), security0, 통합1043 PASS/1SKIP(214.34s) exit0. 다음 정확한 clean source 및 manifest/approval 기반 L59 새 Production·감사·격리20문항/96카드와 이전 세션 복원→원격/공개 확인. Source-year filter는 아직 미완료: 기존 2027 세트/저장 식별자 변경 없이 ExamQuestions의 표시용 목록만 출처 연도별 분리, 기존 PRIVATE/오답 직접 목표는 그대로 유지하는 별도 다음 후보로 검토. 실제 Safari/Samsung·SSOT·학습 효과 NOT_VERIFIED, Cloudflare 보류.

### 2026-12-20 09:00:37 KST · A L58 DEPLOYED · 28 기출 어휘 변형 + 72 전용 해설

- 84ba1c8 → 07fa3095bd42ecc9e3977146dfe78df9c69f9b23 → Pages 610e47626c13547b4af951932e6e928d01f44bb3, Actions 50556689521 success. 8개 원문 페이지 해시와 밑줄 대조, 단국2022/26 13·숭실2022/23 8·명지2022/23 6·한양2022 1 독립 문장·선지·해설. 13교 및 공통 총391개; 전용 해설 2159/4933 고유 ID(43.77%), 잔여2774. 개인358 원본·319 공식정답 미확인·이전363 문항 및 정답/저장키/사용자 기록 보존.
- 전체1043 PASS/1SKIP, 영향11 PASS, ESLint 경로 오기 exit2→정확 경로 exit0(기존경고5), 보안0, 새 clean Production/감사 exit0(494파일/468 동일). 개인 이미지358 비공개 probe. 격리 360px 새28문항 채점·개별 이유·저장/오답 복습·기존 팩 연결 및 90카드 정의·직역·의역·대체문/해석/가림 모두 PASS. V301 구세션20문제 복원 390×844/800×1280 회전/1280×854 PASS, coldReady 1944/1840/1787ms, sampled heap115/137/137MiB. 공개 9자산 byte 동일, 28문항 읽기전용·41카드 재현, builtAt 2026-12-19T23:54:15.063Z, 번들23710036→23819752bytes(+109716).
- V501 529/1395·V601 558/1654·APPENDIX001 600/800·002 712/1439, 신규 공유18. 36 보류 및 L51~58 고유 미연결143 별도 큐; source-year filter 미완료. 신규 내용 검수와 필수 게이트를 유지한 채 L57 helper를 4개 배치 공통 manifest/approval helper로 전환해 실제 운영 반영까지 검증, 이전 도구·산출물 보존. 다음 study-05992/08910/final-word:850000717/850010711 이후. 실제 Safari/Samsung·SSOT·학습 효과 NOT_VERIFIED, Cloudflare 보류.

### 2026-12-20 · L58 school vocabulary + 3범위 해설 후보

- 기준 84ba1c8 / Pages 26f35d5, 잠금 PID 28828/session 68736. 8개 로컬 원문 페이지 해시·밑줄 시각 대조 후 독립 문장·선지·해설 28개: 단국2022 10/2026 3, 숭실2022/23 8, 명지2022/23 6, 한양2022 1. 기존 363→391개, 고유 문장 391, 개인358 원본·319 공식 정답 미확인·기존 ID/답/학습 기록 보존. 자기 제작 변형만 공개 후보.
- V501 529/1395(+16)·V601 558/1654(+18)·APPENDIX001 600/800(+27)·002 712/1439(+29), 고유2159/4933(+72), 잔여2774, 6477 고유 문장 및 대체문. 신규90 카드 링크(부록 공유18), 72 exact OEWN sense/POS·교재 원뜻 매칭, 독립 영영 정의/직역/의역/예문·대체문·차이. 108 후보 중36 보류(21 exact 미발견, 2 의료정의 추가 검증, 13 뜻·표현 정밀성 재검수); L51~58 보류 미연결143 고유 ID를 output/context-held-queue.json에 별도 유지. 이전 보류 및 원전은 보존.
- 감사 개선: 기존 L57 helper의 검증 조건을 유지한 배치 입력형 output/content-preview.cjs, content-school-qa.cjs, content-context-qa.cjs, content-pages.cjs를 한 번 정리; 향후 release별 helper 복제 없이 정확한 manifest/proof/승인 blob 사용. 이전 helper와 산출물 보존. No source-year filter change; 저장ID와 분리한 연도 표시/선택은 후속 미완료.
- Candidate SHA256 86f8ff06729f0a6e87d91996ff2b57f6128c36c845ff22821221478212144e06 / manifest E5EDE261AEC1A6B3AD692F5DF39611095D694282EC80293EF9A5886BAF60F468. preview append-only/정답근거/정확 카드 연결 exit0, 영향11 PASS, ESLint 최초 경로 오기 exit2→정확 경로 재시도0(기존 경고5), 보안0, 전체 verify-project exit0(1043 PASS/1SKIP, 214.84s). 다음 clean source 커밋→새 Production/감사→격리28문항/90카드 및 V301 이전 세션 복원→운영 확인. physical iPhone/Samsung·SSOT·장기 학습 효과 NOT_VERIFIED, Cloudflare 보류.

### 2026-12-20 07:40 KST · A 작업 방식·완료 상태 감사 (운영 변경 없음)

- 실제 원격 stable 및 공개 release sourceCommit 84ba1c854f3ce50fa8405451b6feb35e376d0880, Pages 26f35d50c96aaf0bed647823c2defa0666c665b9, clean Production 1.0/1.29, builtAt 2026-12-19T21:49:54.627Z 재대조 일치. L57 게이트 결과는 해당 소스에만 재사용. 원본 루트 d98d4dc는 원격보다 109커밋 뒤이고 별도 미커밋 파일이 남아 있으므로 현재 통합 worktree를 기준으로 유지, 자동 병합 금지.
- 직접 확인한 학교별 자체 변형·예상 363개/고유 문항 ID 363개, 필수 정답·해설 구조 누락 0. 원문 또는 의미 검수 전체 완료가 아님. 모든 공개 자체 문항의 저장상 세트 연도 2027; 원출처 연도는 문항별 origin에만 있어 학교별 직접 출제는 연결됐지만 원출처 연도별 선택은 미완료. 저장 식별자 변경 없이 추후 표시·필터 보완 필요.
- 전용 문맥 해설 2087/4933 고유 ID(42.31%), 필수 정의·직역·의역·예문·해석·근거·뜻 공란 0. L51~57 합계 학교 문항 +310, 해설 +530(1557→2087). 최근 7개 manifest의 보류 고유124개 중 지금도 미연결107개(89개 exact local dictionary 미발견 포함). 앞으로 진행 포인터와 미해결 재검수 큐를 분리, 기계적 채움 금지.
- 효율 병목: 최근 7회 검수·빌드 관련 독립 배치별 같은 절차와 릴리스별 별도 helper 복제. 활성 worktree output의 *web 디렉터리 46개 총5.04GiB(보존, 삭제 안 함). L57 새 출력494파일 중468 동일, 번들23,710,036B. 입력이 바뀐 필수 게이트와 신규 내용 검수는 생략하지 말되, 동일 입력 재시도·변경 무관 중복 검사를 줄이고 기존 릴리스 조정기를 재사용. 실제 Safari/Samsung 및 장기 학습 효과/SSOT, 개별 모든 뜻 의미 타당성 미검증. 12/16 누적요구 표의 후보 상태는 최신 L57 이력과 별개로 낡았으므로 추적표의 최신 증거 연결 필요.
- 이번 실행: 최신 직접 감사 요청 우선, 소스·운영 배포·학습 기록 변경 없음. L58 후보 조회/원자료 페이지 해시·이미지 준비만 완료; 새 문항·해설 미적용, 다음 잠금에서 정확한 밑줄·뜻 확인 후 계속. 자세한 감사: 외부 2026-12-20-A-workflow-audit.md. Cloudflare 보류.

### 2026-12-20 06:56:39 KST · A L57 DEPLOYED · 45 기출 어휘 변형 + 86 전용 해설

- 9cc322b → 84ba1c854f3ce50fa8405451b6feb35e376d0880 → Pages 26f35d50c96aaf0bed647823c2defa0666c665b9, Actions 50544572524 success. 6개 원문 페이지 해시·밑줄 확인 후 독립 문장 추가: 단국2023 10, 홍익2022/23 19, 한국외대2022 9, 숭실2024 4, 명지2024 3. 13교 및 공통 총363문항, 고유2087/4933 전용 해설. 319 공식정답 미확인·홍익2023 10번 밑줄과 선지 불일치 보류. 개인358 원본·기존318 및 ID·정답·기록 보존.
- 전체1043 PASS/1SKIP, 영향11 PASS, 보안 감사 exit0, 새 깨끗한 Production/감사 exit0(494파일/468 동일, 참조 결함0); 358개 개인 이미지 비공개 probe. 격리 360px 새45문항 채점·영한 해설·선지 배제 이유·저장/오답 복습·기존 팩 연결, 새104카드 정의/직역/의역/대체문/해설·가림 모두 PASS. V301 이전20문제 복원(390×844,800×1280 회전,1280×854) PASS, coldReady 1885/1819/1828ms, sampled JS heap 137/136/137MiB. 공개 9자산 byte 동일, 45문항/42카드 읽기전용 확인. builtAt 2026-12-19T21:49:54.627Z, 번들 23554238→23710036bytes(+155798).
- V501 513/1395·V601 540/1654·APPENDIX001 573/800·002 683/1439 (신규 공유18). 고유 미연결2846, 108 후보 중 22 보류(미매칭17·뜻품사 불일치4·hypochondriac 낡은 정의 재검수). 초기 물리2031MiB에서 전수 검사·빌드 금지, 가벼운 검수 뒤 5872MiB 회복 확인 후 필수 게이트 완료, 사용자 프로세스·설정 불변. 다음 study-05956/08886/final-word:850000693/850010686 이후. 단국2022, 숭실2022/23, 명지2022/23 등 미확인 페이지 우선; 동일 원문 페이지 및 완료 ID 재처리 금지. 실기기 Safari/Samsung·SSOT·학습 효과 NOT_VERIFIED, Cloudflare 보류.

### 2026-12-20 · L57 school vocabulary + 3범위 해설 후보

- 기준 9cc322b / Pages 356ad07, 잠금 PID 36500/session 58043. 기존318 문항 및 ID·개인358 원본/정답/기록 보존. 로컬 6개 원문 페이지 해시·밑줄 시각 대조 뒤 독립 어휘 변형 45개: 단국2023 10, 홍익2022/23 19, 한국외대2022 9, 숭실2024 4, 명지2024 3. 홍익2023 10번의 시각 밑줄 understand와 unreadable 대상 선지 불일치 보류. 13교 및 공통 총363개, 공식정답 미확인319 계속 비승격.
- V501 513/1395(+19)·V601 540/1654(+23)·APPENDIX001 573/800(+29)·002 683/1439(+33), 고유2087/4933(+86), 잔여2846, 6261 고유 문장 및 대체문. 104개 새 카드 연결(부록 공유18), OEWN 86 exact sense/POS·교재 원뜻 및 독립 영영 정의·직역·의역·예문·문맥 대체와 차이. 일반 예문 동의어189 불변. 108 후보 중 22개 보류(17 exact 미매칭, 4 뜻/품사 불일치, hypochondriac 낡은 정의 추가 검수). 원뜻 변경 없음.
- 진입 물리2031/가용 commit16566MiB(물리 기준 미달)로 가벼운 후보·원문 확인만 시작, 이후 실제 5872/20807MiB 회복 대조 후 필수 검사 진행. 사용자 앱·설정 변경 없음. output/dec20-L57-manifest.json 및 dec20-L57-context-candidate.json SHA256 6152c08f1e3da89c219c1b73db725ac5c5589c10a404d52a0ef4ea12e9e4e97c. preview/append-only/문맥 근거 exit0, 영향11 PASS, ESLint 오류0/기존경고5, 보안 감사 exit0, 전체 verify-project exit0(105파일1043 PASS/1SKIP, 회귀214.08s). 다음 새 Production·감사·격리45문항/104카드/기존 세션 복원·공개 확인. 실제 기기·SSOT 미검증, Cloudflare 보류.

### 2026-12-20 05:59:31 KST · A L56 DEPLOYED · 58 기출 어휘 변형 + 87 전용 해설

- e5e679e → 9cc322b7227a706108a30a5b769d2661e416ef70 → Pages 356ad075b99142f3a7621722cf4d0d95b09c12d5, Actions 50538864539 success. 실제 7개 원문 페이지 해시·밑줄 확인 뒤 독립 문장만 추가, 한양2023 6·중앙2022/23 13·단국2024/25 20·홍익2024 10·한국외대2023 9. 13교 및 공통 총318개, 2001/4933 고유 전용 해설. 이전260/개인358 원본 및 ID·정답·기록 보존, 319 공식정답 미확인·한양2024 해시 불일치 보류.
- 전체1043 PASS/1SKIP, 영향11 PASS, 보안 감사 exit0, 깨끗한 새 Production/감사 exit0(494파일/468 동일, 참조 결함0); 358개 개인 이미지 비공개 probe. 격리 360px 새58문항 채점·번역·선지 배제 이유·저장/오답복습·기존 팩 연결, 새106카드 정의/직역/의역/문맥 대체/해설·가림 모두 PASS. V301 기존 20문제 세션 복원(390×844,800×1280 회전,1280×854) PASS, coldReady 1956/1839/1869ms, sampled JS heap 125/137/137MiB. 공개 9개 자산 byte 동일, 58문항/43카드 읽기전용 확인. builtAt 2026-12-19T20:52:36.422Z, 번들 23382751→23554238bytes(+171487).
- V501 494/1395·V601 517/1654·APPENDIX001 544/800·002 650/1439 (공유19). 고유 해설 미연결2932, 120 후보 중 33 보류(31 exact 사전 미매칭, folder/harrow 원뜻-사전 불일치). 다음 study-05920/08862/final-word:850000669/850010662 이후, 보류 ID 별도 유지. 동일 원문 페이지·검수 ID 재처리 금지. 실기기 Safari/Samsung·SSOT·학습 효과 NOT_VERIFIED, Cloudflare 보류.

### 2026-12-20 · L56 school vocabulary + 3범위 해설 후보

- 기준 e5e679e / Pages 9fb72eb, 잠금 PID 23892/session 62056. 기존 260 문항 및 ID·개인358 원본/정답/기록 그대로. 7개 로컬 원문 페이지 해시·밑줄 시각 대조 후 독립 어휘 변형 58개 추가: 한양2023 6, 중앙2022/23 13, 단국2024/25 20, 홍익2024 10, 한국외대2023 9. 한양2024 원문 해시 불일치 보류. 13교 및 공통 총318개, 공식 정답 미확인 319 계속 비승격.
- V501 494/1395(+22)·V601 517/1654(+22)·APPENDIX001 544/800(+26)·002 650/1439(+36), 고유2001/4933(+87), 잔여2932, 6003 고유 문장 및 대체문. 106개 새 카드 연결(부록 공유19), OEWN 87 exact sense/POS·교재 원뜻 대조. 독립 영영 정의·직역·의역·예문·문맥별 대체와 차이, 일반 예문 동의어189 불변. 120개 후보 중 33개 보류(31 exact 미매칭, folder/harrow 뜻·품사 불일치), 원뜻 변경 없음.
- output/dec20-L56-manifest.json, dec20-L56-context-candidate.json SHA256 c4baf958899d815e4356546f9f6a426e5d241365c5af53fce84d10aa8d8a7841. preview/append-only/문맥 근거 exit0, 영향11 PASS, ESLint 오류0/기존경고5, 보안 감사 exit0, 전체 verify-project exit0(105파일1043 PASS/1SKIP, 회귀215.06s). 다음 새 Production·감사·격리58문항/106카드/기존 세션 복원·공개 확인. 실제 기기·SSOT 미검증, Cloudflare 보류.

### 2026-12-20 04:57:32 KST · A L55 DEPLOYED · 51 기출 어휘 변형 + 89 전용 해설

- b2553d5 → e5e679effb55cdef6e9d227da9c43759dc6fa5dd → Pages 9fb72eb9151ffbe4b7d8b95171968c6e7710e418, Actions 50532655489 success. 13교 및 공통 총260 문항, 고유1914/4933 해설. 10개 원문 페이지 해시·밑줄 확인 후 새 문장만 공개, 개인358 및 기존 정답·학습 ID·기록 보호. 한양2025 해시 불일치 및 319 공식정답 미확인 보류.
- 전체1043 PASS/1SKIP, 영향11 PASS, 보안0, 새 Production/감사 exit0 (494파일/468 동일, 참조 결함0); 358개 개인 이미지 비공개 probe. 격리 360px 새51문항 채점·영한 해설·저장/오답 복습·기존 팩 연결, 새100카드 정의/직역/의역/대체문/해설·가림. V301 이전 세션20문제 복원(390×844,800×1280 회전,1280×854) PASS, coldReady 2051/1922/1818ms, sampled JS heap 126/136/137MiB. 공개 9자산 byte 동일, 51문항/28카드 읽기전용 확인. build 2026-12-19T19:51:13.778Z, 번들 23225384→23382751bytes(+157367).
- 고유 해설 미연결3019; 96 후보 중 7 보류(infidel/reprise 뜻·품사 불일치, 사전 exact 연결 결손5). 10개 원문 페이지와 완료 ID 반복 생성 금지; 다음 study-05872/08838/final-word:850000643/850010638 이후, 보류 ID 별도 유지. 실제 기기 Safari/Samsung·SSOT·학습 효과 NOT_VERIFIED. Cloudflare 보류.
- 작업 방식 점검: 고유 원문 해시·ID 대조와 독립 변형, 신규 끝부분의 범위 수량/화면 검증을 먼저 수행. 같은 원문·이전 해설 재생성 없이 기존 게이트 사용. 이번 중앙 교재 자산 동일, 번들 증가 추적. 실제 기기 검증 없이 속도 정상/전체 콘텐츠 완료로 보고하지 않음.

### 2026-12-20 · L55 school vocabulary + 3범위 해설 후보

- 기준 b2553d5 / Pages b25c41d, 잠금 PID 24888/session 42637. 기존 209 문항과 ID를 그대로 보존하고 10개 로컬 원문 페이지의 파일 해시·밑줄을 직접 대조한 독립 어휘 변형 51개 추가. 동국 12·숭실 5(독해 어휘 1 포함)·서강 2·광운 1·명지 3·한국외대 18·홍익 10. 한양2025 해시 불일치 원문 보류; 공식 기출이라고 승격하지 않음. 총 260개, 13교 및 공통24, 개인 원문358/319 공식정답 미확인 상태·기록 보존.
- V501 472/1395(+20)·V601 495/1654(+24)·APPENDIX001 518/800(+28)·002 614/1439(+28). 고유1914/4933(+89), 잔여3019, 5742 고유 문장 및 대체문. 100개 새 카드 연결(부록 공유11), OEWN 89 sense/POS·표제어·교재 뜻 대조; 영영 정의·직역·의역·독립 예문·문맥 대체 표현과 차이. 96 후보 중 7 보류, 원뜻 수정 없음. 일반 예문 동의어189 불변.
- output/dec20-L55-manifest.json, dec20-L55-context-candidate.json SHA256 823c518e6b82a05ea1b76373bca1dc3bf4cae0c845029667ff69ef459a35bd2b. preview/append-only/정확한 근거 검증 exit0, 영향11 PASS, ESLint 오류0/기존경고5, 보안0, 전체 verify-project exit0 (105파일1043 PASS/1SKIP, 회귀214.59s). 다음 새 Production 빌드·감사·격리51문항/100카드/기존 세션 복원 및 운영 반영 검증. 실제 Safari/Samsung·SSOT 미검증, Cloudflare 보류.

### 2026-12-20 03:52:14 KST · A L54 DEPLOYED · 49 기출 어휘 변형 + 81 전용 해설

- **백업 작업방식 점검·보완 (03:54 KST):** 기본 local-backup.py가 루트 HEAD d98d4dc만 보아 NO_CHANGE였으므로 실제 배포 worktree b2553d5를 별도 `--root`/`--state backup-release-latest.json`으로 기존 스크립트에서 백업했다. 923파일, Git bundle·ZIP CRC 검증, SHA256 4804dce8dab5f959e556ec38dc15216f33979fd2aafe0f7fd633e1886a051291, 로컬 및 OneDrive 폴더 복사 해시 일치(업로드 미검증). `finetune-20261219T185353Z-34668.zip`. 기존 루트 백업 보존. 이후 각 root 별 24h/입력해시 규칙 유지; 배포 산출물/학습 상태 변경 없음.

- 197552e → b2553d50db09b58df98f32e9973a4a4fdfe4e58d → Pages b25c41d29a44b5edbb71972bdeb9e6d8c53d35da, Actions 50526034842 success. 학교별 자체 문항 총209개, 고유1825/4933 전용 해설. 실제 11 원문 페이지 해시·밑줄 대조 후 독립 문장만 공개. 개인 원본358·정답·ID·학습 기록 보호, 319 공식 정답 미확인 유지.
- 전체1043 PASS/1SKIP, 영향11 PASS, 보안0, 새 Production/감사 exit0 (494파일/468 동일, 참조 결함0); 358 이미지 비공개 probe. 격리 360px 49문항 전부 채점·각 선지 해설·재접속·오답 복습·기존 팩 연결, 90개 카드 모두 정의/직역/의역/표현 교체/해설·가림. V301 이전 세션 20문제 복원(390×844,800×1280 회전,1280×854) PASS, coldReady 1940/1891/1894ms, sampled JS heap125/137/136MiB. 실제 공개 9자산 일치, 49문항/23카드 읽기전용 검증. build 2026-12-19T18:46:02.686Z, 번들23,075,279→23,225,384 bytes(+150,105).
- 남은 고유 해설3108개, 이번 96개 후보 중 15개 보류(금융 tank 사전 뜻 누락, interstate 원뜻 혼입, faux·quagmire 등 불일치, 미매칭 별도). 다음 manifest 및 study-05848/08814/final-word:850000618/850010612 이후. 실제 Safari/Samsung·SSOT·학습 효과 NOT_VERIFIED. Cloudflare 보류.

### 2026-12-20 · L54 school vocabulary + 3범위 문맥 해설 후보

- 기준 197552e / Pages 6fdd241, 잠금 PID 21992/session 10711. 기존 160 자체 문항 그대로, 원문 밑줄 어휘 기반 독립 문장/선지 49개 추가: 건국2022 +6·경희2022 +7·가천2022/24/25 +12·중앙2024/25 +6·단국2026 +6·홍익2025 +9·한양2026 +3. 11 PDF 원문 페이지 해시/시각 밑줄 확인. 총209개 고유 문장(건국36·경희46·가천47·중앙25·단국17·홍익10·한양4·공통24). 개인 원문358/기존 정답과 ID·학습 기록 동일.
- V501 452/1395(+18)·V601 471/1654(+22)·APPENDIX001 490/800(+23)·002 586/1439(+27), 고유1825/4933(+81), 잔여3108, 5475 고유 문장 및 대체문. 90개 새 카드 연결(부록 공유9), 정확한 OEWN 81 sense/POS·교재 표제어와 원뜻 연결. 96 후보 중 15 보류(예: tank 금융 하락 미매칭, interstate 원뜻 혼합, faux/비유 quagmire 뜻 불일치), 일반 예문 동의어189 불변. 정본 수정 없음.
- output/dec20-L54-manifest.json, dec20-L54-context-candidate.json SHA256 ef0603dd5298647ce96e1e98d21f9721be36093839c2e849ea11cb6b698f1bb7. preview exit0 append-only, 영향11 PASS/ESLint0오류 5기존경고/보안0/전체 verify-project exit0 (105파일1043 PASS·1SKIP, 213.40s). 다음 깨끗한 새 Production·감사·격리 49문항/90 카드/기존 세션 복원·실제 운영 확인. SSOT 및 실기기 미검증. Cloudflare 보류.

### 2026-12-20 02:44:28 KST · A L53 DEPLOYED · 43 기출 어휘 변형 + 78 전용 해설

- b3d85c4 → 197552edc701d6510d058e68d8f50306b08a8e13 → Pages 6fdd24129ce7430e05196ec2a0a8f73e049ad598, Actions 50518944079 success. 건국30·경희39·가천35 포함 총160 자체 문항, 고유1744/4933 해설. 7개 원문 페이지 밑줄 및 파일 해시 대조, 새 문장만 공개. 개인 원문358·기존 정답·ID·학습 기록 보호; 319 원문 공식정답 미확인 유지.
- 전체1043 PASS/1SKIP, 영향11 PASS, 보안0, 깨끗한 Production/감사 exit0 (494파일/468 동일, 참조 결함0); 358 개인 이미지 비공개 probe. 격리 360px 43문항 전부 채점·각 선지 해설·재접속/오답 재풀이 및 이전 팩 연결. 84카드 전부 정의/직역/의역/대체표현/해설·가림. V301 이전 20문제 세션 업데이트 보존(390×844,800×1280 회전,1280×854) 모두 PASS. coldReady 1956/1867/1838ms, JS sampled heap135/136/136MiB. 실제 운영 자산9개 동일, 43문항 및 공유 포함19카드 읽기전용 확인. build 2026-12-19T17:38:31.901Z, 번들22,929,300→23,075,279bytes(+145,979).
- 88개 후보 중 10개 보류: holding company 원뜻에 타 항목 혼입, ethology 교재-사전 불일치 및 정확한 사전 미매칭. 정본 교정 권한/근거 확인 전 승격하지 않는다. 다음 3189개 고유 해설 미연결, manifest 및 study-05824/08789/final-word:850000594/850010579 이후. 실제 Safari/Samsung·SSOT·학습 효과 NOT_VERIFIED, Cloudflare 보류. 전체 완성으로 보고하지 않는다.

### 2026-12-20 · L53 school vocabulary + 3범위 문맥 해설 후보

- 기준 b3d85c4 / Pages 7bc5cf1, 잠금 PID 4144/session 50428. 기존 117 자체 문항 그대로, 원문 밑줄 어휘 기반 독립 문장/선지 43개 추가: 건국2023 8, 경희2025 8·2024 5·2023 7, 가천2025 5·2024 4·2023 6. 7 PDF 원본 p1의 개인 팩 해시 및 밑줄 시각 일치. 총160개 고유 문장(건국30·경희39·가천35·중앙19·단국11·홍익1·한양1·공통24). 원문358 및 기존 정답·개인 기록 보존.
- V501 434/1395(+17)·V601 449/1654(+21)·APPENDIX001 467/800(+21)·002 559/1439(+25), 고유1744/4933(+78), 잔여3189, 5232 고유 문장 및 대체문. 84개 새 카드 연결(부록 공유6), 정확한 OEWN 78 뜻/품사·원뜻과 기존 ID 연결, 영영 정의/직역/의역/예문/근거/두 대체 표현 차이. 88 후보 중 미포함10 (holding company 혼합 뜻, ethology의 교재-사전 뜻 충돌 포함, 사전 미매칭 별도), 원본 뜻 수정 없음. 일반 예문 동의어189 불변.
- output/dec20-L53-manifest.json, dec20-L53-context-candidate.json SHA256 ed5bd89802830dfdeabe68f470fc34b893e96072751cfaecd867b2c7799417b3. preview exit0 append-only, 영향11 PASS/ESLint0오류 5기존경고/보안0/전체 verify-project exit0 (105파일1043 PASS·1SKIP, 213.37s). 다음 깨끗한 새 Production·감사·격리 43문항/84 카드/기존 세션 복원·실제 운영 확인. SSOT 및 실기기 미검증. Cloudflare 보류.

### 2026-12-20 01:46:26 KST · A L52 DEPLOYED · 36 기출 어휘 변형 + 58 전용 해설

- 812e8ef → b3d85c4d7fd94ef6424b753e8f453be5d58f504c → Pages 7bc5cf162ad7abec5d04c2112cc19228ee84be01, Actions 50512857971 success. 117개 자체 문항·1666/4933 고유 해설, 기존 교재·정답·ID·학습 기록 보존. 319 원문 정답 미확인 그대로; 실제 원문/이미지 공개 없음.
- 새 Production/감사 exit0 (494파일/468 동일, 보안 및 참조 결함0), 개인 358 이미지 probe 비공개 확인. 격리 Chromium 360px 무파일 진입·36 새 문항 전부 채점·해설·재접속·오답 재풀이·이전 팩 연결, 문맥카드63 전부 상세·교체·가림. V301 기존 20문제 세션 업데이트 복원 (390×844,800×1280 회전,1280×854) 각각 PASS. coldReady 2006/1855/1826ms, sampled JS heap134/136/136MiB. 운영 자산9개 일치, 36문항 읽기 전용·16 문맥카드 확인. 1043 PASS/1SKIP, 영향11 PASS. build 2026-12-19T16:40:32.659Z, 번들 22,807,144→22,929,300 bytes(+122,156).
- 다음: 3267 고유 해설 미연결, output/dec20-L52-manifest.json 보류38개 및 study-05802/08767/final-word:850000572/850010549 이후. 실제 Safari/Samsung·SSOT NOT_VERIFIED, Cloudflare 보류. 배포/자동검사 성공을 전체 의미 검수·실기기 검증 완료로 확대하지 않는다.

### 2026-12-20 · L52 school vocabulary + 3범위 문맥 해설 후보

- 기준 812e8ef / Pages 5b2327a, 잠금 PID 21844/session 30558. 기존 81 자체 문항을 그대로 유지하고, 검토된 원문 표제어 기반 독립 문장·선지·해설 36개 추가. 총117개 고유 문장: 건국22·경희19·가천20·중앙19·단국11·홍익1·한양1·공통24. 이전 밑줄 보류 4건 (경희2023 Q31, 단국2025 Q24/29/39) 시각 확인 후 새로운 변형으로만 사용. 2026 중앙/경희/가천 및 건국2024 원문 대조; 기존 개인 원문358·정답·진행도 변경 없음.
- V501 417/1395(+13)·V601 428/1654(+15)·APPENDIX001 446/800(+16)·002 534/1439(+19), 고유1666/4933(+58), 잔여3267, 4998 고유 문장 및 대체문. 정확한 OEWN 뜻·품사·교재 원뜻·ID 대조 58개, 부록 공유 ID 5개 포함 새 카드 연결63. 영영 정의·한글 직역·의역·예문·근거·두 대체 표현 차이. 일반 예문 동의어189 불변. 미포함 문맥 후보38개 보류/후속 검토. 원본 배열·ID·키 불변.
- output/dec20-L52-manifest.json, dec20-L52-context-candidate.json SHA256 59b043fcedb4d17948387b6ee6e6c6969836da48270d5218c6639f7177ba238c. preview exit0; 기존 행 append-only; 영향11 PASS, ESLint 오류0/기존 경고5, 보안0, 전체 verify-project exit0(105파일1043 PASS/1SKIP, 214.54s). 다음: 깨끗한 새 Production 빌드/감사, 격리 실제 브라우저 36문항·63 새 카드·V301 이전 세션 복원, 운영 공개 검증; 실제 Safari/Samsung/SSOT NOT_VERIFIED. Cloudflare 보류.

### 2026-12-20 00:50:32 KST · A L51 DEPLOYED · 28 기출 어휘 변형 + 51 전용 해설

- dd9d50b → 812e8efc2b2c4d4960ca626efe3030a5c76d1533 → Pages 5b2327ae2b654c8936ed0eb46631243a25b9056f, Actions 50507086368 success. lock PID/session 19668/69104. 학교별 81 자체 문항(기존 53 그대로, 건국17·경희10·가천12·중앙12·단국4·홍익1·한양1·공통24). 28개 추가는 검증한 원문 표제어에서 독자적으로 새 문장·선지를 제작. 38개 후보는 14 변형, 1 원문에서 두 부수어휘 변형, 19 비대상, 4 밑줄 확인 보류. 다른 5교연도 해시 대조 일치. 개인 원문 358 및 기존 채점키·진행도 그대로.
- V501 404/1395(+11)·V601 413/1654(+14)·APPENDIX001 430/800(+12)·002 515/1439(+21, 공유7 포함). 고유 1608/4933(+51), 잔여3325, 4824 고유 예문/대체문. 정확한 OEWN 51 sense ID·품사·교재 원뜻 연결, 영영 정의·직역·의역·근거 구절 및 두 표현 차이. 일반 예문형 189 불변. 익명 격리 Chromium 360px 28 문항 채점/모든 해설·재접속/블라인드 복습, 무파일 진입·기존 팩 연결, 새 문맥카드 58 전부 표시/교체/가림, V301 이전 버전 풀이 복원 3viewport/회전 PASS. 공개 28문항 읽기전용+20 카드(전체 공유 링크와 범위 표본) 및 실제 자산 9개 일치. 공개 clean1.0/1.29, builtAt 2026-12-19T15:42:36.099Z, 번들 22,708,113→22,807,144 bytes.
- preview exit0 candidate SHA c8664dfa176bdf89572ba65f465edd1a1a7cb3ceedda27d937ff9f366687d552, 11개 영향 검사, ESLint 오류0·기존 경고5, 보안0, 전체1043 PASS/1SKIP, 새 빌드/감사/기존 Pages 배포 및 운영 확인 exit0. 최초 공유 panegyric 카드가 범주 전환 중 부모 locator 변경되어 QA 실패, 실제 정의 표시 확인·정확한 단일 카드 기반 검사 수정 후 동일 산출물 재검증(재빌드 없음). 보류: 실기기/SSOT, 319개 과거 정답 미검증, 4개 원문 밑줄 및 13개 문맥 후보. 다음 output/dec20-L51-manifest.json, 이후 study-05784/08753/final-word:850000557/850010517 다음부터, 보류 항목 유지. Cloudflare 보류.

### 2026-12-20 · L51 school vocabulary + 3범위 문맥 해설 후보

- 기준 dd9d50b / Pages 7f5cb58, 잠금 PID 19668/session 69104. 기존 53개 문항 및 안정 번호 불변; 원문 단어/문맥 대조 후 신규 자체 변형 28개 (건국 +4, 경희 +6, 가천 +8, 중앙 +8, 단국 +2). 81개 고유 문장. 38개 검색 후보 중 14개 원문 표제어 변형, 1개 원문에서 부수 어휘 2개 활용, 19개 비동의어 유형 제외, 4개 정확한 밑줄 확인 보류. 원문 파일·채점키·개인 기록 변경 없음, 기존 358개 별도. L51 51개 신규 전용 해설(11/14/12/14 + 부록 7개 공유 연결), V501 404/1395·V601 413/1654·001 430/800·002 515/1439, unique 1608/4933 (3325 미연결), 4824 고유 문장·대체 문장. 의미·품사 기준 OEWN 51 ID, 대표 근거/직역/의역/2개 대체 표현 비교. 일반 예문 동의어 189 불변.
- output/dec20-L51-manifest.json, dec20-L51-context-candidate.json SHA256 c8664dfa176bdf89572ba65f465edd1a1a7cb3ceedda27d937ff9f366687d552. 미포함 13개, 근거 보류·다의어 별도. preview 검사 exit0, 11 영향 테스트 PASS/ESLint 오류0 기존 경고5, pnpm security:audit 0, node scripts/verify-project.mjs (1043 PASS/1 SKIP) exit0. 다음: 깨끗한 새 빌드/감사, 실제 격리 브라우저 28문항 풀이 및 58개 새 연결카드, 읽기 전용 운영 확인. SSOT 및 실제 Safari/Samsung 미확인.

### 2026-12-19 23:41:43 KST · A L50 DEPLOYED · 기출 동의어 직접 시작

- cdae0dc → dd9d50b821f9bfda9040cd5b613adae75b27ffaa → Pages 7f5cb58910492579db3d71e8ec7ff09655dc7bc3, Actions 50500199873 success; lock PID/session 19352/92007. 새 브라우저에서도 파일 선택·불러오기·파일 없이 버튼 없이 즉시 53개 자체 문맥 문항(기존 별도 44개 + 신규 9개, 53개 고유 문장; 기존 일반 예문과 2개 문장 의도적 공유). 건국 13·경희 4·가천 4·중앙 4·단국 2·홍익 1·한양 1·공통 24. 기존 기기에 저장된 358개 개인 팩만 자동 연결; 기존 ID·기록 불변. 30 공식+9 연습 채점 가능은 별도.
- 영향 47 PASS/ESLint 오류0·기존 경고5, 보안0, 최종 verify-project exit0 (1043 PASS/1 SKIP), 새 Production·감사 exit0, 기존 358 이미지 probe 비공개 확인, 360px 새 진입·4학교·답안/재접속/오답 블라인드 재풀이·이전 개인팩 연결·6개 기존 출처 라벨 QA. V301 20문항 업데이트 복원(390×844,800×1280/회전,1280×854). 초기 QA가 전환 중 숨은 통계 문구를 카운트해 실패; 실제 보이는 경고 없는지 대기하도록 검사 개선 후 동일 빌드 재검증(재빌드 없음). 공개 자산 9개 해시와 실제 새 진입·학교 선택 읽기 전용 검증 PASS. 1.0/1.29 clean builtAt 2026-12-19T14:35:18.940Z. 번들 22,621,487→22,708,113 byte.
- 실제 Safari/Samsung, SSOT, 38개 원문 후보, 미확인 정답 319개 NOT_VERIFIED. 전용 문맥 해설 1557/4933 불변, 일반 예문 동의어 189 불변. 다음은 의미 있는 단위로 우선 학교의 새 문장을 증설하고 3개 범위 문맥 해설 누락을 이어감. 빈 브라우저 시작→영어 선지 4개→채점/해설→재접속/오답→공개 무파일 진입을 향후 인수 필수 조건으로 유지. Cloudflare 보류.

### 2026-12-19 · L50 기출 동의어 직접 시작 후보

- 기준 cdae0dc / Pages 66a593c. 사용자 사진의 파일 선택 진입을 실패 조건으로 변경. 53개 자체 문장(기존 별도 연습 44개 + 독해 어휘 변형 9개), 건국 13·경희 4·가천 4·중앙 4·단국 2·홍익 1·한양 1·공통 24. 학교·학년도 출처 표기, 자체 제작과 실제 기출 구분. 공개 내장 텍스트, 이미 기기에 있는 개인 기출만 자동 연결. 기존 원문·ID·개인 학습 기록·저장 계약 그대로. 통계에서 내장 문항 다시 풀기 연결.
- 47개 영향 검사 및 ESLint 0 errors, 기존 import/first 경고 5개. 선지 위치를 균형화한 최종 후보에서 pnpm security:audit 및 node scripts/verify-project.mjs exit 0 (1043 PASS, 1 SKIP). 다음 새 빌드/감사/격리 실화면 및 운영 배포 게이트. 실제 기기 미검증. 기존 전용 풀이 1557/4933, 38개 기출 후보 아직 대조 필요. 기존 사용자 변경 미포함.

### 2026-12-19 03:25:10 KST · A L49 DEPLOYED · vocabulary only

- 048743b7e1f9d76c22a1e727f98059e9b3ae7aa6 → cdae0dc00bacd10ef73eabf927b5add01a08fc5a → Pages 66a593c3235b9bd60895aa0caa8a91dc90a615ba, Actions 50359889389 success, PID/session 8620/75663. L49 +21 swaps / 24 links, 6 source-labelled drills + vocabulary-only private import. Original scans local only; Pages unchanged permissions. 358=337+12 underlined+6 passage adaptations+3 predictions. 30 official, 9 practice auto-graded. 44 offline only separately.
- app/(tabs)/index.tsx, app/quiz.tsx, components/context-swap-example.tsx, components/official-logic-practice.tsx, components/problem-sense-context.tsx, data/context-swaps.json, data/context-synonym-drills.json, docs/WORKING_CONTEXT.md, lib/context-clues.ts, lib/local-book-file.ts, lib/official-exam-images.ts, lib/sense-questions.ts, tests/basic-study-ui.test.tsx, tests/home-quiz-setup.test.tsx, tests/official-exam-images.test.ts, tests/public-book-v301.test.ts, tests/quiz-answer-contract.test.ts. {"sourceDirty":false,"version":"1.0/1.29","builtAt":"2026-12-18T18:18:21.907Z","url":"https://kkyj000807-commits.github.io/vocaknio-quiz/"}. Exit 0: git diff --check; node --max-old-space-size=480 --import tsx output/proof50.cjs; node --import tsx scripts/audit-sense-questions.ts; node scripts/run-tests.mjs tests/basic-study-ui.test.tsx tests/quiz-answer-contract.test.ts (45); node scripts/run-tests.mjs tests/official-exam-images.test.ts tests/home-quiz-setup.test.tsx (45); pnpm exec eslint 'app/(tabs)/index.tsx' app/quiz.tsx components/context-swap-example.tsx components/official-logic-practice.tsx components/problem-sense-context.tsx lib/context-clues.ts lib/official-exam-images.ts lib/sense-questions.ts tests/basic-study-ui.test.tsx tests/home-quiz-setup.test.tsx tests/public-book-v301.test.ts tests/quiz-answer-contract.test.ts lib/local-book-file.ts tests/official-exam-images.test.ts (5 import/first warnings); pnpm security:audit; node scripts/verify-project.mjs (1041 pass,1 skipped); node scripts/build-production-web.mjs output/dec19-L49-web; node output/dec19-L49-pages.cjs cdae0dc00bacd10ef73eabf927b5add01a08fc5a 048743b7e1f9d76c22a1e727f98059e9b3ae7aa6 b3f1c1ac2c6d3fc5e21eb06e6b8fcc2045c412ac output/dec19-L49-web recheck 8620 incl audit-production-output, local private import + answers/restoration 3 schools, 358 image probes, 3 Chromium viewports V301 upgrade/rotation, 9 assets + read-only live 6 labels, 24 linked lessons; python output/derive52.py; node output/make-season.cjs; node output/testseason.cjs (44+358); python output/inventory53.py.
- candidate count >200 test, new sense key audit: fixed session cap test, removed 12 unbound rows. offline filter expected 11 instead of 13 corrected. RAM preflight 75 recovered. NOT_VERIFIED: Physical Safari, Samsung, remaining years/keys, SSOT. No public record writes. Next: output/reading-vocab-review53.json: 38 unverified leads; preserve output/FINETUNE-vocab-358.json SHA cf1d64107b7afe0850f2f095ab7a0045a35120acae22b99092b83eab88b85ffa; continue with matching sources only. 1557/4933 unique; study-05767 / study-08734 / final-word:850000540 / final-word:850010493.

### 2026-12-19 01:34:25 KST · A L48 DEPLOYED / L49 preview only

- PID/session 22088/26126, 47bbcd32e2ca78b50141c02c4a1415135b7affb3 → 048743b7e1f9d76c22a1e727f98059e9b3ae7aa6 → Pages b3f1c1ac2c6d3fc5e21eb06e6b8fcc2045c412ac, Actions 50339298261 success. data/context-swaps.json, tests/public-book-v301.test.ts, docs/WORKING_CONTEXT.md. V501 V601 APPENDIX 001/002: +8 originals, 10 links incl shared clairvoyant and cornucopia. No answer, storage or textbook edits. 388/1395 394/1654 412/800 486/1439; unique 1536/4933, remaining 3397.
- exit 0: git diff --check; prior plus candidate equality; node scripts/run-tests.mjs tests/public-book-v301.test.ts; pnpm exec eslint tests/public-book-v301.test.ts; pnpm security:audit (0); node scripts/verify-project.mjs (1040 pass 1 skipped); node --max-old-space-size=480 --import tsx output/dec19-L49-preview.cjs 49 (21 OEWN IDs, 4671 distinct sentences); node output/dec19-L48-pages.cjs 048743b7e1f9d76c22a1e727f98059e9b3ae7aa6 47bbcd32e2ca78b50141c02c4a1415135b7affb3 8f8f6395f5269c4d4ac26f5452744190be6757ac output/dec19-L48-web approved 22088 incl production build + audit, V301 3 Chromium viewports upgrade and tablet rotation, 10 links each local/public at 360 px, plain release and 9 assets. https://kkyj000807-commits.github.io/vocaknio-quiz/ 1.0/1.29 sourceDirty=false builtAt=2026-12-18T16:28:50.586Z. NOT_VERIFIED: physical Safari/Samsung, SSOT, L49 production.
- L49 local-only output/dec19-L49-{candidate,dispositions}.json; sha256 31e57d0789f92efded0fa07c76f4acb011c5aeb01a08633ddbc2a9038a1a686d base 8bb95f1a668db8d46bfc468e270684f6a557707a; 21 unique, 24 links 5/5/6/8 incl 850000537/539/547, projected 1557/4933. Review study-05767 / study-08734 / final-word:850000540 / final-word:850010493, retain holds.

### 2026-12-19 00:37:21 KST · A L47 DEPLOYED / L48 preview only

- PID/session 29188/35765, 3f89f8fea73c615863fefd0a9c9c348f678d02f9 → 47bbcd32e2ca78b50141c02c4a1415135b7affb3 → Pages 8f8f6395f5269c4d4ac26f5452744190be6757ac, Actions 50328292188 success. data/context-swaps.json, tests/public-book-v301.test.ts, docs/WORKING_CONTEXT.md. V501 V601 APPENDIX 001/002: 7 new contextual lessons + 10 explanatory contrasts only. No answer, storage or textbook edits. 386/1395 392/1654 410/800 482/1439; unique 1528/4933, remaining 3405.
- exit 0: git diff --check; prior plus candidate equality; node scripts/run-tests.mjs tests/public-book-v301.test.ts; pnpm exec eslint tests/public-book-v301.test.ts; pnpm security:audit (0); node scripts/verify-project.mjs (1040 pass 1 skipped); node --max-old-space-size=480 --import tsx output/dec19-L48-preview.cjs 48 (first exit 1 undercounted 2 shared IDs, cross-check registry + explicit ID assertion, exit 0, 4608 distinct sentences); node output/dec18-L47-pages.cjs 47bbcd32e2ca78b50141c02c4a1415135b7affb3 3f89f8fea73c615863fefd0a9c9c348f678d02f9 76129d56828b4787c1035ce557f70bc9f56b0a6a output/dec18-L47-web approved 29188 incl production build + audit, V301 3 Chromium viewports upgrade and tablet rotation, 17 cards each local/public at 360 px, release and 9 assets. https://kkyj000807-commits.github.io/vocaknio-quiz/ 1.0/1.29 sourceDirty=false builtAt=2026-12-18T15:31:17.922Z. NOT_VERIFIED: physical Safari/Samsung, SSOT, L48 production.
- L48 local-only output/dec19-L48-{candidate,dispositions}.json; sha256 8a82db8bfa357987d0b782f16c90f12daa155afcb68d95e8768e123d6177f466 base 1b88d1b27e84c159779ddf9e70e25d50f4fc1562. 8 unique, 10 links (2/2/2/4 incl shared 850000136 + 850000178); projected 1536/4933. Review study-05759 / study-08733 / final-word:850000139 / final-word:850010099, retain source holds.

### 2026-12-18 23:34:53 KST · A L46 DEPLOYED / L47 preview only

- PID/session 11676/26345, f139937 → 3f89f8fea73c615863fefd0a9c9c348f678d02f9 → Pages 76129d56828b4787c1035ce557f70bc9f56b0a6a, Actions 50316614233 success. data/context-swaps.json, tests/public-book-v301.test.ts, docs/WORKING_CONTEXT.md. V501 / V601 / APPENDIX 001 / 002 study-only +3 each, no change to learner data or scoring. 385/1395 391/1654 408/800 479/1439; 1521/4933 unique, 3412 without dedicated card.
- exit 0: node --max-old-space-size=480 --import tsx output/dec18-L41-preview.cjs 46; git diff --check; prior plus candidate equality; node scripts/run-tests.mjs tests/public-book-v301.test.ts; pnpm exec eslint tests/public-book-v301.test.ts; pnpm security:audit (0); node scripts/verify-project.mjs (1040 pass 1 skipped); node output/dec18-L46-pages.cjs 3f89f8fea73c615863fefd0a9c9c348f678d02f9 f139937c4916060604e3e1d7a8f764ad6b3ed94b ebff55dde03cc95590c7bc4313d2563706930e29 output/dec18-L46-web approved 11676 incl build-production-web, audit-production-output, V301 3 Chromium viewport upgrade restoration + tablet rotation; 360px local/live all 12 and 9 assets matched; node --max-old-space-size=480 --import tsx output/dec18-L47-preview.cjs 47 (7 candidate, not live); editorial ID, before, word, both swaps checks (10 candidates only). https://kkyj000807-commits.github.io/vocaknio-quiz/ 1.0/1.29 sourceDirty=false builtAt=2026-12-18T14:29:17.608Z. NOT_VERIFIED: physical Safari/Samsung; SSOT sync; L47 production.
- L47 output/dec18-L47-{candidate,dispositions,editorial}.json, base blob 887f216e1a2c3823922aeae6bca2e643cfe0911a; 7 new projected 1528/4933 + 10 why revisions require review. Next check study-05758/05759, after study-08727, 850000527 hold, after 850000535 / 850010483. No scored synonym promotion.

### 2026-12-18 22:24 KST · A L45 DEPLOYED / L46 별도 후보

- 잠금 PID 32952 세션 38074. 7094bc9 → f139937c4916060604e3e1d7a8f764ad6b3ed94b → Pages ebff55dde03cc95590c7bc4313d2563706930e29, Actions 50304107241 성공. data/context-swaps.json·tests/public-book-v301.test.ts 및 기존 A 상태 문서. 416개 반영, florid·expedience·disservice·compliant·condescend 보정. 과거 후보 재추가 금지. 원뜻·채점·기록 불변. V501/V601/001/002 382/1395 388/1654 405/800 476/1439; 1509/4933 unique; 3424 remaining.
- git diff --check, node scripts/run-tests.mjs tests/public-book-v301.test.ts, pnpm exec eslint tests/public-book-v301.test.ts, pnpm security:audit(0건), node scripts/verify-project.mjs(1040 PASS, 1 skip), output/dec18-L45-pages.cjs approved(새 빌드/감사 포함) exit 0. 운영 clean 1.0/1.29, 자산 9개 일치. 360px 44개 각 로컬·공개, 격리 V301 응답·업데이트 복원 3종 및 회전 PASS. 실제 기기·마스터 DB 동기화 미확인.
- L46 candidate only: output/dec18-L46-{candidate,dispositions}.json. node --max-old-space-size=480 --import tsx output/dec18-L41-preview.cjs 46 exit 0, 12 additional projected 1521/4933. Recheck eligibility, integrate only against exact L45 data blob, test, release. Next review study-05753 / study-08727 / final-word:850000527 / final-word:850010479; retain holds.

### 2026-12-18 13:59 KST · A L45 재개 점검 · BLOCKED

- 7094bc9 (HEAD~11 = 운영 193fca8), 잠금 PID 37576/세션 59696. git diff --check, 실제 로컬 JSON = 기준 + L45 416개 1회 및 getContextSwap 카드 대조(node --max-old-space-size=480 --import tsx -e) exit 0. V501 382/1395, V601 388/1654, 001 405/800, 002 476/1439. 고유 1509/4933, 미연결 3424. 기존 선별 큐 유지, study-08233 학술원/회원 뜻 불일치는 연결 제외.
- 물리/commit 2746/11855 MiB, 진입 조건 exit 75. 13:39 변경본 보존, 이번에는 체크포인트만 갱신. 양쪽 3072 MiB 이상 시 아래 L45 검증·배포 순서 재개. 운영 변경 없음.

### 2026-12-18 13:39 KST · L45 로컬 적용, 배포 BLOCKED

- 잠금 21920/58111, HEAD 7094bc9be76d681de261237f361e4d30629518f9. 아래 L45 후보 416개를 data/context-swaps.json에 이미 반영(1093→1509), tests/public-book-v301.test.ts 수 갱신. 중복 추가 금지. 두 파일과 이 체크포인트 미커밋. 운영 193fca8 / Pages 64363bd 유지, 채점·개인 기록 미변경.
- git diff --check, 기존 1093 보존·후보 416 일치, node scripts/run-tests.mjs tests/public-book-v301.test.ts, pnpm exec eslint tests/public-book-v301.test.ts, pnpm security:audit exit 0. 단일 작업자 node scripts/verify-project.mjs 타입검사 직전 2958/12587 MiB로 exit 75, 자원 대기 exit 75. 13:38 1510/11643 MiB. 전체 검사·빌드·산출물 감사·실화면·배포 미수행.
- 다음: 정상 잠금·물리/commit 각 3072 MiB 이상, SHA·작업 소유 확인 → 전체 검사 → 깨끗한 후보(문서 포함) → output/dec18-L45-pages.cjs의 HEAD~12·운영 SHA 재확인 및 새 빌드·감사·격리 화면 후 기존 Pages만 배포/검증.

### 2026-12-18 13:02 KST · A L45 누적 문맥 해설 후보 416개 · BLOCKED

- 기준 88ca4ece3931a12336676529bf07fa73fce6366b, 잠금 34584/67484. 운영 193fca823f7b6606bb4f966b77d052561dccdb2c / Pages 64363bda9b26c21f7c1f351f0b239a870242dc0d 유지. V501·V601·APPENDIX 001/002 각 10개 추가. L36~L44 포함 누적본만 사용: output/dec18-L45-candidate.json (SHA256 8782e20f80f20642424dc4c3427de93b4975d7fe7ad1473901464b4f5e2e0abe), output/dec18-L45-dispositions.json.
- node --max-old-space-size=480 --import tsx output/dec18-L41-preview.cjs 45 exit 0: 기존 L44 해시·376개 보존, 프로세스 내 OEWN 416개 뜻 ID·품사 대조, getContextSwap 예상 382/388/405/476, 고유 1509·남은 3424, 예문 4527 중복 없음. 운영 고유 1093·남은 3840. 앱·정답·기록 미변경.
- 자원 검사 exit 2: 959 MiB physical / 12337.27734375 MiB commit. 둘 다 3072 MiB 이상이면 해시·기준·소유권 대조 후 L45만 data/context-swaps.json에 추가, tests/public-book-v301.test.ts 수 갱신 → 영향·전체·보안·새 빌드/감사·격리 화면·배포/운영 확인. 미실시. 다음 검토: study-05749·study-08724·final-word:850000527·final-word:850010478. L41-preview.cjs에 묶음 번호를 전달해 재사용.

### 2026-12-18 12:07 KST · A L44 누적 문맥 해설 후보 376개 · BLOCKED

- 기준 2ef3b0c68a7574cefbe7740bcac347dd03760745, 잠금 37464/13874. 운영 193fca823f7b6606bb4f966b77d052561dccdb2c / Pages 64363bda9b26c21f7c1f351f0b239a870242dc0d 유지. V501·V601·APPENDIX 001/002 각 10개 추가. L36~L43 포함 누적본만 사용: output/dec18-L44-candidate.json (SHA256 e93ec8d79ae66641f877bce1f92a87b3b45a42e57f561cbef095d560b52e5883), output/dec18-L44-dispositions.json.
- node --max-old-space-size=480 --import tsx output/dec18-L41-preview.cjs 44 exit 0: 기존 L43 해시·336개 보존, 프로세스 내 OEWN 376개 뜻 ID·품사 대조, getContextSwap 예상 372/378/395/466, 고유 1469·남은 3464, 예문 4407 중복 없음. 운영 고유 1093·남은 3840. 앱·정답·기록 미변경.
- 자원 검사 exit 2: 2483 MiB physical / 11878.73046875 MiB commit. 둘 다 3072 MiB 이상이면 해시·기준·소유권 대조 후 L44만 data/context-swaps.json에 추가, tests/public-book-v301.test.ts 수 갱신 → 영향·전체·보안·새 빌드/감사·격리 화면·배포/운영 확인. 미실시. 다음 검토: study-05733·study-08705·final-word:850000498·final-word:850010462. L41-preview.cjs에 묶음 번호를 전달해 재사용.

### 2026-12-18 11:06 KST · A L43 누적 문맥 해설 후보 336개 · BLOCKED

- 기준 a914fd33497248dba26a45eac6c98a7ba4fd4745, 잠금 24488/17929. 운영 193fca823f7b6606bb4f966b77d052561dccdb2c / Pages 64363bda9b26c21f7c1f351f0b239a870242dc0d 유지. V501·V601·APPENDIX 001/002 각 12개 추가. L36~L42 포함 누적본만 사용: output/dec18-L43-candidate.json (SHA256 f8d099f11c8128f2d2c48e63a5e50c00ea166d8180ffbf44cf4031ec4d98f73c), output/dec18-L43-dispositions.json.
- node --max-old-space-size=480 --import tsx output/dec18-L41-preview.cjs 43 exit 0: 기존 L42 해시·288개 보존, 프로세스 내 OEWN 336개 뜻 ID·품사 대조, getContextSwap 예상 362/368/385/456, 고유 1429·남은 3504, 예문 4287 중복 없음. 운영 고유 1093·남은 3840. 앱·정답·기록 미변경.
- 자원 검사 exit 2: 1389 MiB physical / 11088.99609375 MiB commit. 둘 다 3072 MiB 이상이면 해시·기준·소유권 대조 후 L43만 data/context-swaps.json에 추가, tests/public-book-v301.test.ts 수 갱신 → 영향·전체·보안·새 빌드/감사·격리 화면·배포/운영 확인. 미실시. 다음 검토: study-05701·study-08690·final-word:850000473·final-word:850010434. L41-preview.cjs에 묶음 번호를 전달해 재사용.

### 2026-12-18 10:06 KST · A L42 누적 문맥 해설 후보 288개 · BLOCKED

- 기준 855ce5876ae1c9cf03589c804281d132921486db, 잠금 19900/33012. 운영 193fca823f7b6606bb4f966b77d052561dccdb2c / Pages 64363bda9b26c21f7c1f351f0b239a870242dc0d 유지. V501·V601·APPENDIX 001/002 각 12개 추가. L36~L41 포함 누적본만 사용: output/dec18-L42-candidate.json (SHA256 c1e0aedbd8f0c197e02c92188cc5c304a387df56d5e1e14282c432bd6965c4e1), output/dec18-L42-dispositions.json.
- node --max-old-space-size=480 --import tsx output/dec18-L41-preview.cjs 42 exit 0: 기존 L41 해시·240개 보존, 프로세스 내 OEWN 288개 뜻 ID·품사 대조, getContextSwap 예상 350/356/373/444, 고유 1381·남은 3552, 예문 4143 중복 없음. 운영 고유 1093·남은 3840. 앱·정답·기록 미변경.
- 자원 검사 exit 2: 944 MiB physical / 14963.75390625 MiB commit. 둘 다 3072 MiB 이상이면 해시·기준·소유권 대조 후 L42만 data/context-swaps.json에 추가, tests/public-book-v301.test.ts 수 갱신 → 영향·전체·보안·새 빌드/감사·격리 화면·배포/운영 확인. 미실시. 다음 검토: study-05680·study-08671·final-word:850000453·final-word:850010420. L41-preview.cjs에 묶음 번호를 전달해 재사용.

### 2026-12-18 09:04 KST · A L41 누적 문맥 해설 후보 240개 · BLOCKED

- 기준 9e6e1441de4cb43dfa6598227e7f958dfecbba11, 잠금 35364/53608. 운영 193fca823f7b6606bb4f966b77d052561dccdb2c / Pages 64363bda9b26c21f7c1f351f0b239a870242dc0d 유지. V501·V601·APPENDIX 001/002 각 12개 추가. L36~L40 포함 누적본만 사용: output/dec18-L41-candidate.json (SHA256 e0581def29067d6cb88b21ff9a0f13a7141198dac9661d56027c0ac5aeed7a1d), output/dec18-L41-dispositions.json.
- node --max-old-space-size=480 --import tsx output/dec18-L41-preview.cjs 41 exit 0: 기존 L40 해시·192개 보존, 프로세스 내 OEWN 240개 뜻 ID·품사 대조, getContextSwap 예상 338/344/361/432, 고유 1333·남은 3600, 예문 3999 중복 없음. 운영 고유 1093·남은 3840. 앱·정답·기록 미변경.
- 자원 검사 exit 2: 866 MiB physical / 15090.765625 MiB commit. 둘 다 3072 MiB 이상이면 해시·기준·소유권 대조 후 L41만 data/context-swaps.json에 추가, tests/public-book-v301.test.ts 수 갱신 → 영향·전체·보안·새 빌드/감사·격리 화면·배포/운영 확인. 미실시. 다음 검토: study-05656·study-08655·final-word:850000425·final-word:850010403. 다음 후보부터 L41-preview.cjs에 묶음 번호를 전달해 재사용.

### 2026-12-18 08:02 KST · A L40 누적 문맥 해설 후보 192개 · BLOCKED

- 기준 aba33616126979de5590a4f1f13e0f23686cf3fe, 잠금 22624/63126. 운영 193fca823f7b6606bb4f966b77d052561dccdb2c / Pages 64363bda9b26c21f7c1f351f0b239a870242dc0d 유지. V501·V601·APPENDIX 001/002 각 10개 추가. L36~L39 포함 누적본만 사용: output/dec18-L40-candidate.json (SHA256 d8c201f9c3849c63fe85d70d5bdb28c31dc5e5f44bb90283b7aba28c7ef7cb35), output/dec18-L40-dispositions.json.
- node --max-old-space-size=480 --import tsx output/dec18-L40-preview.cjs exit 0: 기존 L39 해시·152개 보존, 프로세스 내 OEWN 192개 뜻 ID·품사 대조, getContextSwap 예상 326/332/349/420, 고유 1285·남은 3648, 예문 3855 중복 없음. 운영 고유 1093·남은 3840. 앱·정답·기록 미변경.
- 자원 검사 exit 2: 1025 MiB physical / 15207.3515625 MiB commit. 둘 다 3072 MiB 이상이면 해시·기준·소유권 대조 후 L40만 data/context-swaps.json에 추가, tests/public-book-v301.test.ts 수 갱신 → 영향·전체·보안·새 빌드/감사·격리 화면·배포/운영 확인. 미실시. 다음 검토: study-05624·study-08634·final-word:850000389·final-word:850010386.

### 2026-12-18 07:02 KST · A L39 누적 문맥 해설 후보 152개 · BLOCKED

- 기준 237758d97f35c0a72cc03a711dfd72d5abe84192, 잠금 9140/89405. 운영 193fca823f7b6606bb4f966b77d052561dccdb2c / Pages 64363bda9b26c21f7c1f351f0b239a870242dc0d 유지. V501·V601·APPENDIX 001/002 각 10개 추가. L36~L38 포함 누적본만 사용: output/dec18-L39-candidate.json (SHA256 ff889259293b1dc0f22f7b08dbae6435d34e473d7c05dc69e6890dacb60f4a9f), output/dec18-L39-dispositions.json.
- node --max-old-space-size=768 --import tsx output/dec18-L39-preview.cjs exit 0: 기존 L38 해시·112개 보존, 프로세스 내 OEWN 152개 뜻 ID·품사 대조, getContextSwap 예상 316/322/339/410, 고유 1245·남은 3688, 예문 3735 중복 없음. 운영 고유 1093·남은 3840. 앱·정답·기록 미변경.
- 자원 검사 exit 2: 1205 MiB physical / 15192.21875 MiB commit. 둘 다 3072 MiB 이상이면 해시·기준·소유권 대조 후 L39만 data/context-swaps.json에 추가, tests/public-book-v301.test.ts 수 갱신 → 영향·전체·보안·새 빌드/감사·격리 화면·배포/운영 확인. 미실시. 다음 검토: study-05615·study-08625·final-word:850000365·final-word:850010372.

### 2026-12-18 06:05 KST · A L38 누적 문맥 해설 후보 112개 · BLOCKED

- 기준 61345f146e36359ee1dfc62283d75222935e7357, 잠금 35156/87186. 운영 193fca823f7b6606bb4f966b77d052561dccdb2c / Pages 64363bda9b26c21f7c1f351f0b239a870242dc0d 유지. V501·V601·APPENDIX 001/002 각 10개 추가. L36·L37 포함 누적본만 사용: output/dec18-L38-candidate.json (SHA256 5bfe3c6f69a6938e2e4d48c4a8a18b89bec3deee56d7cedd43993f5126df77ed), output/dec18-L38-dispositions.json.
- node --max-old-space-size=768 --import tsx output/dec18-L38-preview.cjs exit 0: 기존 L37 보존, 프로세스 내 OEWN 112개 뜻 ID·품사 대조, getContextSwap 예상 306/312/329/400, 고유 1205·남은 3728, 예문 3615 중복 없음. 운영 고유 1093·남은 3840. 앱·정답·기록 미변경.
- 자원 검사 exit 2: 1383 MiB physical / 15158.8515625 MiB commit. 둘 다 3072 MiB 이상이면 해시·기준·소유권 대조 후 L38만 data/context-swaps.json에 추가, tests/public-book-v301.test.ts 수 갱신 → 영향·전체·보안·새 빌드/감사·격리 화면·배포/운영 확인. 미실시. 다음 검토: study-05579·study-08610·final-word:850000344·final-word:850010356.

### 2026-12-18 04:55 KST · A L37 누적 문맥 해설 후보 72개 · BLOCKED

- 기준 2f55a25811deca2769a1445edd71d4a4974240ec, 잠금 30760/27782. 운영 193fca823f7b6606bb4f966b77d052561dccdb2c / Pages 64363bda9b26c21f7c1f351f0b239a870242dc0d 유지. V501·V601·APPENDIX 001/002 각 8개 추가. **L36 40개 포함 누적본만 사용**: output/dec18-L37-candidate.json (SHA256 2bd2ccbda16cec90766e19fc2bb5396ce6f6a1a7f69532c9b72f1504e773f51b), output/dec18-L37-dispositions.json.
- node --max-old-space-size=768 --import tsx output/dec18-L37-preview.cjs exit 0: 기존 L36 보존, 프로세스 내 OEWN 72개 뜻·품사 대조, getContextSwap 예상 296/302/319/390, 고유 1165·남은 3768, 예문 3495 중복 없음. 운영 고유 1093·남은 3840. 앱·정답·기록 미변경.
- 자원 검사 exit 2: 가용 물리 2052 MiB, commit 15124.5 MiB. 둘 다 3072 MiB 이상이면 해시·기준·소유권 대조 후 L37만 data/context-swaps.json에 추가, tests/public-book-v301.test.ts 수 갱신 → 영향·전체·보안·새 빌드/감사·격리 화면·배포/운영 확인. 미실시. 이후 study-05574·study-08603·final-word:850000338·850010342 검토.

### 2026-12-18 03:59 KST · A L36 문맥 해설 후보 40개 · BLOCKED

- 기준 d9ff4ef8edb49fa1f3fb1562c3a35a8c7b811e92, 잠금 25688/61897. 운영 193fca823f7b6606bb4f966b77d052561dccdb2c / Pages 64363bda9b26c21f7c1f351f0b239a870242dc0d 유지. V501·V601·APPENDIX 001/002 각 10개, output/dec18-L36-candidate.json (SHA256 5e4e9ac2df1aa0db92cc530b4431001b23ebc54723272008ed16de75e7934d80), output/dec18-L36-dispositions.json. 앱·정답·기록 미변경.
- node --max-old-space-size=768 --import tsx output/dec18-L36-preview.cjs exit 0: 프로세스 안에서만 후보 추가, OEWN 40개 뜻·품사 대조, 현행 getContextSwap 연결 예상 288/294/311/382, 고유 1133·남은 3800, 예문 3399 중복 없음. 운영은 고유 1093·남은 3840.
- 메모리 검사 exit 2: 가용 물리 1994 MiB, commit 15043 MiB. 둘 다 3072 MiB 이상이면 새 작성 전 후보 해시·기준·소유권 대조 → data/context-swaps.json에 rows 추가 및 tests/public-book-v301.test.ts 예상 수 갱신 → 영향·전체·보안·빌드/감사·격리 화면·배포/운영 확인. 모두 미실시. 이후 study-05546, study-08555, final-word:850000323, final-word:850010294 검토.

### 2026-12-18 03:05:46 KST · A L35 문맥 해설 운영 확인

- 기준 7191f7ce45cb4345034416837808986d1a4cbec8, 잠금 23160/70077. data/context-swaps.json·tests/public-book-v301.test.ts. output/dec18-L35-dispositions.json. V501 278/1395, V601 284/1654, APPENDIX 001 301/800, 002 372/1439. 각 8개 추가, 총 1093 ID·1235 연결, 남은 고유 ID 3840. 다음 검토 study-05539·study-08537·final-word:850000317·850010253. complaisance·conation·brunt 별도 대조. 원뜻·채점·기록 불변.
- git diff --check, node scripts/run-tests.mjs tests/public-book-v301.test.ts, pnpm exec eslint tests/public-book-v301.test.ts, node scripts/verify-project.mjs(1040 통과/1 skip), pnpm security:audit(0건), node scripts/build-production-web.mjs output/dec18-L35-web·감사 및 output/dec18-L35-pages.cjs approved 전부 exit 0.
- 193fca823f7b6606bb4f966b77d052561dccdb2c → Pages 64363bda9b26c21f7c1f351f0b239a870242dc0d. [Actions](https://github.com/kkyj000807-commits/vocaknio-quiz/actions/runs/50121533014) 성공, clean 1.0/1.29, 운영 자산 9개 일치. Chromium 360px 로컬·운영 각 32카드 뜻·대체표현·예문·해석·판별·가림, 로컬 3화면 V301 20문항 응답 복원·태블릿 회전 통과. 실기기·마스터 동기화·전체 의미 검수 미확인.

### 2026-12-18 02:04:47 KST · A L34 전용 문맥 해설 운영 확인

- 잠금 19472/39794. 기준 dc9f00433b851ca2a811d67f50e38c0edaa312f7. data/context-swaps.json·tests/public-book-v301.test.ts. 검수표 output/dec18-L34-dispositions.json. V501 270/1395, V601 276/1654, APPENDIX 001 293/800, 002 364/1439. 각각 9개 추가, 총 1061 ID·1203 연결, 남은 고유 ID 3872. 다음 검토 study-05531·study-08509·final-word:850000288·850010234, 보류 목록 유지. 채점·원뜻·배열·기록 불변.
- node scripts/run-tests.mjs tests/public-book-v301.test.ts 최초 exit 1(clemency 기존 예문과 중복), 새 문맥으로 변경 후 exit 0. git diff --check, pnpm exec eslint tests/public-book-v301.test.ts, node scripts/verify-project.mjs(1040 통과/1 skip), pnpm security:audit(0건), node scripts/build-production-web.mjs output/dec18-L34-web·감사 및 output/dec18-L34-pages.cjs approved exit 0.
- 8a778dfba9dbd755367816f3abeb378f7c70850a → Pages a53d2dfa522061a417688828b1fed5ef4b4f38a2. [Actions](https://github.com/kkyj000807-commits/vocaknio-quiz/actions/runs/50108827767) 성공, clean 1.0/1.29, 운영 자산 9개 일치. 로컬·운영 Chromium 360px 각 36카드 정의·직역·의역·세 표현·해석·판별·가림, 로컬 3화면 V301 20문항 응답 복원·회전 통과. 실기기·마스터 동기화·전체 의미 검수 미확인.

### 2026-12-18 01:48:22 KST · FT-GP1 기본 회독 운영 확인

- 기준 16cedd924634c1cf3c275af58711df069a95324b, 잠금 23360/27882. lib/grammar-reading.ts · components/grammar-recall.tsx · tests/grammar-recall.test.ts. GP 001~004 강의 근거 8시점, 독립 요약·메모 분리·인출 대조 후 공개. 005~120 근거 대기. 기기 실측 미확인.
- 최초 테스트 fixture chapter 누락 exit 1 수정, 자원 검사 exit 2 회복 후 재개. 문법 10 통과, ESLint·diff·verify-project(1040 통과/1 skip)·security:audit·build-production-web output/dec18-gp1-web 및 감사·dec18-gp1-pages.cjs approved exit 0. Chromium 로컬 메모 복원, 로컬·운영 360/800 회독·가림·대조·FT-MULTI 확인.
- c16d3f559596b68a69c483928b52b97f32aeb1e8 → Pages 4c3ee8cf52966d158ae2d94095b5d6cd0fb98933. [Actions](https://github.com/kkyj000807-commits/vocaknio-quiz/actions/runs/50105228538) 성공, clean 1.0/1.29 운영 자산 9개 일치.

### 2026-12-18 01:33:47 KST · FT-MULTI 문풀·단어장 시험 범위 복수 선택 운영 확인

- 요청: 범주별 추가·해제, 마지막 해제 시 전체, 단어장 시험 설정 일치. 잠금 28020/89375, 기준 1162d217de552644b91c110053edd769f493a9eb. QuizRangePicker·quiz-ranges와 문풀·단어장·quiz-engine 연결(테스트 포함 12파일). 검색·북마크 유지, 학습 데이터·저장 키 변경 없음. L33 범위 유지.
- 영향 검사 최초 exit 1(테스트 선언 중복) 수정 후 105+1 통과. 전체 검사 최초 exit 1(카드 테스트 범위 mock 누락) 수정 후 layout 12 통과. git diff --check, 관련 ESLint, node scripts/verify-project.mjs(1039 통과/1 skip), pnpm security:audit(0건), node scripts/build-production-web.mjs output/dec18-multi-web 및 감사 exit 0. output/dec18-multi-pages.cjs approved는 240ms 연타 방지 중 이전 버튼을 누른 검사로 exit 1. 검사 간격 수정, 같은 산출물 recheck exit 0.
- d11e90f811bc26e057738026d293ca10bbd51847 → Pages bd9cbcca8eef199a14fe1c0168c4c79e41c71aec. [Actions](https://github.com/kkyj000807-commits/vocaknio-quiz/actions/runs/50102294883) 성공. clean 1.0/1.29, 운영 자산 9개 일치. 로컬·운영 Chromium 360px 복수 토글/마지막 해제/4범위·단어장 6유형/5문제·선지 가림·재접속. 로컬 혼합 10문항 응답 복원, V301 20문항 3화면 및 회전 통과. 실기기 iOS·Android 미검증.

### 2026-12-18 01:06:12 KST · A L33 전용 문맥 해설 운영 확인

- 잠금 37072/18292. 기준 845766dcfb181f967272bbbb681bb48497c12647. data/context-swaps.json·tests/public-book-v301.test.ts. 검수표 output/dec18-L33-dispositions.json. 64 ID 추가·67개 연결(공유 3). V501 261/1395, V601 267/1654, APPENDIX 001 284/800, 002 355/1439. 총 1025 ID·1167개 연결, 남은 고유 ID 3908. 채점·원뜻·배열·기록 불변.
- git diff --check, node scripts/run-tests.mjs tests/public-book-v301.test.ts, pnpm exec eslint tests/public-book-v301.test.ts, node scripts/verify-project.mjs (1037 통과/1 skip), pnpm security:audit (0건), node scripts/build-production-web.mjs output/dec18-L33-web 및 감사 exit 0. output/dec17-L19-pages.cjs L33 approved: push 성공 후 Actions 대기 시간 초과 exit 1, 동일 SHA live 확인 exit 0.
- 소스 f516ad8c6934787de4c5612f0e795b7e5abb92ca → Pages 8701ad794ca57cab36118ff15be44d1d5fc99c11. [Actions](https://github.com/kkyj000807-commits/vocaknio-quiz/actions/runs/50095773142) 성공. clean 1.0/1.29, 자산 9개 일치. 로컬·운영 Chromium 360px 각 12카드(공유 gullible 가림·복원 포함). localhost V301 20문항 중 1응답·위치·선지 복원 3화면 및 태블릿 회전 통과. 실제 기기 및 전수 의미 검수·마스터 동기화 미확인.
- 다음 Check study-05529, study-08585, final-word:850000313, final-word:850010329. Hold conflicting glosses per L33 dispositions. 통계·강의·문항 작업 미포함.

### 2026-12-18 00:06:00 KST · A L32 전용 문맥 해설 운영 확인

- 잠금 29472/31781. 기준 0a92d7c93884d077ee85f86f59cc82f3ae6fa4f4. data/context-swaps.json·tests/public-book-v301.test.ts. 검수표 output/dec17-L32-dispositions.json. 60 ID 추가·65개 연결(공유 5). V501 246/1395, V601 252/1654, APPENDIX 001 266/800, 002 336/1439. 총 961 ID·1100개 연결, 남은 고유 ID 3972. 채점·원뜻·배열·기록 불변.
- git diff --check, node scripts/run-tests.mjs tests/public-book-v301.test.ts, pnpm exec eslint tests/public-book-v301.test.ts, node scripts/verify-project.mjs (1037 통과/1 skip), pnpm security:audit (0건), node scripts/build-production-web.mjs output/dec17-L32-web 및 감사, output/dec17-L19-pages.cjs L32 모두 exit 0.
- 소스 b5c25c04568c68b1123c91c9ca1f003accee5929 → Pages fb8430920afd860f01f860db94f64fe66f6d186e. [Actions](https://github.com/kkyj000807-commits/vocaknio-quiz/actions/runs/50083668169) 성공. clean 1.0/1.29, 자산 9개 일치. 로컬·운영 Chromium 360px 각 12카드(공유 enervate 가림·복원 포함). localhost V301 20문항 중 1응답·위치·선지 복원 3화면 및 태블릿 회전 통과. 실제 기기 및 전수 의미 검수·마스터 동기화 미확인.
- 다음 Check study-05507, study-08563, final-word:850000290, final-word:850010306. Hold conflicting glosses per L32 dispositions. 통계·강의·문항 작업 미포함.

### 2026-12-17 23:01:16 KST · A L31 전용 문맥 해설 운영 확인

- 잠금 28588/47342. 기준 7cd67bf9ae8976fee607f81398aa739e9f38edbc. data/context-swaps.json·tests/public-book-v301.test.ts. 검수표 output/dec17-L31-dispositions.json. 58 ID 추가·67개 연결(공유 9). V501 234/1395, V601 236/1654, APPENDIX 001 249/800, 002 316/1439. 총 901 ID·1035개 연결, 남은 고유 ID 4032. 채점·원뜻·배열·기록 불변.
- git diff --check, node scripts/run-tests.mjs tests/public-book-v301.test.ts, pnpm exec eslint tests/public-book-v301.test.ts, node scripts/verify-project.mjs (1037 통과/1 skip), pnpm security:audit (0건), node scripts/build-production-web.mjs output/dec17-L31-web 및 감사, output/dec17-L19-pages.cjs L31 모두 exit 0.
- 소스 354b2feff6893655affbaaf742981ad44dd36020 → Pages a58baec217340f8c94cd1d52387b7faf0140cef8. [Actions](https://github.com/kkyj000807-commits/vocaknio-quiz/actions/runs/50070173399) 성공. clean 1.0/1.29, 자산 9개 일치. 로컬·운영 Chromium 360px 각 12카드(공유 elicit 가림·복원 포함). localhost V301 20문항 중 1응답·위치·선지 복원 3화면 및 태블릿 회전 통과. 실제 기기 및 전수 의미 검수·마스터 동기화 미확인.
- 다음 Check study-05487, study-08539, final-word:850000265, final-word:850010275. Hold conflicting glosses per L31 dispositions. 통계·강의·문항 작업 미포함.

### 2026-12-17 22:02:11 KST · A L30 전용 문맥 해설 운영 확인

- 잠금 30048/50401. 기준 792176b16f43637bdac871abb6eea719e8873d08. data/context-swaps.json·tests/public-book-v301.test.ts. 검수표 output/dec17-L30-dispositions.json. 52 ID 추가·62개 연결(공유 10). V501 222/1395, V601 224/1654, APPENDIX 001 231/800, 002 291/1439. 총 843 ID·968개 연결, 남은 고유 ID 4090. 채점·원뜻·배열·기록 불변.
- git diff --check, node scripts/run-tests.mjs tests/public-book-v301.test.ts, pnpm exec eslint tests/public-book-v301.test.ts, node scripts/verify-project.mjs (1037 통과/1 skip), pnpm security:audit (0건), node scripts/build-production-web.mjs output/dec17-L30-web 및 감사, output/dec17-L19-pages.cjs L30 모두 exit 0.
- 소스 807b3d2d7a6d1719d6f96087e8d1180e923c24db → Pages 06ca869a8c5c404f122cde47148525be988de9e7. [Actions](https://github.com/kkyj000807-commits/vocaknio-quiz/actions/runs/50058728646) 성공. clean 1.0/1.29, 자산 9개 일치. 로컬·운영 Chromium 360px 각 12카드(공유 discrepancy 가림·복원 포함). localhost V301 20문항 중 1응답·위치·선지 복원 3화면 및 태블릿 회전 통과. 실제 기기 및 전수 의미 검수·마스터 동기화 미확인.
- 다음 Check study-05464, study-08518, final-word:850000240, final-word:850010244. Hold conflicting glosses per L30 dispositions. 통계·강의·문항 작업 미포함.

### 2026-12-17 20:57:59 KST · A L29 전용 문맥 해설 운영 확인

- 잠금 35276/27118. 기준 066e956ff47c155af210073315c4ec7504fea41b. data/context-swaps.json·tests/public-book-v301.test.ts. 검수표 output/dec17-L29-dispositions.json. 66 ID 추가·76개 연결(공유 10). V501 210/1395, V601 212/1654, APPENDIX 001 216/800, 002 268/1439. 총 791 ID·906개 연결, 남은 고유 ID 4142. 채점·원뜻·배열·기록 불변.
- git diff --check, node scripts/run-tests.mjs tests/public-book-v301.test.ts, pnpm exec eslint tests/public-book-v301.test.ts, node scripts/verify-project.mjs (1037 통과/1 skip), pnpm security:audit (0건), node scripts/build-production-web.mjs output/dec17-L29-web 및 감사, output/dec17-L19-pages.cjs L29 모두 exit 0.
- 소스 51e7dea23fdb0602934128a904784b34a6563822 → Pages c3cd9559eb38ce5321c6c9ca374faab4751e513f. [Actions](https://github.com/kkyj000807-commits/vocaknio-quiz/actions/runs/50047224329) 성공. clean 1.0/1.29, 자산 9개 일치. 로컬·운영 Chromium 360px 각 12카드(공유 diffidence 가림·복원 포함). localhost V301 20문항 중 1응답·위치·선지 복원 3화면 및 태블릿 회전 통과. 실제 기기 및 전수 의미 검수·마스터 동기화 미확인.
- 다음 Check study-05433, study-08491, final-word:850000202, final-word:850010212. Hold conflicting glosses per L29 dispositions. 통계·강의·문항 작업 미포함.

### 2026-12-17 19:57:53 KST · A L28 전용 문맥 해설 운영 확인

- 잠금 28368/6114. 기준 463461dd045983a2b4666cb2779be6ed97ceaca3. data/context-swaps.json·tests/public-book-v301.test.ts. 검수표 output/dec17-L28-dispositions.json. 63 ID 추가·74개 연결(공유 11). V501 194/1395, V601 197/1654, APPENDIX 001 196/800, 002 243/1439. 총 725 ID·830개 연결, 남은 고유 ID 4208. 채점·원뜻·배열·기록 불변.
- 초기 물리 메모리 미달 exit 2, 전체 검사와 빌드 직전 각각 3GiB 이상 exit 0 확인. git diff --check, node scripts/run-tests.mjs tests/public-book-v301.test.ts, pnpm exec eslint tests/public-book-v301.test.ts, node scripts/verify-project.mjs (1037 통과/1 skip), pnpm security:audit (0건), node scripts/build-production-web.mjs output/dec17-L28-web 및 감사, output/dec17-L19-pages.cjs L28 모두 exit 0.
- 소스 905351a4c2cfd7aa6ad8353ca3bdbe9d7ff5bf4e → Pages 79c4b8a9b716b94a315ddbe625ad54de444a3509. [Actions](https://github.com/kkyj000807-commits/vocaknio-quiz/actions/runs/50036639620) 성공. clean 1.0/1.29, 자산 9개 일치. 로컬·운영 Chromium 360px 각 12카드(공유 cozen 가림·복원 포함). localhost V301 20문항 중 1응답·위치·선지 복원 3화면 및 태블릿 회전 통과. 실제 기기 및 전수 의미 검수·마스터 동기화 미확인.
- 다음 Check study-05374, study-08418, final-word:850000133, final-word:850010131. Hold conflicting glosses per L28 dispositions. 통계·강의·문항 작업 미포함.

### 2026-12-17 18:54:40 KST · A L27 전용 문맥 해설 운영 확인

- 잠금 18912/88420. 기준 3a6a264136c14be438e21bdc78fc8753ec80cf65. data/context-swaps.json·tests/public-book-v301.test.ts. 검수표 output/dec17-L27-dispositions.json. 60 ID 추가·74개 연결(공유 14). V501 178/1395, V601 183/1654, APPENDIX 001 175/800, 002 220/1439. 총 662 ID·756개 연결, 남은 고유 ID 4271. 채점·원뜻·배열·기록 불변.
- git diff --check, node scripts/run-tests.mjs tests/public-book-v301.test.ts, pnpm exec eslint tests/public-book-v301.test.ts, node scripts/verify-project.mjs (1037 통과/1 skip), pnpm security:audit (0건), node scripts/build-production-web.mjs output/dec17-L27-web 및 감사, output/dec17-L19-pages.cjs L27 모두 exit 0.
- 소스 b7afe3f8581a85a6f56217f9b90bbc23563e18c8 → Pages a6296e76388ec60dfb3a94219e3998e73f6ed5bf. [Actions](https://github.com/kkyj000807-commits/vocaknio-quiz/actions/runs/50025375845) 성공. clean 1.0/1.29, 자산 9개 일치. 로컬·운영 Chromium 360px 각 12카드(공유 concomitant 가림·복원 포함). localhost V301 20문항 중 1응답·위치·선지 복원 3화면 및 태블릿 회전 통과. 실제 기기 및 전수 의미 검수·마스터 동기화 미확인.
- 다음 Check study-05376, study-08419, final-word:850000098, final-word:850010124. Hold conflicting glosses per L27 dispositions. 통계·강의·문항 작업 미포함.

### 2026-12-17 17:54:51 KST · A L26 전용 문맥 해설 운영 확인

- 잠금 4620/93347. 기준 1dc3a73b1d32a2c8f681644afcb10bccfb27ead5. data/context-swaps.json·tests/public-book-v301.test.ts. 검수표 output/dec17-L26-dispositions.json. 52 ID 추가·61개 연결(공유 9). V501 163/1395, V601 170/1654, APPENDIX 001 157/800, 002 192/1439. 총 602 ID·682개 연결, 남은 고유 ID 4331. 채점·원뜻·배열·기록 불변.
- git diff --check, node scripts/run-tests.mjs tests/public-book-v301.test.ts, pnpm exec eslint tests/public-book-v301.test.ts, node scripts/verify-project.mjs (1037 통과/1 skip), pnpm security:audit (0건), node scripts/build-production-web.mjs output/dec17-L26-web 및 감사, output/dec17-L19-pages.cjs L26 모두 exit 0.
- 소스 2d4a05b44dcdf098cdccb3ff25b92e251d51396a → Pages 3a8f87b35500c59678c9b0607b33113663619990. [Actions](https://github.com/kkyj000807-commits/vocaknio-quiz/actions/runs/50014620857) 성공. clean 1.0/1.29, 자산 9개 일치. 로컬·운영 Chromium 360px 각 12카드(공유 chicanery 가림·복원 포함). localhost V301 20문항 중 1응답·위치·선지 복원 3화면 및 태블릿 회전 통과. 실제 기기 및 전수 의미 검수·마스터 동기화 미확인.
- 다음 Check study-05367, study-08421, final-word:850000116, final-word:850010151. Hold conflicting glosses per L26 dispositions. 통계·강의·문항 작업 미포함.

### 2026-12-17 16:50:30 KST · A L25 전용 문맥 해설 운영 확인

- 잠금 21588/22309. 기준 ebb5352cc971d9e68e7aebfb2f9df93a2c46daa1. data/context-swaps.json·tests/public-book-v301.test.ts. 검수표 output/dec17-L25-dispositions.json. 53 ID 추가·58개 연결(공유 5). V501 151/1395, V601 158/1654, APPENDIX 001 141/800, 002 171/1439. 총 550 ID·621개 연결, 남은 고유 ID 4383. 채점·원뜻·배열·기록 불변.
- git diff --check, node scripts/run-tests.mjs tests/public-book-v301.test.ts, pnpm exec eslint tests/public-book-v301.test.ts, node scripts/verify-project.mjs (1037 통과/1 skip), pnpm security:audit (0건), node scripts/build-production-web.mjs output/dec17-L25-web 및 감사, output/dec17-L19-pages.cjs L25 모두 exit 0.
- 소스 aa8cecddf2789e7200d4767faf888181744f19f4 → Pages 699ebf505024df0198f16731c769b7b6c8667a4c. [Actions](https://github.com/kkyj000807-commits/vocaknio-quiz/actions/runs/50004192075) 성공. clean 1.0/1.29, 자산 9개 일치. 로컬·운영 Chromium 360px 각 12카드(공유 cadge 가림·복원 포함). localhost V301 20문항 중 1응답·위치·선지 복원 3화면 및 태블릿 회전 통과. 실제 기기 및 전수 의미 검수·마스터 동기화 미확인.
- 다음 Check study-05316, study-08285, final-word:850000094, final-word:850010083. Keep unresolved senses in L25 dispositions separate. 통계·강의·문항 작업 미포함.

### 2026-12-17 15:46:45 KST · A L24 전용 문맥 해설 운영 확인

- 잠금 37340/21563. 기준 5a958ca99691fddaab23512186c23d40008d66b1. data/context-swaps.json·tests/public-book-v301.test.ts. 검수표 output/dec17-L24-dispositions.json. 56 ID 추가·69개 연결(공유 13). V501 137/1395, V601 144/1654, APPENDIX 001 126/800, 002 156/1439. 총 497 ID·563개 연결, 남은 고유 ID 4436. 채점·원뜻·배열·기록 불변.
- git diff --check, node scripts/run-tests.mjs tests/public-book-v301.test.ts, pnpm exec eslint tests/public-book-v301.test.ts, node scripts/verify-project.mjs (1037 통과/1 skip), pnpm security:audit (0건), node scripts/build-production-web.mjs output/dec17-L24-web 및 감사, output/dec17-L19-pages.cjs L24 모두 exit 0.
- 소스 e6e1ab1e12e7d8025eee4e38fd410f5b36066687 → Pages 79fa6ac6dcb96156e2860c0d8deb6c95a4a762c3. [Actions](https://github.com/kkyj000807-commits/vocaknio-quiz/actions/runs/49994768213) 성공. clean 1.0/1.29, 자산 9개 일치. 로컬·운영 Chromium 360px 각 12카드(공유 burgeon 가림·복원 포함). localhost V301 20문항 중 1응답·위치·선지 복원 3화면 및 태블릿 회전 통과. 실제 기기 및 전수 의미 검수·마스터 동기화 미확인.
- 다음 study-05231 / study-08277 / final-word:850000087 / final-word:850010078. study-05228 관할별 차이, 08233·08251·08270 등 원뜻 검토 보류. 통계·강의·문항 작업 미포함.

### 2026-12-17 14:42:19 KST · A L23 전용 문맥 해설 운영 확인

- 잠금 7400/12215. 기준 821ee73b9e2d91d91e1bc68b8fbd9bbba787adfd. data/context-swaps.json·tests/public-book-v301.test.ts. 검수표 output/dec17-L23-dispositions.json. 47 ID 추가·54개 연결(공유 7). V501 124/1395, V601 131/1654, APPENDIX 001 108/800, 002 131/1439. 총 441 ID·494개 연결, 남은 고유 ID 4492. 채점·원뜻·배열·기록 불변.
- git diff --check, node scripts/run-tests.mjs tests/public-book-v301.test.ts, pnpm exec eslint tests/public-book-v301.test.ts, node scripts/verify-project.mjs (1037 통과/1 skip), pnpm security:audit (0건), node scripts/build-production-web.mjs output/dec17-L23-web 및 감사, output/dec17-L19-pages.cjs L23 모두 exit 0.
- 소스 e72cbd19b7439020768653e17d5f690a329f655d → Pages 743b919e7812481813d016030b7c48e2befc08f3. [Actions](https://github.com/kkyj000807-commits/vocaknio-quiz/actions/runs/49985700916) 성공. clean 1.0/1.29, 자산 9개 일치. 로컬·운영 Chromium 360px 각 12카드(공유 analgesic 가림·복원 포함). localhost V301 20문항 중 1응답·위치·선지 복원 3화면 및 태블릿 회전 통과. 실제 기기 및 전수 의미 검수·마스터 동기화 미확인.
- 다음 study-05229 / study-08254 / final-word:850000082 / final-word:850010077. study-05228 관할별 차이, 08233·08251·08270 원뜻 검토 보류. 신규 문항 및 강의 작업 미포함.

### 2026-12-17 13:40:36 KST · A L22 전용 문맥 해설 운영 확인

- 잠금 544/70521. 기준 c3642212580f69ae58c95de63e58bac1fbd81cfa. data/context-swaps.json·tests/public-book-v301.test.ts 두 파일, 검수표 output/dec17-L22-dispositions.json. 신규 55 ID·62개 카드(공유 7). V501 112/1395, V601 119/1654, APPENDIX 001 94/800, 002 115/1439. 전용 해설 총 394 ID·440개 연결, 미연결 고유 ID 4539. 채점·원뜻·배열·기록 계약 불변.
- git diff --check, node scripts/run-tests.mjs tests/public-book-v301.test.ts, pnpm exec eslint tests/public-book-v301.test.ts, node scripts/verify-project.mjs (1037 통과/1 skip), pnpm security:audit, node scripts/build-production-web.mjs output/dec17-L22-web 및 산출물 감사, output/dec17-L19-pages.cjs L22 모두 exit 0.
- 소스 7944fb73d260ce5072996229523fd05d40574b8b → Pages ffbd21092343d37c3cd882439005c76561863c4a. [Actions](https://github.com/kkyj000807-commits/vocaknio-quiz/actions/runs/49977421029) 성공. clean 1.0/1.29 release·실자산 9개 일치. 로컬/공개 격리 Chromium 360px 각 12카드(공유 apothegm 가림·복원 포함), localhost V301 20문항 중 첫 응답·진도·선지 순서 복원 3화면 및 태블릿 회전 통과. 실기기·전수 의미 검수·마스터 동기화 미확인.
- 다음 study-05226 / study-08251 / final-word:850000038 / final-word:850010035. 법률 용어의 적용 범위 확인 후 연결. study-08233·08270 원뜻 충돌 유지. 다음 배치의 현행 SHA·표본·검사 대조 후 배포. 확인 문서 커밋은 배포 제외.

### 2026-12-17 12:48:08 KST · A L21 전용 문맥 해설 운영 확인

- 잠금 29556/44280. 기준 b81970ef5e6ab2000e9bd4dd3cb813443c6aae14. data/context-swaps.json·tests/public-book-v301.test.ts 두 파일, 검수표 output/dec17-L21-dispositions.json. 신규 44 ID·51개 카드(공유 7). V501 98/1395, V601 105/1654, APPENDIX 001 79/800, 002 96/1439. 전용 해설 총 339 ID·378개 연결, 미연결 고유 ID 4594. 채점·원뜻·배열·기록 계약 불변.
- git diff --check, node scripts/run-tests.mjs tests/public-book-v301.test.ts, pnpm exec eslint tests/public-book-v301.test.ts, node scripts/verify-project.mjs (1037 통과/1 skip), pnpm security:audit, node scripts/build-production-web.mjs output/dec17-L21-web 및 산출물 감사, output/dec17-L19-pages.cjs L21 모두 exit 0.
- 소스 10b68362e40d388e92ca14e56504a87d64f1af68 → Pages c19a1bb6fb9804b3939520ff079500c59b900492. [Actions](https://github.com/kkyj000807-commits/vocaknio-quiz/actions/runs/49970469273) 성공. clean 1.0/1.29 release·실자산 9개 일치. 로컬/공개 격리 Chromium 360px 각 12카드(공유 apprise 가림·복원 포함), localhost V301 20문항 중 첫 응답·진도·선지 순서 복원 3화면 및 태블릿 회전 통과. 실기기·전수 의미 검수·마스터 동기화 미확인.
- 다음 study-05221 / study-08249 / final-word:850000028 / final-word:850010026. study-08233·08270 원뜻 충돌 유지. 다음 배치의 현행 SHA·표본·검사 대조 후 배포. 확인 문서 커밋은 배포 제외.

### 2026-12-17 12:37:31 KST · A L20 검증·운영 완료 (아래 보류 해소)

- 잠금 29556/44280, 기준 0e02e7e9f636adf018966be9c0dba2db2c64c631. A-latest 대조로 data/context-swaps.json·tests/public-book-v301.test.ts 및 검수표 해시 일치. 52개 신규, 59개 카드 연결. 공개 295 ID, 연결 327 (90/97/65/75), 미연결 4638. 다음 study-05220 / study-08249 / final-word:850000028 / final-word:850010026.
- 기존 동일 입력 영향 검사·lint 0, node scripts/verify-project.mjs 0 (1037 통과/1 skip), pnpm security:audit 0, node scripts/build-production-web.mjs output/dec17-L20-web 및 감사 0. dec17-L19-pages.cjs approved 1: 공유 amenable의 뜻 가림이 유지됨. QA에서 명시적으로 가림 해제 후 동일 산출물 recheck 0.
- 소스 96ac53cfde1f4ef83b816f252a0ac571b7c3834c → Pages 44b122c335dc4fe855d684c1e784e8fec5ca989c, [Actions](https://github.com/kkyj000807-commits/vocaknio-quiz/actions/runs/49969047762) 성공. clean 1.0/1.29 실자산 9개 대조, 로컬·공개 격리 Chromium 카드 10건, localhost V301 20문항 첫 응답·진도 업데이트 복원(폰/태블릿/데스크톱 모사) 통과. 실기기·마스터 동기화 미확인.

### 2026-12-17 05:10:49 KST · A L20 문맥 해설 · BLOCKED (미배포)

- 잠금 28548/39245. 기준 0e02e7e9f636adf018966be9c0dba2db2c64c631, 운영 L19 d2fd5fa / gh-pages 7761845 유지. A 소유 미커밋: data/context-swaps.json, tests/public-book-v301.test.ts, 이 체크포인트. output/dec17-L20-dispositions.json 및 A-latest.contextL20Pending20261217 해시 참조. 교재·저장·채점 변경 없음.
- 독자 풀이 52건 추가(243→295), 공유 7 포함 연결 +59(268→327). getContextSwap 실연결 V501 90/1395, V601 97/1654, APPENDIX 001 65/800, 002 75/1439. 미연결 ID 로컬 4638, 운영 4690. study-08233, study-08270 원뜻 충돌 보류.
- git diff --check, node scripts/run-tests.mjs tests/public-book-v301.test.ts, pnpm exec eslint tests/public-book-v301.test.ts, pnpm security:audit 모두 exit 0. 자원 사전검사 exit 2: 물리 3015864 / commit 16784540 KiB. 둘 다 3145728 KiB 이상일 때 다음 잠금에서 소유·입력·운영 대조 후 전체 verify→새 빌드/감사→격리 UI·복원→Pages 및 운영 확인부터. 실기기·마스터 동기화 미확인.
- L20 미배포분 우선. 이후 study-05220, study-08249, final-word:850000028, final-word:850010026.

### 2026-12-17 04:20:12 KST · L19 전용 문맥 해설 · 운영 확인

- FINETUNE A lock 34692/57656. 기준 c197339f5c4d774b9d606ed04014981a047b98d3 (운영 f5f59e9 + K23 확인 문서). data/context-swaps.json, tests/public-book-v301.test.ts만 변경. 전용 해설 ID 183→243, 연결 198→268 (공유 10개 추가). V501 78/1395, V601 81/1654, APPENDIX 001 53/800, 002 56/1439. 원뜻·정답·저장 경로 불변. 영영 정의·직역·의역·문맥 표현 두 가지·한글 풀이. output/dec17-L19-dispositions.json 참조.
- git diff --check, node scripts/run-tests.mjs tests/public-book-v301.test.ts, pnpm exec eslint tests/public-book-v301.test.ts, node scripts/verify-project.mjs (1037 통과/1 건너뜀), pnpm security:audit, node scripts/build-production-web.mjs output/dec17-L19-web 및 산출물 감사, output/dec17-L19-pages.cjs approved 모두 exit 0.
- d2fd5fa34ff21ddb0d52b122f0ac8f4062dd60b7 → gh-pages 7761845c00ffe3ce3ade1126f71621b07de3cdd0, [Actions](https://github.com/kkyj000807-commits/vocaknio-quiz/actions/runs/49882882404) success. 공개 1.0/1.29 clean·자산 9개 SHA 비교. 로컬/운영 격리 Chromium 360px 카드 8개에서 교체·해석·차이 확인. localhost V301 20문항 중 첫 응답과 순서·진도 업데이트 복원 3화면·태블릿 회전 통과. 실기기·전수 의미 검수·마스터 동기화 미확인.
- 미연결 고유 ID 4690. 다음: V501 study-05198, V601 study-08233 뜻 대조 후 불확실하면 study-08239, APPENDIX final-word:850000018 / final-word:850010007. dec17-context-pending은 소진, 재사용 금지. 확인 문서 커밋은 배포 제외.

### 2026-12-17 04:01:55 KST · K23 목차 메모 위치 고정 · 운영 확인

- 사용자 사진 GP 024. a28b320 로컬 390×720 첫 저장 +34px, 편집 +114px, 단축 +34px. components/grammar-recall.tsx 한 파일에서 목록과 웹 편집기 분리·높이 보전·저장 문구 행 내부 표시. 저장 계약 변경 없음.
- 영향 44건, ESLint, node scripts/verify-project.mjs (1037 PASS / 1 skipped), pnpm security:audit, node scripts/build-production-web.mjs output/dec17-memo-web 및 감사 모두 exit 0. source f5f59e9656a2a395ac2a6c1719a78c2faa806571 → gh-pages 4eb2563cbee3ebb148a4ce9e277dba91812691ed, [Actions](https://github.com/kkyj000807-commits/vocaknio-quiz/actions/runs/49878975667) success. release 1.0/1.29 clean 및 공개 자산 확인.
- output/dec17-memo-pages.cjs exit 0. 운영 격리 Chromium 모바일 모사: GP024 첫 저장/편집/취소/단축/긴 메모 이동 0px, GP025·논리7 메모와 인출 및 V301 20문항 복원 PASS. 실물 iPhone Safari·한글 키보드 NOT_VERIFIED. 문서 커밋은 배포 제외.

### 2026-12-17 · G20/K21/R22 · 목차·메모·압축 복습 운영 확인 03:46:10 KST

- G20 사진 목차 → 하단 목차(기존 grammar 경로) → 문법 GP 24장 120항목/논리 20장 7–171쪽, 암기·인출, 사용자가 저장한 메시지의 첫 표현 차이(공백 제외), 다시 보기. 사진·필기·강의 본문 제외. 별도 논리 키, 기존 GP 키 유지. K21 사진 025 메모 가림 → 웹 편집기 visualViewport 높이 및 이동 반영. components/grammar-recall.tsx, lib/grammar-recall.ts, lib/learning-storage-core.ts, app/(tabs)/_layout.tsx.
- R22 공부법 적용: 문풀 선지 가리기 → 자기보고와 정오답 구분 → 결과 압축 복습/단원 → 첫 선택 복원, 최종 선택 1회 채점, 정정 별도 집계. app/quiz.tsx, app/result.tsx, lib/result-review.ts, lib/quiz-session.ts, lib/learning-analytics.ts, components/adaptive-statistics.tsx. c90567d 로컬 QA에서 Expo hash 뒤에 query가 붙어 발생한 복습 준비 실패 확인, 배포하지 않고 단일 fragment로 수정.
- 운영 e446c2e → a28b320dee1f50659d78bb58d973a6ededd13213 → gh-pages defe10171ccc93dde37b30a962fbb946110abb31, [Actions](https://github.com/kkyj000807-commits/vocaknio-quiz/actions/runs/49875508600) success. node scripts/verify-project.mjs 0 (1037 pass/1 skipped), pnpm exec eslint 변경 19파일 0, 테스트 import 정리 후 목차 9건·lint 재통과, pnpm security:audit 0. node scripts/build-production-web.mjs output/dec17-outline-web 및 scripts/audit-production-output.mjs 0, clean 1.0/1.29. 출력·실 자산 해시 일치. output/dec17-outline-pages.cjs recheck 0.
- 로컬/운영 격리 Chrome: 320/820/990px 20장·쪽수, GP025/논리7 메모·230px 키보드 영역 모사·재접속·재인출, 360/800px 뜻·예문 동의어 5→3 압축 및 첫 선택 복구·통계, V301 20문항 복원 PASS. 실기기 iOS Safari/삼성·IME 및 유료 강의 미검증. 다음: 실기기 키보드, G19/L18 미연결 해설은 별도 추적. 문서 확인 커밋은 배포하지 않음.

### 2026-12-17 G19/L17/L18 운영 확인 · 02:49:49 KST

- [Pages Actions](https://github.com/kkyj000807-commits/vocaknio-quiz/actions/runs/49863696714) success · finetune-exam-stable-1-0 e446c2ef60efe03781ea1fc183d4f05a7ee601ba → gh-pages eb23fcee48585013e5fe4ab55472d51614ec7e2e. production 1.0/1.29 clean. 새 output/dec17-more-web 빌드·감사, 실 자산 해시·release·앱 검증 통과. 빌드 및 배포·격리 QA 기록: output/dec17-mrelease.log.
- GP 별도 탭 24장/120항목, 이미지 확대, 24장 복귀, 구 메모 승계·인출·재시도·회전. 새 문맥 예문 183개/대체 366개, 실제 카드 8개 운영 확인. 기존 문맥 카드 62개 로컬, 운영 표본, V301 20문항 복원 확인. Chromium 화면 모사, 실기기·음질 미확인. 학습·저장·정답 원본 변경 없음.
- 다음 작업은 V501·V601·APPENDIX 미연결 ID 4,750개. 로컬 초안 60개는 현재 수치에서 제외. 현행 교재 뜻과 대조 후 반영. study-08233 기관/회원 충돌 유의. 운영 소스 기준 문서 영수증 커밋은 배포하지 않음.

### 2026-12-17 · L18 · 세 범위 문맥별 동의어 보강 / 배포 전

- G19/L17 운영 검증 전 상태: 705923d의 Production 감사는 통과했으나 24장에서 목차 복귀 시 y=0 재현, push하지 않음. 현재 후보에서 DOM 장 위치 기준 복귀 적용.
- 요구 L18 기존 세 범위 보강: data/context-swaps.json / tests/public-book-v301.test.ts, components/grammar-recall.tsx. V501 59/1395, V601 59/1654, APPENDIX 001 34/800 + 002 46/1439 (공통 15 제외 65/1884). 새 문맥 해설 183개, 대체 구문 366개, 채점용 아님. 기존 사전 자료는 별도. 남은 전용 해설 4750개는 뜻/용법 대조 필요. 다음 미연결 시작점: V501 study-05190 absenteeism, V601 study-08227 abacus, APPENDIX final-word:850000007 abscission. 로컬 output/dec17-context-pending.json은 미배포 초안, 자동 승격하지 말고 먼저 검토. V601 study-08233은 기관/사람 뜻 불일치로 별도 확인. 같은 표제어라도 ID나 뜻이 다르면 별도 판단하고 APPENDIX 001/002 공통 ID는 한 번만 집계. 잠금 16336/PID 5352. 41/41 영향 검사 및 ESLint 통과, node scripts/verify-project.mjs Tests  1030 passed | 1 skipped (1031), pnpm security:audit 각 exit 0. 다음: 새 Production·감사·모바일 모사·기존 Pages 검증. 실기기 미검증.

### 2026-12-17 · G19 문법 GP 목차 + L17 문맥별 동의어 / 배포 전

- G18 중간본 [Actions](https://github.com/kkyj000807-commits/vocaknio-quiz/actions/runs/49855772886) 02:11:51 KST 성공. 운영 26dd833 / Pages 10a1e72 자산 및 동작 확인 02:12:50 KST. 이후 요구: 목차를 원본처럼 보존하고 제목은 문법 GP 목차. 앱 분류 여섯 묶음을 대체, 암기·인출·메모·기존 저장키 유지.
- components/grammar-recall.tsx, lib/grammar-recall.ts, tests/grammar-recall.test.ts. 원본 제목·번호·순서(공백 제외 2015자) 일치. 01–12장/13–24장 2단, 좁은 화면에서는 1단으로 연속 배치. 잠금 16336 / PID 5352. 하단 문법 탭, 확대 목차 이미지. L17: data/context-swaps.json → lib/context-swaps.ts → components/context-swap-example.tsx → wordbook. 정의·직역·의역·예문·풀이·표현 차이 60 ID, 120 대체 표현. V501 18/1395, V601 18/1654, APPENDIX 001 12/800 + 002 19/1439 (공통 7 제외 24/1884). 학습 전용, 채점·저장 변경 없음. 영향 40/40 + 20/20, ESLint 0 errors/warnings, node scripts/verify-project.mjs Tests  1030 passed | 1 skipped (1031), pnpm security:audit 각 exit 0. 다음: 새 Production·감사·모바일 모사·기존 Pages 검증. 실기기 미검증.

### 2026-12-17 · G18 전체 구조와 암기·인출 분리 / 배포 전

- 요청: 문법 전용 화면·글자 크기·큰 그림·암기와 인출 분리. 운영 cc473a3 / 문서 3e3039c 위에서 문풀 → /grammar. 기존 24장 120항목 그대로, 여섯 묶음은 앱용 탐색 분류. 암기는 내 메모를 노출하고 인출은 대조 전 비공개. 진도는 인출 평가만 반영. 저장키·교재·채점 무변경.
- app/(tabs)/index.tsx, app/grammar.tsx, components/grammar-recall.tsx, lib/grammar-recall.ts, home-quiz-setup·grammar-recall tests. 잠금 16336 / PID 5352. 영향 66/66, ESLint 0 errors/warnings, node scripts/verify-project.mjs Tests  1030 passed | 1 skipped (1031), pnpm security:audit 각 exit 0. 다음: Production 빌드·검사·모바일 모사·기존 Pages 검증. iOS/Samsung 실기기 미검증.

### 2026-12-17 01:49:21 KST · G17 운영 확인

- [기존 주소](https://kkyj000807-commits.github.io/vocaknio-quiz/) 1.0 / 1.29 clean Production source cc473a33f933e08406f25518848357016064e100, Pages 58cb22588ab474f07daa5e22a56f7cedbadc9ce2. [Actions](https://github.com/kkyj000807-commits/vocaknio-quiz/actions/runs/49850704060) 성공 01:48:24 KST. 새 빌드·산출물 감사·원격 SHA·일반/새 요청 release 및 HTML/JS/CSS/교재 해시 확인, exit 0.
- 격리 Chrome: 로컬 전체 120제목·운영 24장+첫/끝장 세부, 인출→메모 저장→자가 평가→새로고침→이어서/다시 보기→회전·복귀 PASS. APPENDIX 001/002, 문맥 두 유형, 카드(로컬 62·운영 9), V301 20문제 복원 PASS. iPhone/Samsung 실기기 미검증. 개인 기록 무접근. 이 사후 영수증은 운영 소스와 구분.

### 2026-12-17 · G17 문법 목차 인출 / 배포 전

- 요청: 201 초입 목차만으로 인출하고 메모하기. 기존 운영 ccd071c / 문서 a3356ea 위에서 작업. G201 ver 10.2 p.1의 24장 001–120 순서·제목 대조 일치. 301 공통 중복/번외·교재 본문/PDF 제외. 문풀 상단 → 문법 인출 → 장별 인출·세부 목차 → 대조 → 기억남/다시 보기. 미평가분 이어서, 다시 볼 항목 전체.
- data/grammar-outline.json, app/(tabs)/index.tsx, components/grammar-recall.tsx, lib/grammar-recall.ts 및 learning-storage-core.ts. 기기별 새 단일 키, 웹은 기존 IDB 잠금·journal 비교 후 변경, 기존 이전 스냅샷/어휘 통계·백업 키 불변. 메모는 명시 저장, 연습장은 임시, 동기화/백업 포함 아님.
- 잠금 82953 / PID 9012. 영향 4파일 64/64, 변경 ESLint 0 errors (테스트 import 순서 경고 2), node scripts/verify-project.mjs Tests  1028 passed | 1 skipped (1029), pnpm security:audit 각 exit 0. 다음: 새 Production·감사·Chrome 모사·기존 Pages 배포/실동작 확인. 실기기 미검증.

### 2026-12-17 01:15:43 KST · P17b 운영 반영 완료

- [기존 주소](https://kkyj000807-commits.github.io/vocaknio-quiz/) 1.0 / 1.29 / clean Production source ccd071cba90cf9dc140884ec40d55c96e65e0bf8, gh-pages 912868d8c4aa00969b1c98b80bdf175b184865e1 [Actions](https://github.com/kkyj000807-commits/vocaknio-quiz/actions/runs/49843271256) 01:14:46 성공. 아래 사후 이력과 이 영수증은 각 시점 운영 소스와 구분한다.
- 운영 빌드/감사·자산 대조·공개 Chrome 모바일 모사 PASS(exit 0). APPENDIX 001/002 각 10문제·첫 응답·복원·검색·IPA·한글·뜻 가리기·사전, abdicate/abjure 음성 start, 예문 두 모드·회전, V301 20문제 복원. 한글 표기 1874/1874 화면 단위 검사. 청취·실기기 미검증. 남은 L17: 원뜻별 동의어/예문 미연결 건 추가 검수. 기존 기록·원본 유지.

### 2026-12-17 01:01:19 KST · 운영 및 보완

- A17 / P17 / L17 운영 확인: 18fa42ff673ad5b4de33710ae4e7aa05e514588e → 7f3928b137298642076ff69ca3c000e0535f7d08 [Actions](https://github.com/kkyj000807-commits/vocaknio-quiz/actions/runs/49839910240) 성공. Production 빌드/감사, 공개 자산·release 일치, Chrome 모바일 모사에서 각 시리즈 10문제, 1회 응답·복원, 단어장 검색/뜻 가리기, 사전 정의·zealot/zephyr 음성 start, 숙어 101/601/추가, 예문 2유형, V301 복원 확인. 직접 청취·실기기 아님.
- P17b 후속: 표제어 1874개 중 한글 근사치 공란 175개 → 교재 동일 IPA 표기 130, 편집 45 보완. 코드: data/appendix-pronunciation.json, components/word-pronunciation.tsx + 대응 UI 테스트. 기존 저장/정답·교재 원문 무변경.
- 직렬 영향 88/88, eslint 0 errors·0 warnings, node scripts/verify-project.mjs Tests  1023 passed | 1 skipped (1024), pnpm security:audit (각 exit 0). 다음: 새 출력 감사, 모바일 브라우저·배포·운영 검증. iOS/Samsung 실기기 미검증.

### 2026-12-17 · A17 / P17 / L17

- D16 / U17 / L02 / S16 운영 확인 00:37:30 KST: source 2551b52e22228b1bfd4eaa03bae7569f6e5dc1bf, gh-pages 519b80436b8883b4c417e51a5163b98d75ad0b13, [Actions](https://github.com/kkyj000807-commits/vocaknio-quiz/actions/runs/49834715102) 성공. 감사·해시·실서비스 Chrome 모사: 숙어 101/601/추가, 예문 2모드 채점·회전·복원, 테마, 9카드, V301 20문제 1회 응답 복원 PASS. 실제 시험자료는 로컬 격리 검사만.
- A17 사용자 “기존 공개 사이트에 단어·뜻 그대로 반영”: APPENDIX SERIES 001/002만 추가. 원문 순서·표기·뜻 800+1439(줄바꿈 superannuated 한 항목), 철자 대소문자 무시 표제어 1874, 동일 표기+뜻 355쌍은 번호 공유, 기존 교재 번호 불변. data/appendix-series.json, lib/vocab·quiz-engine·wordbook-practice, 홈·단어장. 뜻 고르기/뜻 가리기만, 이전 편집안 폐기. D-10/PDF 미배포.
- P17 “발음 비어있냐 … 소리”: appendix-pronunciation·word-pronunciation 및 pronunciation-playback. 교재 IPA 1725, ipa-dict en_US 101, 뜻에 맞춘 선택/정렬 14, 편집 전사 34. 전체 IPA 존재와 발음 정확성 전수 청취는 다름. L17 lib/vocab-definitions: 사전 참고 전용 연결(1874 중 정의 1731·동의어 있는 표제어 1474·사전 예문 1179), 개별 뜻 검수/예문 보충 미완.
- 직렬 영향 335/335, eslint 0 errors·기존 경고 2, node scripts/verify-project.mjs Tests  1022 passed | 1 skipped (1023), pnpm security:audit (각 exit 0). 다음: 새 출력 감사, 모바일 브라우저·배포·운영 검증. iOS/Samsung 실기기 미검증.

### 2026-12-17 00:25 KST · f3c5006 기반

- U17 “관용어 안에서도 하부 범주” → 문풀 설정/출제/표기: 전체·101~601·부록·추가 숙어. 채점 근거 없는 추가 숙어는 뜻 가리기 전용.
- L02 예문 단서 해설/발음: context-clues와 problem-sense-context, 채점 후 기존 188문항 연결. S16 exam-sense-links 가천 13건 추가, 답 미확인 문항 출제 금지 유지.
- 관련 188 통과, ESLint 오류 0(기존 경고 2), verify-project 1019 통과 1 생략, security:audit 0건(각 exit 0). D16 다음: 새 출력 감사·브라우저·Pages 실동작. A17 “어펜딕스 파일 내용 추가 범주” 별도 검증 예정, 원본 비공개.

### 2026-12-16 03:06:56 KST · 운영 확인 및 재개 기준

- 최신 소스 finetune-exam-stable-1-0 **f3c5006e9e060937ceb5cc915726ab9443acaa49**, gh-pages **c7d12eb13b2f5cdb59eea36089e2b4754a9b653b**. [Actions](https://github.com/kkyj000807-commits/vocaknio-quiz/actions/runs/49610570970) 03:06:19 성공, [기존 주소](https://kkyj000807-commits.github.io/vocaknio-quiz/) 03:06:56 확인. 1.0 / 1.29 / Production 03:02:20 / sourceDirty=false. 아래 후보 기록은 시점별 이력. 이 사후 기록만 로컬이며 운영 소스와 구분한다.
- C16/L02/D16: 7개 파일(git diff 63d508b f3c5006 --name-only), 새 output/dec16-examples-web 빌드·감사·웹 선택 상태(누락 6→0)·62개 전체 검색과 예문 펼침/단서/해석/동의 표현/뜻 가리기·기존 세션 업그레이드 모두 성공. 이전 배포에서 학습 자산 변경 없음. 일반/갱신 release, 4개 HTML·JS·CSS·교재 SHA 일치. 운영 격리 Chrome 3테마, 9개 범주 표본 각 1카드, 북마크·섞기·V301 5문제 시작, V301 동의어 20문제 1회 응답→2번 위치 새로고침 보존. 390×844 1회 2063/904ms, 표본 힙 132MiB. 실제 기기 성능 보증 아님.
- D16 실행 근거: 로컬 output/dec16-checked-pages.cjs(검증된 이 카드 변경 범위 전용) → output/dec16-checkedB.log 종료 0. PID 4420/세션 54525로 작업. 같은 승인·검증 입력에서 배포 후 확인만 재개 시 live 모드, 재배포 금지. 재사용은 잠금·소스·배포 대상·원격 일치가 전제. 운영 이외 브랜치, 사용자 원본과 학습 기록, Cloudflare 변경 없음.
- L01 추가 대조: 핀 해시 일치 1권 12,117개 원본과 현행 배열·ID·뜻·발음·채점 속성 일치. latest_integrated_tablet(v1.7.4 목차/v1.7.3 본문)와 숙어 최종 파일 SHA 및 projection SHA 확인, 5,789개 ID별 표제어·번호·뜻·발음 동일. IPA 공란은 원자료에도 존재(301 미확인 20, 숙어 4,586). 원본 수정 없이 검증된 근거를 확보해야 채울 수 있다.
- 남은 순서: L03 실기기·키보드·음성 및 장시간 Safari 재현, L01/L02 출처와 뜻을 대조해 미연결 단어·숙어의 설명/발음 확장, E16/S16 미연결 171문항 중 공식 정답 있는 38개부터 근거 대조(133개는 정답 미확인), R16 실제 시간 경과 후 관찰. 기출 원문은 사용자 기기 전용이며 운영 원문 테스트 미실시. 미검증 범위를 완료로 취급하지 않는다.

### 12/16 03:01 KST · 2차 후보 L02·C16

- L02: lib/wordbook-context-drill → 단어장 기존 LearningDetails의 펼침에서만 62개 예문과 해석·단서 직역·대체 표현·판별 이유 연결. 101/201/301/401/501/502/601/부록/숙어 순서 5/7/5/10/3/4/6/6/16. 다른 뜻·구판·개인판·기존 예문과 충돌하는 경우 제외. C16: 웹 단원 버튼 선택을 aria-pressed로 전달. 정답·선지·저장·학습 데이터 변경 없음. 영향 47건 및 단서 추가 후 13건, ESLint, 전체 verify(1016 통과·1 생략), 보안 감사 모두 exit 0. 남은 조건은 새 빌드·실제 카드/가림·운영 확인.
- L01/L02: 1차 배포 자료의 현행 교재 ID 17,906개 기준, 한글 뜻·한글 발음 각 17,906, IPA 13,300(301 20·숙어 4,586 공란). 사전 참고 정의 12,397·용례 8,678·본 단어 외 동일 synset 표현 10,372. 의미 일치 또는 검수 완료 수가 아님. 교재 예문(2)·오답용 예문(398)·이번 문맥 연결(62)의 합집합 400→462카드. 사전·기타 심화 학습 자료는 별도. 단원별 결과 output/dec16-coverage.log. 다음: 301 누락 IPA 원자료 대조, 숙어의 뜻별 예문·발음 보강, 배포 자료 출처·권리 보존.

### 12/16 02:54 KST · 1차 배포 검증 (아래 후보 상태를 대체)

- D16/C16/P16/U16: 소스 63d508b109937274479f640f9a1455c90be52acf(48파일, git diff 09efd9e 63d508b --name-only), gh-pages 24f260dd46f8dbe6c6dae2ce10b3bc806992d2c4, [Actions 성공](https://github.com/kkyj000807-commits/vocaknio-quiz/actions/runs/49608009187) 02:54:09. 02:54:45 [운영](https://kkyj000807-commits.github.io/vocaknio-quiz/) 일반·갱신 release, HTML 4종, JS·CSS·교재 SHA 및 격리 Chrome 동작 확인. 단원색 8개·숙어 101/추가, 3테마, 검색/섞기/북마크/범위 5문제, V301 20문제 답안·순서·새로고침·태블릿 회전 통과. 웹 선택 속성 미전달 6회는 C16 후속.
- P16/L03: 로컬 Chrome 390×844 각 3회 중앙값 첫 문제 2236→1653ms, 새로고침 1457→628ms, JS 힙 표본 피크 중앙값 164→133MiB. JS 23962364→20674251바이트, 별도 교재 27435317→8203145바이트(원본 유지). 8번 전진 후 보관 8건→0건, 진도 복원, 새 파일 503 시 구 캐시, 채점 전후 영영정의·선지 변위 0px. Safari/삼성 실기기·음질·사용자 실제 DB 미검증.
- E16/S16/R16: 운영 번들 포함. 원문/개인 기록은 전송 없이 로컬 빌드만 검증. 해시 일치 팩으로 첫 오답·뜻·복원·즉시 교정·문맥 실전·통계·미확인 제외·시각 모사 무힌트 재확인 8단계 통과. 1001번째 응답 뒤 복습 일정 유지 회귀 통과. 7개 뜻·1개 문맥 외 171개 뜻 연결 및 장기 효과 미완. 재풀이 검사는 전환 후 보이는 내용으로 한정해 재확인.
- node scripts/verify-project.mjs 0(타입·1016 통과, 1 생략), 관련 ESLint 0(경고 11), pnpm security:audit 0, 새 output/dec16-chapters-web 빌드·내장 audit-production-output 0, sourceDirty=false, 1.0/1.29. L02 후속은 기존 문맥 문항과 교재의 직접 연결·가림 확인. 잠금 PID 4420, 세션 54525.

## 2026-12-16 KST · 누적 요구 및 재개 지점

확인 범위: 현재 대화에서 보이는 사용자 요청·사진, 12/16 통합개선 지시 0~7절, 현재 Git·호출부·테스트·Pages. 다른 대화와 학습자 실기기 내용은 확인하지 않았다. 아래 10월 메모는 이력이다. 운영 기준은 기본 main이 아니라 finetune-exam-stable-1-0의 09efd9ef58350a8c9de55f46af4036076450460e → gh-pages abb1a2795e6f288658dd0b24824cd0d291733c25. 같은 주소·경로만 허용. Cloudflare 보류. 사용자 원본 및 별도 미커밋 작업은 합치지 않는다.

|ID·근거|유효 요구 / 수용 조건·의존|구현 위치·상태|검증 / 앱 반영 / 다음 행동|
|---|---|---|---|
|C16 · 단원색 §4|v1.7.4 색·소속·텍스트 병기. 숙어는 소속 기준, 채점 전 힌트 없음|lib/chapter-colors, wordbook·index·bookmarks·quiz·wrong·result, 출처 컴포넌트 구현|단위 통과 / 후보 / 세 테마·실화면 확인|
|P16 · Safari 사진·느린 출제 §6|V301 20문제 복원, 학습값 동일, 중복 저장과 초기 메모리 축소|packed-study, pack-web-study, public-book, vocab, integrated-wordbook, quiz-engine, store, quiz-session 구현|원본 왕복·저장 통과 / 후보 / 구버전→신버전·용량·응답 확인. 실기기 미검증|
|U16 · 범위·랜덤·문제 수|선택 유형/수만 검사, 범위 바뀌면 취소, 북마크·암기 시 순서 유지|use-wordbook-practice, wordbook-practice, wordbook-display 구현|필터 검사 갱신 후 통과 / 후보 / 범위에서 시작 확인|
|E16 · 개인 기출 §2~3|공식 정답만 집계, 최초·재시도·무힌트 시차·이전 표시·백업 유지|official-exam-images, exam-attempts, store, learning-storage-core, official-logic-practice, exam-feedback 구현|저장·복구 검사 통과 / 후보 / 로컬 원문 응답·복원 확인. 26세트 178문항 중 45문항 채점, 133문항은 정답 미확인|
|S16 · 뜻·다른 문맥 §3|근거 있는 뜻만 학습. 오답에서 해당 뜻 우선, 적중 후 가중 해제|exam-sense-links, exam-sense-review, store. 7문항 뜻 연결·1문항 기존 문맥 대조|근거·MASTER 테스트 통과 / 후보 / 나머지 연결은 대조 전 미분류. 독립 전이·점수 효과 미측정|
|R16 · 일정 §5|상세 1000건과 장기 복습 분리, 통계·출제 일치|adaptive-quiz, learning-analytics, learning-statistics 구현|1001번째 응답 테스트 통과 / 후보 / 옛 유실 이벤트 복원 추정 금지|
|D16 · 배포마다 확인 §0·7|깨끗한 동일 소스·감사·Pages SHA·실제 동작|verify-project → build-production-web → audit-production-output → 기존 Pages|통합 검사 중 / 미반영 / 결과는 아래 검증 기록 참조|
|L01 · 단어장 배열·중복·IPA|v1.5·1.7.3 대신 1.7.4 단원·의도된 용법과 기록 유지, 의미 중복·공란 점검|book-edition, wordbook-display, Korean pronunciation, 퀴즈 범위 기존 기능|현재 17,906항목(301 2,501·숙어 5,789) / 기존 / 전수 발음 청취·다의어 편집은 미완료|
|L02 · 동의어·정의·예문·상설|101→601·부록·숙어별 단문, 직역→의역, 오답·구문 근거와 발음 보강|sense-questions, context-synonym-drills, learning-details, pronunciation-button 기존 일부|기본 38,163행 정의 연결 34,726·미발견 3,437, 별도 문맥 연습 183 / 기존 / 미연결부터 뜻·출처·대체 가능성 검수. 숫자는 전수 의미 검수 아님|
|L03 · 학습 흐름·모바일|답 공개 위치·모션, 회전·오답·북마크·통계·검색·세션·일정 보존|app/quiz 및 탭, adaptive-quiz, learning-storage 기존+P16/U16/R16|기기별 회귀 계속 / 기존+후보 / Safari·삼성인터넷 실기기 필요|
|X01 · 후속 취소·보호|기출을 홈에서 제외. 독립 창작 논리·3초 직접입력·과거 PR 재활성화 아님. 기존 보호·개인 원문 로컬 한정|home, quiz, local-book-file, private hash, release audit|기존 / 공개 원문·주소 추가 금지. 실사용자 자료·다른 대화 접근 없음. 외부 마스터 동기화 unverified|

색상 근거: 사용자가 제공한 1.7.4 본책 목차 2·5쪽의 최종 색표(참조 SHA c8e44282ff3b94e79fa98bc3aa74d2192940a227e7d58b65664a92b0e512be64), 제작 코드 build_integrated_contents_v174 / build_book.palette, 현행 section·숙어 concept. 배포용 manifest pdfSha256 a2d2dfda7be3f8c0e08fd69615321f1b26d6fe2a8bebe83c40e6384f3be72955와 별개이며 교재·검증 해시 변경 없음.

검증 기록: 후보의 최종 반영은 원격 release.json·자산·브라우저와 별도 대조한다. 배포 성공을 이 문서의 작성 시점만으로 추정하지 않는다.

## 2026-10-18 예약 A — 사용자 인증 완료 회신 이후에도 연결 계정 이메일 인증 차단 지속

트리거2026-10-18T03:56:17.192Z,기준HEAD89c712ddc3725deeae02fa10e089d487ff3e5dd1/미커밋없음. 사용자 '어 했어' 회신 뒤 중단된 확인을 재개했다. 현재 사용가능 브라우저는 IAB뿐이고 이전탭0개여서 같은계정 Workers 페이지를 새탭으로 열고 1회새로고침. 로그인세션은유지되나 실제 Verify your account 모달이 여전히 gamil.com 도메인 주소의 메일링크인증을 요구하고 프로젝트0개/Access계정보호off로표시된다. 사용자 인증 완료를 부정하거나 gmail로추측수정하지 않으며, 다른계정에서인증했는지 또는연결계정에반영안됐는지 아직확정불가. 이메일/자격증명변경·인증우회·Resend·새Worker/정책생성·배포·새공개주소활성화없음.

같은86e4709 clean private포장 manifest와 JS SHA2563c9f4e5acd634f5ef2420e5abdc1cf25d2e8a08a7c1100d172321bcf7db6b2ca 일치,후보대비app/components/lib/public/assets/data/scripts/tests/wrangler 입력diff exit0. 이전691/type·감사·워터마크UI 결과는 동일입력 범위에서만재사용; 전체검사/생성/빌드반복없음. 공개release GET은 c03d11bf514de9b72e2f37505cd34a42ff5f6724/1.0/builtAt2026-10-16T00:58:34.786Z/sourceDirtyfalse로 그대로다. 새콘텐츠·의미검수·실기기Safari검증 증가없음. BLOCKED_ACCOUNT_EMAIL_VERIFICATION이며 lastPassedCommit 승격없음.

다음: 현재연결된 Cloudflare 계정의 실제이메일/인증링크완료 상태를 사용자직접확인→Workers 인증모달해제 확인→정확한본인1계정 Alltraffic Access를 먼저설정→같은86e4709 산출물배포·익명직접파일차단검증. 기존Pages종료/repoPrivate는 실제Safari기록이관과별도승인후. 잠금55813/PID16328 및백업/정상해제는 외부 A-latest.latestHeartbeat20261018T035617 참조.

## 2026-10-16 — Cloudflare 본인 인증 전환 재개, 워터마크·검색 노출·산출물 보안 보강

계정 로그인은 최종 IAB에서 확인됐고 Zero Trust Free 선택 후 카드·청구지·약관·한도초과 청구동의 활성화 단계가 실제 차단점이다. 사용자가 비용 우려로 중단→기존주소와 무료 조치 유지→명시선택 'Cloudflare 본인 인증 전환'으로 변경했다. 카드 입력/약관/초과과금/활성화는 사용자 직접 수행; 새 공개주소/Access정책/배포는 아직 없음. 기존 Pages 종료·저장소Private는 Safari 기록 이전 성공과 별도 승인 조건 유지. 결제정보·주소를 소스/로그에 저장하지 않는다.

소유 수정: 공통 ScreenContainer에 18px 정상흐름의 작은 개인학습용 워터마크(포인터통과,본문/버튼오버레이없음),RootHtml noindex/nofollow/nosnippet/noimageindex,모든HTML의 지시누락을 막는 출력감사,원본TS/Python·백업압축·외부/인라인소스맵 참조 차단 강화. 제3자 공개라이선스는 보존하며 인증·완전복제방지로 과장하지 않는다. 새기능/저장키/어휘/정답 수정없음. 영향9개 중 처음 watermark SSR은 test의 classic JSX React global누락1FAIL→test환경 명시 후1PASS; 나머지8PASS,관련ESLint exit0/security0finding. 공유컨테이너/빌드감사 변경이므로 현재 입력의 전체verify 직렬 실행,통과한 이전동일검사 반복으로 주장하지 않음. 최종게이트/후보SHA/새출력/브라우저/백업/정상잠금해제는 외부 A-latest의 watermarkOwnerTransition20261016 영수증에 남긴다.

직전 31dc724 clean Production output/owner-ampm-production-20261016은 22:33:41KST 빌드·출력감사 성공 및 private포장 PREPARED_NOT_DEPLOYED로 보존됨. 오전오후표시·321번역(영한단서654고유표제어) 포함. 이번 보안 소스 입력이 바뀌었으므로 이 과거 산출물을 새보안후보로 배포하지 않는다. 잠금43013/PID13856 연속소유; 직전QA서버87557만 CtrlC정리.

최종verify exit0: 전체type PASS(1792158152428-17068-type.json),691PASS/1기존SKIP(1792158168989-17068-test.json,peak3402MiB),데이터감사 PASS. 수정 입력의 검증이며 과거 결과 재보고 아님. 새후보 소유파일 명시커밋→빈출력빌드·감사·격리UI 확인 진행. 사용자 활성화 대기 동안 공개주소/저장소상태를 변경하지 않는다.

9954f2a 빌드 자체exit0/1727MiB였으나 새감사가 Expo의 assets/node_modules 아래 정상 해시폰트/아이콘19개를 오탐하여 첫출력감사FAIL,배포차단. 폰트/이미지 확장자+32자리fingerprint만 좁게 허용하고 packageJS/TS·무해시원본은 계속차단하는 회귀 추가,변경영향9PASS(1792158518697-15112-test.json);같은구출력 진단감사PASS이나 새소스후보의완성산출물로승격하지않음. 원본빌드입력재생성금지와무관한 배포감사코드 수정이며 새clean후보/새출력 필요. 직전private포장31dc724는 output/finetune-private-deploy-ampm-31dc724-preserved 에 보존,고정포장은첫감사실패때쓰기전중단되어 새후보 준비대기.

사용자 직접 카드·약관 절차 후 실제 Cloudflare confirmation에서 Purchase complete/subscription active/Zero Trust Free/Due today $0month 확인,Continue to Zero Trust로진입. 이는 활성화 성공일뿐 초과과금없음·Access보호·배포성공증거아님. 본인인증전환 작업 계속.

최종후보86e47096dea6e7cd095c94cb8ce2afc21055143d clean Production output/owner-watermark-release-20261016 exit0/peak1813MiB(report1792158589769-16872-build.json),22:49:36KST/1.0/1.29/sourceDirtyfalse. 출력감사1792158757110-16872-test.json exit0/22HTML색인제한true/security0/missing0;prepare-private-deploy exit0/PREPARED_NOT_DEPLOYED. 기존full691/type는 불변앱 입력에 재사용하고 감사수정 영향9PASS를 별도로 반영,새full692를 실행했다고보고하지않음. 9954f2a와86e4709의app/components/lib/public/assets/data diff없음.

실제 Chromium 격리26750: 394x852 단어장검색→abide by 상세/해석/문맥펼침→워터마크 top784/bottom798,탭top802.8/bottom850,조작높이47.2/가로넘침없음. 320x720 및1024x768에서도폭이탈없고워터마크폭199.2. 문풀새세션→오답1+북마크→상세→다음2/10→reload 동일위치/선지/0정답1오답 유지,통계0/1·WEAK1 연결,오류콘솔0. 긴해설 다음버튼높이50/bottom826,워터마크top836/bottom850로비중첩. 설정 실제 '2026.10.16 오후 10:49:36 KST' 확인,Dark/Paper 색상각rgb152152184/rgb11110188 정상. 첫reload404는 단순Python서버의확장자없는경로미지원;기존 serve-audit-output.py로같은origin 교체후복원PASS,앱버그/Production실패로혼동하지않음. 증거 analysis/qa/watermark-wordbook-mobile-20261016.png 및 watermark-quiz-mobile-20261016.png. 실제Safari/Samsung NOT_VERIFIED;공개사용자기록불변.

Cloudflare Workers 실제0프로젝트 목록에서 Verify your account 모달이 배포차단: 등록도메인 gamil.com 인증링크 필요. Gmail로추측수정/Resend/자격증명변경/정책생성/배포/새공개경로활성화 없음. 사용자에게 직접계정이메일수정·인증 요청, IAB3 handoff/analysis/qa/cloudflare-email-verification-required-20261016.png 보존. ZeroTrust는이미ACTIVE라 결제절차반복금지. 다음은 이메일인증완료→해당본인1계정+최장1개월 Alltraffic Access를 새콘텐츠노출전설정→동일86e4709산출물업로드→익명HTML/JS/CSS/JSON·Preview차단확인. 기존Pages종료·repoPrivate는Safari이관및별도승인후. 마지막백업/자기QA서버종료/뷰포트리셋/정상잠금해제는 외부A-latest 최종영수증.

## 2026-10-16 22:33 KST — 오전/오후 표시 및 번역23개 추가, Cloudflare 인증 세션 미연결

사용자 로그인완료·본인보호배포 지시 후 실제사용가능 IAB와Chrome4/Chrome3 대시보드를 열었으나 세곳 모두 /login·빈Email/Password 화면. 기존로그인을 부정하지 않고 연결된프로필에서 인증세션확인안됨으로 기록. 브라우저/프로필/대시보드탭 요청 비동기답변 'dd'만 도착,계정식별불가. 인증없는새주소/Access설정/배포 없음. 연결가능탭을 사용자handoff하고 설정·배포 재개 필요.

추가지시 앱수정시각 오전오후: lib/release-info.ts의 RELEASE_LABEL 표시만 24시간KST→오전/오후12시간으로 변환,manifest/cache target과 실제builtAt 불변. 자정/정오/오후/미배포 경계assert4PASS,eslint exit0. 기존원전증분23sense/66원뜻행 번역·단서 추가(authorAI,독립AI·사람검수아님). 원뜻/품사 충돌12후보보류. 기존builder export321 exit0,coverage15c92478b6d1778ec104038a954e1a0872bb3384298c5aa106ee18754213e65e: 영어8350,영한단서632→654,관계뜻316/146변함없음. 영향49PASS/3files exit0 report1792157562266-33496-test.json. 기존전수689/type/저장·엔진 결과는 unchanged범위만 재사용,새전체검사반복안함. 잠금43013/PID13856. 소유소스커밋 후 새후보빌드준비; 완성산출물/실제배포/백업/해제는 외부A-latest.ownerAccessAttempt20261016 참조.

22:23 KST 로그인중 보강 최종: source128d8a5a14484b24237868c9bdd7a35f4e1239bb clean Production output/login-content-production-20261016 exit0/peak2162MiB(report1792156777932-17404-build.json),22:19:25KST/1.0/1.29/sourceDirtyfalse. 출력감사exit0/securityIssues0/missingReferences0(report1792156911732-17404-test.json). prepare-private-deploy exit0/PREPARED_NOT_DEPLOYED,고정 output/finetune-private-deploy 최신후보로준비. workers_dev=false/preview_urls=false 유지; 공개활성화없음. 이전2a5eccd private산출물은 output/finetune-private-deploy-storage-2a5eccd-preserved 에 그대로 보존,ddc9a60빌드도유지.

새Chromium localhost26748 실제UI: gaffe의 gaucherie(눈치없는실수) 표시, abundance의원문 an age of abundance→해석펼침 풍요의시대/문맥단서 확인. 증거 analysis/qa/login-content-translation-20261016.png. 첫search fill은 브라우저clipboard target mismatch로미입력→AX상태재확인후setValue정상; 앱결함으로확정안함. 실제사용자기록/공개답안변경없음. 이전689PASS/전체type/20reload는 unchanged런타임에만재사용, 이번44PASS는 새데이터전수연결·editorial전수표시검사. 새전체회귀·실기기Safari·비공개배포완료라고보고안함. 최신사용자지시상 동일전체검사반복생략 명시. Cloudflare로그인은사용자진행,Access계정1명/HTML·JS·CSS·JSON익명차단 확인 후 이빌드로배포. 백업/잠금해제는 외부A-latest.loginContent20261016 최종영수증.

## 2026-10-16 22:19 KST — 로그인 중 콘텐츠 증분 +51번역/+9관계뜻

사용자 지시로 이미 통과한 전체689/type/저장·엔진 회귀는 재실행하지 않고 unchanged 코드의 근거로만 재사용. 기존 ddc9a60 clean빌드 보존. 새 변경은 reviewed-examples247→298: 실제OEWN원문51sense의 번역·문맥단서 및 원뜻일치145행, authorAI검토/독립AI·사람검수아님. 부정·가능성·수동·품사 대조, 불일치12표제어 보류. editorial 관계뜻307→316:9개를 OEWN동일synset+실제Wiktionary 별도사전정의 대조 후 참고뜻으로 추가, sourceEvidence에URL/검토일/독립reviewer아님 명시. 예전보류이력은보존하고 새batch9개의해소근거기록, resonance/anonym/gall/taradiddle은추가보류. 원본어휘/정답/앱코드/ID/저장키불변(diffexit0).

기존생성기 export exit0; measure-content-throughput --runtime-relations 새input72f0d1ef1d8a9c13713dfda218ef156ce49c6f6deb6c1a75797044152e384737: 영어8350동일, 영한+단서582→632(+50고유표제어), 관계뜻316/146표제어, 중복ID·끊긴학습연결0. 관련두파일44PASS exit0(1792156698909-19716-test.json),전체source sense/row/영문일치 및 실제해설renderer관계뜻 표시검사. 새전체검수완료로보고안함. 사용자 최신지시의 동일검사반복금지에 따라 새데이터 영향검사만 수행. 새후보 source커밋→새Production·출력감사는 배포입력변경에 필요한 작업으로 진행; Cloudflare로그인은사용자가진행. 잠금11940/PID8240. 공개업데이트·실기기확인아님. 최종후보/산출물/백업/해제는 외부A-latest.loginContent20261016 참조.

## 2026-10-16 21:15 KST — 자원 차단 해소, 새 Production·실제 브라우저 검사 통과 / 보호배포 인증 필요

후보 ddc9a60e68a337888c70a74a8affc92220b1ea80의 clean입력으로 output/content-recovery-production-20261016 생성 exit0. 표시1.0/내부1.29/builtAt2026-10-16T12:08:50.299Z/sourceDirty=false. worker1 build 보고1792152543409-2944-build.json peak2247MiB; 내장출력감사1792152684228-2944-test.json exit0/securityIssues0/missingReferences0. JS entry-5a8bf38e91c788cf9939cf76b3b9b9da.js SHA2564af1816011dda2a9d24b6df5c046e11abf64957ce47f087b309d470ab5ec08e5. 전체689PASS/1기존SKIP·type·관련lint0warning·security0finding은 바로 아래 검사와 동일입력.

새격리origin127.0.0.1:26746 Chromium실앱에서 skittish의 flighty(쉽게놀라는)/spooky(잘놀라는)/nervous(신경이예민한), 자체예문·번역·단서·용법 및 IPA옆 한글근사기호 실제표시 확인. evidence analysis/qa/content-recovery-mobile-20261016.png. 모바일실측394x852 가로넘침없음/탭bottom850; SC오답+북마크→reload동일선지·응답복원→다음정답→20연속 실제문서reload 위치2/10·정답1오답1 유지. 긴해설 이전/다음 높이50,bottom844. 논리오답복습→정답→결과100%→누적2/3→재접속유지. 태블릿1024x768 가로넘침없음. 테스트백업 Downloads/FINETUNE-learning-2026-10-16T12-13-37-685Z.json을 별도빈origin26747에서 추가6/동일3/충돌0 검사→복원→reload누적2/3 유지, 오류콘솔0. 실제사용자기록·공개사이트에 시험답안 없음. 이는 Chromium검사이며 iOS Safari/Samsung 실기기·사용자원래오류재현은 NOT_VERIFIED.

승인된OneDrive PID18144만 종료했던 작업 완료: 원래실행파일을 Hidden으로재실행, 새PID31828/21:14:28KST/WS139MiB 확인. 파일·동기화설정·다른앱변경없음, 동기화완료/메모리누수근본해결은 주장안함. 실제공개release c03d11b/1.0/09:58:34KST 유지. 새source push/Pages배포/보호없는주소활성화 없음. Cloudflare 로그인 탭20 본인인증·Access정확한계정1명/직접파일익명차단 미완료라 BLOCKED_AUTH, 기존Pages종료/저장소Private승인조건유지. next: 새후보 재생성없이 ddc9a60 산출물로 본인인증→Access보호설정→보호배포→직접파일차단·Safari기록이관 확인. 잠금26992/PID34296 및백업/해제 영수증은 외부 A-latest.approvedOneDriveRecovery20261016 참조. lastPassedCommit 전체실기기/배포성공으로 승격금지.

## 2026-10-16 21:08 KST — 승인된 OneDrive 일회 종료 후 통합 검사 통과, 새 후보 빌드 시작

사용자가 PID18144 OneDrive만 종료 후 재실행을 명시 승인. 이름/경로/시작시각 확인 후 해당 프로세스만 종료; 파일·동기화 설정·다른 앱 불변. 가용물리533→6534MiB/commit10701→43010MiB 회복. 종료 전 반드시 OneDrive 재실행 확인하며 재시작/백업/잠금해제 영수증은 외부 A-latest에 기록한다. 잠금26992/PID34296 유지.

기존 소유23dirty 보존·연속 통합, 신규 수정은 example-pronunciation test의 실제 getEditorialExamples 부분mock 반영 및 quiz-recovery import 위치 정리. 원본 어휘/정답 export/release설정 불변. OEWN 기존 생성기 --archive 로컬캐시 실행 exit0: 번역247·편집228sense/604행 반영. 제공률 inputHash f0109ea47fd56a784319f16af08f48b666a828d1880618a4fff3be9ffcff0b49: 영어8350/13347, 영한+단서557→582(+25고유표제어), 개별관계뜻307/145표제어·용법228, 끊긴학습연결0/중복ID0. 최신30번역은 작성AI검토만, 독립검수·새정답승격 아님. 한글발음5891/19021행 기존 그대로.

검증: 콘텐츠/발음 영향51PASS(exit0). 첫전체688PASS/1FAIL/1SKIP은 누락된 테스트mock export로 실패; 실제함수 부분mock으로 수정. 최종 PYTHONUTF8=1/VITEST MAX·MIN FORKS·THREADS=1 node scripts/verify-project.mjs exit0: 전체타입·데이터감사 및689PASS/1기존SKIP. type 보고1792152353059-7132-type.json(peak1636MiB), 회귀1792152373483-7132-test.json(peak2580MiB). 관련ESLint exit0/0warning, pnpm security:audit exit0/0finding, diffcheck exit0. 새Production/실제화면/배포는 이 시점 NOT_VERIFIED. 소유24파일만 명시source커밋 후 새빈 output/content-recovery-production-20261016 빌드·출력감사·격리UI 진행. Cloudflare 로그인 탭20 사용자handoff; 본인Access 미완료라 새공개 활성화/Pages갱신 없음. lastPassedCommit 승격하지 않음.

예약 2026-10-16 20:13 KST: HEAD1473750/소유23dirty 보존, 번역 sourceSHA d68f6ef7...e7cb4 불변. 물리996→검사 admission821MiB로 영향검사768조건 회복: PYTHONUTF8=1/VITEST MAX·MIN FORKS·THREADS=1 pnpm test tests/quiz-recovery-ui.test.tsx tests/word-pronunciation-ui.test.tsx exit0, 2파일8PASS. 직전 native만 확인했던 문풀 자동복구 5개와 한글발음UI 3개 통과; SSR/소스검사이지 실제 Safari 재현·배포아님. 보고서 analysis/qa/resource-runs/1792149263260-32964-test.json. 종료물리917/commit11664MiB라 전체3072기준 미달; 새247번역 export/전체type·회귀/새Production/보호배포 미실행. 공개release HTTP exit0 c03d11b/1.0/builtAt00:58:34.786Z/sourceDirtyfalse 불변. 신규승인·Cloudflare 인증증거없음. 다음은 위247원본 기존export→coverage→콘텐츠영향검사/전체게이트; 이미통과한8개는 동일입력만재사용. 잠금46014/PID30172, 백업·정상해제는 외부A-latest.latestHeartbeat20261016T111328 참조.

## 2026-10-16 20:11 KST — 한글 보조 표기 유지·예문 번역 30개 추가 (원본 검사만 통과, 미배포)

HEAD1473750/기존 소유23dirty와 문풀 자동복구 패치 보존. reviewed-examples 기존217→247개: 기존 OEWN 예문·구절30sense에 한국어 해석/문맥 단서 추가, 명시91행 연결. 완성 문장 추가30개로 세지 않음. amicable은 우호적인 행만, extenuate는 경감하다 행만, ambivalent는 상반된 태도를 지닌 행만 연결; 불일치 원본은 수정하지 않음. 추가5개(arcane/blue-ribbon/cookie-cutter/encompass/esoteric)는 batch 보류 사유 기록. 작성 AI 의미 검토이며 독립 AI/사람 검수 아님. 신규 정답 승격 없음. tests/vocab-definitions의 전수 기대247로 갱신하되 새 export가 미실행이라 이 통합검사는 아직 NOT_VERIFIED.

한글 발음: 기존 5891고유표제어/19021행의 한글 형식과 정확한 ID·표제어·IPA 일치 검사 PASS. WordPronunciation은 IPA 옆 회색 근사기호 ≈, study/answer에만 한글 표시, question lookup 생략 그대로; 이번 발음 신규생성0. 원본IPA/음성/학습기록 불변. 이전 성공 결과를 새 UI/실기기 검사로 재사용하지 않음.

정확한 신규 검사: PYTHONUTF8=1의 runMonitoredNode([--max-old-space-size=128,-e,<source contract assertions>],kind=native,focused=true), 보고서 analysis/qa/resource-runs/1792149030539-38060-native.json, exit0/PASS_SOURCE_CONTRACT_ONLY. 신규30개 원문/sense/POS/정의/91row 및 전체247중복 검사, 발음5891/19021연결 검사; 입력 source SHA256 d68f6ef7c466cbc9af7845e9e2e6e1a9b80d7afbb5203dbd379679c0c3ce7cb4. 이는 source구조검사이며 export/화면표시/독립의미검수 증거가 아님.

물리308~498MiB(검사직전447)/commit11665MiB로 전체검사·빌드3072미달. 새 OEWN export/coverage/렌더/전체type/회귀/Production 실행안함; 기존 제공률8350/557은 직전 export 기준이며 +30을 합산하지 않음. 직전61PASS를 새입력으로 승격금지. 기존 공개 c03d11b/표시1.0/09:58:34KST는 마지막 확인값, 이번 배포없음. OneDrive 종료승인 미응답·Cloudflare 본인인증 미완료, 임의종료/공개범위확대 없음.

다음: 새번역 재생성금지→가용자원 회복 후 기존 build-vocab-definitions-oewn.py --archive C:/Users/USER/.codex/automation-audits/finetune/cache/oewn-2025-source.zip 실행→measure-content-throughput --runtime-relations→관련247전수검사·한글발음UI·문풀복구 검사→전체verify/새Production/격리학습흐름/현재승인 보호배포. 30개 추가 번역 exportStatus는 실제 성공 뒤 갱신. 잠금76267/PID29396; 종료 백업/해제는 외부 A-latest.koreanContinuation20261016 참조.

최신 예약 2026-10-16 18:04 KST: HEAD1473750/소유23dirty(21tracked+2untracked) 보존, 공개 c03d11b/표시1.0/09:58:34KST 불변(조회exit0). physical564MiB/commit13347MiB, 전체3072MiB·Vitest영향768MiB 미달. OneDrive 종료/재실행 허가 답변 및 Cloudflare 인증 신규증거 없음. 직전문풀복구 패치의 native1PASS만 유지, 전체/새빌드/배포 NOT_VERIFIED; 동일검사 반복안함. 다음은 승인·자원 회복 후 기존패치 통합검증이며 실제iPhone복구를 주장하지 않음. 잠금25037/PID23144, 백업/해제는 외부 latestHeartbeat20261016T090426 참조.

## 2026-10-16 — 문풀 반복 차단: 자동 복구 후 오류 화면 잔류 수정 (미배포)

사용자 재신고에 따라 engine/release 스킬 적용. 새 확인 결함: 저장소 background retry가 정상화해도 app/quiz의 sessionRecoveryFailed는 남아 오류화면에 머묾. app/quiz.tsx에 STORAGE_RECOVERY 오류·저장경고 해소·수동복구 비진행일 때 요청별 1회만 기존 prepare/restore 재진입하도록 추가. 미저장 모드/보호 우회/통계·키·원본 데이터 변경 없음. 실제 iPhone 원인으로 확정하지 않음. 현재 사용자 Chrome 기존 공개홈에서 요청 범위의 문제풀기 클릭→mercurial 동의어1/10 정상시작, 답안 미입력. 사용자iPhone오류는 여전히 NOT_VERIFIED.

검사: 최초 pnpm test tests/quiz-recovery-ui.test.tsx는 child 미실행/admission75(외부pnpm exit1), physical419MiB<768. 기존 저메모리 monitored native 경로로 동일 assertion 공유: 실제screen useEffect AST/VM 검사 수정전 exit1/1FAIL(연결없음)→수정후 exit0/1PASS, physical499MiB; 충돌/콘텐츠오류/수동복구중/재시도반복 금지 확인. tests/quiz-recovery-ui.test.tsx가 tests/helpers/quiz-recovery-cases.mjs를 공유하고 scripts/tests/quiz-recovery.node-test.mjs는 얇은 실행기. git diff --check exit0. 전체type/회귀/lint/newProduction/실기기/새배포 NOT_VERIFIED; 기존보강19파일 보존.

자원 원인 추가 실측: OneDrive PID18144 WorkingSet5460MiB/Private28275MiB, 전체가용물리419~872MiB. WS와private는 다른 수치이며 누수 원인확정 아님. 이 PID의 OneDrive만 종료 후 재실행 사용자승인 요청; 다른 앱/OS/파일 변경 없음. 승인 전 종료 금지. 다음: 승인 확인→정확프로세스 재확인/종료 및 재실행 범위준수→가용물리/commit3GiB 이상→전체verify와관련lint→소유후보source/새빌드/격리학습흐름→현재승인 보호배포. 신규공개배포 무제한 승인으로 해석하지 않음. 잠금3106/PID31012 및백업/해제 영수증은 외부A-latest.quizRecoveryResume20261016.

예약 확인 2026-10-16 16:04 KST: HEAD1473750/소유19dirty와 공개release c03d11b/1.0/09:58:34KST 유지(조회 exit0). physical647MiB/commit16692MiB로 전체검사·빌드3072MiB 미달. 사용자 퀴즈 오류 단계/사진 및 Cloudflare 인증에 새로운 답변 없음; 원인해결·실기기복구로 승격하지 않음. 직전 격리 재현·보강 결과 보존, 중복검사·생성·배포 없음. 다음은 아래 오류상태 확인/재현 및 자원·인증조건 충족 후 기존배치 검증. 잠금82196/PID22252와 백업·해제는 외부 latestHeartbeat20261016T070424 참조.

## 2026-10-16 — 사용자 퀴즈 재생 불가 신고: 증상 식별 대기

현재 source1473750/기존 소유19dirty 보존. 실제 Pages release 조회 exit0: c03d11b/1.0/09:58:34KST. 사용자 Chrome 탭은 읽기만 수행하여 현재 홈·현행bundle확인, 시험답안/새로고침/기록변경 없음. 같은 검증배포 출력 `output/quiz-touch-production-20261016`을 새 격리origin127.0.0.1:26744에서 재현: 기본동의어10문항 시작→reload 동일roam/선지복원, V601영영30문항 시작→unremitting정답1→reload 동일문항/선지/정답1 유지. 오류콘솔 없음. 실제iPhone신고 원인·음성재생은 NOT_VERIFIED이며 복구완료 아님. 문제시작불가/음성불가 구분과 오류화면 요청. 추측패치·보호해제·기록초기화·새배포 없음. 가용physical413MiB/commit17998MiB로 새전체검사·빌드 미실행. 엔진/릴리스스킬에 따라 재현우선; 신규 테스트 PASS로 집계하지 않음. 잠금80464/PID26560·QA서버13213은 종료시 정상정리, 외부A-latest.quizIncident20261016 참조. 다음: 사용자 실제 오류문구/단계 확인→동일 조건 재현→실패회귀→최소패치/검증/승인대상배포.

예약 재대조 2026-10-16 12:04 KST: HEAD1473750/기존 소유19파일 유지. 기존 coverage 입력40파일 SHA256 불일치0, 새 콘텐츠 생성·검사 반복 없음. 공개 release 재조회 exit0: source c03d11b/1.0/builtAt2026-10-16T00:58:34.786Z 그대로. 가용 physical1690→1259MiB/commit18940MiB로 전체검사·빌드 3072MiB 조건 미달(BLOCKED_RESOURCE). Cloudflare 본인 인증은 기존 요청 대기이며 이번 인증 재검증 없음. 전체검사·신규빌드·배포 NOT_VERIFIED, lastPassedCommit 불변. 잠금93973/PID32644 취득; 체크포인트 백업·정상 해제 결과는 외부 A-latest.latestScheduledReconciliation 참조. 다음 행동은 아래 최종배치 재사용·자원조건 충족 후 전체검사/새 빌드·보호배포이며 공개 배포 승인 확대 없음.

## 2026-10-16 11:00 KST — 콘텐츠 배치 통합·영향61PASS / 새 릴리스 자원·인증 보류

아래10시대작업의최종추가: 신규99표제어의52sense에 관계뜻104개를 독립AI검수(101그대로+3교정:postscript추가글/despot전제통치자/fuss사소한말다툼)후통합. 총 이번관계뜻307개/145표제어,용법228sense,신규영문99/번역·단서164개. 고유coverage영문8350(62.6%)/영한+단서557(4.2%)/13347;전체의미검수완료율아님. 관계62개보류(기존이번42+추가20),신규예문후보7+번역paradox1보류유지;단일member41개에관계어허구생성안함. AI참고층검수이고심화cross-agreed111표제어를늘렸다고계산하지않음.

최종기존export+measure exit0/inputHash6fcd72df799e2991b938e235f9f0024ca36a58993c3bec170b6c13c22e27596c. worker1 영향4파일61PASS exit0/peak2185MiB,관련ESLint exit0/security0finding/diffcheck0. 원본vocab SHA7eba20...byte동일,quiz-export/release.config JSON HEAD동일(CRLF차이만). 전체verify admission exit75/physical2607MiB,후속2011MiB로3GiB미달;fulltype/fullregression/newProduction NOT_VERIFIED,검사실패를PASS로승격안함. 모든19tracked dirty는현재작업소유이며미커밋보존,source커밋·push·새배포없음.

실제화면: 격리localhost26742에서기존검증된c03d11b앱bundle+새dictionaryJSON의데이터표시만검증. ablution 신규영문/KO/단서,outrun교정번역보임. 394x852/가로넘침없음;analysis/qa/content-data-preview-20261016.jpg. 이는새Production·새관계뜻/용법UI브라우저검증아님(해당UI는실제component228항목SSR전수통과). 실기기Safari/Samsung NOT_VERIFIED. 자신의미리보기server6016/tab18정리·viewportreset. 공개release재확인1.0/c03d11b/09:58:34KST 그대로. Cloudflare본인로그인비동기요청,미보호새주소미활성.

다음정확한행동: 이배치재작성금지. 로컬현재19파일보존·잠금재취득→physical/commit각3GiB이상일때worker1전체verify→소유source명시커밋→새빈출력Production→출력감사→skittish관계뜻/신규noun용법/학습흐름실제검증→로그인된Cloudflare본인전용Access보호배포. 기존Pages종료/Private전환은실기기기록이관+별도승인전금지. 백업/최종LOCK_RELEASED는외부A-latest.contentExpansion20261016.finalReceipt참조.

## 2026-10-16 — 예문·개별 관계어 뜻·용법 증분 보강 검증 중

기준 finetune-exam-stable-1-0/147375001f190719bd4dcade5ad19d10054ce6f0, 시작 clean. 잠금81975/PID34268 소유. 기존편집129개에 개별관계뜻203개(93표제어)·용법129개, 신규99표제어/148동일뜻행에 자체영문·번역·단서·용법, 기존OEWN원문65개에번역·단서 추가. 독립AI교차검수: 신규99중7교정, 번역66중5교정/1paradox보류, 관계뜻203/용법129중3교정; 사람검수·출제정답승격아님. 신규후보7표제어와42관계 보류 유지. 기존sense·원뜻·row ID 범위만 연결; 원본vocab·quiz-export·학습키 불변.

기존파이프라인 재사용결과: 영어예문8251→8350/13347, 영한+단서394→557/13347(중복표제어 제외), 편집참고예문228sense/604행·용법228, 개별관계뜻203. canonical125/118표제어와심화학습111표제어는승격하지않음. analysis/qa/content-expansion-20261016.json inputHash66fe0eb088e125cc7d3e4283c921a97d10ed37c1dcc184b4b24f6cdd81a1ce4e. 공개skittish화면은영문예문있으나flighty/spooky/nervous 한국어뜻없음 확인, before스크린샷보관.

현재검사: OEWN증분export exit0, 실런타임coverage exit0, 관련52PASS(exit0; 228편집항목 실제해설renderer 전수), 관련ESLint exit0, security:audit exit0/0finding. 첫통합검사50PASS2FAIL은옛152고정기대와더보기닫힘을전수표시로가정한testfixture였고,217기대+테스트내더보기펼침으로검증수정. 전체verify/새Production/실제새UI·배포는아직NOT_VERIFIED. 가용물리940→2998MiB로전체검사3GiB미달구간이있어강행하지않음. 다음: 자원조건확인후직렬전체verify→새빌드→실제앱표시·학습흐름. Cloudflare로그인/Access본인차단미완료; 기존Pages무제한공개승인으로확대하지않음. 기존공개source c03d11b/Pages cba2126/표시1.0유지.

## 2026-10-16 — 미응답 터치 이동·짧은 화면 세로 여유 공개 배포 완료

source c03d11bf514de9b72e2f37505cd34a42ff5f6724,Pages cba2126cc9c669e857524f7550731ec557d15f5a,run38832946648 SUCCESS. 최종verify686PASS/1기존SKIP·type/data/lint/security 통과,새worker1빌드 output/quiz-touch-production-20261016 exit0/peak2203MiB/출력감사0issues. 공개release1.0/09:58:34KST/sourceDirtyfalse와 JS SHA25631f22dc885ac1f6fb8e54a5fc257e321819bb68e0b84966b9560892c5ba7a643 일치,공개설정UI시각확인. 기존원본·학습키·공개기록시험답안 불변.

격리Chromium실제앱: 미응답1→5/정답0오답0→남은문제로1복귀/원래선지유지,3번위치reload유지,정답1→다음/이전/reload통계1유지. 실제모바일viewport394x852에서 scrollHeight829/clientHeight785/scrollTop43.2,이전·다음각높이50/bottom844로조작가능,가로이탈없음. 초기뷰포트설정은새탭생성후1280으로확인돼모바일PASS로세지않고다시설정·실측했다. 스크린샷analysis/qa/quiz-touch-mobile-20261016.jpg. 실제webtouchcallback모의입력6PASS와브라우저스크롤/버튼검증을구분하며 실기기iOS손가락gesture는NOT_VERIFIED. 이번사용자명시즉시배포승인범위로게시;Cloudflare본인전용전환/기존사이트종료승인조건유지.

사용자 스크린샷/후속승인: 미응답 문제도 좌우 이동,세로로 약간 이동,이런 UX수정은 검증후바로배포. 기존 공개오류긴급배포후 새로 승인된 좁은 UI범위이며 비공개전환 요구는 유지한다. 잠금63507/PID5764. 소유변경 app/quiz.tsx,lib/quiz-navigation.ts,tests/quiz-navigation.test.ts. 미응답에서도 다음버튼/왼쪽swipe,마지막은미응답으로복귀하여 자동오답/완료금지. 입력초안·힌트질문은 adaptive재배열제외,MASTER자동진행도미응답보존. 실제viewport높이+44px로짧은카드에도세로여유,고정footer유지. 세로우세/멀티터치/입력편집은가로이동제외,움직임뒤잘못된채점tap억제.

영향검사21PASS(기존세션17+navigation4),실제screen webcallback추가후6PASS;lint0error/security0finding. 최초RED는미구현helperimport,첫전체type은테스트반환타입오류로실패후명시callback타입수정. 최종전체검사/빌드/공개결과는위문단,잠금·백업은외부 A-latest touchNavigationRelease20261016.

## 2026-10-16 — 사용자 명시 승인 긴급 Pages 저장 수정 배포 완료

사용자가 '기존 주소에 긴급 수정 배포'를 명시 선택하여 비공개 전환 전 기존 Pages에 검증 후보2a5eccd를 반영했다. source원격bbd3504(문서후속만 차이), Pages87ba15764a220b6958747de34639868c9966fd38, run38831466282 SUCCESS. 재생성 없이 동일 clean 후보의680PASS/1SKIP·실제20reload·별도origin복원 결과 재사용; 이번 출력감사 exit0/보안0/누락0. 공개 release source2a5eccd/1.0/2026.10.16 00:01:06 KST 및 JS SHA256 c0bc8af5d35d2c2750b2e8f760e8efff402960e0b41dd5389c5ffdd87149fb8b 일치. 공개 Chromium 홈의새순서/전체범위,설정배포정보 확인; 공개시험답안 없음. 증거 analysis/qa/storage-emergency-public-20261016.jpg. 실제 사용자iPhone오류해소·실기기Safari는 여전히 확인 필요.

새 보안 요청: 본인 인증 후에만 내용 열람하도록 Cloudflare Access 전환을 우선한다. 현재 Pages와 GitHub저장소는 여전히 PUBLIC이며 인증차단완료 아님. Cloudflare tab9 실제로그인화면 확인,사용자로그인 필요. workers_dev=false/preview_urls=false 유지; 미보호 새주소 미활성. 본인전용Access·직접HTML/JS/CSS/JSON익명차단·Safari백업복원 후 별도승인으로 기존Pages종료/저장소Private전환. 이미공개된복사본회수 보장금지. 이번 공개긴급배포승인을 향후무제한공개배포승인으로 해석하지 않는다. 잠금33340/PID15132 정상해제와백업은 외부영수증.

## 2026-10-16 00:08 KST — 저장 후보 빌드·실제 앱 20회 새로고침·복원 통과 (미배포)

후보 source `2a5eccd650d279021e05ae8997cf182b8217ef95`, clean입력 Production `output/private-storage-production-20261016` exit0/출력감사PASS. 표시1.0/내부1.29/00:01:06KST/sourceDirty=false. private 준비 `output/finetune-private-deploy` exit0/PREPARED_NOT_DEPLOYED, workers_dev/preview false. 새 원격push/Pages배포/Cloudflareroute활성화 없음.

실제Chromium Production localhost26734: SC오답+북마크→정상새로고침20회(같은문항·선지·응답·오답1·북마크유지)→다음정답→통계1/2→재접속유지. 백업v1파일다운로드→별도빈origin26735에서6추가/3동일/충돌0 검사→복원→reload통계1/2→동일논리유형복습정답→결과→재접속2/3 확인. 오류/무한준비화면없음. 실제 사용자기록은 사용하지 않음. 테스트백업은 Downloads에서 `analysis/qa/synthetic-learning-storage-20261016.json`으로 보관.

393x852 Chromium에서 긴해설끝/다음버튼844px≤852px·가로이탈없음;1024x768탭bottom766/height47·가로이탈없음. 증거 `analysis/qa/storage-production-20261016-mobile.jpg`. 실제iOS Safari/Samsung·실기기키보드/브라우저chrome변동·사용자기존오류원인은 NOT_VERIFIED. IndexedDB도브라우저데이터삭제/eviction에대한클라우드백업이아님. 현재배포BLOCKED는 Cloudflare사용자로그인/Access본인1명정책·익명파일차단 및 실제Safari이관검증 미완료 때문. 기존Pages종료·Private전환 금지유지. 다음은 후보재생성없이 이 빌드로 인증/보호배포/실기기검증. 백업·정상잠금해제는 외부A-latest 영수증참조.

## 2026-10-16 00:00 KST — 저장 안정화 통합 검사 완료 / 비공개 후보 빌드

기준 source5988fae. 웹12기존키 IndexedDB 원자적 이관(legacy 원문+별도원본copy 보존)/CAS/commit완료확인, 기존 native AsyncStorage 유지. 부분journal 복구·검증, stale migration backup의 최신목록 덮기 차단(22PASS), 독립북마크손상 분리, 실패코드/3회자동재시도/백업경로, lock취득전 응답보관과 순서drain, 다중탭 지연응답의 최신날짜·MASTER·마지막시각 역행 차단. 원시응답·누적횟수 보존. PR4 구현 재사용·보호검사 강화, workers_dev/preview_urls=false; 실제 Cloudflare 로그인과 Access설정 아직 필요. 기존 Pages와 브라우저기록은 변경하지 않음.

검증: pnpm verify 최종680PASS/1기존SKIP, 전체타입/데이터PASS; 앞선675PASS뒤 시간역행 추가수정으로 재검사. 중간실패는 Platform mock누락/응답보존 기대변경/1970년fixture 시각오류였으며 assertions삭제 없이 수정. 가용물리2316MiB시 exit75로 보류후 lint종료·3844MiB회복 확인하고 직렬재실행. 관련ESLint exit0/7warning(0error), security:audit exit0/0finding, diffcheckPASS. 실제Chromium IDB harness7PASS+20실제문서reload+중단journalreload+두실탭CAS PASS; store모듈20재접속도통과. 실기기iOS/Samsung·이후 전체앱Production 흐름·새배포는 별도미검증.

소유변경만 source커밋후 새 빈Production출력/감사/격리UI를 진행한다. IPA근사발음5891고유표제어/19021행과 기존미커밋UI·기본값 포함, 불확실발음보류/정답전힌트숨김. 이번저장작업의 신규콘텐츠생성0. 최종build/UI/backup/lock해제 및 후보SHA는 외부 A-latest.storageStabilizationCheckpoint 영수증. 공개배포는 Cloudflare 인증·본인1명Access·익명직접파일차단·실제Safari기록이관 확인 전 금지. 공개Pages source5988fae/표시1.0 그대로 유지, lastPassedCommit 승격하지 않음.

## 2026-10-15 23:42 KST — 저장 P0 수정·IndexedDB 실제 브라우저 검증 중 / 비공개 배포 전환

최신 요청으로 저장안정성 최우선. source5988fae/공개Pagesfb7ee76 일치 재확인. 현재 미커밋 발음·문풀 기본값·고밀도 UI 전부 보존, 잠금56340/PID27656 연속소유. 새 공개Pages 배포는 하지 않으며 PR4 security/private-safari-access의 Cloudflare Workers+Access 보호 목적지로 전환 중. PR4 fetch/연결 완료, 기존Pages 종료/저장소Private변경/실사용기록변경 없음. Cloudflare 대시보드는 로그아웃 상태로 사용자의 기존계정 로그인 필요. 인증 전 공개주소 활성화 금지.

수정 전 재현: 독립 북마크손상이 정답통계저장까지차단 + 조용한쓰기누락을저널성공처리 2FAIL27PASS → 수정후29PASS. migration 목록쓰기실패뒤완료marker만남음 등4FAIL6PASS →18PASS, stale migration backup이새탭목록덮음4FAIL18PASS→수정중. 웹12개기존키를 IndexedDB 한트랜잭션으로복사(원본localStorage불변/원본copy별도),CAS+commit완료대기, native기존AsyncStorage, 백업일관snapshot/원본3종복구출처 추가. 잠금5초취득상한/미실행응답보관/3회일시오류자동재시도, 충돌·형식오류무한재시도차단, 문풀오류단계분리. 사용자iPhone실제원인은미확정.

격리localhost26733 실제Chromium IndexedDB: legacy복사/CAS경합/중간quota·abort rollback/partialjournal/legacy충돌/권한거부 7PASS, 실제문서20회reload원문유지PASS. 가짜트랜잭션단위검사와구분. 실제iOS/Samsung·전체앱20회·새Production/배포는NOT_VERIFIED. 신규발음/설정/복구UI영향81PASS, 저장추가65PASS(중복합산하지않음). 타입검사초기test URL타입2오류→node:url명시수정, 최종검사대기. 전체검사3GiB자원게이트유지. 다음: 중단쓰기/두실탭검증→최종영향/전체verify/lint/security→소유source커밋→새Production/보호배포준비→Cloudflare인증/Access확인. 현행공개버전1.0유지.

## 2026-10-15 23:09 KST — 예문 배포 확인 / 한글 발음·문풀 기본값 구현 중

예문 배치 source5988fae / Pagesfb7ee76 / run38746789458 SUCCESS. 공개 release1.0/22:48:22KST/sourceDirty=false, JS SHA25696e7f9e7466b1e96f1ac072fcf03ccab529c4e1428fef9c218604867990054ad 로컬 일치. 현행·보존 판본 포함417개 공개 JSON/JS 대조PASS, skittish 신규영문·한국어·단서 실제공개표시 확인. 격리390x844 SC오답→reload→통계→동일유형복습정답→재접속1/2 유지. 실제모바일기기검증은아님.

새 요청: IPA 옆 작은 회색 한글 근사발음(철자추측금지/불확실보류/정답전숨김), 문풀 영어동의어→영영정의→논리 순/영어동의어 기본/전체 범위 기본/핵심·전체탭 제거. 사용자저장키·기록·정답·원본IPA불변. 잠금56340/PID27656 연속보유. 초기helper47PASS, 홈테스트1PASS1FAIL은 유지한 V101명칭의 '핵심'까지 금지한 과범위assertion으로 탭버튼만 검사하도록 수정. 새기능 생성·통합·빌드게이트는 아직 진행중이며 위예문 배포통과와 구분한다.

## 2026-10-15 — 신규 예문·번역·관계뜻 통합 중

22:47 KST 통합게이트 완료: 신규 창작129표제어/129sense/456동일뜻행, 번역72개, 관계뜻37개. 독립AI검수130초안 중129통과/1보류(perplexity),유전방향·번역강도 등3교정. 기존번역72개도 독립AI대조 후3표현교정. 신규예문held누적4,번역held누적11,관계held11. 사람검수/정답승격아님. 전수집계 EN8122→8251/13347,영한+단서194→394/13347;정의11611,원본38163행,심층112sense/111표제어불변. metadata와8섹션포인터검사/깨진연결0. 체크포인트analysis/qa/content-expansion-20261015.json/inputHash2129a13f5fc71d4e7030831cabe4977729139168f57f05dd5c31226d855f4683.

node scripts/verify-project.mjs exit0/타입·데이터PASS/554PASS1기존SKIP(93.96초,회귀samplepeak2714MiB),관련ESLint·pnpm security:audit exit0/0finding,diffcheckPASS. 정본·definition quiz·canonical·sense questions·active recall git diff0. 아래 중간검사 상태는 이력이며 현재 소유source커밋→새빌드→격리UI→공개배포 단계. 실제Safari/Samsung및사용자iPhone오류원인미검증을해결로보고하지않음.

기준27f8bf7/초기dirty0. 이전 자체잠금session32523 정상 Enter→exit0/LOCK_RELEASED 확인, 다른 프로세스·잠금파일 삭제 없음. 새 공통잠금56340/PID27656 보유. 이전 잠금제어 BLOCKED는 해소됐다.

원문 사전예문 번역·단서72개 추가(80→152), 기존 licensed 관계뜻37개 추가(43→80/27sense,11관계는 근거별held). 영어예문 없는 표제어의 자체작성 배치를 기존 사전 sense의 별도 editorialExamples 참고층으로 연결 중이며 원본 사전 인용·정답 승인과 구분한다. sourceRowIds에 포함된 동일뜻 행에만 표시하고 한국어는 펼침으로 유지한다. 기존 번역이 용례3번째 이후에 있어 숨던 adroit/as a matter of fact는 동일sense의 번역있는 원문을 먼저 표시한다.

생성 전 영향검사44PASS3FAIL(미반영 산출물), 생성 후47PASS/4files exit0. 신규 창작예문 독립 AI 의미검수 결과를 반영 중이며 최종 개수·전체검사·새 Production/공개 확인은 아직 미확정이다. 독립 사람 검수/전체완성/새 정답 승격 아님. 정본·학습 기록·저장키 불변. 다음: 의미검수 보류분 제외→생성·전수coverage→전체verify/lint/security→소유source커밋→새빌드/격리UI/공개배포. 상세상태 외부 A-latest.json currentManualCheckpoint.

## 2026-10-15 16:00 KST — 배포 정체 복구·예문 번역/동의어 뜻 공개 완료

공개 source `b817db503c74450ce531d6dc42b5503cf614a92a`, Pages `05efb7bcbaa3dffa8c01d363cfc49636f219050b`, 표시1.0/내부1.29/sourceDirty=false/빌드시각08:18:01 KST. 게시 run38695547128 SUCCESS(15:57 KST), 일반 공개 release 일치, entry-84f749a JS HTTP200/SHA256 `31e0fb94b29472d61b344ead753f0e237055ef329c95a1c2befafd658584f4fc` 빌드와 일치. 사전8/학습8 JSON 모두 HTTP200·의미동일(사전 파일의 Git 줄바꿈 정규화는 원시 해시 차이로 별도 구분). 첫 수동 공개대조 명령은 사전 경로를 1.29로 잘못 지정해 exit1; 실제 oewn-2025 경로 확인 후 재검사 exit0. 배포/앱 실패가 아니며 숨기지 않는다.

기존40→80개 OEWN 영한 예문(+40번역/+40문맥단서), 검수된11sense 관계뜻+43개. 고유 표제어13,347 중 영한+단서155→194(1.45%), 영어용례8,122(60.85%)/정의11,611(86.99%)는 불변. 신규 영어 예문40개나 심층해설40개가 아니라 기존 영어자료 번역·연결 보강이다. 심층112sense/111표제어 불변. AI 의미·품사 대조이며 독립 사람 검수 아님; 신규 출제 승인 없음. 새 held3/누적8, 영어예문 없는5,225표제어·사전 관계뜻대기8,267관계는 남는다.

전체549PASS·1기존SKIP/타입·데이터·관련ESLint·보안 PASS, 새 Production 빌드 exit0(1worker/samplepeak2133MiB), 출력감사 PASS. 동일 b817 입력으로 앞서 완료한 게이트 재사용, 반복 생성/빌드 없음. 격리localhost26731 IAB: SC오답0/1→새로고침 문항/선지/답안 유지→통계0/1→동일유형복습 정답1/1→재접속 통계1/2·논리오답1개 유지. 공개 IAB boast의 brag(자랑하다)/tout(과시하다), commensurate 원문→한국어 해석/단서 펼침 확인. 공개 사용자 답안/기록은 조작하지 않았다. 실기기 Safari/Samsung 및 실제 iPhone 저장 오류 원인은 NOT_VERIFIED.

기존 게시 정체는38595311982의 upload성공→updating_pages timeout→queued/jobs0였다. 동일 검증 SHA를 공식 Pages builds API로 한 번 재게시해38652097608 27초SUCCESS로 복구했다. GitHub 내부 원인은 미확정; 재빌드/RAM문제로 오인하지 않는다. 새 b817 배포는 정상 push만으로 성공, 추가 재게시 요청 없음. 복구는 이전 정상 Pages1f6c85a tree를 새 자식 commit으로 normal push하며 force/reset/학습기록초기화 없음.

상세 영수증: 외부 `2026-10-15-pages-recovery-content.json`, `A-latest.json`. 다음은 기존 섹션별 후보/held·입력해시에서 미처리 번역·개별관계뜻 배치를 이어간다. 완료80예문을 재생성하지 않는다. 아래 ‘빌드/배포 대기’는 이력이며 현행 상태가 아니다. 종료 백업·잠금해제 결과는 외부 영수증에 기록한다.

## 2026-10-15 08:16 KST — 게시 정체 복구 완료·번역/관계뜻 배치 검증 중

08:18 KST 배치 통합 검사 완료: 전체verify exit0, 타입PASS/549PASS·1기존SKIP(62suitePASS·1SKIP,104.75초,회귀samplepeak2745MiB), 관련ESLint exit0/보안762tracked0findings/diffcheckPASS. 정본·definition quiz·sense questions·active recall·canonical JSON 의미 동일 확인(행말 CRLF 차이는 의미 변경 아님). 아래 ‘현재 검사 중’은 중간 체크포인트이며 이제 source 커밋→새 Production 출력→격리UI·공개 확인 단계다.

기존 Pages38595311982는 첫 deploy updating_pages timeout 뒤 재시도가 약7시간 queued/jobs0이었다. cancel은 completed라며 거절되어 취소됐다고 처리하지 않았다. legacy/gh-pages 설정과 동일 검증SHA1f6c85a를 확인하고 공식 Pages builds POST를 1회 요청했다. 새 run38652097608은23:07:11~23:07:38Z(27초) SUCCESS. 공개 release source8cc9c0c/표시1.0/내부1.29/수정00:58:57/sourceDirty=false와 실제15912394바이트 JS SHA25629abcfe45acef6c04d78139c515f5832991f1f38509a82c3adbdb7fc901d338c 일치. IAB 홈·설정에서 새 시각과 실제 녹음 기본값 확인. GitHub 내부 원인은 미확정이나 앱 빌드·RAM 실패가 아닌 게시 작업 정체였고 재게시로 복구했다. 이전 ‘공개708d7bc 대기’ 문단은 이제 이력이다.

신규 배치: 기존 OEWN CC BY4.0 예문40개를 무변형 재사용해 자체 한국어 번역·문맥 단서 추가(기존40→80). 검수된11개 synset의 관계뜻43개 추가(capricious,boast,vie,callow 등). 의미·품사·원본 한국어 뜻을 AI 편집 검토했으며 독립 사람 검수/새 정답 승인 아님. blue-sky/ashamed/brunt 3개는 의미 충돌로 held에 추가(기존5→8). 정본38163행/13347표제어, ID/저장키/정답/quiz asset 불변. 깊이 해설112sense는 늘리지 않았으며 이 배치를 심층 해설 신규40개로 세지 않는다.

새 source→public 연결 회귀는 생성 전2FAIL29PASS → 생성 후35PASS/3files(exit0,9.88초). OEWN 기존 생성기3.46초/학습 생성기 exit0. 전체 coverage JSON analysis/qa/content-recovery-20261015.json 해시 f162f0c8f8a4b6db8784e5f51edab682707099c0ecae278eec6179df80309337: 영한+단서155→194표제어(1.45%), 영어용례8122/정의11611는 불변, 깨진 연결0. 40개 중1개는 다른 레이어에도 번역이 있어 고유 증가39. 사전층 뜻대기8267관계는 별도이며 심층층43개 추가를 그 수치에서 임의 차감하지 않는다. 전수 의미검수 완료 아님.

현재 전체verify 직렬 실행 중. 새 배치 Production은 아직 미배포이며 관련lint/security/전체회귀/커밋/새 빈 빌드/격리UI/Pages·공개 일치 확인 후에만 승격한다. 로컬잠금session32523/PID18576. 사용자 앱 종료/OS설정 변경 없음. RAM의 일시 감소 이후 기존 admission 물리3933MiB/commit41398MiB 허용을 확인하고 전체 검사 시작. 실제 iPhone 저장경고와 Safari/Samsung 실기기는 여전히 NOT_VERIFIED.

## 2026-10-15 01:17 KST — 검증 완료, Pages 게시 처리 대기

01:18 KST 게시 1차 실패: GitHub deploy가 updating_pages에서10분 timeout으로취소됐다. 빌드/artifact 업로드는 성공했고 공개708d7bc 유지. 코드/산출물 변경 없이 `gh run rerun 38595311982 --failed` 1회만 요청(exit0); 재시도 결과 확인 전 배포완료로 표시하지 않는다.

소스8cc9c0c85fad154cda2f3adc9e37bf1018a1ebbc를 현행 finetune-exam-stable-1-0에 normal push했다. 전체547PASS·1기존SKIP/타입·데이터·관련lint·Git보안 PASS, 새 Production dist-qa-usability-20261015-0100 exit0/출력감사 PASS. 표시1.0/내부1.29/수정2026.10.15 00:58:57 KST/sourceDirty=false. 빌드 samplepeak2456MiB. 아래의 이전 자원보류/미검증 문단은 작업 이력이며 이 체크포인트가 최신이다.

격리 localhost IAB에서 SC 오답→새로고침 동일문항·선지·답안 유지→통계0/1→정확유형 복습정답→재접속1/2/논리오답1개 보존을 확인했다. 390x844에서 긴 해설 아래 footer bottom836/scroll bottom777,320폭 가로이탈없음,1024태블릿 탭접근 확인. light/paper/dark 펼침 화면 확인. 백업 다운로드→같은 파일 검사: 동일9묶음/충돌0/추가0, 복원 버튼 비활성, 취소 후 기존 기록 유지. 실제 Safari/Samsung/가상키보드·회전은 NOT_VERIFIED. 공개 사용자 기록은 조작하지 않았다.

출력만 반영한 Pages1f6c85a7b8347113f826bc91ad8b44dc12c99cf2는 기존0ef945b의 새 자식 commit으로 normal push했다. GitHub run38595311982의 artifact 업로드 성공, 최종 Deploy 단계 진행 중이며 일반 공개 release는 아직708d7bc/2026.10.14 02:09:37이다. 공개 성공으로 승격하지 않는다. 새 공개 release·JS SHA·화면 확인 후 영수증 갱신. 실패 시 이전 정상 Pages0ef945b tree를 새 자식 commit으로 복원하며 force/reset/기록초기화 없음.

이번 신규 예문/번역/의미검수0. 검증된 짧은 관계뜻 표시와 기존 영어관계 누락 방지만 수정했다. boast의 개별뜻 미검수 상태를 임의로 채우지 않았다. 전체13,347표제어/38,163출현행 중 정의11,611(86.99%), 영어용례8,122(60.85%), 영한+단서155(1.16%). 예문없는5,225표제어·뜻대기8,267관계와 실제 iPhone 저장 보호 원인은 잔여 과제다. 구조집계 hash 불변 재실행 NO_CHANGE, 완료batch 재생성 없음.

## 2026-10-15 — 세션 보관 자동화·문풀 하단·개별 동의어 뜻 (배포 대기)

최종 입력 재검증: 자원 회복3290MiB 확인 후 verify exit0, **547PASS·1기존SKIP/62suitePASS·1SKIP**, 전체 타입·데이터PASS(97.95초). 이전 자원보류/중간 기대값 실패는 아래 이력으로 보존한다. 이 결과만으로 새 공개 배포를 뜻하지 않는다.

기준 branch `finetune-exam-stable-1-0`, HEAD5a58599, 로컬 잠금42617/PID6028. 예문만 바뀌어도 definition entry 전체 JSON 비교가 기존 세션을 막는 원인을 재현했다(수정 전 focused4FAIL23PASS). 예문은 채점 계약 비교에서만 제외하며 sense/정의/품사/관계어는 엄격 비교한다. 실제 구문항은 원본 raw를 기존 보관 키에 내구 저장한 후 최신 학습으로 이어진다. 저장 실패/깨진 원본은 그대로 보호하고 재시도·백업·설정 경로를 제공한다. 저장 실패 때 필터가 빠진 미저장 대체 문제를 만들던 catch도 제거했다. 과거 답안/선지/통계 재채점·삭제 없음.

문풀 이전/다음/결과 버튼을 긴 해설 ScrollView 밖의 일반 flex footer로 이동했다(absolute overlay/큰 임의 padding 없음). 공통 RelationChips에서 검증된 짧은 뜻은 영어 바로 옆 `(뜻)`으로 표시하고 긴/미검수 뜻은 펼침에 유지한다. 한국어 연결이 없다는 이유로 원자료 영어 동의어가 사라지던 경로를 보존형으로 수정하고 일반 정답 후 UI도 SynonymDetails를 재사용한다. 의미·정답/ID/저장키/사용자 기록 불변.

발음은 기존17개 녹음/라이선스·저작자 메타데이터와 공유 재생기를 유지한다. 저장 설정이 없을 때만 녹음 우선; 명시적 합성음 선택false는 보존. 녹음 실패→미국영어 합성음, 지연된 음성목록/수동 선택/취소 후 콜백 회귀를 확인했다. boast Commons 원문 CC BY-SA3.0/Neskaya 재확인; capricious 원문 도구 접근 실패, 전17원문 재검증/실기기 청취 완료를 주장하지 않는다.

전수 측정 `analysis/qa/usability-coverage-20261015.json` 입력SHA891fb948…aad: 13,347표제어/38,163출현행, 사전32,382sense/canonical125sense, 원본한국어뜻 누락0·깨진학습포인터0. 영어예문·용례8,122표제어(60.85%), 영한+단서155(1.16%), 예문없는5,225. 기존 사전관계 짧은뜻437건/1,281행, 뜻대기8,267관계. single3857/polysemous7053/idiom1877/unresolved560 구분. 1,594ms는 구조집계 시간이지 의미검수 생산성 아님. 신규 의미 콘텐츠/번역/검수 승격0. 기존 batch 재생성 없음; 전체 완성 아님.

검증: 발음 기본값 변경 전 전체 verify exit0/545PASS1SKIP·타입·데이터PASS(samplepeak2613MiB). 최종 발음 변경 뒤 focused15PASS, 관련 ESLint exit0, Git보안762tracked/0finding exit0, diffcheckPASS. 중간 기존 '합성음 기본' 테스트1FAIL은 최신 녹음우선 요구와 맞지 않는 기대값으로, 녹음기본/명시적합성음보존을 분리해15PASS 확인. 최종 verify는 데이터감사PASS 후 타입 진입에서 물리2987MiB<3072MiB로BLOCKED(exit1), 최종 전체PASS로 승격하지 않음. 공개1.0/2026.10.14 02:09:37/source708d7bc 유지. 새 Production 빌드·현재UI 브라우저·실기기·배포는 아직 NOT_VERIFIED. 가용 물리/commit 각각3GiB 회복 시 최종 verify→소유파일 커밋→새빌드/감사→격리브라우저→Pages 순서 재개. 사용자 iPhone 읽기보호 실제 원인은 여전히 미확정.

2026-10-14 23:37 KST 예약 A: **NO_CHANGE**. 로컬/원격 HEAD5a585994a8d2f4665e53569fdb69bd5bec77a50c, 시작 dirty0. 공개source708d7bc 이후 변경은 이 문서의 배포후 영수증뿐이며 앱·데이터 입력 변경 없음. 공개 release1.0/02:09:37/source708d7bc/sourceDirty=false와 JS HTTP200·Pages0ef945b blob SHA일치 재확인(exit0). 기존537PASS1SKIP를 새 검사 결과로 재계산하지 않고 전체 검사·생성·빌드·재배포 생략. 실제iPhone저장원인/실기기·5225표제어예문누락은 미완료 그대로. 잠금86913/PID34756, 백업/해제 결과는 외부 A-latest.json에 기록. 다음은 새 콘텐츠batch 또는 안전한iPhone오류코드 근거가 있을 때 해당범위 재개; 기록문서만으로 재배포하지 않는다.

## 2026-10-14 02:18 KST — 사전 예문 확장·40개 영한 예문 공개 완료

공개1.0 / 2026.10.14 02:09:37 KST / source708d7bcc591d0780a35bceb087c45a7c8a334f51 / sourceDirty=false / Pages0ef945b53cb14617bf8e465d7c0087c1dcfec3fd. GitHub Pages built, 일반 공개 release 일치, 새 entry-115177cf6018929b93e1bb58683f2799.js HTTP200+빌드SHA일치, 사전8섹션 HTTP200+Pages blob SHA일치+빌드JSON의미동일. 로컬 JSON 마지막CRLF가 Git에서LF로 정규화된1byte차이는 내용 불일치가 아님을8파일 모두 확인했다. 공개 IAB에서 abdicate 영어 예문→한국어 펼침/문맥단서와 새번들 로딩 확인. 공개 사용자 답변/학습기록 변경 없음.

전체537PASS·1기존SKIP/타입·데이터·관련lint·Git보안·새Production/출력감사PASS. 빌드samplepeak2064MiB. 격리localhost27815에서 실제 SC오답→새로고침 동일문항/선지/답안0/1→통계0/1→정확유형복습정답→결과1/1→재접속통계1/2·논리오답노트1개 보존. 새세션 정답위치3→4로재셔플. IAB실측390x844/scrollWidth390/하단탭bottom842에서 긴예문·KO펼침과 탭 접근 확인. 실제iPhone/Samsung·키보드·회전은NOT_VERIFIED, 기존사용자iPhone저장문제 원인미확정.

사전용례8056표제어/18999lexical sense/26230출현행, 모든층용례8122/13347표제어. 신규도달6057표제어, 기존객체용례만있던24개보류. 신규영한40표제어·40sense(AI대조검수, 독립사람검수아님). 원본38163행/정답·ID·저장키 불변. 영어용례없는5225표제어와 전체미번역/의미미검수는남음. 원본/사전참고/편집번역을구분한 content-pipeline·reasoning·release 스킬 적용; 사전참고확대를깊이해설완료로계산하지않는다.

다음: analysis/qa/examples-delivery-20261014.json 입력해시/held큐와 data/vocab-learning/reviewed-examples-20261014.json을기준으로 섹션별누락예문→번역→심층해설 재개. 완료batch재생성/문서만변경재배포금지. 복구는이전정상Pages4ca05ff의tree를새자식commit으로normalpush하며force/reset/학습기록초기화없음. 상세영수증: 외부2026-10-14-example-delivery-release.json/A-latest.json. 이문단은배포후문서기록으로공개sourceSHA와구분한다.

## 2026-10-14 — 전체 사전 용례 연결·40개 영한 예문 배치

배포 전 최종 verify exit0: 537PASS·1기존SKIP/62suitePASS·1SKIP, 타입·데이터 PASS, 95.22초/samplepeak2381MiB. 관련 ESLint exit0, Git 보안761tracked+1untracked/0findings, diff check PASS. 최초 검사에서 발견한 신규 예문 필드와 옛 fixture 불일치는 fixture 보완 및 잘못된 번역 연결 거부 검사 추가 후 해소했다. 아직 새 공개 배포를 뜻하지 않으며 최종 manifest·브라우저·Pages 결과는 후속 체크포인트로 남긴다.

로컬 잠금67393/PID14680. 사용자 요청은 예문 작업과 공개 배포. OEWN 원본 ZIP SHA7d749f6e…b51을 공식 주소에서 다시 확보해 기존 pinned hash와 일치 확인했다. 출제용 단일-sense 자산에만 있던 예문 경로를 전체 사전 lexical sense 참고층으로 확장했다. 8,056고유표제어/18,999lexical sense/26,230출현행에 원문 용례 연결; 기존 사전경로2,023표제어 대비 신규연결6,057(객체 예문만 있던24표제어 보류). 짧은 구·같은 의미군의 다른 단어 용례도 있으므로 전체 자연스러운 문장·한국어 뜻 정합성 검수 완료로 세지 않는다.

전체 데이터의 예문/용례 도달 가능 범위는8,122/13,347표제어, 영한+단서 tuple155표제어. 40개 표제어/40sense/40원문 예문에 자체 한국어 해석·문맥 단서를 추가하고 원본행/사전ZIP/공개JSON 각각40/40대조. 독립 사람 검수 아님; 정답 승격 없음. 영어 먼저, 한국어 펼침, 용례2개 이후 더보기. capsize 경고문 번역의 조건 연결을 '흔들면'으로 명확화했다. 원문에 별도 출처가 달린 object 예문은 권리 재검토 전 제외하여 Python dict문자열 노출도 차단했다.

기존 quiz4114표제어/11360행·정답·원본38163행·저장키 불변. generator 재실행3,983ms/10개산출물 hash+mtime불변. `analysis/qa/examples-delivery-20261014.json`에 전체 섹션별 집계/잔여queue/입력해시 저장. 원문과 맞지 않는annuity/call it quits/bottle up 등5항목은 배치held, 전체 영어용례없는5,225표제어는 남은 보강 대상. 중앙DB연결미확인 sync_required. 통합 검증/빌드/공개 확인 결과는 이 회차 외부 release 영수증에 이어 기록하며 이 문단만으로 배포 완료를 뜻하지 않는다.

2026-10-14 01:31 KST 예약 A: **NO_CHANGE**. 로컬/원격 source3f26d78은 공개841fbdd 이후 이 문서 기록만 추가됐고 앱·데이터 입력과 초기 working tree는 변경 없음. 공개1.0/01:21:16/source841fbdd/Pages4ca05ff 및 실제 JS HTTP200 재확인. 전체 검사·빌드·재배포 생략, 기존 실패·실기기 미검증 상태 유지. 세부 명령/잠금/백업 결과는 외부 A-latest.json latestHeartbeatCheckpoint에 기록하며 이 체크포인트 자체를 새 배포 이유로 삼지 않는다.

## 2026-10-14 01:26 KST — 영어 우선 UI·FT 브랜드 공개 확인 완료

현재 공개 **1.0 / 2026.10.14 01:21:16 KST / source841fbdd8cfc601dc22fca7e3d906a4a39d09e448 / sourceDirty=false / Pages4ca05ff03cf3a79459a1e588ff15307486e3ca60**. GitHub Pages built, 일반 release URL 일치, 공개 JS/Apple180/공유512/favicon/V101 학습JSON의 SHA-256이 감사 산출물과 모두 일치했다. 공개 IAB 홈 FT로고·실제 entry-829f97c87856ccfd11d8eac3ccbac95f.js 로딩 확인, 사용자 공개 답변·개인 기록 조작 없음.

영어 동의어/예문 우선 + 한국어 해석·뜻·단서 펼침, 압축 문제 상단,15sense 누적 콘텐츠, 시작 오류 고정코드/백업 export-only, 제공 FT아이콘(홈/파비콘/Apple/공유) 반영. 별도 native 설치 앱 출시나 메신저 캐시 즉시 갱신을 주장하지 않는다. 전체534PASS·1기존SKIP/타입PASS, 영향회귀7PASS, lint/security761tracked0findings, 새 빌드/Production 감사PASS(pagesStaticServing=true). 전체회귀91.15초/samplepeak2,342MiB, 빌드130.52초/samplepeak2,070MiB.

중간배포에서 `.nojekyll` 누락으로 JS404를 발견했고 정상판으로 normal commit 복구 후 생성기/감사/회귀를 고쳐 새로 빌드·배포했다. 실패 이력은 아래와 외부 영수증에 보존한다. 이번 최종 공개에서는 JS200+SHA/로고 확인을 통과했다.

실제 관찰한 IAB 좁은 화면은374px, 공개 홈은 데스크톱이다. 지정320/390 override는 실제 미적용으로 NOT_VERIFIED. 실제 iPhone/Samsung Internet·키보드/회전 검증 및 사용자의 iPhone 저장 실패 원인은 여전히 미확정이다. 보호 경고가 지속되면 새 고정 오류 코드부터 확인하며 데이터 삭제·초기화를 안내하지 않는다.

전체13,347표제어·38,163출현행 원본SHA불변. deep111표제어/112sense/310행이며 전체 콘텐츠 완성을 주장하지 않는다. 다음은 기존 섹션별①영어 예문·관계어②번역③깊이해설 queue를 입력해시 기준으로 재개, 완성batch 재처리 금지. 외부 `2026-10-14-english-first-release.json`과 A-latest에 명령/출력/복구경로/잠금 해제 영수증 보존. 이 문단은 배포 후 문서 기록이며 공개 source SHA와 구분한다.

## 2026-10-14 01:18 KST — 공개 검증에서 Pages 정적 파일 제외 발견·정상판 복구

543292d 후보는 전체534PASS/빌드/로컬UI를 통과했지만 gh-pages bceaf47 반영 후 새 JS가HTTP404였다. 새 출력에 `.nojekyll`이 없었고 이전 정상판9e5a0ff에는 있었다. Jekyll의 `_expo` 제외를 기존 로컬 참조 감사가 검사하지 못했다. 즉시 이전 정상 출력 tree를 새 자식 commit8d8955d로 normal push해 복구 요청했다(force 없음/기록 변경 없음). 이 후보를 공개 성공으로 보고하지 않는다.

createPagesFallback가 `.nojekyll`을 항상 생성하고 Production 감사가 marker 누락을 실패시키도록 수정했다. 기존 테스트에 회귀 추가: 수정 전1FAIL1PASS, 수정 후 결과/재배포는 외부 영수증으로 기록한다. 전체 입력 재검증·새 clean SHA 빌드·원격 JS HTTP/SHA까지 다시 확인한다.

IAB viewport 정정: 320/390 override를 요청했으나 실제 DOM은374x607이었다. 앞선 요청 폭을 실제 검증 폭으로 해석하지 않는다. 실제 좁은 IAB 렌더와 흐름만 확인했으며 iPhone/Samsung/지정320·390은 NOT_VERIFIED다.

## 2026-10-14 — FT 표지 통합 릴리스 게이트

사용자 제공 남색 FT 디자인을 이미지 파생본/홈 로고/웹 favicon/Apple 홈 화면 아이콘/공유 OG로 연결했다. 홈은 작은56px 로고와 FineTune 워드마크이며 원본 콜라주를 거대한 표지로 넣지 않는다. 공개 웹 아이콘과 native 설정 변경을 실제 네이티브 앱 출시로 혼동하지 않는다. BRAND_ASSETS에 출처·생성/크기 변환을 기록했다.

전체 verify exit0: 534PASS·1SKIP/62suitePASS·1SKIP, 타입 PASS,94.12초, sample peak private3,107MiB. 관련 ESLint exit0, Git보안753tracked+8untracked/0findings, diff check PASS. 선행4744653 clean 빌드/감사PASS. 격리 localhost27814 IAB390에서 실제 논리오답→새로고침 동일문항/보기/답안 유지→통계0/1→정확문항 복습정답→결과1/1→재접속 통계1/2·논리오답1개 보존 확인. 실제공개/iPhone사용자 기록은 수정하지 않았다.

새 브랜드 입력의 최종 clean 빌드/공개 검증은 다음 게이트다. 이 기록만으로 배포 성공으로 간주하지 않는다. 외부 최종 영수증/A-latest 참조. 실제 iPhone Safari·Samsung Internet은 NOT_VERIFIED이며 저장보호 원인 미확정, 전체 콘텐츠 미완료 상태는 유지한다.

## 2026-10-14 — 영어 우선 표시·압축 레이아웃 공개 후보

사용자 최신 요청: 업데이트는 공개 Pages 배포까지이며, 콘텐츠 전체 완료를 기다리지 않고 검증된 UI/기존 누적 수정부터 릴리스한다. 표시1.0/내부학습1.29 유지. 로컬 `C:/Users/USER/Projects/FINETUNE` 잠금42606/PID29192에서 작업.

- 공통 RelationChips는 영어 칩을 먼저 표시하고 한국어 개별 뜻·긴 차이는 별도 펼침으로 보존한다. KoreanReveal은 영어 예문 아래 해석·단서를 기본 닫힘/44px 조작으로 제공한다. 단어장·정답 후 해설의 공통 경로 적용, 의미/정답/ID/저장키 변경 없음.
- 문제 상단 큰 통계 카드3개와 반복 제스처 안내를 정리했다. 정답·오답·새 문제를 한 줄에, 진행은 기존 분수/진행선에만 표시한다. 카드 내부24→16px. safe-area/동적viewport 기존 구현을 유지하며 실기기 해결을 단정하지 않는다.
- 기존 소유 시작 오류 구분/백업 내보내기와 15sense 보강도 이번 누적 후보에 포함한다. 사용자 iPhone 원인은 여전히 미확정이며 시작 보호를 우회하지 않는다.
- 콘텐츠 후속 공정은 섹션별 ①예문·관계어 확보 ②한국어 번역 ③상세 해설 순이다. 단계별 체크포인트/입력해시를 재사용하고 기존 우수 내용을 덮지 않는다. 이번 UI 릴리스를 전체13,347표제어 보강 완료로 세지 않는다. 미검수 후보는 정답 자료로 승격하지 않는다.
- 검증/공개 판본의 최종 영수증은 외부 `2026-10-14-english-first-release.json` 및 A-latest에 저장한다. 이 문단 자체는 배포 성공 판정이 아니다.

## 2026-10-14 00:50 KST — 로컬 전환 검증 통과·백업 준비, 새 배포 아님

새 로컬 `C:/Users/USER/Projects/FINETUNE`에서 `node scripts/verify-project.mjs` exit0: 데이터/전체 타입 PASS, 61개 suite PASS·1SKIP / 532테스트 PASS·1SKIP, 회귀88.67초. 실측 sampled peak private 타입1,207MiB/회귀2,848MiB. `pnpm security:audit` exit0/750tracked+2untracked/0findings. 1worker `node scripts/build-production-web.mjs audit-output-local-20261014-0050` exit0, Expo bundle 약111초/샘플peak2,133MiB, 자동 Production 출력 감사 PASS(누락참조0/보안0/학습JSON일치). QA manifest1.0/source34e3de43/sourceDirty=true/00:47:12KST: **dirty 로컬 검증물이며 공개 배포하지 않음**. 실제 브라우저/실기기 미검증.

OneDrive만 사용자 승인 후 재시작했고 테스트·빌드 뒤 가용RAM4,218MiB/전체commit20.56GiB, OneDrive전용933MiB·handles10,213. 초반401MiB보다 증가했으므로 내부 누수 해결·장기 무재발을 확정하지 않는다. 기존41GiB점유가 아닌 상태에서 실제 전체검사/빌드는 통과했다. 다른 앱 종료·페이지파일/heap 변경 없음.

기존 원자료/QA 631파일을 `C:/Users/USER/Projects/FINETUNE-reference`로 별도 복사해 해시 불일치0 확인. 앱 자료와 자동 병합하지 않았다. 관련 데이터/사전캐시/검수/생성/테스트/빌드는 로컬에서 처리한다. 기존4개 예약도 로컬로 전환했고 주기/상태/대상대화 일치 재확인. A의 하루1회 변경분 백업은 외부 local-backup.py를 재사용하며 클라우드 업로드를 개발 대기조건으로 삼지 않는다. 백업 fixture4개 PASS(미커밋/미추적·Git복원, 중복생략, 경로격리, 클라우드실패 후 로컬보존·재시도). ZIP/실제 첫 복사 결과는 외부 backup-latest.json 참조.

다음: 현재 소스/데이터의 공개 전 격리 브라우저 게이트와 사용자 iPhone 원인 진단은 여전히 필요하다. 환경 작업을 콘텐츠 확장 완료로 세지 않는다. 활성 deep111표제어/112sense, 전체13,347표제어의 미보강 범위는 이전 큐에서 대량 처리한다. 최신 로컬 dirty를 옛 worktree로 덮거나 동시에 개발하지 않는다.

## 2026-10-14 00:44 KST — 로컬 개발 전환, 검증 진행 중

활성 작업 경로는 **C:/Users/USER/Projects/FINETUNE**이다. 기존 OneDrive main과 finetune-audit-trial은 원본/복구용으로 보존하며 개발을 재개하지 않는다. 같은 branch `finetune-exam-stable-1-0`, HEAD `34e3de436b240b706235fbda9b9b9dc1e8fb4bab` 및 이전 소유 dirty 25+untracked2개를 보존했다. 최초 소스752·의존성51,834파일 SHA-256 불일치0, HEAD/status/staged 동일, git fsck connectivity PASS. `.git`와 node_modules는 독립 로컬 실체이며 Git alternates/의존성 junction 없음. pnpm virtualStoreDir만 로컬 경로로 수정했다. 재설치/원본 삭제/사용자 기록 변경 없음.

OneDrive PID22892 정상종료 응답 없음 → 사용자 별도 승인 후 해당 PID만 강제종료·background 재실행(PID32104). 직전 전용41.447GiB/전체commit60.399GiB/RAM가용1236MiB → 재실행5초 전용0.031GiB/commit19.080GiB/가용3373MiB. 이후 전용약401.5MiB/가용약4.7GiB. 직접적인 압박 해소는 확인했으나 내부 원인·장기 재발 여부는 미확정이다. 사용자 앱 종료를 예약에 자동화하지 않는다.

기존 A/B/C/D 예약의 경로를 목적 도구로 로컬에 전환(주기/권한/ID 보존). 원본 잠금26782/PID27088과 로컬 잠금95523/PID26280을 사용해 복사·전환했고 해제 결과는 외부 보고서에 기록한다. 1worker whole verify를 로컬에서 실행 중이다. 공개판/배포 상태는 이전과 같으며 환경 전환을 공개 앱 수정으로 보고하지 않는다. 최종 결과는 아래 후속 기록과 외부 `2026-10-14-local-migration.json` 참조.

## 2026-10-14 00:30 KST — 영한 콘텐츠 15sense 실제 추가·저장 회귀 검증, 미배포

기준34e3de43/동일 통합 작업실. 기존 시작복구9개 코드·테스트와 main 사용자 dirty를 보존했다. OS 잠금2565/PID16456; 종료 영수증은 외부 A-latest. 원본38,163출현행/13,347고유표제어 SHA `7eba20f388d04e9d7fb10edec635beac5dc7a6c726ef6e25d7daba4ce57908dd` 불변. 사용자 기록·정답·ID·원본 뜻 수정 없음.

- `reviewed-batch-20261014.json`: abhorrent/abiding/abolish/abominate/abundant/acclimate/accomplice/accountant/acquiesce/adage/adore/adroit/altercation/altruistic/ambivalent의 명시 sense15개에 자체 편집 영영·한국어 정의, 창작 영한 예문15개, 문맥 단서, 구문·오답 주의, 짧은 관계어 뜻25개를 추가했다. OEWN2025와 TFD(AHD/Collins) 또는 Collins 직접 페이지를2026.10.14 대조했다. 사전 원문 예문 복제 없음; AI 출처 대조 편집이며 독립 사람 검수 아님. 새 정답 문항 승격0.
- 기존 builder→index→public group→LearningDetails에80행 연결. 깊이 학습 **96→111고유표제어 /97→112고유sense /165→180출력항목 /230→310연결행**. 반복 출력항목을 sense로 표시하던 집계를 수정했다. canonical110→125sense/253→333행, 필드 COMPLETE92→107·NEEDS_REVIEW18유지. COMPLETE는 자동 필드 완비이며 의미 전수 보증이 아니다.
- deep SenseDetails에서 공통클러스터로 개별 한국어 뜻을 전달하지 않던 경로 수정. 영어(짧은뜻)·유사어·상세펼침 보존. 미완료9표제어 및 ambivalent/altercation의6행은 private `analysis/qa/reviewed-batch-20261014-held.json`에 저장했다. 전체13,347개 완료 아님.
- native 연결·수량검사 수정 전2PASS2FAIL→4PASS. deep 렌더28PASS·데이터17PASS. 기존 시작복구의 저장23/이관6/백업10/UI4=43PASS. 전체 실행527PASS5FAIL1SKIP의 실패는 backup mock두곳의 새키 누락4건과110개 고정 baseline1건. 실제키를 모형에 추가하고 신규15개를 분리한 뒤 **기존110개 콘텐츠 SHA를 변경 없이 대조**, 해당3suite40PASS. 타입은 직전 PASS이나 최종 mock상수 추가 후 재검증은 보류.
- 최종 `verify-project.mjs`: 앞선 데이터 게이트 PASS, type admission 물리3068MiB<3072로exit1 BLOCKED_RESOURCE. 이후 물리2564MiB/commit4498MiB. 변경19파일 lint exit0/오류0·기존배열표기경고4, pnpm security:audit exit0/검출0. 동일 generator 재실행469ms, 주요4출력 hash/mtime불변. 테스트 시간을 의미 검수 생산량으로 계산하지 않았다.
- 공개00:29재확인: **1.0/source095ee969/2026.10.13 01:48:14KST/dirtyfalse/학습데이터1.29**. 새 Production·격리브라우저·실기기·배포 미실행. 아이폰 실제 원인·해결 미확인. 전체최종PASS나 배포완료로 표시하지 않는다. 자세한 명령·경계는 외부 `2026-10-14-content-and-startup-validation.json`.

**다음:** 이번 소유 미커밋/시작복구 패치를 보존. 물리+commit각각3GiB 회복 시 보류 게이트인 monitored type/full regression부터 재개(입력불변 데이터 감사 반복 불필요). 통과 후 명시stage/security/source커밋→새빈Production/감사→격리학습·재접속→승인Pages·공개 확인. 완료15개는 재작성하지 않고 private OEWN stage와 보류큐에서 다음 batch를 처리한다.

23:19 KST A 점검: 후보34e3de43와 소유 시작복구9개 코드/테스트 패치는 불변, 원본 main 사용자 변경 보존. 가용 물리537MiB/commit7,167MiB·active heavy0으로 영향검사768MiB와 전체3GiB 조건 미달. 검사·빌드·배포 반복0, 기존 FAIL/BLOCKED/NOT_VERIFIED 유지. 실제 원격main1bf27b98/Pages9e5a0ffb·공개1.0/source095ee969/01:48:14KST/dirtyfalse 재확인. checkpoint만 저장하며 다음은 자원 회복 후 기존 시작복구 영향검사부터 재개한다. 잠금79939/PID10396, 해제 영수증은 외부 A-latest. iPhone 원인/해결 및 새 공개 반영은 미확인이다.

21:24 KST A 점검: 시작 복구 후보9개 코드/테스트와 문서의 기존 미커밋 변경을 보존했고 새 코드 수정0. 가용 물리699→450MiB/commit8,584→8,413MiB, active heavy0. 영향검사768MiB·전체검사/빌드3GiB에 미달하여 동일 입력 검증을 반복하지 않았다. 원격34e3de43/main1bf27b98/Pages9e5a0ffb와 공개1.0/source095ee969/01:48:14KST/dirtyfalse를 재확인했다. 배포 BLOCKED_RESOURCE, 기존 미통과 게이트·iPhone 원인 미확정 유지. 잠금99730/PID31076으로 checkpoint만 저장한다. 다음은 메모리 회복 후 migration/backup/store 영향검사부터 재개하며 종료 LOCK_RELEASED 영수증은 외부 A-latest에 기록한다.

19:20 KST A 점검: 18:12 시작 복구 대응9개 코드/테스트와 checkpoint 문서는 소유 확인된 미커밋 그대로이며 추가 코드 변경0. 가용 물리637MiB/commit10,983MiB, active heavy0. focused768MiB·전체3GiB 조건 미달로 미통과 Vitest/type/lint/build는 재시도하지 않았고 이전 isolated5검사·syntax/security 결과를 전체 통과로 승격하지 않았다. 원격34e3de43/main1bf27b98/Pages9e5a0ffb·공개1.0/095ee969/01:48:14KST 재확인. 사용자 iPhone 원인·수정 효과는 미확인, 진단/백업 UI 패치도 아직 미배포다. 잠금23581/PID13024로 이번 기록만 저장; 해제는 A-latest 영수증. 다음 우선순위는 아래 시작복구 관련 focused 검증이며 기존 완료 batch는 반복하지 않는다.

## 2026-10-13 18:12 KST — 사용자 iPhone 시작 실패: 원인 안내·복구 백업 후보, 미배포

사용자가 공개판에서 `학습 기록을 불러오지 못했습니다` 화면을 보고했다고 확인했다. 공개 HTML/JS/CSS/quiz/wordbook HTTP200, IAB 새 탭 첫 화면 표시와 iPhone UA HTTP200은 확인했으나 실기기 저장 실패 원인은 미확정이다. `app/_layout.tsx`가 migration/journal 실패를 같은 문구로 가리고 백업이 있는 설정 진입까지 막는 경로를 확인했다. 원본 기록·버전키·정답·저장 차단은 그대로 유지한다.

소유 변경: vocab-storage-migration에 고정 오류 코드(접근 거부/읽기/공간 부족/쓰기/형식), store에 journal 실패 구분; root의 원본 오류 console 출력 제거·스크롤 가능한 시작 안내·기존 LearningBackupSettings의 exportOnly 경로 연결. 시작 화면에서 복원/덮어쓰기 입력은 제공하지 않는다. 기존 exportLearningBackup에 원본 migration backup을 선택 필드로 보존하고 자동 restore 대상으로 쓰지 않는다. 기존 백업 형식과 구버전 백업 호환 유지. 공개 실패를 임의 bypass하거나 손상/원인 해결로 확정하지 않았다.

검증: 실제 작은 migration 모듈+격리 adapter에서 기존3FAIL→3PASS(접근/형식/quota; 원본 보존), 실제 백업 UI SSR1PASS(exportOnly/자동 호출0), 실제 store의 격리 export1PASS(legacy/journal 원문 보존·복구실행0·쓰기0). 변경9개 TS/TSX syntax0errors, Git보안750tracked/0findings, diff check PASS. 이는 전체 타입·실제 브라우저 검증이 아니다. 새 회귀는 기존 migration/backup UI/store/backup 테스트에 추가했다. focused Vitest 시도는 가용632MiB<768로 exit75; 끝663MiB/commit11,930MiB라 전체3GiB 게이트 미충족, lint/전체verify/빌드/공개배포 보류. 공개1.0/source095ee969/01:48:14KST 유지. 이번 변경이 아이폰에 반영됐다고 보고하지 않는다.

기준34e3de43, OS잠금6879/PID9848. 이전 checkpoint 문서와 이번9파일 패치는 이 대화 소유 미커밋이며 main dirty는 수정하지 않았다. 다음: 새4개 관련 Vitest/저장journal회귀→타입/lint/전체verify→깨끗한소스의 새빌드/출력감사→격리 시작실패/백업/재시도와 기존학습흐름→공개확인. iPhone에서는 오류 코드 확보 전 데이터 삭제 금지; 직접 사이트 저장값/개인 백업은 공개하거나 로그에 넣지 않는다. 잠금 해제 영수증은 A-latest에 기록한다.

17:19 KST A 재확인: 동일 후보34e3de43·공개095ee969/1.0/01:48:14KST, 소유 확인된 checkpoint 문서만 dirty. 가용 물리546MiB/commit13,666MiB, active heavy0. 전체3GiB와 영향768MiB 기준 미달, unchanged native 검사도 반복하지 않음. 코드/데이터 변경0, 전체verify·빌드·UI·배포 보류, lastPassed095ee969 유지. 잠금73005/PID15128 아래 상태 기록만 저장. 다음 조건/게이트 동일, 해제 영수증은 A-latest에 기록.

15:19 KST A 재확인: 후보34e3de43·원격·공개095ee969 모두 동일, 이전13:24 checkpoint만 소유 확인된 미커밋 변경이다. 가용 물리1,139MiB/commit15,023MiB, 실행 중 heavy검사0으로 전체3GiB 조건 미충족. 기존 영향검사는 입력 불변으로 재실행하지 않고 전체검사/빌드/배포 BLOCKED_RESOURCE 유지. 신규 코드·콘텐츠·사용자기록 변경0. 잠금89154/PID14880으로 이번 상태만 저장하고 최종 해제 영수증은 외부 A-latest에 기록한다. 재개 조건과 남은 게이트는 아래와 동일하다.

## 2026-10-13 13:24 KST — A 예약: 동일 후보, RAM 미회복으로 배포 보류

통합/원격 `34e3de43`는 시작 시 clean, main `1bf27b98` 사용자 변경과 Pages `9e5a0ffb`는 보존됐다. 공개 release.json은 **1.0 / 01:48:14 KST / source095ee969 / sourceDirty=false / learningData1.29**로 재확인했다. CIM 가용 물리 RAM **1,067→827MiB**, 가용 commit **15,842→15,654MiB**로 전체 검사·빌드의 각각3,072MiB 기준에 RAM이 미달했다. 명령 분류상 Vitest/tsc/Metro/Expo export 실행0개. 다른 Node를 테스트 worker로 세거나 사용자 프로그램을 종료하지 않았다.

코드·자료 입력 변화0. 기존 통과 영향 검사는 재사용하며 전체 verify/type·Production·격리UI·배포는 **NOT_RUN_RESOURCE/NOT_VERIFIED/BLOCKED**다. 중간 후보523PASS를 최신 전체 통과로 승격하지 않는다. 신규 구현·의미검수·배포0, lastPassedCommit095ee969 유지. 잠금13224/PID3056 아래 checkpoint만 저장하고 종료 Enter/LOCK_RELEASED 영수증을 외부 A-latest에 남긴다. 다음은 물리/commit 각각3GiB 회복 후 아래 후보의 남은 전체 게이트부터 직렬 재개한다. 동일 저메모리 실패나 완료 데이터 batch를 반복하지 않는다.

## 2026-10-13 — 최신 재개 지점: 전체 후보 준비·빈 동의어 연결 보완, 배포 보류

중간 후보 `532c0de0`의 앱/데이터는 whole verify **523 PASS·1 SKIP / 타입 PASS**, 변경 파일 lint/security 통과했다. 이후 원자료 s 배열이 비어 있어도 유효한 OEWN 동의어가 있으면 단어장 버튼/칩이 나오게 보완했다. 사전 sense 동의어를 먼저 표시하고, 다른 원자료 관계는 대조 전 추가 영역으로 보존한다. 마지막 보완은 실제 corpus 관련 Vitest **31 PASS**, 동일 단위 회귀 native **9 PASS**, 후속 pipeline/동일 회귀 Vitest **16 PASS**, 변경 4파일 lint PASS다. **마지막 보완 후 whole type/verify는 아직 미검증**이며 523건을 최신 전체 성공으로 승격하지 않는다.

빌드 preflight exit75: 가용 물리 3,004MiB < 3,072MiB. 이후 가용 RAM은 727~2,083MiB로 변동했다. 새 출력은 생성하지 않았고 Production 출력·실제 브라우저·Pages 배포는 NOT_VERIFIED/BLOCKED다. 공개는 **1.0 / 2026.10.13 01:48:14 KST / source095ee969 / sourceDirty=false** 그대로다. 버전/시각만 새로 찍어 배포한 것으로 가장하지 않는다. 테스트용 mock/SSR/viewport 이벤트를 실기기 결과로 쓰지 않는다.

독립 대량 처리: 공식 OEWN 2025 JSON archive를 private cache에 확보해 승인 SHA `7d749f6e…4b51`과 일치 확인. 기존 Python importer의 `--reference-stage` 모드는 **public/assets를 쓰기 전에 반환**하며 private `analysis/qa/oewn-reference-stage-20261013.json`만 만든다. 전체 **13,347 표제어 / 38,163행 / 32,382 lexical sense / 24,507 공유 synset 클러스터**를 준비했고 13,523클러스터·8,099표제어에 원문 용례가 있었다. 원문 출처/CC BY 4.0/귀속·원본 ID·POS·sense/synset 참조를 보존했다. 2,993ms / own peak working set262,148,096bytes(약250MiB), 재실행228ms/NO_CHANGE/mtime 유지. 출력 경계 4사례·AST 검사 통과. **신규 의미/번역 검수0, production 변경0, 후보8,099를 실제 UI 연결2,099와 혼동 금지.** 후보가 여러 뜻/구문과 겹치면 한국어 뜻과의 연결·자연스러운 문장·번역/단서를 검수한 뒤 기존 export로 통합한다.

앱 입력/관계어 전수 감사의 최신 hash는 `124f0ea98f0b0398439de65e8f4448e9ce48c6b2cb4a555c8e5aa01119c5a8e7`. 원자료/구현/표시 경로까지 hash에 넣고 동일 입력은 NO_CHANGE다. 기존 예문 접근 가능 경로101→2,099표제어/243→6,573행, 간결한 개별 뜻437관계·1,281행, 미완료 관계어 뜻8,267건. private 전체 구조 queue13,262표제어와 새로운 사전 참고 후보13,347표제어 queue는 **다른 범위**이며 기존 검수 자료를 재생성/강등하는 숫자가 아니다.

main의 사용자 untracked 3.10 학습 JSON도 읽기 전용으로 확인했다: 152 export entries/92 unique senses, 기존 통합1.29의 entry ID 밖 신규0. 내용/권리의 신규 의미 검수가 아니며 자동 복사·stage하지 않았다. 중앙2027 DB 연결은 미확인/sync_required다. 기존 원본·학습 기록·MASTER·오답·저장키·모든 정답은 변경하지 않았다. OS 잠금33063/PID11832는 종료 Enter/LOCK_RELEASED 영수증으로 해제 확인한다.

**다음 실행:** 동일 통합 작업실의 저장된 후보에서 물리+commit 각각3GiB 이상을 확인하면 1worker whole verify/최종 lint/security → 깨끗한 해당 source SHA의 새 `audit-output*` 빌드/출력 감사 → 격리 브라우저의 단어장(4회귀 표본)/답·해설·오답·통계·복습·복원/viewport → 승인 Pages·공개 manifest·번들 확인. 버전1.0/내부1.29 유지. 후보 source만으로 배포 성공이라 하지 않는다. 그 다음 기존 검수 자료를 먼저 재사용해 `--reference-stage`의 같은 sense 예문·개별 한국어 뜻·문맥 해석을 batch로 채우며 실패/미검수 큐만 재개한다. supersede A (with B)/supplant A의 base lemma 연결은 아직 보류다.

## 2026-10-13 12:05 KST — 동의어·모바일·전 범위 기존 콘텐츠 연결 후보

기준 `11a6122a`, 통합 worktree 단독 OS 잠금 `33063/PID11832`. main `1bf27b98`와 사용자 dirty 파일은 읽기 전용으로 보존했다. 공개는 아직 `1.0 / 095ee969 / 01:48:14 KST`; 아래 변경은 빌드·격리 UI·공개 확인 전 후보다.

- 공통 RelationChips: `brag (자랑하다)` 형식, 5개 우선/더보기, exact와 ≈ near 구분. 개별 뜻이 없을 때 긴 표제어 정의를 복사하지 않는다. 긴 관계어 해설·원자료 대조 전 뜻은 별도 펼침으로 보존한다. 단어장 일반/검수 관계 표시를 같은 컴포넌트로 연결했다.
- 정보 순서: 한국어 핵심 뜻 → 관계어 → 영영 정의 → 영한 예문. 정답 전·뜻 가림 중 비노출 유지. active-recall/deep 층이 기본 사전 참고를 가리던 경로를 열고, 추가 예문·용법과 다른 사전 sense는 선택해서 볼 수 있다.
- 웹 루트의 항상 0인 Safe Area override 제거, 실제 inset을 탭에 한 번 반영(기본 52px 유지), visualViewport의 툴바/키보드 높이 반영과 pinch zoom 제외. SCROLL_END_PADDING 48 유지; 임의 대형 padding 없음. 실제 Safari/Samsung Internet/태블릿 검증은 NOT_VERIFIED다.
- OEWN lexical sense ID를 공통 synset ID처럼 비교하던 한국어 뜻 연결 오류 수정. 명시된 member 집합·품사·정의 일치와 원자료 뜻 단일성만 이용하며, 서로 다른 뜻을 합치거나 정답/ID를 바꾸지 않았다.

전수 집계: **13,347 고유 표제어 / 38,163 출현 행**. OEWN 정의 후보 11,611 표제어·34,726행, 사전 lexical sense ID 32,382개(검수 canonical 110개와 다른 단위). 기존 영어 예문이 하나라도 있는 표제어 2,099개; 영한 예문·문맥 단서 tuple 103개. 코드 경로상 단어장 예문 접근은 101→2,099 표제어, 243→6,573행. 새 창작/새 의미 검수는 0이며 UI/의미 품질 전수 완료를 뜻하지 않는다.

기존 자료 재사용 manifest: 3,397 표제어·9,819행, 영어 예문 2,023 표제어·6,405행, 사전 관계 8,769행, 간결한 개별 한국어 뜻 437관계·1,281행. OEWN 2025 CC BY 4.0/Princeton WordNet·OEWN Team attribution 유지. 원자료/공개 JSON을 중복 생성하지 않았다. 구조적 미완료 queue 13,262표제어와 관계어 뜻 검토 queue 8,267건을 private `analysis/qa/synonym-example-coverage-20261013.json`에 입력 해시·재개 키로 저장했다. 1.703초 전수 연결 감사, 동일 입력 재실행 NO_CHANGE/mtime 유지. 이는 의미 검수 생산성이 아니다.

| 범위 | 출현 행 | 정의 후보 행 | 기존 EN 예문 행 | 기존 영한 예문 행 | 짧은 관계어 뜻 연결 행 |
|---|---:|---:|---:|---:|---:|
| V101 | 4,028 | 3,666 | 733 | 62 | 135 |
| V201 | 4,016 | 3,749 | 769 | 36 | 160 |
| V301 | 4,854 | 4,716 | 950 | 20 | 159 |
| V401 | 3,965 | 3,527 | 605 | 34 | 113 |
| V501 | 5,888 | 4,333 | 755 | 58 | 139 |
| V502 | 10,127 | 9,810 | 1,891 | 27 | 431 |
| V601 | 2,935 | 2,855 | 449 | 5 | 89 |
| 부록 | 2,350 | 2,070 | 421 | 11 | 55 |

검증: whole verify exit0 / 타입 PASS / **523 PASS·1 SKIP**, 변경 22파일 ESLint PASS·0error/0warning, pnpm security:audit PASS(745 tracked+5 untracked/0 findings), 동일 assertions native 8 PASS. 첫 영향 검사 17실패는 펼침 UI 계약 16건과 특정 단어의 안전한 뜻 연결을 가정한 테스트 1건이었다. 기존 의미 보존 검사는 상세 열린 상태에 유지하고 별도로 기본 화면 비노출·순서를 검사했다. ESLint 512MiB 제한은 실제 V8 heap failure였으며 자원 회복 후 기존 기본 heap으로 실행하여 통과했다(한 fixture display-name 수정). 사용자 프로그램 종료/OS 설정/테스트 약화 없음.

회귀 표본: capricious 8행/기존 deep4행, boast9/deep3행. supersede A (with B)/supplant A를 포함한 표제어군은 각각6/10행이며 검수 deep/원자료 동의어가 없다. 기본 뜻은 보존하고, 해당 구문과 사전 base lemma의 sense 연결·짧은 번역·영한 예문 보강은 큐의 미완료다. 샘플 몇 개나 필드 존재를 전체 품질 완료로 승격하지 않는다.

다음: 깨끗한 소스 후보의 새 Production 빌드/감사 → 격리 단어장·문풀·복원·좁은 화면 확인 → 승인 Pages 공개 확인. 이후 큐를 source/sense별로 계속 처리한다. 기존 미검증 기출 268개 보류·SC11가능/1보류·저장키/MASTER/오답/원정답 유지. 최종판/99% 완료 아님.

## 2026-10-13 11:17 KST — A 예약 재개: 동일 후보, 자원 미회복으로 배포 보류

실제 heartbeat 수신 후 후보/원격 `64760e8c`, main `1bf27b98`, Pages `9e5a0ffb`, 공개 1.0/source095ee969/01:48:14KST/dirtyfalse/learningData1.29를 읽기 대조했다. 통합 작업실은 시작 시 clean이며 main 사용자 dirty 목록은 그대로다. `0639f9e9` 이후 차이는 checkpoint 문서뿐이고 코드·데이터 새 변경은 0건이다. 기존 targeted12PASS를 전체 PASS로 승격하지 않는다. 11:17:13 CIM 가용 RAM **493MiB(0.482GiB)**·commit **22.116GiB**, 실행 중 Vitest/tsc/Metro는 0개다. 전체 검사/빌드 각각 3GiB·영향 검사 768MiB에 미달하므로 이번 회차 검증·lint·생성·빌드·UI·배포는 **실행하지 않음(NOT_RUN_RESOURCE)**, 배포는 **BLOCKED**다. native384MiB는 허용 가능하지만 동일 입력의 기존 12PASS를 재실행하지 않는다(NOT_RUN_UNCHANGED_INPUT). 직전 lint134/verify75 미통과 상태를 유지한다. 이전 checkpoint는 각 Git commit과 외부 A-latest의 priorScheduledCheckpoints에 보존했다.

OS잠금85979/PID15184으로 이번 checkpoint 문서/외부A-latest만 저장한다. 코드/자료/기록 수정0, 새예약0, Pagespush0. B의원본경로130접근불가/Git10ecb45c별도계보11텍스트백업은외부 `2026-10-13-B-integrity.md`에서추적하며공식정답·권리미검증/현재기출출제0 경계를유지한다. B원자료감사/추출을A에서중복하지않는다. 실제 예약 신호 수신은 확인했으나 정확한2시간 주기/절전복구 성공을 입증한 것은 아니다. 다음은 영향검사768MiB 기준 회복 시관련검사, 전체릴리스는RAM과commit 각각3GiB 이상·다른heavy실행없음일 때1worker 기존lint→전체verify/security→새빈Production/감사→격리학습·공개확인. `lastPassedCommit`095ee969 유지, 해결된 P0 재작성·완료 batch 재처리 금지. 종료Enter/LOCK_RELEASED는도구영수증 확인.

## 2026-10-13 03:07 KST — 고효율 구조 감사 2건 수정, 배포 전 검증 대기

- `lib/vocab-definitions.ts`: `typeof null === object`로 잘못 승인한 응답이 성공 Promise에 캐시돼 재시도까지 실패하는 경로를 실제 코드로 재현했다. null/배열/root/그룹 header를 캐시 전에 검사하고 실패 cache eviction을 재사용한다. 고정 데이터 URL은 `no-cache` 재검증, 정상 페이지 내 동시 요청은 기존 cache로 1회만 수행한다. UI의 기존 다시 불러오기·정상 자료 보존 경로는 변경하지 않았다. 공개 서버에서 이 손상이 실제 발생했다고 단정하지 않는다.
- `scripts/audit-vocab-definitions.mjs`: 행마다 `Array.find`하던 이차 검색을 ID Map으로 바꿨다. 동일 정본38,163행 실측(동일256MiB heap/직렬): 시작→자식exit **10.144s → 0.301s**, OS maxRSS **125.383 → 124.781MiB**. 8그룹/상태/출처/포인터 감사 결과 동일. 첫 원본 행 우선 조회·누락/중복/잘못된 그룹 오류 기준 보존. 단일 전후 실행 결과이며 전체 앱 속도 개선 수치가 아니다.
- 검증: 수정 전 loader **2PASS/8FAIL**(처음 mock default 결함은 harness 수정 후 별도 구분); 최종 같은 native/Vitest 공유 assertions **12PASS/0FAIL**, 실제 loader의 isolated strict 타입검사0errors, 실제 전체 정의 데이터 감사PASS, Git보안742tracked/3untracked/findings0, 정본SHA `7eba20f388d04e9d7fb10edec635beac5dc7a6c726ef6e25d7daba4ce57908dd` 유지. 잘못된 응답 뒤 정상 재요청, 동시 중복 방지, unknown/missing pointer와 8종 감사 실패 fixture 포함. 타입 의존성은 격리 선언이므로 전체 타입검사를 대신하지 않는다.
- 미완료: `verify-project`는 RAM766MiB < focused768MiB에서exit75, 새 Vitest/전체 타입/Production/IAB 미검증. 관련 ESLint는 명시256MiB상한·PID17328에서V8_HEAP_LIMIT/exit134로 실패; raw stderr/개인 프로세스 정보는 공개 문서에 저장하지 않는다. 알려진 저RAM(현재435~651MiB)에서 전체 빌드나 같은 실패를 재시도하지 않았다. lint 상한 확대/OS설정/사용자프로그램 종료0.
- 공개 `release.json`03:07읽기 확인: 1.0/source095ee969/sourceDirty=false/01:48:14KST/learningData1.29 그대로. 이번 변경 미배포. source branch에 소유 파일만 저장하고 main dirty·학습기록·ID·원정답·자동화 보존. 신규 콘텐츠/의미검수0. 잠금60594/PID26876, 종료Enter/LOCK_RELEASED 도구확인.

다음: 추가 잠재문제 목록 탐색 종료. RAM/commit 조건이 바뀌면 관련 loader/Vitest·충분한 자원에서 기존 ESLint→전체verify→새Production·격리UI→공개확인. 동일 입력 감사 재실행 금지; 미통과 게이트 유지. 기존 대량 콘텐츠 작업의 미완료 후보 큐/입력 해시를 이어받되 의미·정답 게이트를 낮추지 않는다. 비공개 영수증 `analysis/qa/resource-runs/1791828159925-24304-native.json`(before), `1791828216470-5244-native.json`(after), 외부 `2026-10-13-structural-efficiency.md`.

## 2026-10-13 02:46 KST — 메모리 재발 방지 개발도구 적용, 공개판 유지

- 실제 원인 분리: 시작RAM1.448GiB/commit30.568GiB여유/CPU16. Vitest 기본CPU기준 pool과 per-worker 모듈·9.26MiB정본 재로딩은 병렬 증폭 요인이다. 사용자보고20workers를 실제다시 띄워OOM시키지 않고20상한/min fixture에서1~2clamp를 검사했다. 별개로 기존type1GiBheap 실패/실측1,386,835K·2GiB통과는V8상한 문제다. 현재테스트·Metro동시실행0이며Node기타/MCP를20테스트worker로 오인하지 않는다.
- 외부압박:백그라운드 최대프로세스 working set4.42→5.39GiB/private17.39→18.39GiB까지 증가, 가용RAM약0.46~1.45GiB로변동/commit약30GiB여유. 정확한프로세스명·PID·그룹별값은비공개QA보고서에보존했다. sharedworking-set합산을독점RAM사용량으로부르지않는다. 해당프로그램누수는미확정이며사용자프로그램종료/OS페이지파일/실행정책변경0.
- 구현: `resource-budget`+WindowsCIM측정/`monitored-process`를 pnpmtest·verify·Production·devMetro에 연결. 기존4Vitest env/빌드env/CLI상한을실측1~2로clamp, min1, heap자동확대없음. 다른heavy작업/측정실패/전체RAM·commit3GiB미만이면exit75;출력·학습DB생성금지. 실행단계별PID/종료코드/V8와native오류구분/표본private·working-set/프로세스·thread별OSpeak를비공개QA에기록한다.
- 처리량/메모리: Production텍스트64KiB청크·JSON그룹별처리·13파생출력NO_CHANGE/atomiccheckpoint. 같은1.0export감사결과 완전동일, OSpeak 약122→71MiB(약42%감소),0.73~0.93s→0.75~0.77s(일반적속도향상보증아님).13/13bytes·mtime보존/원자료변경0. 경계1byte누락과중첩token동시후보를수정해원래보안규칙/긴token/UTF8/reference회귀유지.
- PASS: 실제Vitest6파일19PASS(이후checkpoint/최종logger패치는Native동일10assertions로별도확인), 최종Node10PASS/264ms, 관련설정타입PASS/전체관련22파일lint0errors, 소스보안findings0, 현재export출력감사PASS/동일결과. Metroconfig실제로maxWorkers1 확인(서버시작없음),64MiB진단fixture PID31168 sampledprivate81MiB, 짧은Node테스트자식PID32372 OSpeak54.5MiB, Metroconfig PID27384 OSpeak140.3MiB. 코드7진단fixture PID28556는 COMMAND_FAILED로기록(P0/실제OOM아님).
- BLOCKED/NOT_VERIFIED: 변경후verify의데이터7단계PASS→전체type에서RAM1023MiB로exit75, ProductionRAM1006MiB→75/새출력폴더없음. 최종추가Vitest세트RAM748MiB로보류, devMetro최종527MiB로75/서버시작없음. 최신전체회귀·새Production빌드·실제2workerfull시험 미검증. 구판489PASS와 이번19PASS/Native10을혼동하지 않는다. 공개1.0/source095ee969/수정01:48:14유지, main/기존dirty/학습기록/모든원정답보존.

다음: 현행 자동화에서 자원 게이트를 통과할 때 최종추가 파일의 관련Vitest→전체verify→새빈빌드/감사. 같은저RAM환경에서강제재시도·heap확대하지 않는다. 상세는 [메모리 실행 계약](MEMORY_EXECUTION.md), 실측/private보고서는 `analysis/qa/resource-runs` 및 외부 `2026-10-13-memory-engineering.md`. 이번잠금81481/PID21448, 종료Enter/LOCK_RELEASED는도구영수증 확인.

## 2026-10-13 02:13 KST — 1.0 공개 업데이트 확인

이번 안정화 누적 후보는 실제 공개 배포까지 완료했다. **전체 콘텐츠99%·시험용 최종 안정판 완료는 아니다.** 아래 미배포/BLOCKED 표시는 해당 시점 이력이며 현재 릴리스 상태는 이 절을 기준으로 삼는다.

- 공개: https://kkyj000807-commits.github.io/vocaknio-quiz/ · 표시 **1.0 고정**, 수정 **2026.10.13 01:48:14 KST**, source `095ee9694821b602abc553a4b6fee99166d74ffc`, `sourceDirty=false`, dataVersion `v1.4`, learningDataVersion `1.29`. Pages commit `9e5a0ffbc2b4a36257af35330bf604383ebd3aa6`, 실제 Pages build `built`/오류없음(2026-10-12T17:08:10Z).
- 공개 번들 `entry-acfa34e2143e4295174107dd76981865.js`: 15,904,138bytes, SHA256 `cfb060d9dd31e422158255106ecf74e4e7ca286d91832d1e1ec191e1de2368cc`, 로컬 출력과 byte 동일. 공개 학습8·OEWN사전8 JSON 모두 source 내용/Git 배포 blob과 일치. 사전8개는 Git CRLF→LF(마지막 줄바꿈1개)만 달라 JSON·정규화 해시 동일; raw byte 동일이라고 보고하지 않는다.
- 최종 후보 `analysis/qa/production-1.0-20261013-0148`의 Production 빌드/출력 감사 PASS: HTML22/routes21, 누락참조0/보안결함0/학습헤더8 PASS/사전8/녹음17 출처·license 검사 PASS. source Git보안725tracked/0untracked/findings0. 전체 verify exit0 **489 PASS·1 SKIP**, 마지막92.01s. 전체 lint0errors/기존8warnings. 인증logout SKIP은 실제 서버 인증 검증이 아니다.
- 실제 격리 IAB:30문제 풀이6/30→정확한 뜻/유형1개 복습정답7/31→새로고침7/31. 최종 판본으로 전환 후31응답 유지. 별도 빈-origin에 백업파일 미리보기(6new/3identical/0conflict)→명시복원→7/31→재접속7/31. 실제 다운로드 백업31응답, 인증 제외. 공개 사용자 답안/MASTER/통계로 실험하지 않았다.
- IAB 320/1024/1280px × light/paper/dark9조합 가로이탈0·하단5탭 접근 확인. Windows QA 서버의273자 font 경로404는 확장경로 `\\?\` 실행으로200/356,840bytes·아이콘 표시 복구; OS설정 변경0, 제품 공개 장애로 오인하지 않는다. 실제 데스크톱Chrome에서 최종설정/음성선택 확인(Google US English 제공). 공개 IAB에서도1.0·수정시각·13,347표제어/38,163반복행·5/10/20/30·발음/로컬백업 안내 확인. 공개 화면 증빙은 비공개 `analysis/qa/public-1.0-20261013.jpg`.
- 실제 최종 SC:20요청→가능11 안내/실제1/11, 정답 전 영어지문·선지, 오답 후 방향/단서/정답·각오답 근거/한국어 풀이. 생성12 보존·모호1보류·eligible11·실제기출0. legacy268 원문/정답/선지/ID object 동일 보존, 현재 앱 번들에서 제외; 원정답을2/3번 패턴 때문에 바꾸지 않는다. 뜻문제 정답④→복습① 확인, 선지셔플 후 채점/복원 유지.
- 원본38,163행/고유표제어13,347·정본SHA 보존. OneDrive main `1bf27b9`와 사용자 dirty 그대로, 병합/강제push/삭제0. 소유 구현은 `finetune-exam-stable-1-0` branch에 보관·normal push. 기존 A2시간/ACTIVE 유지, 새자동화0. 이번은 수동 승인 릴리스이며 실제2시간 scheduler-trigger 성공으로 대체하지 않는다.

남은 범위: 전체 예문/의미99% 미달·신규 의미검수0, 실제 기출 원문/정답/공개권리 확보0, 공개 기존 기록 경고의 실제 원인 미확정, 비협력 구버전 탭/실제quota 통합 미검증, 실제 iPhone/iPad Safari·Galaxy Tab Samsung Internet/Chrome·키보드/회전/강제다크 미검증, 음성 청취/여성음색 품질 미검증. 설정의 깊이학습 `165개 뜻` 표시는 실제165export entries/97unique senses/230행이므로 다음 합산 변경에서 문구 정정한다; 이 잔여 문구만으로 즉시 재빌드하지 않는다.

다음: 같은 공개 source의 검사·빌드를 반복하지 않는다. 잠금/최신Git 확인 후 기존 licensed 예문을 sense+POS로 배치연결하고100개 실제 보강·의미검수 통과/보류/소요를 측정한다. 단순 구조1/100을 의미검수 생산량으로 사용하지 않는다. P0 재현은 저장기록 보호 우선으로 처리하며, 검증된 누적 변경만 기존2시간 체크포인트에 같은1.0/새KST로 배포한다. 복구는 이전 Pages `426e5fba947518d6eb6ded25c3f511e8ad6cf4ac`의 산출물을 새 normal commit으로 복원한다; force/reset/사용자저장 초기화 금지. 현재 release source095ee...와 이후 docs-only 보고 커밋은 구분한다.

## 2026-10-13 01:48 KST — 최종 후보 검증·실제 30문제 QA 통과

- 첫 Production 출력은 빌드 성공 후 감사가 FAIL했다. 실제 dataVersion `v1.4`를 숫자 표시 버전 규칙으로 검사하고, 외부 JSON의 녹음 출처를 JS literal에서 찾던 감사 오류였다. 기존 v접두 데이터 판본을 허용하되 경로 탈출은 거절하고, 공개 학습 JSON의 US 녹음17개 출처·URL·license·attribution을 검사하도록 고쳤다. 합성 출력의 잘못된 헤더/불명확 녹음 메타데이터는 계속 거절한다. 첫 출력은 수정된 감사에서 PASS했지만 최종 수정 코드를 넣어 새 출력으로 재빌드한다.
- 설정/단어장이 출현 행38,163을 단어 수로 표시하던 부분을 **고유 표제어13,347 / 수록38,163행(섹션 반복 포함)**으로 수정했다. 원본 행/뜻/ID/섹션/출제 수는 그대로다.
- 위 수정의 영향 검사51 PASS, 전체 verify 재실행 exit0: **56파일489 PASS·1 SKIP, 회귀92.01s**. 새 code6파일 lint0errors/2기존 Array 경고. 전체 범위 lint0errors/8기존경고. Python loopback QA 서버에 선택적 port 인수만 추가해 별도 빈-origin backup 복원 검증이 가능하다.
- 실제 IAB/localhost26729 첫 QA(output source4f4d0923):30문제 요청/실제30, 답안6정답24오답, 첫 오답→해설→새로고침에서 선지/응답/위치 보존·중복 집계0. 결과→통계6/30→exact `kor-choice`/white-elephant 의미 복습→정답→통계7/31, 우선순위 목록이 다음 취약 표현으로 바뀜. 정답은 원래④, 복습①로 표시되어 위치 고정 아님. 사용자 공개 기록 쓰기0. 이는 저장/출제 코드가 같은 첫 QA에서 검증한 결과이며, 최종 output의 표시/판본·reconnect도 별도 확인한다.

공개 배포는 아직 진행 전이다. 최종 source commit→새 빈 output→감사→같은 QA 데이터의 판본 전환 및 빈-origin backup→승인 Pages 공개 확인이 다음이다. 전체 콘텐츠 완비/예문 의미 검수/실기기 검증 완료로 확대하지 않는다.

## 2026-10-13 01:36 KST — 전체 검증 통과·릴리스 후보

사용자가 RAM 확보 완료를 기다리지 않고 현재 상태로 진행하라고 승인했다. 소유 잠금 세션77794/PID14024로 재개했다. Node1GiB 상한의 전체 verify는 타입 단계 heap OOM(exit1)이었고, 상한2GiB의 단독 타입 검사는 PASS(실측1,386,835K/12.18s). 이후 자원은 가용 RAM3.34GiB까지 변동했다. 프로세스 종료·페이징 변경 없이 전체 검증을 직렬 실행했다.

- **전체 PASS:** 현재 누적 패치로 `node scripts/verify-project.mjs` exit0, 데이터 감사/전체 타입, **56파일489테스트 PASS·1파일1테스트 SKIP**, 회귀85.57s. 모든 Vitest worker env1, Node heap2GiB. 첫 전체 회귀의2FAIL을 수정하고 다시 전체 실행해 통과했다. `auth.logout` SKIP은 실제 인증 서버 검증 완료가 아니다.
- **이번 추가 수정:** 일시 읽기 장애에도 이전에 검증된 baseline이 있는 새 변경은 대기값에 보존하고, fresh retry 시 외부 변경과 충돌하면 디스크/대기값 양쪽을 보존한다. 손상/미확인 baseline은 계속 차단한다. 테마의 마지막 실패 선택을 학습 journal과 별도로 명시 재시도한다. 테스트는 디스크 원문·대기 backup·충돌 경고를 함께 검사한다.
- **기출 공개 경계:** 보류 원문268개를 repository audit 모듈에 보존하면서 앱은 생성된 `assets/exam-release-catalog.json`과 `lib/exam-runtime.ts`만 참조한다. 현재 공개 후보 문항0. 브라우저용 bundling 테스트에서 보류 지문이 포함되지 않는지 확인한다. 원본 정답/선지/ID 변경0.
- **릴리스 입력:** 과거 로컬 QA `audit-output*/`를 Git 제외 범위에 명시해 그대로 보존한다. 사용자 dirty main은 그대로다. 검증된 소유 파일만 후보 source commit으로 묶고 새 빈 Production 출력/격리 UI/공개 배포를 확인한다. 이 시점에는 공개1.29 유지이며 build/UI/deploy 완료는 아직 아니다.

아래01:20 체크포인트의 RAM BLOCKED·whole NOT_VERIFIED는 당시 이력이며 위 전체 PASS로 대체한다. 콘텐츠 신규 예문·의미 검수0과 실제 기기/전체 커버리지 미완료 판정은 유지한다.

## 2026-10-13 01:20 KST — 통합 구현·부분 검증, 미배포

전체 러프 완성·99% 품질·최종 안정판 완료가 아니다. [과거 본문 전체](history/WORKING_CONTEXT-through-2026-10-13.md)는 보존했으며 필요한 결정만 검색한다. 최신 사용자 지시 → 이 스냅샷 → AI_WORK_RULES/관련 skill 순서다.

- 작업실: `C:/Users/USER/.codex/worktrees/finetune-audit-trial/편입대비 올인원앱 수저용ㅇ`, detached base `1bf27b98041a302c742c53f9beb2c39c2c1b411c`. 소유가 확인된 누적 미커밋 패치를 보존해 재개한다. OneDrive main은 읽기 전용, 자동 복사/stage/reset 금지.
- 공개 재확인: **1.29 / 2026.10.09 09:58 KST / source 34aa87eb55f0aae9c1569cff77c9f54d3b9695fb / sourceDirty=true**. URL `https://kkyj000807-commits.github.io/vocaknio-quiz/`. 이번 source commit/push/merge/배포 0.
- 승인 후보 표시 버전 **1.0 고정**, 내부 `release.config.version=1.29`는 데이터/캐시 호환 경로로 유지. 새 배포는 KST 시각·source SHA·builtAt으로 구분한다.
- 기존 A `FINETUNE A · 2시간 안정화·배포`를 목적 도구로 **2시간/ACTIVE/같은 대화** 실제 수정·저장 확인. B/C/D와 PAUSED 예약 보존, 새 예약 0. 새 주기의 실제 트리거/배포는 미확인. 시간표 때문에 검사 실패판을 배포하지 않는다. 외부 `C:/Users/USER/.codex/automation-audits/finetune/{POLICY.md,REGISTRY.md,A-latest.json,findings.json}`에 운영 기록을 남긴다.

## 실제 수정·보존

1. **저장:** disk baseline/pending 분리와 fresh 충돌 검사. 기존 큐에 additive `vocaknio_learning_write_journal_v1`으로 부분 다중 키 쓰기를 일치할 때만 복구. 외부 변경/손상은 보존·차단, 이벤트 재실행 없음. 기존 북마크 덮어쓰기 2 FAIL→PASS.
2. **과거 세션:** `parseStoredQuizSession`은 저장된 구조·정답 일관성, 엄격한 `parseQuizSession`은 현재 출제/채점/재개를 담당. stale 하나가 무관한 학습 저장까지 손상으로 차단하지 않는다. UI에서 원본 보관 후 새 문제 시작을 명시 선택.
3. **세션 경합:** additive `vocaknio_problem_session_archive_v1`에 이전 raw bytes를 보관한 뒤 같은 journal로 교체. 다른 탭 답안이 active 세션을 덮지 않고 보관/1회 집계. 같은 ID의 늦은 snapshot은 선행 답안을 지우지 않는다. 큐 대기 중 UI 객체 변경으로 검증값과 다른 값이 저장되는 새 회귀는 2 FAIL→detached snapshot 수정→12/12 PASS.
4. **백업:** 학습 키 allowlist/검사·미리보기·빈 저장소에만 명시 복원. 인증 제외, 충돌 자동 합산 없음. 과거 backup에서 새 archive 키만 optional; core 누락은 거절. 공개 기존 기록 경고의 원인을 이 결함이라고 확정하지 않는다.
5. **출제 차단:** legacy 기출268(171 blocked/97 unverified) 원문·정답·ID 보존, eligible0. 미상학교91 추정 배정 없음. SC `sc-condition-grant-v1`은 일정 수립→승인 전 사용 추론이 불명확하여 reviewHold만 추가. 생성12 유지/eligible11/기출0. 원래 정답 변경·문항 복제 없음.
6. **콘텐츠:** canonical backfill에서 EN·KO·cue를 같은 출처 tuple로 선택하고 번역을 필수에 포함. 다른 예문의 조각을 섞지 않음. 기존110개 본문 hash 유지, provenance/상속검수/이번 자동검사 구분. 새 의미 검수·창작 예문0.
7. **릴리스:** 생성기 이후 Git 상태를 확인하고 untracked/staged도 sourceDirty에 포함. 검증→소유 source commit→정확 SHA 새 빌드→공개 확인. 사용자 dirty 삭제로 clean 표시하지 않는다.

기존 누적 패치도 보존: 5/10/20/30, 학교 조회 정규화/선지 셔플, 미국 영어 음성 우선순위·선택 설정, EN/KO 예문 계약, 독립 해설 로더/재시도, 한국어 뜻 잘림 해제, 명시적 안전 한국어 문제 대체, 서버 미설정 동기화 안내 차단, 인증 오류 비식별화. 실제 화면/실기기/음성 청취 검증은 남음.

## 분모·실측

| 계층 | 수량 | 제한 |
|---|---:|---|
| 중복 제거 표제어 | **13,347** | 정규화된 고유 표제어; 원철자13,349와 구분 |
| 출현 행/고유ID | 38,163 / 38,163 | 섹션·부록의 의도된 반복 관계 보존 |
| 영어·한국어 필드 존재 | 38,163 / 38,163 | 의미 검수율이 아님 |
| OEWN 연결 행 | 34,726 | 단일11,706/다의22,783/alias237; 미매칭3,437 |
| canonical | 110 sense / 253행 | COMPLETE92/NEEDS_REVIEW18 |
| 깊이 학습 export | 165 entries / 97 sense / 230행 | 반복 export와 고유 sense 구분 |
| OEWN 정의 출제 | 4,114 sense / 11,360행 | EN예문 있음2,023 sense/6,405행 |

정본 SHA256 `7eba20f388d04e9d7fb10edec635beac5dc7a6c726ef6e25d7daba4ce57908dd` 보존. 구조 측정 input hash `a8d12da188edfc2a6f5d0df090b176b3794ee6561eca51888c2758eb1e91c15e`: 전체 표제어 검사753ms, 표본 단일후보34/다의어33/숙어·구문33. 엄격한 기본-content 구조충족1/100·보류99/100, **새 의미 검수0**. 동일 입력 재실행 NO_CHANGE(exit0).

자료·소비 경로 대조상 EN예문 하나 이상 표제어2,099/13,347, EN·KO·cue tuple 하나 이상103/13,347. 모든 sense 완비·실제 브라우저 표시 성공이 아니다. 포인터 불일치0/중복 row ID0; 미연결 표제어도 분모 유지. 표본/이유 큐는 `analysis/qa/content-throughput-20261013.json`(비공개 QA). 전체 의미 검수 속도가 미측정이라 완료일은 아직 산출 불가. 구조검사 속도를 검수 생산량으로 보고하지 않는다.

## 검사와 한계

- PASS: 관련 Vitest **22파일/135테스트**, 1worker, 8.95s(exit0). 실제 store/parser/journal + 격리 fixture와 mock UI. full corpus/실제 브라우저 대신이 아님.
- PASS: 관련12파일 ESLint 오류0/경고0(기존 Node module-type 도구 안내 별도). 소스 보안 검사의 정확한 수는 외부 최신 체크포인트 참조. 새 Production 감사는 아님.
- 부분: 전문4스킬·짧은 진입/조건부 참조와 독립5시나리오 라우팅 대조. 실제 사용은 저장 결함 수정과100후보 구조측정/NO_CHANGE. 신규100예문 보강·모바일·배포 인수 완료로 표시하지 않음. Python skill validator는 PyYAML 미설치로 BLOCKED, 설치하지 않음. 설치된 Node YAML로4개 frontmatter 대체 검사 PASS. 접근 불가능한 다른 대화·세션 원문은 읽었다고 가정하지 않음.
- BLOCKED: 시스템 RAM 약1.6GiB/총15.82GiB. 전체 verify/type/대형 통합/Production은 RAM·commit 각각3GiB 회복 전 OOM 재시도 금지. VRAM 진단 아님. 사용자는 미사용 앱을 닫고 알리기로 응답했으며 완료 확인 전이다.
- NOT_VERIFIED: 새 후보 실제30문제/backup/여러 탭, 공개 경고 원인, 실기기 Safari/Chrome/Samsung Internet·회전·강제다크·키보드, 전체 의미·권리 검수, 중앙DB 동기화. 과거 baseline358 PASS는 현재 dirty 패치 통과가 아님.

## 정확한 다음 행동

1. 잠금·main dirty·작업실 상태 대조. 이번 잠금78829/PID31664, 종료 Enter/LOCK_RELEASED 영수증은 도구 출력. 다음 실행은 재획득하며 과거 PID 소유를 가정하지 않는다.
2. RAM/commit 각각3GiB 확보 후 모든 VITEST worker env=1로 `node scripts/verify-project.mjs`, 관련 lint/security 직렬. 실패 수정→영향 검사→통합.
3. 소유 candidate commit→`FINETUNE_BUILD_MAX_WORKERS=1` 새 빈 QA 출력→출력 감사→격리 localhost 답/해설/오답/통계/정확유형복습/재접속·backup·30문제 검증. 공개 사용자 기록에 시험 답안 금지.
4. 게이트 통과 후보만 승인 Pages 배포, 공개1.0/KST/source/번들·데이터/UI 일치 확인. 실패/변경 없음이면 2시간이어도 억지 재배포 없음.
5. 기존 licensed 자료 재사용으로 전체 기본 coverage 우선. 실제100개 보강·의미 검수 시간/통과/보류를 측정한 뒤 완료일 산출. 이미 완료된110canonical이나 batch 재생성 금지.

main dirty 보존: `public/data/vocab-learning/1.4/{v101,v201,v301,v501}.json`, `server/auth.ts`, 미추적 `pnpm-workspace.yaml`, `public/data/vocab-learning/3.10/`, `scripts/__pycache__/`, corpus 분석·증분 스크립트, `vocab_project/`. 소유 불명 변경은 덮어쓰지 않는다.
