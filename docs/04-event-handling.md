# 04. 이벤트 처리 (Event Handling)

> 버튼 클릭, 날짜 선택, 텍스트 입력처럼 **사용자의 행동에 반응하는 방법**을 알아봅니다. React의 이벤트는 HTML과 비슷하지만 몇 가지 다른 점이 있습니다.

- 강의 원본 코드: [section05/chapter5](https://github.com/winterlood/onebite-react-v2/tree/main/section05/chapter5)
- 관련 커밋: `96bb29d feat: implement month navigation and filter for diary entries`, `8138f5e feat: enhance diary editing interface ...`

---

## 1. 이벤트 핸들러 기본

### HTML vs React

```html
<!-- HTML: 소문자, 문자열로 코드 전달 -->
<button onclick="handleClick()">클릭</button>
```

```jsx
// React: camelCase, 함수 자체를 전달
<button onClick={handleClick}>클릭</button>
```

| 구분 | HTML | React |
|---|---|---|
| 이름 | `onclick`, `onchange` | `onClick`, `onChange` |
| 값 | 문자열 | **함수** |

### 이벤트 핸들러 작성 방법

```jsx
// src/pages/HomePage.jsx - 핸들러를 미리 정의하고 넘기기
const onIncreaseMonth = () => {
  dispatchPivotDate({ data: 1 });
};

<Button text={">"} onClick={onIncreaseMonth} />
```

```jsx
// src/components/DiaryList.jsx - 짧으면 인라인 화살표 함수로
<Button text={"새 일기 쓰기"} onClick={() => navigate("/new")} />
```

> **네이밍 관례**: 핸들러는 `on` + 대상 + 동작 형태로 짓습니다. (`onClickDeleteButton`, `onChangeSelectBox`, `onChangeTextArea`)

---

## 2. 가장 흔한 실수: 함수를 "전달"하지 않고 "호출"하기

```jsx
// X 렌더링될 때 즉시 실행된다! (클릭과 무관하게 navigate 실행)
<Button onClick={navigate("/new")} />

// O 함수를 전달 - 클릭될 때 실행된다
<Button onClick={() => navigate("/new")} />
```

`onClick={fn()}`은 **fn을 실행한 "결과값"** 을 넘기는 것이고, `onClick={fn}` 또는 `onClick={() => fn(인자)}`는 **함수 자체**를 넘기는 것입니다.

**인자가 필요한 경우**에는 화살표 함수로 한 번 감싸 줍니다.

```jsx
// src/components/Emotions.jsx
const onClick = (emotionId) => {
  setSelectedEmotionId(emotionId);
  onChangeDiaryEmotionId(emotionId);
};

{EmotionUtils.getAllEmotions().map((emotion) => (
  <Emotion
    key={emotion.id}
    emotion={emotion}
    onClick={() => onClick(emotion.id)}  // 각 감정 id를 기억하는 함수
  />
))}
```

---

## 3. 이벤트 객체 (SyntheticEvent)

이벤트 핸들러는 첫 번째 인자로 **이벤트 객체**를 받습니다. React는 브라우저마다 다른 이벤트를 하나로 감싼 **합성 이벤트(SyntheticEvent)** 를 제공해서, 어느 브라우저에서나 같은 방식으로 다룰 수 있습니다.

```jsx
// 강의 원본 section05/chapter5 - 이벤트 객체 확인
const Button = ({ text }) => {
  const onClickButton = (e) => {
    console.log(e);        // SyntheticBaseEvent {...}
    console.log(e.target); // 클릭된 DOM 요소
  };
  return <button onClick={onClickButton}>{text}</button>;
};
```

자주 쓰는 속성/메서드는 다음과 같습니다.

| 속성 / 메서드 | 설명 |
|---|---|
| `e.target` | 이벤트가 발생한 DOM 요소 |
| `e.target.value` | input, textarea, select의 현재 값 |
| `e.target.name` | 요소의 `name` 속성 (여러 input을 하나의 핸들러로 처리할 때 사용) |
| `e.preventDefault()` | 기본 동작 막기 (form 제출 시 새로고침 등) |
| `e.stopPropagation()` | 부모로 이벤트가 전파되는 것 막기 |
| `e.key` | 눌린 키 (`"Enter"`, `"Escape"` 등) |

---

## 4. 입력 이벤트: onChange

### 4-1. select 박스

```jsx
// src/components/DiaryList.jsx - 정렬 기준 선택
const [sortType, setSortType] = useState(DiarySortType.LATEST);

const onChangeSelectBox = (e) => {
  setSortType(e.target.value);  // "latest" 또는 "oldest"
};

<select value={sortType} onChange={onChangeSelectBox}>
  <option value={DiarySortType.LATEST}>최신순</option>
  <option value={DiarySortType.OLDEST}>오래된 순</option>
</select>
```

### 4-2. textarea

```jsx
// src/components/DiaryTextArea.jsx
const DiaryTextArea = ({ text = "", onChangeDiaryContent }) => {
  const [currentText, setCurrentText] = useState(text);

  const onChangeTextArea = (e) => {
    setCurrentText(e.target.value);      // 1) 내 state 업데이트
    onChangeDiaryContent(e.target.value); // 2) 부모에게도 알리기
  };

  return (
    <textarea
      placeholder={"오늘은 어땠나요?"}
      value={currentText}
      onChange={onChangeTextArea}
    />
  );
};
```

### 4-3. date input

```jsx
// src/components/CalendarInput.jsx
const onChangeCalendarInput = (e) => {
  // e.target.value는 "2026-12-20" 형식의 문자열 → timestamp로 변환
  const newDate = new Date(e.target.value).getTime();
  setDate(newDate);
  onChangeDiaryCreatedDate(newDate);
};

<input
  type="date"
  value={DateUtils.toDateString(date)}
  onChange={onChangeCalendarInput}
/>
```

> `value`와 `onChange`를 함께 쓰는 이런 input을 **제어 컴포넌트(Controlled Component)** 라고 합니다. 자세한 내용은 다음 글(State)에서 다룹니다.

---

## 5. 클릭 이벤트 활용: 영역 클릭으로 페이지 이동

버튼이 아닌 `div`에도 `onClick`을 달 수 있습니다. 일기 아이템의 이미지나 내용을 누르면 상세 페이지로 이동합니다.

```jsx
// src/components/DiaryItem.jsx
const DiaryItem = ({ id, emotionId, content, createdDate }) => {
  const navigate = useNavigate();

  return (
    <div className="DiaryItem">
      <div className={`img_section img_section_${emotionId}`}
           onClick={() => navigate(`/diary/${id}`)}>
        <img src={EmotionUtils.getEmotionImageById(emotionId)} alt={`emotion-${emotionId}`} />
      </div>
      <div className="info_section" onClick={() => navigate(`/diary/${id}`)}>
        <div className="created_date">{DateUtils.toLocaleDateString(createdDate)}</div>
        <div className="content">{content}</div>
      </div>
      <div className="btn_section">
        <Button text={"수정하기"} onClick={() => navigate(`/edit/${id}`)} />
      </div>
    </div>
  );
};
```

> **접근성 팁**: `div`에 `onClick`을 달면 키보드(Tab, Enter)로는 조작할 수 없습니다. 실무에서는 `<button>`이나 `<Link>`를 쓰거나, `role="button"`과 `tabIndex={0}`, `onKeyDown`을 함께 지정하는 것이 좋습니다.

---

## 6. 확인창 띄우기: window.confirm

삭제나 저장처럼 되돌리기 어려운 동작은 사용자에게 한 번 더 확인합니다.

```jsx
// src/pages/EditPage.jsx
const onClickDeleteButton = () => {
  if (window.confirm("정말로 삭제하시겠습니까?")) {
    onDeleteDiary(diary.id);
    navigate(backToHomeUrl, { replace: true });
  }
};
```

`window.confirm`은 "확인"을 누르면 `true`, "취소"를 누르면 `false`를 반환합니다.

---

## 7. 키보드 이벤트: Enter로 제출하기

강의의 Todo 앱(section08~11)에서는 Enter 키로 할 일을 추가합니다.

```jsx
// 강의 원본 section11/chapter03/src/components/Editor.jsx
const onKeydown = (e) => {
  if (e.keyCode === 13) {  // 13 = Enter
    onSubmit();
  }
};

<input value={content} onChange={onChangeContent} onKeyDown={onKeydown} />
```

`keyCode`는 더 이상 권장되지 않는(deprecated) 속성이라 `e.key`를 사용하는 것이 좋습니다. 또 **한글 입력 시 Enter를 누르면 조합 중인 글자 때문에 이벤트가 두 번 발생**하는 문제가 있어 `isComposing`을 함께 확인하면 안전합니다.

```jsx
// 개선된 버전
const onKeyDown = (e) => {
  if (e.nativeEvent.isComposing) return; // 한글 조합 중이면 무시
  if (e.key === "Enter") {
    onSubmit();
  }
};
```

---

## 정리

- React 이벤트는 **camelCase** 이름에 **함수**를 전달한다.
- `onClick={fn()}`(호출)이 아니라 `onClick={fn}` 또는 `onClick={() => fn(arg)}`(전달)로 쓴다.
- 이벤트 객체의 `e.target.value`로 입력값을 읽는다.
- 위험한 동작은 `window.confirm`으로 확인받는다.
- 키 입력은 `e.key`를 쓰고, 한글 입력은 `isComposing`을 체크한다.

이벤트로 값을 받았다면 이제 그 값을 저장하고 화면에 반영해야 합니다. 다음 글에서는 React의 핵심인 **State**를 알아봅니다.

---

| 이전 글 | 목차 | 다음 글 |
|:---|:---:|---:|
| [← 03. Props](./03-props.md) | [전체 목차](../README.md) | [05. State와 useState →](./05-state.md) |
