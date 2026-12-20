# 07. React Hooks와 커스텀 훅

> `useState`, `useRef`처럼 `use`로 시작하는 함수를 **Hook(훅)** 이라고 합니다. 이 글에서는 Hook이 무엇인지, 꼭 지켜야 할 규칙은 무엇인지, 그리고 **나만의 Hook(커스텀 훅)** 을 만드는 방법을 감정 일기장의 `usePageTitle`, `useDiaryState`로 알아봅니다.

- 강의 원본 코드: [section05/chapter11](https://github.com/winterlood/onebite-react-v2/tree/main/section05/chapter11)
- 관련 커밋: `f99bb84 feat: implement DiaryEditor and DiaryViewer ...` (useDiaryState), `6b91118 feat: add page title management ...` (usePageTitle)

---

## 1. Hook이란?

Hook은 **함수 컴포넌트에서 React의 기능(상태, 생명주기, Context 등)을 "갈고리처럼 끌어와" 쓸 수 있게 해주는 함수**입니다.

과거에는 state나 생명주기를 쓰려면 클래스 컴포넌트를 작성해야 했지만, React 16.8에서 Hook이 도입된 이후로는 함수 컴포넌트만으로 모든 것을 할 수 있게 되었습니다.

```jsx
// 클래스 컴포넌트 (과거 방식)
class Counter extends React.Component {
  state = { count: 0 };
  render() {
    return (
      <button onClick={() => this.setState({ count: this.state.count + 1 })}>
        {this.state.count}
      </button>
    );
  }
}

// 함수 컴포넌트 + Hook (현재 방식)
const Counter = () => {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>{count}</button>;
};
```

### 이 시리즈에서 다루는 내장 Hook

| Hook | 역할 | 다루는 글 |
|---|---|---|
| `useState` | 상태 관리 | 05편 |
| `useRef` | 리렌더링 없는 값 저장, DOM 접근 | 06편 |
| `useEffect` | 생명주기, 사이드 이펙트 | 08편 |
| `useReducer` | 복잡한 상태 로직 분리 | 09편 |
| `useMemo` / `useCallback` | 값 / 함수 메모이제이션 | 10편 |
| `useContext` | Context 값 읽기 | 11편 |
| `useNavigate`, `useParams` 등 | 라우터 기능 (react-router 제공) | 12편 |

---

## 2. Hook의 규칙 3가지

강의 원본 `HookExam.jsx`에 정리된 내용입니다.

```jsx
// 3가지 hook 관련된 팁
// 1. 함수 컴포넌트, 커스텀 훅 내부에서만 호출 가능
// 2. 조건부로 호출될 수는 없다
// 3. 나만의 훅(Custom Hook) 직접 만들 수 있다.
```

### 규칙 1. 함수 컴포넌트 / 커스텀 훅 안에서만 호출

```jsx
const [state, setState] = useState(0); // X 컴포넌트 바깥 (모듈 최상위)

function utilFunction() {
  const ref = useRef(); // X 일반 함수 안
}

const MyComponent = () => {
  const [state, setState] = useState(0); // O
};
```

### 규칙 2. 최상위에서만 호출 (조건문, 반복문, 중첩 함수 안 X)

```jsx
const MyComponent = ({ isLogin }) => {
  if (isLogin) {
    const [name, setName] = useState(""); // X 조건부 호출
  }

  for (let i = 0; i < 3; i++) {
    useEffect(() => {}); // X 반복문 안
  }
};
```

**왜 그럴까요?** React는 Hook을 **호출된 순서**로 구분합니다. 첫 번째 `useState`는 1번 칸, 두 번째 `useState`는 2번 칸... 이런 식으로 state를 저장합니다. 조건에 따라 호출 순서가 바뀌면 다른 칸의 값을 엉뚱하게 꺼내 쓰게 됩니다.

```
렌더링 1: useState(이름) → 1번 칸 / useState(나이) → 2번 칸
렌더링 2: (조건 false로 이름 생략) useState(나이) → 1번 칸?? ← 꼬임!
```

`eslint-plugin-react-hooks`(01편에서 설정)가 이런 실수를 자동으로 잡아줍니다.

### Early return과 Hook 순서

조건부 `return`도 **Hook 호출보다 뒤에** 있어야 합니다.

```jsx
// src/App.jsx - 모든 Hook을 먼저 호출한 뒤에 조건부 return
function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [data, dispatch] = useReducer(reducer, []);
  const idRef = useRef(1);
  useMount(() => { /* ... */ });
  const memoizedDispatch = useMemo(() => ({ /* ... */ }), []);

  if (isLoading) {                    // Hook 호출이 모두 끝난 다음
    return <div>Data Loading...</div>;
  }
  return (/* ... */);
}
```

---

## 3. 커스텀 훅 만들기

여러 컴포넌트에서 **같은 Hook 조합 로직이 반복**된다면, 이를 함수로 추출할 수 있습니다. 이름을 **`use`로 시작**하기만 하면 그 함수 안에서 다른 Hook을 호출할 수 있습니다.

### 3-1. 강의 예제: useInput

```jsx
// 강의 원본 section05/chapter11/src/hooks/useInput.jsx
import { useState } from "react";

function useInput() {
  const [input, setInput] = useState("");

  const onChange = (e) => {
    setInput(e.target.value);
  };

  return [input, onChange];
}

export default useInput;
```

```jsx
// 사용 - input마다 state와 핸들러를 따로 만들 필요가 없다
const HookExam = () => {
  const [input, onChange] = useInput();
  const [input2, onChange2] = useInput();

  return (
    <div>
      <input value={input} onChange={onChange} />
      <input value={input2} onChange={onChange2} />
    </div>
  );
};
```

> 같은 커스텀 훅을 두 번 호출해도 **state는 각각 독립적**입니다. 커스텀 훅은 "로직"을 공유하는 것이지 "상태"를 공유하는 것이 아닙니다.

### 3-2. 프로젝트 예제: usePageTitle - 브라우저 탭 제목 바꾸기

페이지마다 탭 제목을 다르게 표시하고 싶습니다. 모든 페이지에 같은 코드를 쓰는 대신 커스텀 훅으로 만들었습니다.

```jsx
// src/hooks/usePageTitle.jsx
import { useMount } from "react-use";

const usePageTitle = (title) => {
  useMount(() => {
    const $title = document.querySelector("title");
    if ($title) {
      $title.innerText = title;
    }
  });
};

export default usePageTitle;
```

```jsx
// 각 페이지에서 한 줄로 사용
usePageTitle("감정 일기장");                 // HomePage
usePageTitle("새 일기 쓰기");                // NewPage
usePageTitle(`${params.id}번 일기`);         // DiaryDetailPage
usePageTitle(`${id}번 일기 수정하기`);        // EditPage
```

`useMount`는 `react-use` 라이브러리가 제공하는 커스텀 훅으로, **컴포넌트가 처음 화면에 나타날 때 한 번만** 콜백을 실행합니다. 내부적으로는 `useEffect(fn, [])`와 같습니다. 자세한 동작은 다음 글(useEffect)에서 다룹니다.

> 변수 이름의 `$title`처럼 `$`를 붙이는 것은 "이 변수는 DOM 요소"라는 걸 표시하는 관례입니다. (문법적 의미는 없습니다.)

### 3-3. 프로젝트 예제: useDiaryState - id로 일기 찾기

상세 페이지와 수정 페이지 모두 "URL의 id로 일기 하나를 찾는" 로직이 필요합니다.

```jsx
// src/hooks/useDiaryState.jsx
import { useContext, useState } from "react";
import { StateContext } from "../App.jsx";

const useDiaryState = (diaryId) => {
  const data = useContext(StateContext);  // 전체 일기 목록 (11편 Context)

  return useState(
    data.find((diary) => String(diary.id) === String(diaryId)),
  );
};

export default useDiaryState;
```

```jsx
// src/pages/DiaryDetailPage.jsx
const params = useParams();
const [diary] = useDiaryState(params.id);

// src/pages/EditPage.jsx
const { id } = useParams();
const [diary] = useDiaryState(id);
```

`String(...)`으로 감싸 비교하는 이유는 URL 파라미터(`params.id`)는 **항상 문자열**이고, 저장된 `diary.id`는 **숫자**이기 때문입니다. `1 === "1"`은 `false`입니다.

#### 강의 원본(useDiary)과 비교

```jsx
// 강의 원본 section12/chapter18/src/hooks/useDiary.jsx
const useDiary = (id) => {
  const data = useContext(DiaryStateContext);
  const [curDiaryItem, setCurDiaryItem] = useState();
  const nav = useNavigate();

  useEffect(() => {
    const currentDiaryItem = data.find((item) => String(item.id) === String(id));
    if (!currentDiaryItem) {
      window.alert("존재하지 않는 일기입니다.");
      nav("/", { replace: true });
    }
    setCurDiaryItem(currentDiaryItem);
  }, [id, data]);

  return curDiaryItem;
};
```

| | 이 프로젝트 `useDiaryState` | 강의 `useDiary` |
|---|---|---|
| 반환값 | `[diary, setDiary]` (useState 그대로) | `diary` |
| 첫 렌더링 | 바로 diary가 들어있음 | `undefined` → Effect 이후 채워짐 |
| `id`/`data`가 바뀌면 | **갱신되지 않음** (useState 초기값은 1회만 사용) | Effect가 다시 실행되어 갱신 |
| 없는 일기 처리 | 사용하는 페이지에서 처리 | 훅 내부에서 alert + 이동 |

이 프로젝트 방식은 첫 렌더링부터 값이 있다는 장점이 있지만, 같은 페이지에서 id만 바뀌는 상황에는 대응하지 못합니다. 사실 state로 저장할 필요 없이 **렌더링 중에 바로 계산**하는 것이 가장 단순합니다.

```jsx
// 개선 아이디어: 파생 값(derived value)은 state 없이 계산한다
const useDiary = (diaryId) => {
  const data = useContext(StateContext);
  return data.find((diary) => String(diary.id) === String(diaryId));
};
```

> **원칙**: props나 다른 state로부터 **계산할 수 있는 값은 state로 만들지 않는다.**

---

## 4. 외부 Hook 라이브러리: react-use

`react-use`는 자주 쓰는 커스텀 훅을 모아둔 라이브러리입니다. 이 프로젝트는 그중 `useMount`를 사용합니다.

```jsx
import { useMount } from "react-use";

useMount(() => {
  // 컴포넌트가 처음 마운트될 때 한 번 실행
});
```

이 외에도 `useUnmount`, `useDebounce`, `useLocalStorage`, `useToggle` 등 유용한 훅이 많습니다. 다만 학습 단계에서는 **내장 Hook으로 직접 만들어 보는 것**이 원리를 이해하는 데 더 도움이 됩니다.

---

## 정리

- Hook은 함수 컴포넌트에서 React 기능을 쓰게 해주는 `use`로 시작하는 함수다.
- **컴포넌트/커스텀 훅 안에서만**, **최상위에서만** 호출한다 (호출 순서가 중요).
- 반복되는 Hook 로직은 `use`로 시작하는 **커스텀 훅**으로 추출한다.
- 커스텀 훅은 로직을 공유할 뿐, **state는 호출마다 독립적**이다.
- 계산 가능한 값은 state로 만들지 말고 렌더링 중에 계산한다.

다음 글에서는 `useMount`의 정체이자, 컴포넌트의 탄생과 소멸을 다루는 **라이프사이클과 useEffect**를 알아봅니다.

---

| 이전 글 | 목차 | 다음 글 |
|:---|:---:|---:|
| [← 06. useRef](./06-useref.md) | [전체 목차](../README.md) | [08. 라이프사이클과 useEffect →](./08-lifecycle-useeffect.md) |
