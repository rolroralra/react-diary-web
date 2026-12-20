# 10. 최적화: useMemo, React.memo, useCallback

> React는 state가 바뀌면 컴포넌트를 다시 실행합니다. 대부분은 충분히 빠르지만, **무거운 계산**이 매번 반복되거나 **바뀌지 않은 자식까지** 다시 그려지면 낭비가 생깁니다. 이 글에서는 결과를 기억해 두는 **메모이제이션(Memoization)** 도구 3가지를 알아봅니다.

- 강의 원본 코드: [section10/chapter02 (useMemo)](https://github.com/winterlood/onebite-react-v2/tree/main/section10/chapter02), [chapter03 (React.memo)](https://github.com/winterlood/onebite-react-v2/tree/main/section10/chapter03), [chapter04 (useCallback)](https://github.com/winterlood/onebite-react-v2/tree/main/section10/chapter04)
- 관련 커밋: `96bb29d feat: implement month navigation and filter for diary entries`

---

## 1. 메모이제이션이란?

**"같은 입력이면 이전에 계산한 결과를 재사용한다"** 는 기법입니다.

| 도구 | 무엇을 기억? | 사용 위치 |
|---|---|---|
| `useMemo` | **값** (계산 결과) | 컴포넌트 내부 |
| `useCallback` | **함수** | 컴포넌트 내부 |
| `React.memo` | **컴포넌트의 렌더링 결과** | 컴포넌트 정의 시 감싸기 |

---

## 2. useMemo - 계산 결과 기억하기

```jsx
const memoizedValue = useMemo(() => {
  return 무거운계산(a, b);
}, [a, b]); // a 또는 b가 바뀔 때만 다시 계산
```

### 강의 예제: Todo 통계

```jsx
// 강의 원본 section10/chapter04/src/components/List.jsx
const { totalCount, doneCount, notDoneCount } = useMemo(() => {
  console.log("getAnalyzedData 호출!");
  const totalCount = todos.length;
  const doneCount = todos.filter((todo) => todo.isDone).length;
  const notDoneCount = totalCount - doneCount;
  return { totalCount, doneCount, notDoneCount };
}, [todos]);
// 의존성배열 : deps
```

검색어(`search` state)를 입력할 때마다 `List`는 리렌더링되지만, `todos`가 바뀌지 않았다면 통계는 다시 계산하지 않습니다.

### 프로젝트 예제 1: 이번 달 일기 필터링

```jsx
// src/pages/HomePage.jsx
const diaryList = useContext(StateContext);
const [pivotDate, dispatchPivotDate] = useReducer(reducer, /* ... */);

const monthlyDiaryList = useMemo(() => {
  return diaryList.filter((diary) =>
    DateUtils.compareDate_YYYY_MM(diary.createdDate, pivotDate),
  );
}, [pivotDate, diaryList]);
```

```js
// src/utils/dateUtils.js - 연도와 월이 같은지 비교
static compareDate_YYYY_MM(date1, date2) {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  return d1.getFullYear() === d2.getFullYear() && d1.getMonth() === d2.getMonth();
}
```

**기준 월이 바뀌거나 일기 목록이 바뀔 때만** 필터링을 다시 수행합니다.

### 프로젝트 예제 2: 정렬

```jsx
// src/components/DiaryList.jsx
const sortedDiaryList = useMemo(() => {
  switch (sortType) {
    case DiarySortType.LATEST:
      return diaryList.toSorted(DiarySortType.compareByLatest);
    case DiarySortType.OLDEST:
      return diaryList.toSorted(DiarySortType.compareByOldest);
    default:
      return diaryList;
  }
}, [diaryList, sortType]);
```

> **`sort` vs `toSorted`**: `Array.prototype.sort()`는 **원본 배열을 변경**합니다. props로 받은 배열을 `sort()` 하면 불변성이 깨집니다. ES2023의 `toSorted()`는 **새 배열을 반환**하므로 안전합니다. (실제 코드에는 `[...diaryList]`로 복사 후 `toSorted`를 호출하는데, `toSorted`가 이미 복사를 하므로 스프레드 복사는 생략해도 됩니다.)

---

## 3. React.memo - 컴포넌트 리렌더링 막기

부모가 리렌더링되면 **props가 그대로여도** 자식은 다시 렌더링됩니다. `memo`로 감싸면 **props가 바뀌지 않았을 때 리렌더링을 건너뜁니다.**

```jsx
// 강의 원본 section10/chapter04/src/components/TodoItem.jsx
import { memo } from "react";

const TodoItem = ({ id, isDone, content, date, onUpdate, onDelete }) => {
  // ...
};

export default memo(TodoItem); // 고차 컴포넌트(HOC)
```

`memo`는 props를 **얕은 비교(shallow compare)** 합니다. 숫자/문자열은 값으로 비교되지만, **객체/배열/함수는 참조(주소)로 비교**됩니다. 여기서 문제가 생깁니다.

```jsx
function App() {
  // App이 리렌더링될 때마다 onDelete는 "새로운 함수"로 다시 만들어진다
  const onDelete = (targetId) => { /* ... */ };

  return <TodoItem onDelete={onDelete} />; // 매번 다른 함수 → memo 무용지물
}
```

### 비교 함수 직접 지정하기

```jsx
// 강의 원본에 주석으로 남아있는 방법
export default memo(TodoItem, (prevProps, nextProps) => {
  // true 반환 → props 안 바뀜 → 리렌더링 X
  // false 반환 → props 바뀜 → 리렌더링 O
  if (prevProps.id !== nextProps.id) return false;
  if (prevProps.isDone !== nextProps.isDone) return false;
  if (prevProps.content !== nextProps.content) return false;
  if (prevProps.date !== nextProps.date) return false;
  return true;
});
```

이 방법도 되지만, 더 근본적인 해결책은 **함수 자체를 기억하는 `useCallback`** 입니다.

---

## 4. useCallback - 함수 기억하기

```jsx
const memoizedFn = useCallback(() => {
  // ...
}, [deps]); // deps가 바뀔 때만 새 함수 생성
```

`useCallback(fn, deps)`는 `useMemo(() => fn, deps)`와 같습니다.

```jsx
// 강의 원본 section10/chapter04/src/App.jsx
const onCreate = useCallback((content) => {
  dispatch({
    type: "CREATE",
    data: { id: idRef.current++, isDone: false, content, date: new Date().getTime() },
  });
}, []);

const onUpdate = useCallback((targetId) => {
  dispatch({ type: "UPDATE", targetId });
}, []);

const onDelete = useCallback((targetId) => {
  dispatch({ type: "DELETE", targetId });
}, []);
```

의존성 배열이 `[]`인데도 괜찮은 이유는 내부에서 쓰는 **`dispatch`와 `idRef`가 리렌더링되어도 항상 같은 객체**이기 때문입니다. 이것이 09편에서 말한 useReducer의 장점입니다. 만약 `useState`를 썼다면 `setTodos([...todos, newItem])`처럼 `todos`를 참조해야 해서 deps에 `todos`를 넣어야 하고, 그러면 todos가 바뀔 때마다 함수도 새로 만들어집니다.

```
memo(TodoItem) + useCallback(onDelete, []) → 다른 Todo를 추가해도 기존 TodoItem은 리렌더링 X
```

---

## 5. 감정 일기장의 memoizedDispatch

이 프로젝트는 일기 조작 함수들을 객체로 묶어 Context로 내려줍니다 (11편). 이 객체를 `useMemo`로 기억합니다.

```jsx
// src/App.jsx
const memoizedDispatch = useMemo(() => {
  return {
    onCreateDiary,
    onUpdateDiary,
    onDeleteDiary,
  };
}, []);
```

`useMemo` 없이 `value={{ onCreateDiary, ... }}`로 넘기면, App이 리렌더링될 때마다 **새 객체**가 만들어져 이 값을 구독하는 **모든 컴포넌트가 리렌더링**됩니다. `[]`로 한 번만 만들어 두면 항상 같은 객체가 전달됩니다.

> **왜 각 함수에 useCallback을 안 써도 될까?**
> `useMemo(..., [])`는 **첫 렌더링 때 만들어진 함수들**을 영원히 붙잡고 있습니다. 이 함수들이 쓰는 `dispatch`, `idRef`는 리렌더링되어도 같으므로 오래된 함수여도 문제가 없습니다. 다만 ESLint의 `react-hooks/exhaustive-deps`는 "의존성이 빠졌다"고 경고할 수 있습니다. 명시적으로 하려면 강의처럼 각 함수를 `useCallback`으로 감싸고 `useMemo`의 deps에 넣어주면 됩니다.
>
> ```jsx
> const onDeleteDiary = useCallback((id) => {
>   dispatch({ type: ActionType.DELETE, data: { id } });
> }, []);
> // ...
> const memoizedDispatch = useMemo(
>   () => ({ onCreateDiary, onUpdateDiary, onDeleteDiary }),
>   [onCreateDiary, onUpdateDiary, onDeleteDiary],
> );
> ```

### DiaryItem에 memo를 적용해 본다면

`DiaryItem`은 `{...diary}`로 **원시값(숫자, 문자열)만** props로 받습니다. 그래서 `memo`만 감싸도 효과가 있습니다.

```jsx
// 개선 아이디어 - src/components/DiaryItem.jsx
import { memo } from "react";
const DiaryItem = ({ id, emotionId, content, createdDate }) => { /* ... */ };
export default memo(DiaryItem);
```

정렬 기준을 바꾸면 `DiaryList`가 리렌더링되지만, 각 `DiaryItem`의 props는 그대로이므로 순서만 바뀌고 다시 그려지지는 않습니다.

---

## 6. 언제 최적화해야 할까?

메모이제이션 자체도 **비용**(메모리, 비교 연산, 코드 복잡도)이 있습니다.

- **먼저 기능을 완성하고**, 느린 부분이 실제로 있을 때 최적화하세요.
- React DevTools의 **Profiler**로 어떤 컴포넌트가 자주/오래 렌더링되는지 확인할 수 있습니다.
- 최적화 우선순위가 높은 곳:
  - 리스트 아이템처럼 **많이 반복되는 컴포넌트** → `memo`
  - 그 컴포넌트에 넘기는 **함수** → `useCallback`
  - 큰 배열 필터링/정렬 같은 **무거운 계산** → `useMemo`
  - **Context value** 객체 → `useMemo`

> **React Compiler**: React 팀은 이런 메모이제이션을 **빌드 시점에 자동으로** 넣어주는 React Compiler를 제공합니다. 적용하면 `useMemo`/`useCallback`/`memo`를 직접 쓸 일이 크게 줄어듭니다. 이 프로젝트의 Vite 템플릿에는 기본으로 꺼져 있지만, 원리를 이해해 두면 컴파일러가 무엇을 해주는지 알 수 있습니다.

---

## 정리

- `useMemo(fn, deps)`: deps가 같으면 **계산 결과**를 재사용.
- `memo(Component)`: props가 같으면(얕은 비교) **리렌더링을 건너뜀**.
- `useCallback(fn, deps)`: deps가 같으면 **같은 함수**를 재사용 → memo된 자식에게 함수를 넘길 때 필수.
- `useReducer`의 `dispatch`와 `useRef` 객체는 항상 같으므로 deps를 비울 수 있다.
- 최적화는 필요할 때, 측정 후에.

다음 글에서는 `StateContext`, `DispatchContext`로 **props 없이 데이터를 전달**하는 Context API를 알아봅니다.

---

| 이전 글 | 목차 | 다음 글 |
|:---|:---:|---:|
| [← 09. useReducer](./09-usereducer.md) | [전체 목차](../README.md) | [11. Context API →](./11-context.md) |
