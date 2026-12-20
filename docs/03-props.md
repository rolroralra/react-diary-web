# 03. Props - 컴포넌트에 데이터 전달하기

> 같은 `Button` 컴포넌트인데 어떤 건 "새 일기 쓰기", 어떤 건 "삭제하기"로 보입니다. 이렇게 **부모가 자식에게 값을 넘겨서 컴포넌트를 재사용**하게 해주는 것이 Props입니다.

- 강의 원본 코드: [section05/chapter4](https://github.com/winterlood/onebite-react-v2/tree/main/section05/chapter4)
- 관련 커밋: `e286c23 feat: add Button and Header components with styling`

---

## 1. Props란?

**Props(Properties)** 는 부모 컴포넌트가 자식 컴포넌트에게 전달하는 값입니다. HTML 속성처럼 생겼지만 **문자열, 숫자, 객체, 함수, 심지어 JSX까지** 무엇이든 넘길 수 있습니다.

```jsx
// 부모: 속성처럼 값을 넘긴다
<Button text={"새 일기 쓰기"} type={ButtonType.POSITIVE} onClick={() => navigate("/new")} />
<Button text={"삭제하기"} type={ButtonType.NEGATIVE} onClick={onClickDeleteButton} />
```

```jsx
// 자식: 함수의 첫 번째 매개변수(객체)로 받는다
const Button = (props) => {
  return (
    <button className={`Button Button_${props.type}`} onClick={props.onClick}>
      {props.text}
    </button>
  );
};
```

### 구조 분해 할당으로 깔끔하게 받기

매번 `props.`을 붙이기 번거로우니, 보통 **구조 분해 할당**으로 받습니다.

```jsx
// src/components/Button.jsx
const Button = ({ text = "Button", type = ButtonType.DEFAULT, onClick }) => {
  return (
    <button className={`Button Button_${type}`} onClick={onClick}>
      {text}
    </button>
  );
};
```

---

## 2. 기본값 지정하기 (defaultProps는 이제 그만)

강의 원본에서는 `defaultProps`를 사용했습니다.

```jsx
// 강의 원본 section05/chapter11/src/components/Button.jsx
const Button = ({ text, color, children }) => { /* ... */ };

Button.defaultProps = {
  color: "black",
};
```

하지만 **React 19부터 함수 컴포넌트의 `defaultProps`는 제거**되었습니다. 대신 JavaScript의 **기본 매개변수** 문법을 사용합니다. 이 프로젝트(React 19)도 이 방식을 따릅니다.

```jsx
// O React 19 권장 방식 - 구조 분해 + 기본값
const Button = ({ text = "Button", type = ButtonType.DEFAULT, onClick }) => { /* ... */ };

const Emotion = ({ emotion, isSelected = false, onClick }) => { /* ... */ };

const DiaryTextArea = ({ text = "", onChangeDiaryContent }) => { /* ... */ };
```

---

## 3. 객체를 Spread로 한 번에 넘기기

일기 객체의 모든 필드를 하나하나 넘기려면 코드가 길어집니다.

```jsx
<DiaryItem
  id={diary.id}
  emotionId={diary.emotionId}
  content={diary.content}
  createdDate={diary.createdDate}
  updatedDate={diary.updatedDate}
/>
```

**Spread 연산자(`...`)** 를 쓰면 객체의 속성이 각각의 props로 펼쳐져 전달됩니다.

```jsx
// src/components/DiaryList.jsx
{sortedDiaryList.map((diary) => (
  <DiaryItem key={diary.id} {...diary} />
))}
```

```jsx
// src/components/DiaryItem.jsx - 펼쳐진 값을 그대로 받는다
const DiaryItem = ({ id, emotionId, content, createdDate, updatedDate }) => {
  // ...
};
```

> 편리하지만 남용하면 "이 컴포넌트가 어떤 props를 받는지" 파악하기 어려워집니다. 받는 쪽에서 구조 분해로 필요한 값을 명시해 두는 것이 좋습니다.

---

## 4. JSX를 Props로 넘기기 (children, 슬롯 패턴)

### 4-1. `children`

컴포넌트 태그 **사이에** 넣은 내용은 `children`이라는 특별한 prop으로 전달됩니다.

```jsx
// 강의 원본 예시
<Button text={"자식 요소"} color={"red"}>
  <div>자식 요소</div>
</Button>

const Button = ({ text, color, children }) => {
  return (
    <button style={{ color }}>
      {text}
      {children}  {/* <div>자식 요소</div> 가 여기 들어간다 */}
    </button>
  );
};
```

### 4-2. 이름 있는 슬롯: `leftChild`, `rightChild`

`children`은 하나뿐이라, **여러 위치에 다른 JSX를 꽂고 싶을 때**는 props 이름을 따로 정해 JSX를 넘깁니다. 이 프로젝트의 `Header`가 대표적입니다.

```jsx
// src/components/Header.jsx
const Header = ({ title, leftChild, rightChild }) => {
  return (
    <header className="Header">
      <div className="header_left">{leftChild}</div>
      <div className="header_center">{title}</div>
      <div className="header_right">{rightChild}</div>
    </header>
  );
};
```

페이지마다 헤더의 좌우 버튼이 다르지만 **Header 컴포넌트는 하나**로 재사용합니다.

```jsx
// HomePage - 이전 달 / 다음 달
<Header
  title={"2026년 12월"}
  leftChild={<Button text={"<"} onClick={onDecreaseMonth} />}
  rightChild={<Button text={">"} onClick={onIncreaseMonth} />}
/>

// EditPage - 뒤로 가기 / 삭제하기
<Header
  title={"일기 수정하기"}
  leftChild={<Button text={"< 뒤로 가기"} onClick={() => navigate(-1)} />}
  rightChild={<Button text={"삭제하기"} type={ButtonType.NEGATIVE} onClick={onClickDeleteButton} />}
/>

// NewPage - 오른쪽 버튼 없음 (undefined는 아무것도 렌더링하지 않는다)
<Header title={"새 일기 쓰기"} leftChild={<Button text={"< 뒤로 가기"} /* ... */ />} />
```

이 프로젝트의 `Content` 컴포넌트도 같은 패턴입니다.

```jsx
// src/components/Content.jsx (이해를 돕기 위해 태그를 div로 표기)
const Content = ({ title, child }) => {
  return (
    <div className="Content">
      <div className="content_title">{title}</div>
      <div className="content_child">{child}</div>
    </div>
  );
};

// 사용: "제목 + 내용" 레이아웃을 재사용
<Content title={"오늘의 날짜"} child={<CalendarInput /* ... */ />} />
<Content title={"오늘의 감정"} child={<Emotions /* ... */ />} />
<Content title={"오늘의 일기"} child={<DiaryTextArea /* ... */ />} />
```

---

## 5. 함수를 Props로 넘기기

Props로 **함수**를 넘기면, 자식에서 일어난 일을 부모에게 알릴 수 있습니다. 이것이 자식에서 부모 방향으로 데이터를 전달하는 기본 방법입니다.

```jsx
// src/pages/NewPage.jsx - 부모는 "저장할 때 무엇을 할지"를 함수로 넘긴다
<DiaryEditor onSubmitDiary={onCreateDiary} />

// src/pages/EditPage.jsx - 같은 에디터지만 저장 동작이 다르다
<DiaryEditor
  diary={diary}
  onSubmitDiary={(diary) => onUpdateDiary(diary.id, diary)}
/>
```

```jsx
// src/components/DiaryEditor.jsx - 자식은 받은 함수를 호출만 한다
const DiaryEditor = ({ diary = {}, onSubmitDiary }) => {
  const [inputDiary, setInputDiary] = useState(diary);

  const onSubmit = () => {
    if (window.confirm("작성한 일기를 저장하시겠습니까?")) {
      onSubmitDiary(inputDiary); // 부모에게 입력값을 전달
      navigate("/", { replace: true });
    }
  };
  // ...
};
```

`DiaryEditor`는 "새 일기"인지 "수정"인지 전혀 모릅니다. 그저 받은 함수를 호출할 뿐이죠. 덕분에 **하나의 에디터로 작성/수정 두 페이지를 모두 처리**할 수 있습니다. 강의 원본도 `<Editor onSubmit={...} />` 형태로 같은 설계를 사용합니다.

---

## 6. Props의 핵심 규칙: 읽기 전용, 단방향

```jsx
const Button = ({ text }) => {
  text = "바꾼 텍스트"; // X 절대 하지 말 것
  // ...
};
```

- Props는 **읽기 전용**입니다. 자식이 받은 props를 직접 수정하면 안 됩니다.
- 데이터는 항상 **부모 → 자식** 한 방향으로만 흐릅니다 (**단방향 데이터 흐름**).
- 자식이 값을 바꾸고 싶다면, 부모가 넘겨준 **함수를 호출해서 부모에게 요청**해야 합니다.

```
       [부모]  ── props(데이터, 함수) ──▶  [자식]
          ▲                                  │
          └──────── 함수 호출(이벤트) ─────────┘
```

> **부모가 리렌더링되면 자식도 리렌더링된다**: Props가 바뀌거나, 부모가 다시 그려지면 자식도 다시 그려집니다. 이 성질 때문에 10편(최적화)에서 `React.memo`가 등장합니다.

---

## 정리

- Props는 부모 → 자식으로 값을 전달하는 통로이며 **읽기 전용**이다.
- 기본값은 `defaultProps` 대신 **구조 분해 기본값**(React 19)을 사용한다.
- `{...obj}`로 객체를 펼쳐 전달할 수 있다.
- JSX도 props로 넘길 수 있다: `children` 또는 `leftChild`/`rightChild` 같은 이름 있는 슬롯.
- 함수를 props로 넘기면 자식이 부모에게 이벤트를 알릴 수 있다.

다음 글에서는 사용자의 클릭, 입력 같은 **이벤트 처리**를 알아봅니다.

---

| 이전 글 | 목차 | 다음 글 |
|:---|:---:|---:|
| [← 02. 컴포넌트와 JSX](./02-component-jsx.md) | [전체 목차](../README.md) | [04. 이벤트 처리 →](./04-event-handling.md) |
