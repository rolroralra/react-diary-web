# 11. Context API - StateContext / DispatchContext

> 일기 데이터는 `App`에 있는데, 이 데이터를 쓰는 곳은 `HomePage → DiaryList → DiaryItem`처럼 깊은 곳입니다. 중간 컴포넌트들이 쓰지도 않는 props를 계속 전달해야 하는 문제를 **Context**로 해결해 봅니다.

- 강의 원본 코드: [section11/chapter02](https://github.com/winterlood/onebite-react-v2/tree/main/section11/chapter02), [section11/chapter03 (Context 분리)](https://github.com/winterlood/onebite-react-v2/tree/main/section11/chapter03)
- 관련 커밋: `a902836 feat: implement diary CRUD functionality with context management`

---

## 1. 문제: Props Drilling

```jsx
// Context 없이 props로만 전달한다면
function App() {
  const [data, dispatch] = useReducer(reducer, []);
  return (
    <Routes>
      <Route path="/" element={<HomePage data={data} onDelete={onDelete} />} />
      <Route path="/new" element={<NewPage onCreate={onCreate} />} />
      <Route path="/edit/:id" element={<EditPage data={data} onUpdate={onUpdate} onDelete={onDelete} />} />
    </Routes>
  );
}

// HomePage는 data를 DiaryList에, DiaryList는 DiaryItem에... 계속 전달
```

```
App (data)
 └─ HomePage (data 전달만)
     └─ DiaryList (data 전달만)
         └─ DiaryItem (여기서 사용)
```

이렇게 **여러 단계를 거쳐 props를 뚫고 내려가는 것**을 **Props Drilling**이라고 합니다. 단계가 깊어질수록 코드가 복잡해지고, 중간 컴포넌트를 수정하기 어려워집니다.

---

## 2. Context: 데이터 공급소

Context는 **컴포넌트 트리 전체에 데이터를 "방송"** 하는 기능입니다. Provider로 감싼 하위 컴포넌트라면 **깊이와 관계없이** 바로 값을 꺼내 쓸 수 있습니다.

```
App
 └─ StateContext.Provider (value = data)        ← 방송국
     └─ HomePage ── useContext(StateContext)    ← 바로 수신
     └─ EditPage ── useContext(StateContext)    ← 바로 수신
```

### 사용 3단계

```jsx
// 1) 생성: createContext
export const StateContext = createContext(기본값);

// 2) 공급: Provider로 감싸고 value 지정
<StateContext.Provider value={data}>
  <하위 컴포넌트들 />
</StateContext.Provider>

// 3) 사용: useContext
const data = useContext(StateContext);
```

> `createContext`의 기본값은 **Provider 바깥에서 useContext를 호출했을 때만** 사용됩니다.

---

## 3. 감정 일기장의 Context 구성

### 3-1. 생성과 공급

```jsx
// src/App.jsx
import { createContext, useMemo, useReducer, useRef, useState } from "react";

export const StateContext = createContext([]);     // 일기 목록 (데이터)
export const DispatchContext = createContext({});  // 일기 조작 함수들

function App() {
  const [data, dispatch] = useReducer(reducer, []);
  // ... onCreateDiary, onUpdateDiary, onDeleteDiary 정의

  const memoizedDispatch = useMemo(() => {
    return { onCreateDiary, onUpdateDiary, onDeleteDiary };
  }, []);

  if (isLoading) {
    return <div>Data Loading...</div>;
  }

  return (
    <StateContext.Provider value={data}>
      <DispatchContext.Provider value={memoizedDispatch}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/diary/:id" element={<DiaryDetailPage />} />
          <Route path="/new" element={<NewPage />} />
          <Route path="/edit/:id" element={<EditPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </DispatchContext.Provider>
    </StateContext.Provider>
  );
}
```

이제 `<HomePage />`처럼 **props 없이** 페이지를 렌더링합니다.

### 3-2. 사용

```jsx
// src/pages/HomePage.jsx - 데이터만 필요
import { StateContext } from "../App.jsx";
const diaryList = useContext(StateContext);

// src/pages/NewPage.jsx - 생성 함수만 필요
import { DispatchContext } from "../App.jsx";
const { onCreateDiary } = useContext(DispatchContext);

// src/pages/EditPage.jsx - 수정, 삭제 함수 필요
const { onUpdateDiary, onDeleteDiary } = useContext(DispatchContext);

// src/hooks/useDiaryState.jsx - 커스텀 훅 안에서도 사용 가능
const data = useContext(StateContext);
```

---

## 4. 왜 Context를 두 개로 나눴을까? (State / Dispatch 분리)

처음에는 하나의 Context에 전부 넣고 싶어집니다.

```jsx
// X 하나로 합친 경우
<DiaryContext.Provider value={{ data, onCreateDiary, onUpdateDiary, onDeleteDiary }}>
```

**Context의 value가 바뀌면, 그 Context를 사용하는 모든 컴포넌트가 리렌더링**됩니다. 위처럼 합치면:

1. 일기를 하나 추가 → `data` 변경
2. value 객체가 새로 만들어짐
3. **함수만 쓰는 `NewPage`, `Editor` 같은 컴포넌트까지 모두 리렌더링** (함수는 바뀐 게 없는데도!)

그래서 **자주 바뀌는 값(state)** 과 **바뀌지 않는 값(dispatch 함수)** 을 분리합니다.

| Context | value | 바뀌는 시점 | 구독하는 쪽 |
|---|---|---|---|
| `StateContext` | `data` (일기 배열) | 일기 추가/수정/삭제 시 | HomePage, useDiaryState |
| `DispatchContext` | `memoizedDispatch` | **절대 안 바뀜** (useMemo + []) | NewPage, EditPage |

강의 원본(section11/chapter03)도 `TodoStateContext`, `TodoDispatchContext`로 똑같이 분리하고, `TodoItem`은 `memo` + `DispatchContext`만 구독하도록 만들어 불필요한 리렌더링을 막습니다.

```jsx
// 강의 원본 section11/chapter03/src/components/TodoItem.jsx
const TodoItem = ({ id, isDone, content, date }) => {
  const { onUpdate, onDelete } = useContext(TodoDispatchContext);
  // ...
};
export default memo(TodoItem);
```

> **핵심**: `DispatchContext`의 value를 `useMemo`로 감싸지 않으면, App이 리렌더링될 때마다 새 객체가 만들어져서 분리한 의미가 사라집니다. 10편의 `memoizedDispatch`가 바로 이 역할입니다.

---

## 5. Context 사용 시 주의할 점

### 5-1. Context는 "상태 관리 라이브러리"가 아니다

Context는 **값을 전달하는 통로**일 뿐입니다. 상태 자체는 여전히 `useState`/`useReducer`가 관리합니다. 앱이 커지고 상태 종류가 많아지면 Zustand, Redux Toolkit, Jotai 같은 전용 라이브러리를 고려합니다.

### 5-2. Context에서 꺼낸 값을 useState 초기값으로 쓰면?

```jsx
// src/hooks/useDiaryState.jsx
const useDiaryState = (diaryId) => {
  const data = useContext(StateContext);
  return useState(data.find((diary) => String(diary.id) === String(diaryId)));
};
```

Context의 `data`가 바뀌면 이 훅을 쓰는 컴포넌트는 리렌더링되지만, `useState`는 **초기값을 첫 렌더링에만** 사용하므로 반환되는 `diary`는 **처음 값 그대로**입니다. 07편에서 다룬 것처럼 state 없이 바로 계산하면 항상 최신 데이터를 보장할 수 있습니다.

### 5-3. 순환 import 주의

`useDiaryState.jsx`, `HomePage.jsx` 등이 `App.jsx`에서 Context를 import하고, `App.jsx`는 다시 이 페이지들을 import합니다. 지금은 문제없이 동작하지만, 구조가 커지면 Context를 별도 파일로 분리하는 것이 깔끔합니다.

```jsx
// 개선 아이디어: src/contexts/DiaryContext.js
import { createContext } from "react";
export const StateContext = createContext([]);
export const DispatchContext = createContext({});
```

이렇게 하면 01편에서 끈 `react-refresh/only-export-components` 규칙도 다시 켤 수 있습니다.

### 5-4. React 19: Provider 문법 간소화

React 19부터는 `.Provider` 없이 Context 자체를 Provider로 쓸 수 있습니다.

```jsx
// React 19
<StateContext value={data}>
  <DispatchContext value={memoizedDispatch}>
    <Routes>...</Routes>
  </DispatchContext>
</StateContext>
```

또한 React 19의 `use(StateContext)` API는 `useContext`와 달리 **조건문 안에서도 호출**할 수 있습니다.

---

## 정리

- **Props Drilling**: 중간 컴포넌트가 쓰지도 않는 props를 계속 전달하는 문제.
- Context = `createContext` → `Provider value` → `useContext`.
- Context value가 바뀌면 **구독하는 모든 컴포넌트가 리렌더링**된다.
- 자주 바뀌는 **State**와 바뀌지 않는 **Dispatch**를 **분리**하고, Dispatch value는 `useMemo`로 고정한다.
- React 19에서는 `<Context value>` 문법을 쓸 수 있다.

다음 글에서는 `Routes`, `Route`, `useNavigate`로 **여러 페이지를 오가는 라우팅**을 알아봅니다.

---

| 이전 글 | 목차 | 다음 글 |
|:---|:---:|---:|
| [← 10. 최적화](./10-optimization.md) | [전체 목차](../README.md) | [12. React Router →](./12-react-router.md) |
