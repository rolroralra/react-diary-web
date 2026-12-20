# 13. localStorage로 데이터 저장하기

> 지금까지 만든 일기는 **새로고침하면 모두 사라집니다.** state는 메모리에만 존재하기 때문이죠. 이 글에서는 브라우저에 데이터를 영구 저장하는 **Web Storage(localStorage)** 를 사용해 일기를 보존하는 방법을 알아봅니다.

- 강의 원본 코드: [section12/chapter17~18](https://github.com/winterlood/onebite-react-v2/tree/main/section12/chapter18)
- 관련 커밋: `22b5922 feat: implement local storage integration for diary data management`

---

## 1. Web Storage란?

브라우저가 제공하는 **key-value 저장소**입니다. 별도의 서버나 라이브러리 없이 바로 쓸 수 있습니다.

| | localStorage | sessionStorage |
|---|---|---|
| 유지 기간 | **직접 지우기 전까지 영구 보관** | 탭(세션)을 닫으면 삭제 |
| 공유 범위 | 같은 출처(origin)의 모든 탭 | 해당 탭에서만 |
| 용량 | 출처당 대략 5MB 내외 (브라우저마다 다름) | 동일 |

일기는 브라우저를 껐다 켜도 남아있어야 하므로 **localStorage**를 사용합니다.

### 기본 API

```js
localStorage.setItem("key", "value");  // 저장
localStorage.getItem("key");           // 읽기 (없으면 null)
localStorage.removeItem("key");        // 삭제
localStorage.clear();                  // 전체 삭제
```

개발자 도구(F12) → **Application** 탭 → **Local Storage**에서 저장된 값을 직접 확인하고 수정할 수 있습니다.

---

## 2. 문자열만 저장된다: JSON 직렬화

localStorage는 **문자열만** 저장할 수 있습니다. 객체를 그대로 넣으면 이상한 값이 저장됩니다.

```js
localStorage.setItem("test", { a: 1 });
localStorage.getItem("test"); // "[object Object]"  ← 데이터 손실!
```

그래서 저장할 때는 `JSON.stringify`로 **문자열로 변환**하고, 읽을 때는 `JSON.parse`로 **다시 객체로 복원**합니다.

```js
const diaries = [{ id: 1, emotionId: 3, content: "오늘의 일기", createdDate: 1766188800000 }];

// 저장: 객체 → JSON 문자열
localStorage.setItem("diaryData", JSON.stringify(diaries));
// '[{"id":1,"emotionId":3,"content":"오늘의 일기","createdDate":1766188800000}]'

// 읽기: JSON 문자열 → 객체
const restored = JSON.parse(localStorage.getItem("diaryData"));
```

> **날짜는 timestamp(숫자)로 저장하자**: `Date` 객체를 `JSON.stringify` 하면 문자열(`"2026-12-20T00:00:00.000Z"`)로 바뀌고, `parse`해도 Date 객체로 돌아오지 않습니다. 이 프로젝트는 `createdDate`, `updatedDate`를 처음부터 `Date.now()`나 `getTime()` 같은 **숫자 timestamp**로 저장해 이 문제를 피합니다.

---

## 3. 저장하기: reducer에서 한 번에

일기가 바뀌는 곳은 생성/수정/삭제 세 군데입니다. 각각에서 저장 코드를 쓰는 대신, **모든 변경이 반드시 거쳐가는 reducer**에서 저장합니다.

```jsx
// src/App.jsx
function reducer(state, action) {
  const nextState = reduceNextState(state, action); // 새 상태 계산
  localStorage.setItem("diaryData", JSON.stringify(nextState)); // 저장
  return nextState;
}
```

```
onCreateDiary ─┐
onUpdateDiary ─┼─▶ dispatch ─▶ reducer ─▶ ① 새 상태 계산 ─▶ ② localStorage 저장 ─▶ ③ 리렌더링
onDeleteDiary ─┘
```

강의 원본은 `INIT`일 때는 저장하지 않도록 switch 안에서 분기했습니다.

```jsx
// 강의 원본 section12/chapter18/src/App.jsx
function reducer(state, action) {
  let nextState;
  switch (action.type) {
    case "INIT":
      return action.data;            // 불러온 데이터는 다시 저장할 필요 없음
    case "CREATE": {
      nextState = [action.data, ...state];
      break;
    }
    // ... UPDATE, DELETE
    default:
      return state;
  }
  localStorage.setItem("diary", JSON.stringify(nextState));
  return nextState;
}
```

이 프로젝트는 계산과 저장을 두 함수로 분리하여 가독성을 높였습니다. 대신 `INIT` 시에도 한 번 저장되는데, 최초 실행 시 **목업 데이터가 localStorage에 기록되는** 효과가 있습니다.

---

## 4. 불러오기: 앱 시작 시 한 번

```jsx
// src/App.jsx
function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [data, dispatch] = useReducer(reducer, []);
  const idRef = useRef(1);

  useMount(() => {
    // 1) 문자열 읽기
    const diaryDataJsonString = localStorage.getItem("diaryData");

    // 2) 있으면 파싱, 없으면(첫 방문) 목업 데이터 사용
    const diaryData = diaryDataJsonString
      ? JSON.parse(diaryDataJsonString)
      : mockData;

    // 3) 배열이 아니면(손상된 데이터) 무시
    if (!Array.isArray(diaryData)) {
      setIsLoading(false);
      return;
    }

    // 4) state 초기화
    dispatch({ type: ActionType.INIT, data: diaryData });

    // 5) 다음 id = 기존 최대 id + 1
    idRef.current = ArrayUtils.max(diaryData.map((it) => Number(it.id)), 0) + 1;

    // 6) 로딩 완료
    setIsLoading(false);
  });

  if (isLoading) {
    return <div>Data Loading...</div>;
  }
  // ...
}
```

각 단계의 의미를 정리하면 다음과 같습니다.

| 단계 | 왜 필요한가? |
|---|---|
| `getItem` | 저장된 값이 없으면 `null`이 반환된다 |
| 삼항 연산자 | `JSON.parse(null)`은 `null`이 되므로, 첫 방문이면 목업 데이터로 시작 |
| `Array.isArray` 검사 | 사용자가 개발자 도구로 값을 망가뜨렸을 수도 있다. **외부 데이터는 신뢰하지 않는다** |
| `INIT` dispatch | 읽어온 배열로 state를 통째로 교체 |
| `idRef` 갱신 | 새 일기 id가 기존 id와 겹치지 않게 (06편) |
| `isLoading` | 데이터 준비 전에 페이지가 렌더링되지 않게 (08편) |

---

## 5. 더 안전하게: JSON.parse 에러 처리

`JSON.parse`는 문자열이 올바른 JSON이 아니면 **예외를 던집니다.** 누군가 localStorage 값을 `"abc"`로 바꿔 놓았다면 앱 전체가 멈춥니다.

```js
JSON.parse("abc"); // SyntaxError: Unexpected token 'a'
```

`try...catch`로 감싸면 손상된 데이터에도 앱이 정상 동작합니다.

```jsx
// 개선 아이디어
const loadDiaryData = () => {
  try {
    const json = localStorage.getItem("diaryData");
    if (!json) return mockData;
    const parsed = JSON.parse(json);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("저장된 일기 데이터를 읽지 못했습니다.", error);
    return [];
  }
};
```

---

## 6. 지연 초기화로 더 간단하게 만들 수도 있다

localStorage 읽기는 **동기(synchronous)** 함수입니다. 그래서 사실 Effect를 기다릴 필요 없이 **useReducer의 지연 초기화**로 첫 렌더링부터 데이터를 넣을 수 있습니다.

```jsx
// 개선 아이디어 - 세 번째 인자 init 함수는 첫 렌더링에 한 번만 실행된다
const [data, dispatch] = useReducer(reducer, null, () => loadDiaryData());
```

이렇게 하면 `isLoading`과 `INIT` 액션이 필요 없어집니다. 다만 **서버에서 데이터를 받아오는(비동기)** 구조로 바꾼다면 결국 로딩 상태가 필요하므로, 강의와 이 프로젝트의 `isLoading` 패턴을 익혀두는 것도 의미가 있습니다.

---

## 7. localStorage의 한계

| 한계 | 설명 |
|---|---|
| 용량 | 수 MB 수준. 이미지 같은 큰 데이터에는 부적합 |
| 보안 | 암호화되지 않으며 같은 출처의 JS 코드라면 누구나 읽을 수 있다. **토큰, 개인정보 저장 금지** |
| 동기 API | 데이터가 크면 메인 스레드를 막을 수 있다 |
| 기기 간 공유 불가 | 다른 브라우저, 다른 기기에서는 볼 수 없다 |

여러 기기에서 일기를 보고 싶다면 서버와 데이터베이스가 필요합니다. 브라우저 안에서 더 큰 데이터를 다루려면 **IndexedDB**를 고려할 수 있습니다.

---

## 정리

- localStorage는 **문자열만** 저장하는 영구 key-value 저장소다.
- 저장은 `JSON.stringify`, 읽기는 `JSON.parse`. 날짜는 **timestamp 숫자**로 저장한다.
- **reducer에서 저장**하면 모든 변경이 자동으로 반영된다.
- 앱 시작 시 한 번 불러오고, **외부 데이터는 검증**(`Array.isArray`, `try/catch`)한다.
- 민감한 정보는 localStorage에 저장하지 않는다.

마지막 글에서는 지금까지 배운 내용이 감정 일기장 전체에서 어떻게 맞물리는지, 커밋 히스토리와 함께 돌아보고 개선할 점을 정리합니다.

---

| 이전 글 | 목차 | 다음 글 |
|:---|:---:|---:|
| [← 12. React Router](./12-react-router.md) | [전체 목차](../README.md) | [14. 프로젝트 회고 →](./14-project-retrospective.md) |
