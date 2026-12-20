# 14. 감정 일기장 프로젝트 회고 - 전체 구조와 개선 포인트

> 시리즈의 마지막 글입니다. 지금까지 배운 개념들이 **감정 일기장 한 프로젝트 안에서 어떻게 맞물리는지** 전체 구조를 그려보고, 커밋 히스토리로 개발 과정을 되짚은 뒤, 강의 원본과의 차이점과 앞으로 개선할 점을 정리합니다.

- 강의 원본 코드: [section12/chapter18 (완성본)](https://github.com/winterlood/onebite-react-v2/tree/main/section12/chapter18)
- 관련 커밋: 전체 (`a137df5` ~ `6b91118`)

---

## 1. 전체 아키텍처

```
main.jsx
└─ BrowserRouter                                  ← 12편 라우팅
   └─ App                                         ← useReducer(data) 09편, useRef(idRef) 06편
      │                                             useMount(localStorage 로드) 08편, 13편
      ├─ StateContext.Provider (value = data)     ← 11편 Context
      │  └─ DispatchContext.Provider (value = memoizedDispatch)  ← 10편 useMemo
      │     └─ Routes
      │        ├─ "/"          HomePage           ← useReducer(pivotDate), useMemo(월별 필터)
      │        │                ├─ Header + Button        ← 03편 Props (leftChild/rightChild)
      │        │                └─ DiaryList              ← useState(sortType), useMemo(정렬)
      │        │                    └─ DiaryItem × N       ← 02편 리스트 렌더링, key
      │        ├─ "/new"       NewPage
      │        │                └─ DiaryEditor            ← useState(inputDiary), 함수형 업데이트
      │        │                    ├─ CalendarInput
      │        │                    ├─ Emotions → Emotion × 5
      │        │                    └─ DiaryTextArea      ← 제어 컴포넌트 05편
      │        ├─ "/diary/:id" DiaryDetailPage    ← useParams, useDiaryState
      │        │                └─ DiaryViewer
      │        ├─ "/edit/:id"  EditPage           ← useParams, Navigate, useSearchParams 연계
      │        │                └─ DiaryEditor (재사용)
      │        └─ "*"          NotFound
      └─ (모든 페이지)  usePageTitle                ← 07편 커스텀 훅
```

### 데이터 흐름: 새 일기를 저장할 때

```
1. [DiaryTextArea] 입력 → onChange → 부모 DiaryEditor의 setInputDiary(prev => ...)
2. [DiaryEditor]   "작성 완료" 클릭 → window.confirm → onSubmitDiary(inputDiary)
3. [NewPage]       onSubmitDiary = onCreateDiary (DispatchContext에서 꺼낸 함수)
4. [App]           onCreateDiary → dispatch({ type: CREATE, data: { id: idRef.current++, ... } })
5. [reducer]       [newDiary, ...state] 계산 → localStorage 저장 → 새 state 반환
6. [App]           data 변경 → StateContext value 변경
7. [DiaryEditor]   navigate("/", { replace: true })
8. [HomePage]      useContext(StateContext)로 새 목록 수신 → useMemo 월별 필터 → 화면 갱신
```

이 8단계에 **Props, State, 이벤트, useRef, useReducer, Context, useMemo, Router, localStorage**가 모두 등장합니다. 이 흐름을 머릿속으로 그릴 수 있다면 React 입문 과정을 잘 마친 것입니다.

---

## 2. 커밋 히스토리로 보는 개발 과정

| 순서 | 커밋 | 내용 | 관련 글 |
|:---:|---|---|---|
| 1 | `a137df5` chore: initialize Vite + React project | Vite 프로젝트 생성, ESLint 설정 | 01 |
| 2 | `efe997f` feat: add routing with Home, Diary, New, NotFound pages | BrowserRouter, Routes/Route, 페이지 뼈대 | 12 |
| 3 | `90c259f` feat: enhance navigation and diary functionality | Link, useNavigate, useParams, useSearchParams | 12 |
| 4 | `b7fe109` feat: add emotion image utility ... | 감정 이미지 import, 전역 폰트/스타일 | 01, 02 |
| 5 | `e286c23` feat: add Button and Header components with styling | 재사용 컴포넌트, Props, ButtonType 상수 | 02, 03 |
| 6 | `a902836` feat: implement diary CRUD functionality with context management | useReducer, ActionType, Context 분리 | 09, 11 |
| 7 | `aebccaf` fix: disable react-refresh rule in ESLint configuration | Context export로 인한 린트 규칙 조정 | 01, 11 |
| 8 | `61b8d5f` feat: add DiaryItem and DiaryList components with styling | 리스트 렌더링, key, spread props | 02, 03 |
| 9 | `96bb29d` feat: implement month navigation and filter for diary entries | pivotDate reducer, useMemo 필터/정렬 | 09, 10 |
| 10 | `bc0f6b2` refactor: consolidate date utility functions into DateUtils class | 날짜 함수를 DateUtils 클래스로 통합 | - |
| 11 | `e2c131a` feat: add CalendarInput and Content components with styling | 슬롯 패턴(Content), 감정 선택 UI | 03, 05 |
| 12 | `8138f5e` feat: enhance diary editing interface ... | 입력 컴포넌트와 상태 관리, 함수형 업데이트 | 04, 05 |
| 13 | `f99bb84` feat: implement DiaryEditor and DiaryViewer components ... | 에디터 재사용(New/Edit), useDiaryState 커스텀 훅 | 03, 07 |
| 14 | `22b5922` feat: implement local storage integration ... | localStorage 저장/로드, isLoading | 08, 13 |
| 15 | `6b91118` feat: add page title management and utility functions | usePageTitle, OG 메타태그, ArrayUtils | 07 |

**"뼈대(라우팅) → 공통 컴포넌트 → 상태 관리 → 기능 화면 → 영속화 → 마무리"** 순서로 진행한 점이 눈에 띕니다. 처음부터 완벽한 구조를 만들기보다, **동작하는 작은 단위를 먼저 만들고 리팩토링(`bc0f6b2`, `f99bb84`)으로 다듬는 방식**은 실무에서도 권장되는 흐름입니다.

---

## 3. 강의 원본과 비교: 이 프로젝트만의 시도

| 항목 | 강의 원본 (section12) | 이 프로젝트 |
|---|---|---|
| 유틸 함수 | 파일당 함수 하나 (`get-emotion-image.js`) | **클래스 static 메서드**로 묶음 (`DateUtils`, `EmotionUtils`, `ArrayUtils`) |
| 상수 | 문자열 직접 사용 (`"CREATE"`, `"POSITIVE"`) | **상수 클래스** (`ActionType`, `ButtonType`) |
| reducer | switch 안에서 저장까지 처리 | **계산(`reduceNextState`)과 저장(`reducer`) 분리** |
| UPDATE | `action.data`로 통째로 교체 | `{ ...it, ...action.data }`로 **부분 업데이트** 지원 |
| Dispatch Context | value에 객체 리터럴 직접 전달 | **`useMemo`로 고정** (불필요한 리렌더링 방지) |
| 월 이동 | `useState` + `setPivotDate` | **`useReducer`** 로 ±1 규칙 캡슐화 |
| 월별 필터 | 매 렌더링마다 계산 | **`useMemo`** 로 캐싱 |
| 삭제 후 이동 | 홈(`/`)으로 이동 → 현재 월로 초기화 | **`?q=YYYYMM` 쿼리 스트링**으로 원래 보던 월 유지 |
| 에디터 | `Editor` 하나에 모든 입력 | `Content` 슬롯 + `CalendarInput`/`Emotions`/`DiaryTextArea`로 **분리** |
| 초기 데이터 로드 | `useEffect(fn, [])` | `react-use`의 `useMount` |
| 기본 Props | (Section05) `defaultProps` | **기본 매개변수** (React 19 대응) |
| 페이지 이름 | `Home`, `Diary`, `New`, `Edit` | `HomePage`, `DiaryDetailPage`, `NewPage`, `EditPage` |

---

## 4. 개선할 수 있는 점 (다음 단계)

배운 내용을 바탕으로 스스로 고쳐볼 만한 항목들입니다. **실제 버그**와 **더 나은 설계**로 나누어 정리했습니다.

### 4-1. 버그 / 잠재적 버그

**① 날짜가 하루 전으로 보이는 문제 (타임존)**

```js
// src/utils/dateUtils.js
static toDateString(timestamp) {
  return new Date(timestamp).toISOString().split("T")[0]; // UTC 기준!
}
```

`toISOString()`은 **UTC 기준** 문자열을 만듭니다. 한국(UTC+9)에서 새벽 0시~9시 사이에 새 일기를 쓰면, `CalendarInput`에 **어제 날짜**가 표시됩니다. 이미 만들어 둔 로컬 기준 함수 `toDateString_YYYY_MM_DD`를 사용하면 해결됩니다.

```jsx
// src/components/CalendarInput.jsx
value={DateUtils.toDateString_YYYY_MM_DD(date)}
```

**② 존재하지 않는 일기 상세 페이지에서 에러**

```jsx
// src/components/DiaryViewer.jsx
<Emotion emotion={EmotionUtils.getEmotionById(diary.emotionId)} ... />
```

`/diary/999`처럼 없는 id로 접근하면 `diary`가 `undefined`라서 `diary.emotionId`에서 에러가 납니다. `EditPage`처럼 `DiaryDetailPage`에도 존재 여부 검사가 필요합니다. 같은 이유로 감정을 선택하지 않고 저장한 일기는 `emotionId`가 `undefined`가 되어 `Emotion` 컴포넌트에서 에러가 날 수 있습니다.

**③ 입력값 검증 없음**

감정을 선택하지 않거나 내용이 비어도 저장됩니다. `DiaryEditor`의 `onSubmit`에서 검증하고, 06편의 useRef로 해당 입력에 포커스를 주면 좋습니다.

**④ 렌더링 중 alert (EditPage)**

08편에서 다룬 것처럼 렌더링 본문의 사이드 이펙트는 Effect로 옮기는 것이 안전합니다. 주석("alert 없이 종료")과 실제 코드(alert 호출)가 다른 점도 정리가 필요합니다.

**⑤ 월 이동 시 말일 문제**

`DateUtils.addMonth`의 `setMonth`는 31일에 실행하면 다음다음 달로 넘어갈 수 있습니다 (09편). 기준 날짜를 매월 1일로 고정하면 해결됩니다.

**⑥ 배포 코드에 남은 console.log**

`DiaryViewer`에 디버깅용 `console.log`가 남아 있습니다. 배포 전에 제거하거나 ESLint `no-console` 규칙으로 잡아내세요.

**⑦ 유효하지 않은 HTML 태그**

`Content` 컴포넌트가 `<content>` 태그를 사용하는데, 이는 표준 HTML 요소가 아닙니다. `<div>`나 `<section>`을 사용하세요.

### 4-2. 설계 개선

| 개선 항목 | 내용 | 관련 글 |
|---|---|---|
| State 단일화 | `DiaryTextArea`, `Emotions`, `CalendarInput`의 내부 state를 제거하고 props(`value`, `onChange`)만 사용 | 05 |
| 파생 값은 계산으로 | `useDiaryState`의 `useState`를 제거하고 `data.find(...)` 결과를 바로 반환 | 07, 11 |
| usePageTitle 의존성 | `useMount` 대신 `useEffect(..., [title])`로 id 변경에도 제목 갱신 | 08 |
| useCallback 명시 | `onCreateDiary` 등을 `useCallback`으로 감싸고 `memoizedDispatch`의 deps에 포함 | 10 |
| DiaryItem 메모이제이션 | `export default memo(DiaryItem)` | 10 |
| Context 파일 분리 | `src/contexts/`로 분리해 순환 import 제거 + 린트 규칙 복구 | 11 |
| 접근성 | 클릭 가능한 `div`를 `button`/`Link`로 교체, 이미지 alt 개선 | 04 |
| 안전한 JSON 파싱 | `try/catch`로 손상된 localStorage 데이터 대응 | 13 |
| React 19 문법 | `<StateContext value>`, `ref` as prop | 06, 11 |

### 4-3. 다음으로 공부할 것

- **TypeScript**: props와 state의 타입을 명시해 `diary.emotionId`가 `undefined`일 수 있다는 사실을 컴파일 단계에서 알 수 있습니다.
- **테스트**: reducer(`reduceNextState`)와 `DateUtils`는 순수 함수라 Vitest로 단위 테스트를 작성하기 좋습니다. 사용자 흐름(일기 작성 → 목록 확인)은 Playwright 같은 E2E 도구로 검증할 수 있습니다.
- **서버 상태 관리**: localStorage 대신 서버 API를 쓴다면 TanStack Query 같은 도구를 살펴보세요.
- **React Compiler**: 수동 메모이제이션 없이 자동 최적화.

---

## 5. 배포와 마무리 작업

### 페이지 제목과 Open Graph

커밋 `6b91118`에서 탭 제목(usePageTitle)과 함께 **링크 공유 시 보이는 미리보기 정보(Open Graph)** 를 `index.html`에 추가했습니다.

```html
<!-- index.html -->
<title>감정 일기장</title>
<meta property="og:title" content="감정 일기장" />
<meta property="og:description" content="감정을 기록하고 관리하는 일기장" />
<meta property="og:image" content="/thumbnail.png" />
```

카카오톡이나 슬랙에 링크를 붙여넣었을 때 제목, 설명, 썸네일이 표시됩니다. 썸네일 이미지는 파일명이 바뀌면 안 되므로 `public/`에 둡니다 (01편).

> SPA는 OG 태그가 `index.html` 하나에만 있어서 **모든 페이지가 같은 미리보기**를 가집니다. 페이지별 미리보기가 필요하다면 Next.js 같은 서버 사이드 렌더링(SSR) 프레임워크를 고려합니다.

### 빌드와 배포

```bash
npm run build     # dist/ 폴더에 최적화된 정적 파일 생성
npm run preview   # 빌드 결과를 로컬에서 확인
```

`dist/` 폴더의 정적 파일을 Vercel, Netlify, GitHub Pages 같은 정적 호스팅에 올리면 배포가 끝납니다. 이때 12편에서 다룬 **SPA 경로 rewrite** 설정을 잊지 마세요.

---

## 마치며

이 시리즈에서 다룬 개념을 한 줄씩 요약하면 다음과 같습니다.

1. **컴포넌트**로 화면을 나누고 **JSX**로 그린다.
2. **Props**로 아래로 전달하고, **함수 Props**로 위로 알린다.
3. 변하는 값은 **State**, 화면과 무관한 값은 **useRef**.
4. 생명주기 작업은 **useEffect**, 복잡한 상태 로직은 **useReducer**.
5. 불필요한 계산과 렌더링은 **useMemo / memo / useCallback**으로 줄인다.
6. 깊은 전달은 **Context**, 페이지 이동은 **React Router**.
7. 새로고침 후에도 남기려면 **localStorage**.

여기까지 읽으셨다면 직접 위의 "개선할 수 있는 점"을 하나씩 고쳐보세요. 남의 코드를 따라 치는 것에서 **내 코드를 스스로 개선하는 것**으로 넘어가는 순간이 가장 많이 성장하는 순간입니다.

---

| 이전 글 | 목차 | 다음 글 |
|:---|:---:|---:|
| [← 13. localStorage로 데이터 저장하기](./13-localstorage.md) | [전체 목차](../README.md) | - |
