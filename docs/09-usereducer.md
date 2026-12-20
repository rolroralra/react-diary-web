# 09. useReducer - 상태 변경 로직 분리하기

> 일기를 **추가, 수정, 삭제, 초기화**하는 로직을 모두 `useState`로 처리하면 컴포넌트가 금세 비대해집니다. `useReducer`를 사용하면 **"어떻게 바꿀지"를 컴포넌트 밖의 함수(reducer)로 분리**할 수 있습니다.

- 강의 원본 코드: [section09 (useReducer)](https://github.com/winterlood/onebite-react-v2/tree/main/section09/chapter02)
- 관련 커밋: `a902836 feat: implement diary CRUD functionality with context management`, `96bb29d feat: implement month navigation ...`

---

## 1. useReducer란?

`useReducer`는 `useState`처럼 상태를 관리하는 Hook이지만, **상태 변경 로직을 reducer 함수로 분리**한다는 점이 다릅니다.

```jsx
const [state, dispatch] = useReducer(reducer, initialState);
```

| 용어 | 의미 | 비유 |
|---|---|---|
| **state** | 현재 상태 값 | 은행 잔고 |
| **dispatch** | 상태 변경을 **요청**하는 함수 | 은행 창구에 내는 요청서 |
| **action** | 어떻게 바꿀지 담은 객체 `{ type, data }` | 요청서 내용 ("입금 1만원") |
| **reducer** | action을 보고 **실제로 새 상태를 계산**하는 함수 | 은행원 |

```
 컴포넌트 ──dispatch(action)──▶ reducer(state, action) ──▶ 새로운 state ──▶ 리렌더링
```

---

## 2. 강의 기본 예제: 카운터

```jsx
// 강의 원본 section09/chapter01/src/components/Exam.jsx
import { useReducer } from "react";

// reducer : 변환기
// -> 상태를 실제로 변화시키는 변환기 역할
function reducer(state, action) {
  switch (action.type) {
    case "INCREASE":
      return state + action.data;
    case "DECREASE":
      return state - action.data;
    default:
      return state;
  }
}

const Exam = () => {
  // dispatch : 발송하다, 급송하다
  // -> 상태 변화가 있어야 한다는 사실을 알리는, 발송하는 함수
  const [state, dispatch] = useReducer(reducer, 0);

  const onClickPlus = () => {
    // 인수: 상태가 어떻게 변화되길 원하는지 -> 액션 객체
    dispatch({ type: "INCREASE", data: 1 });
  };

  const onClickMinus = () => {
    dispatch({ type: "DECREASE", data: 1 });
  };

  return (
    <div>
      <h1>{state}</h1>
      <button onClick={onClickPlus}>+</button>
      <button onClick={onClickMinus}>-</button>
    </div>
  );
};
```

### reducer의 규칙

1. **순수 함수**여야 한다: 같은 `(state, action)`이면 항상 같은 결과를 반환.
2. **기존 state를 수정하지 않고 새 state를 반환**한다 (불변성).
3. 처리할 수 없는 action이면 **기존 state를 그대로** 반환한다 (`default`).

---

## 3. 감정 일기장의 CRUD reducer

### 3-1. Action Type을 상수로 관리

문자열 `"CREATE"`를 여기저기 직접 쓰면 오타를 내기 쉽습니다. 이 프로젝트는 상수 클래스로 관리합니다.

```js
// src/constants/ActionType.js
export class ActionType {
  static CREATE = "CREATE";
  static UPDATE = "UPDATE";
  static DELETE = "DELETE";
  static INIT = "INIT";
}
```

### 3-2. reducer 함수

```jsx
// src/App.jsx
function reduceNextState(state, action) {
  switch (action.type) {
    case ActionType.CREATE: {
      // 새 일기를 맨 앞에 추가
      return [action.data, ...state];
    }
    case ActionType.UPDATE: {
      // id가 같은 일기만 새 값으로 덮어쓰기
      return state.map((it) =>
        String(it.id) === String(action.data.id)
          ? { ...it, ...action.data }
          : it,
      );
    }
    case ActionType.DELETE: {
      // id가 같은 일기만 제외
      return state.filter((it) => String(it.id) !== String(action.data.id));
    }
    case ActionType.INIT: {
      // 저장된 데이터로 통째로 교체
      return action.data;
    }
    default:
      return state;
  }
}
```

배열 불변성 업데이트의 3대장을 기억해 두세요.

| 작업 | 메서드 | 원본 배열 변경 |
|---|---|:---:|
| 추가 | `[newItem, ...state]` | X |
| 수정 | `state.map(...)` | X |
| 삭제 | `state.filter(...)` | X |
| (참고) `push`, `splice`, `sort` | | **O - reducer에서 사용 금지** |

`UPDATE`에서 `{ ...it, ...action.data }`로 **기존 값 위에 바뀐 필드만 덮어쓰는** 점이 강의 원본(`action.data`로 통째 교체)과 다릅니다. 덕분에 `onUpdateDiary(id, { content })`처럼 **일부 필드만 보내도** 나머지가 유지됩니다.

### 3-3. reducer를 감싸 저장까지 처리

```jsx
// src/App.jsx
function reducer(state, action) {
  const nextState = reduceNextState(state, action); // 1) 새 상태 계산
  localStorage.setItem("diaryData", JSON.stringify(nextState)); // 2) 저장
  return nextState;
}
```

**상태 계산(`reduceNextState`)** 과 **저장(`reducer`)** 을 분리해서 각 함수가 한 가지 일만 하도록 만들었습니다. 모든 상태 변경이 reducer를 거치므로, 어디서 일기를 바꾸든 **자동으로 localStorage에 저장**됩니다. (자세한 내용은 13편)

> 엄밀히 말하면 reducer 안에서 localStorage에 쓰는 것은 사이드 이펙트라서 "순수 함수" 원칙에 어긋납니다. 강의도 같은 방식을 사용하고 실용적으로 잘 동작하지만, StrictMode에서는 reducer가 두 번 호출될 수 있다는 점을 알아 두세요. 더 엄격하게 하려면 `useEffect(() => localStorage.setItem(...), [data])`로 분리할 수 있습니다.

### 3-4. dispatch를 감싼 이벤트 함수들

컴포넌트에서 `dispatch({ type, data })`를 직접 호출하면 action 구조를 모두 알아야 합니다. 그래서 의미 있는 이름의 함수로 감싸서 제공합니다.

```jsx
// src/App.jsx
const [data, dispatch] = useReducer(reducer, []);
const idRef = useRef(1);

const onCreateDiary = ({ emotionId, content, createdDate = Date.now() }) => {
  dispatch({
    type: ActionType.CREATE,
    data: {
      id: idRef.current++,
      emotionId,
      content,
      createdDate,
      updatedDate: createdDate,
    },
  });
};

const onUpdateDiary = (id, updateProps = {}) => {
  dispatch({
    type: ActionType.UPDATE,
    data: { ...updateProps, id, updatedDate: Date.now() },
  });
};

const onDeleteDiary = (id) => {
  dispatch({ type: ActionType.DELETE, data: { id } });
};
```

사용하는 쪽은 단순해집니다.

```jsx
onCreateDiary({ emotionId: 3, content: "오늘은 맑음" });
onUpdateDiary(5, { content: "내용 수정" });
onDeleteDiary(5);
```

---

## 4. 작은 상태에도 쓸 수 있다: 월 이동

`useReducer`가 꼭 복잡한 배열에만 쓰이는 것은 아닙니다. 홈 화면의 **기준 월(pivotDate)** 도 reducer로 관리합니다.

```jsx
// src/pages/HomePage.jsx
const reducer = (state, action) => {
  // +1 또는 -1이 아니면 무시 (잘못된 요청 방어)
  if (Math.abs(action?.data) !== 1) {
    return state;
  }
  return DateUtils.addMonth(state, action.data);
};

const HomePage = () => {
  const [searchParams] = useSearchParams();
  const [pivotDate, dispatchPivotDate] = useReducer(
    reducer,
    DateUtils.parseYYYYMM(searchParams.get("q")) ?? new Date(), // 초기값
  );

  const onIncreaseMonth = () => dispatchPivotDate({ data: 1 });
  const onDecreaseMonth = () => dispatchPivotDate({ data: -1 });
  // ...
};
```

```js
// src/utils/dateUtils.js - 새 Date 객체를 만들어 반환 (원본 불변)
static addMonth(date, month = 1) {
  const newDate = new Date(date);
  newDate.setMonth(newDate.getMonth() + month);
  return newDate;
}
```

강의 원본은 `useState` + `setPivotDate(new Date(year, month + 1))`로 처리했습니다. reducer를 쓰면 **"한 번에 한 달씩만 이동 가능"** 같은 규칙을 한 곳에 모아 둘 수 있습니다.

> **주의**: `setMonth`는 말일에 함정이 있습니다. 1월 31일에 `setMonth(1)`(2월)을 하면 2월 31일 → **3월 3일**로 넘어갑니다. 월 단위 이동이라면 `new Date(year, month + 1, 1)`처럼 **1일로 고정**하는 것이 안전합니다.

---

## 5. useState vs useReducer 언제 무엇을?

| 상황 | 추천 |
|---|---|
| boolean, 문자열, 숫자 등 단순한 값 | `useState` |
| 상태 변경 종류가 여러 개 (추가/수정/삭제...) | `useReducer` |
| 다음 상태가 이전 상태에 복잡하게 의존 | `useReducer` |
| 상태 변경 로직을 테스트하고 싶을 때 | `useReducer` (reducer는 순수 함수라 테스트가 쉬움) |
| 여러 컴포넌트에 상태 변경 함수를 내려줘야 할 때 | `useReducer` (`dispatch`는 항상 같은 함수라 최적화에 유리) |

마지막 항목은 다음 글(최적화)과 11편(Context)에서 중요하게 쓰입니다.

---

## 정리

- `useReducer(reducer, 초기값)` → `[state, dispatch]`.
- 컴포넌트는 `dispatch(action)`으로 **요청만**, 실제 변경은 **reducer**가 담당한다.
- reducer는 **순수 함수**, **불변성**(map/filter/spread), **default에서 기존 state 반환**.
- action type은 **상수**로 관리해 오타를 방지한다.
- `dispatch`를 감싼 `onCreate/onUpdate/onDelete` 함수로 사용성을 높인다.

다음 글에서는 불필요한 계산과 리렌더링을 줄이는 **useMemo, React.memo, useCallback**을 알아봅니다.

---

| 이전 글 | 목차 | 다음 글 |
|:---|:---:|---:|
| [← 08. 라이프사이클과 useEffect](./08-lifecycle-useeffect.md) | [전체 목차](../README.md) | [10. 최적화: useMemo, React.memo, useCallback →](./10-optimization.md) |
