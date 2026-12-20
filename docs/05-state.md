# 05. State와 useState - 변하는 값 다루기

> 화면에 보이는 값이 바뀌려면 어떻게 해야 할까요? 그냥 변수를 바꾸면 화면은 그대로입니다. 이번 글에서는 React가 화면을 다시 그리게 만드는 **State**와 `useState`, 그리고 **불변성**, **제어 컴포넌트**, **State 끌어올리기**를 알아봅니다.

- 강의 원본 코드: [section05/chapter6~9](https://github.com/winterlood/onebite-react-v2/tree/main/section05/chapter6), [section06 (카운터 앱)](https://github.com/winterlood/onebite-react-v2/tree/main/section06/chapter03)
- 관련 커밋: `8138f5e feat: enhance diary editing interface with new components and state management`

---

## 1. 일반 변수로는 화면이 바뀌지 않는다

```jsx
const Counter = () => {
  let count = 0;

  return (
    <div>
      <h1>{count}</h1>
      <button onClick={() => { count++; console.log(count); }}>+</button>
    </div>
  );
};
```

버튼을 누르면 콘솔에는 1, 2, 3...이 찍히지만 화면은 계속 0입니다. 이유는 두 가지입니다.

1. React는 일반 변수가 바뀌었는지 **알지 못합니다**. 그래서 다시 그리지 않습니다.
2. 설령 다시 그려도 컴포넌트 함수가 **처음부터 다시 실행**되므로 `let count = 0`으로 초기화됩니다.

---

## 2. useState: 값이 바뀌면 다시 그려줘!

```jsx
import { useState } from "react";

// 강의 원본 section05/chapter11/src/components/Counter.jsx
const Counter = () => {
  const [count, setCount] = useState(0);
  //     현재값   변경함수          초기값

  return (
    <div>
      <h1>{count}</h1>
      <button onClick={() => setCount(count + 1)}>+</button>
    </div>
  );
};
```

- `useState(초기값)`은 `[현재 상태값, 상태 변경 함수]` 배열을 반환합니다.
- 상태 변경 함수(`setCount`)를 호출하면 React가 **컴포넌트를 다시 실행(리렌더링)** 하고, 새 값으로 화면을 그립니다.
- React는 리렌더링 사이에도 state 값을 **기억**해 둡니다.

### 리렌더링이 일어나는 3가지 경우

| 경우 | 예시 |
|---|---|
| 1. 자신의 **state**가 바뀔 때 | `setCount(1)` |
| 2. 부모에게 받은 **props**가 바뀔 때 | `<Viewer count={count} />`에서 count 변경 |
| 3. **부모 컴포넌트**가 리렌더링될 때 | 부모의 state가 바뀌면 자식도 함께 |

---

## 3. 이 프로젝트의 useState 예시

### 3-1. 단순한 값: 정렬 기준

```jsx
// src/components/DiaryList.jsx
const [sortType, setSortType] = useState(DiarySortType.LATEST);

<select value={sortType} onChange={(e) => setSortType(e.target.value)}>
  <option value={DiarySortType.LATEST}>최신순</option>
  <option value={DiarySortType.OLDEST}>오래된 순</option>
</select>
```

### 3-2. 선택 상태: 감정 선택

```jsx
// src/components/Emotions.jsx
const [selectedEmotionId, setSelectedEmotionId] = useState(emotionId ?? null);

<Emotion
  isSelected={emotion.id === selectedEmotionId}
  onClick={() => setSelectedEmotionId(emotion.id)}
/>
```

`??`(Nullish 병합 연산자)는 왼쪽 값이 `null`이나 `undefined`일 때 오른쪽 값을 사용합니다. 새 일기 작성 시에는 `emotionId`가 없으므로 아무것도 선택되지 않은 `null`로 시작합니다.

### 3-3. 로딩 상태

```jsx
// src/App.jsx
const [isLoading, setIsLoading] = useState(true);
// ... 데이터를 다 불러오면
setIsLoading(false);

if (isLoading) {
  return <div>Data Loading...</div>;
}
```

---

## 4. 객체 State와 불변성 (가장 중요!)

여러 입력값을 하나의 객체 state로 관리할 수 있습니다. 일기 에디터는 날짜, 감정, 내용을 `inputDiary` 객체 하나로 관리합니다.

```jsx
// src/components/DiaryEditor.jsx
const DiaryEditor = ({ diary = {}, onSubmitDiary }) => {
  const [inputDiary, setInputDiary] = useState(diary);
  // inputDiary = { id, emotionId, content, createdDate, updatedDate }
  // ...
};
```

### 직접 수정하면 안 되는 이유

```jsx
// X 원본 객체를 직접 수정 (mutation)
inputDiary.content = "새 내용";
setInputDiary(inputDiary);
```

React는 state가 바뀌었는지를 **참조(주소)가 같은지(`Object.is`)** 로 비교합니다. 객체 내부만 바꾸면 주소가 그대로라서 **"안 바뀌었네?" 하고 리렌더링을 건너뜁니다.**

```jsx
// O 새 객체를 만들어서 교체 (immutable update)
setInputDiary({
  ...inputDiary,       // 기존 값 복사
  content: "새 내용",   // 바꿀 값만 덮어쓰기
});
```

### 함수형 업데이트

이 프로젝트는 이전 상태를 기반으로 업데이트할 때 **함수형 업데이트**를 사용합니다.

```jsx
// src/components/DiaryEditor.jsx
<Emotions
  emotionId={inputDiary?.emotionId}
  onChangeDiaryEmotionId={(emotionId) =>
    setInputDiary((prevDiary) => ({
      ...prevDiary,
      emotionId: emotionId,
    }))
  }
/>
```

`setState`에 값 대신 **함수**를 넘기면, React가 **가장 최신의 state**를 인자(`prevDiary`)로 넣어 호출해 줍니다.

```jsx
// 왜 필요할까? - state 업데이트는 즉시 반영되지 않고 모아서(batch) 처리된다
const onClick = () => {
  setCount(count + 1); // count = 0 기준 → 1
  setCount(count + 1); // 여전히 count = 0 기준 → 1
};
// 결과: 1 (2가 아님!)

const onClick = () => {
  setCount((prev) => prev + 1); // 0 → 1
  setCount((prev) => prev + 1); // 1 → 2
};
// 결과: 2
```

> 이전 값을 기반으로 다음 값을 계산할 때는 **함수형 업데이트**를 습관처럼 쓰는 것이 안전합니다.

### 여러 input을 하나의 핸들러로 (강의 패턴)

강의 원본의 회원가입 폼은 `name` 속성과 **계산된 속성명** `[e.target.name]`을 활용해 핸들러 하나로 모든 input을 처리합니다.

```jsx
// 강의 원본 section05/chapter10/src/components/Register.jsx
const [input, setInput] = useState({ name: "", birth: "", country: "", bio: "" });

const onChange = (e) => {
  setInput({
    ...input,
    [e.target.name]: e.target.value, // name 속성값이 key가 된다
  });
};

<input name="name"  value={input.name}  onChange={onChange} />
<input name="birth" value={input.birth} onChange={onChange} type="date" />
<textarea name="bio" value={input.bio} onChange={onChange} />
```

이 프로젝트는 대신 `CalendarInput`, `Emotions`, `DiaryTextArea`로 **입력 UI를 컴포넌트로 분리**하고, 각각 콜백으로 `inputDiary`를 업데이트하는 방식을 택했습니다.

---

## 5. 제어 컴포넌트 (Controlled Component)

`value`를 state로 지정하고 `onChange`로 state를 업데이트하는 input을 **제어 컴포넌트**라고 합니다. **화면의 입력값 = React state** 가 항상 일치하게 됩니다.

```jsx
// src/components/DiaryTextArea.jsx
const [currentText, setCurrentText] = useState(text);

<textarea
  value={currentText}                                  // state → 화면
  onChange={(e) => setCurrentText(e.target.value)}    // 화면 → state
/>
```

```
 사용자 입력 → onChange → setState → 리렌더링 → value에 새 state 반영
```

> `value`만 주고 `onChange`를 빼먹으면 **입력이 되지 않는** 읽기 전용 input이 되고, 콘솔에 경고가 뜹니다.

---

## 6. 지연 초기화 (Lazy Initialization)

```jsx
// src/components/CalendarInput.jsx
const [date, setDate] = useState(inputDate ?? Date.now);
```

`Date.now()`가 아니라 `Date.now` (함수 자체)를 넘긴 것에 주목하세요. `useState`에 **함수를 넘기면 React는 첫 렌더링 때 딱 한 번만 그 함수를 호출**해 초기값으로 사용합니다. 이를 **지연 초기화**라고 하며, 초기값 계산이 무거울 때 유용합니다.

```jsx
useState(heavyCalc());  // 매 렌더링마다 heavyCalc 실행 (결과는 첫 번째만 사용)
useState(heavyCalc);    // 첫 렌더링에서만 heavyCalc 실행
useState(() => JSON.parse(localStorage.getItem("data"))); // 인자가 필요하면 화살표 함수로
```

---

## 7. State 끌어올리기 (Lifting State Up)

**형제 컴포넌트끼리는 직접 데이터를 주고받을 수 없습니다.** 둘 다 같은 데이터가 필요하다면, 그 state를 **공통 부모로 끌어올리고** props로 내려줘야 합니다.

강의의 카운터 앱(section06)이 대표 예제입니다.

```jsx
// 강의 원본 section06/chapter03/src/App.jsx
function App() {
  const [count, setCount] = useState(0); // 공통 부모가 state를 가진다

  const onClickButton = (value) => {
    setCount(count + value);
  };

  return (
    <div className="App">
      <h1>Simple Counter</h1>
      <section>
        <Viewer count={count} />                       {/* 값을 보여주기만 */}
      </section>
      <section>
        <Controller onClickButton={onClickButton} />  {/* 값을 바꾸기만 */}
      </section>
    </div>
  );
}
```

```
            App (count state)
           /                 \
  Viewer(count)        Controller(onClickButton)
```

감정 일기장에서도 같은 원리가 쓰입니다. `DiaryEditor`(부모)가 `inputDiary` state를 갖고, 자식인 `CalendarInput`, `Emotions`, `DiaryTextArea`가 변경 사항을 콜백으로 부모에게 올려 보냅니다. 그리고 앱 전체 데이터(일기 목록)는 가장 위인 `App`까지 끌어올려 관리합니다. 이 데이터를 아래로 깊게 내려보내는 문제는 11편(Context)에서 해결합니다.

---

## 8. 한 걸음 더: "State를 두 곳에서 관리"하는 것의 주의점

이 프로젝트의 `DiaryTextArea`, `Emotions`, `CalendarInput`은 **자기 자신의 state**를 갖고 있으면서 **부모(DiaryEditor)의 `inputDiary`에도** 같은 값을 올려 보냅니다. 즉, 같은 데이터를 두 곳에서 관리합니다.

```jsx
// 자식이 자기 state + 부모 state를 모두 업데이트
const onChangeTextArea = (e) => {
  setCurrentText(e.target.value);
  onChangeDiaryContent(e.target.value);
};
```

동작에는 문제가 없지만, props의 `text`가 나중에 바뀌어도 자식의 `currentText`는 **처음 값에 머무릅니다** (`useState`의 초기값은 최초 1회만 쓰이기 때문). 강의 원본 `Editor`처럼 **state는 부모 한 곳에만 두고, 자식은 `value`와 `onChange`를 props로만 받는** 구조(단일 진실 공급원, Single Source of Truth)가 더 예측 가능합니다.

```jsx
// 개선 예시: 자식은 state 없이 props만 사용
const DiaryTextArea = ({ text = "", onChangeDiaryContent }) => (
  <textarea value={text} onChange={(e) => onChangeDiaryContent(e.target.value)} />
);
```

---

## 정리

- 화면에 영향을 주는 변하는 값은 **`useState`** 로 관리한다.
- state 변경 함수를 호출하면 컴포넌트가 **리렌더링**된다.
- 객체/배열 state는 **불변성**을 지켜 새 객체로 교체한다 (`{...prev, key: value}`).
- 이전 값 기반 업데이트는 **함수형 업데이트** `setState(prev => ...)`.
- `value` + `onChange` = **제어 컴포넌트**.
- 형제끼리 공유할 state는 **공통 부모로 끌어올린다**.

그런데 "값은 기억해야 하지만 바뀌어도 화면을 다시 그릴 필요는 없는" 경우도 있습니다. 다음 글에서는 이럴 때 쓰는 **useRef**를 알아봅니다.

---

| 이전 글 | 목차 | 다음 글 |
|:---|:---:|---:|
| [← 04. 이벤트 처리](./04-event-handling.md) | [전체 목차](../README.md) | [06. useRef →](./06-useref.md) |
