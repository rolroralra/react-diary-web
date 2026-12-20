# 06. useRef - 리렌더링 없이 값 기억하기 & DOM 접근

> `useRef`는 두 가지 얼굴을 가진 Hook입니다. 하나는 **리렌더링을 일으키지 않는 저장소**, 다른 하나는 **DOM 요소에 직접 접근하는 손잡이**입니다. 감정 일기장에서는 새 일기의 **id 생성기**로 사용됩니다.

- 강의 원본 코드: [section05/chapter10](https://github.com/winterlood/onebite-react-v2/tree/main/section05/chapter10), [section08 (Todo 앱)](https://github.com/winterlood/onebite-react-v2/tree/main/section08)
- 관련 커밋: `a902836 feat: implement diary CRUD functionality with context management`, `22b5922 feat: implement local storage integration ...`

---

## 1. useRef 기본

```jsx
import { useRef } from "react";

const ref = useRef(초기값);
console.log(ref);         // { current: 초기값 }
ref.current = 새값;        // 자유롭게 읽고 쓸 수 있다
```

`useRef`는 `{ current: 값 }` 형태의 객체를 반환합니다. 이 객체는 **컴포넌트가 리렌더링되어도 같은 객체가 유지**됩니다.

### useState vs useRef vs 일반 변수

| | 값 유지 (리렌더링 후에도) | 값이 바뀌면 리렌더링 | 용도 |
|---|:---:|:---:|---|
| **useState** | O | O | 화면에 보여줄 값 |
| **useRef** | O | **X** | 기억은 해야 하지만 화면과 무관한 값, DOM 참조 |
| **일반 변수 (컴포넌트 내부)** | X (매번 초기화) | X | 렌더링 중 임시 계산 |

---

## 2. 용도 1: 리렌더링 없이 값 저장하기 - id 생성기

새 일기를 만들 때마다 고유한 `id`가 필요합니다. id는 화면에 보여줄 값이 아니므로 state로 만들 필요가 없습니다. 오히려 state로 만들면 id가 바뀔 때마다 **불필요한 리렌더링**이 일어납니다.

```jsx
// src/App.jsx
function App() {
  const [data, dispatch] = useReducer(reducer, []);
  const idRef = useRef(1);   // 다음에 사용할 id

  const onCreateDiary = ({ emotionId, content, createdDate = Date.now() }) => {
    dispatch({
      type: ActionType.CREATE,
      data: {
        id: idRef.current++,  // 현재 값을 쓰고 1 증가 (후위 증가 연산자)
        emotionId,
        content,
        createdDate,
        updatedDate: createdDate,
      },
    });
  };
  // ...
}
```

`idRef.current++`는 "현재 값을 사용한 뒤 1 증가"입니다. 3이었다면 이번 일기의 id는 3, 다음은 4가 됩니다.

### 저장된 데이터를 불러온 뒤 id 이어서 쓰기

localStorage에서 기존 일기를 불러오면, 가장 큰 id 다음 번호부터 시작해야 id가 겹치지 않습니다.

```jsx
// src/App.jsx - 앱이 처음 켜질 때
useMount(() => {
  const diaryData = /* localStorage에서 읽은 배열 */;
  dispatch({ type: ActionType.INIT, data: diaryData });

  idRef.current =
    ArrayUtils.max(diaryData.map((it) => Number(it.id)), 0) + 1;
});
```

```js
// src/utils/arrayUtils.js
class ArrayUtils {
  static max(arr, initialValue = Number.MIN_SAFE_INTEGER) {
    if (!Array.isArray(arr)) return undefined;
    return arr.reduce((accMax, curr) => Math.max(accMax, curr), initialValue);
  }
}
```

일기 id가 `[1, 2, 5]`라면 `max = 5`, 다음 id는 `6`부터 시작합니다. 빈 배열이면 초기값 `0`이 반환되어 `1`부터 시작합니다.

> 강의 원본에서는 `forEach`로 maxId를 직접 찾았는데, 이 프로젝트에서는 커밋 `6b91118`에서 `ArrayUtils.max`로 분리해 재사용성과 가독성을 높였습니다.

### 왜 컴포넌트 밖 변수가 아니라 useRef일까?

```jsx
let id = 1; // 컴포넌트 바깥 전역 변수

function App() {
  // id++ 사용
}
```

이것도 동작은 하지만, 같은 컴포넌트를 **여러 번 렌더링(여러 인스턴스)** 하면 모두가 하나의 변수를 공유하게 됩니다. `useRef`는 **컴포넌트 인스턴스마다 독립적인** 값을 보장합니다.

---

## 3. 용도 2: DOM 요소에 직접 접근하기

React에서는 보통 DOM을 직접 건드리지 않지만, **포커스 주기, 스크롤 이동, 미디어 재생**처럼 꼭 필요한 경우가 있습니다. 이때 `ref` 속성으로 DOM 요소를 연결합니다.

```jsx
// 강의 원본 section11/chapter03/src/components/Editor.jsx (Todo 앱)
const Editor = () => {
  const { onCreate } = useContext(TodoDispatchContext);
  const [content, setContent] = useState("");
  const inputRef = useRef();

  const onSubmit = () => {
    if (content === "") {
      inputRef.current.focus(); // 빈 값이면 input에 포커스!
      return;
    }
    onCreate(content);
    setContent("");
  };

  return (
    <div className="Editor">
      <input
        ref={inputRef}          // 렌더링 후 inputRef.current = <input> DOM 요소
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="새로운 Todo..."
      />
      <button onClick={onSubmit}>추가</button>
    </div>
  );
};
```

### 감정 일기장에 적용해 보기

현재 `DiaryEditor`는 내용이 비어있어도 저장됩니다. useRef로 간단한 검증을 추가할 수 있습니다.

```jsx
// 개선 아이디어 - DiaryTextArea가 ref를 받을 수 있게 하면
const textAreaRef = useRef(null);

const onSubmit = () => {
  if (!inputDiary.content?.trim()) {
    textAreaRef.current.focus();
    return;
  }
  // ...저장
};
```

> **React 19 팁**: 예전에는 자식 컴포넌트에 `ref`를 넘기려면 `forwardRef`로 감싸야 했지만, React 19부터는 함수 컴포넌트가 **`ref`를 일반 prop처럼** 받을 수 있습니다.
>
> ```jsx
> const DiaryTextArea = ({ text, onChangeDiaryContent, ref }) => (
>   <textarea ref={ref} value={text} onChange={/* ... */} />
> );
> ```

---

## 4. useRef 사용 시 주의사항

1. **렌더링 중에 `ref.current`를 읽거나 쓰지 마세요.** 이벤트 핸들러나 Effect 안에서 다루는 것이 원칙입니다. (렌더링 결과가 ref 값에 의존하면 화면이 바뀌지 않아 버그가 됩니다.)
2. **화면에 보여야 하는 값은 useRef가 아니라 useState**에 두세요. ref 값을 바꿔도 화면은 갱신되지 않습니다.
3. DOM ref는 **첫 렌더링이 끝난 뒤**에 채워집니다. 렌더링 도중에는 `null`일 수 있습니다.

강의 원본의 회원가입 폼에는 이를 체험해보는 코드가 남아 있습니다.

```jsx
// 강의 원본 section05/chapter10/src/components/Register.jsx
const countRef = useRef(0);

const onChange = (e) => {
  countRef.current++;           // 입력할 때마다 증가하지만
  console.log(countRef.current); // 리렌더링은 일으키지 않는다
  setInput({ ...input, [e.target.name]: e.target.value });
};
```

---

## 정리

- `useRef`는 `{ current }` 객체를 반환하며, **리렌더링 사이에도 값이 유지**된다.
- `ref.current`를 바꿔도 **리렌더링은 일어나지 않는다** → id 생성기, 타이머 id, 이전 값 저장 등에 적합.
- `ref={xxxRef}`로 **DOM 요소에 접근**해 focus, scroll 등을 제어한다.
- React 19부터는 `ref`를 일반 prop처럼 자식에게 전달할 수 있다.

지금까지 `useState`, `useRef`처럼 `use`로 시작하는 함수를 사용했습니다. 다음 글에서는 이런 **React Hooks의 규칙**과 **커스텀 훅 만들기**를 알아봅니다.

---

| 이전 글 | 목차 | 다음 글 |
|:---|:---:|---:|
| [← 05. State와 useState](./05-state.md) | [전체 목차](../README.md) | [07. React Hooks와 커스텀 훅 →](./07-react-hooks.md) |
