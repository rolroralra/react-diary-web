# 12. React Router - BrowserRouter, Routes/Route, useNavigate

> 감정 일기장은 홈, 새 일기, 상세, 수정 4개의 페이지로 이루어져 있습니다. HTML 파일은 하나뿐인데 어떻게 여러 페이지를 오갈 수 있을까요? **React Router**로 SPA에서 페이지 라우팅을 구현하는 방법을 알아봅니다.

- 강의 원본 코드: [section12 (감정 일기장)](https://github.com/winterlood/onebite-react-v2/tree/main/section12)
- 관련 커밋: `efe997f feat: add routing with Home, Diary, New, NotFound pages`, `90c259f feat: enhance navigation and diary functionality`

---

## 1. SPA와 클라이언트 사이드 라우팅

| | MPA (전통적인 방식) | SPA (React) |
|---|---|---|
| 페이지 이동 시 | 서버에 새 HTML 요청 → **화면 전체 새로고침** | JS가 URL만 바꾸고 **필요한 컴포넌트만 교체** |
| 속도 | 매번 로딩 | 첫 로딩 후 매우 빠름 |
| 상태 유지 | 페이지마다 초기화 | 메모리의 state 유지 |

React Router는 **URL에 따라 어떤 컴포넌트를 보여줄지** 결정해 주는 라이브러리입니다.

```bash
npm install react-router-dom
```

> React Router v7부터는 핵심 기능이 `react-router` 패키지로 통합되었고, `react-router-dom`은 이를 다시 내보내는(re-export) 호환 패키지입니다. 이 프로젝트처럼 `react-router-dom`에서 import 해도 동일하게 동작합니다.

---

## 2. BrowserRouter - 라우터 켜기

```jsx
// src/main.jsx
import { BrowserRouter } from "react-router-dom";

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
```

`BrowserRouter`는 브라우저의 주소(History API)를 감시하고, 그 정보를 하위 컴포넌트에 제공합니다. **`useNavigate`, `useParams` 같은 라우터 Hook은 반드시 BrowserRouter 안에서만** 사용할 수 있습니다. 그래서 가장 바깥인 `main.jsx`에서 `App` 전체를 감쌉니다.

---

## 3. Routes / Route - URL과 페이지 연결

```jsx
// src/App.jsx
import { Routes, Route } from "react-router-dom";

<Routes>
  <Route path="/" element={<HomePage />} />
  <Route path="/diary/:id" element={<DiaryDetailPage />} />
  <Route path="/new" element={<NewPage />} />
  <Route path="/edit/:id" element={<EditPage />} />
  <Route path="*" element={<NotFound />} />
</Routes>
```

| URL | 페이지 | 설명 |
|---|---|---|
| `/` | HomePage | 월별 일기 목록 |
| `/new` | NewPage | 새 일기 작성 |
| `/diary/3` | DiaryDetailPage | 3번 일기 상세 |
| `/edit/3` | EditPage | 3번 일기 수정 |
| 그 외 모든 경로 | NotFound | 404 페이지 |

- `Routes`는 현재 URL과 **가장 잘 맞는 Route 하나**만 렌더링합니다.
- `path="*"`는 어디에도 맞지 않는 경로를 처리하는 **와일드카드**입니다.
- `Routes` **바깥**에 둔 요소는 모든 페이지에 공통으로 보입니다 (예: 공통 헤더).

---

## 4. 페이지 이동하기: Link vs useNavigate

### 4-1. Link 컴포넌트

```jsx
import { Link } from "react-router-dom";

<Link to="/new">새 일기 쓰기</Link>
```

`<a href>`처럼 보이지만, **새로고침 없이** 이동합니다. 일반 `<a href="/new">`를 쓰면 페이지 전체가 새로고침되어 state가 모두 사라지니 주의하세요.

### 4-2. useNavigate - 코드로 이동하기

이벤트 핸들러 안에서 조건에 따라 이동해야 할 때는 `useNavigate`를 사용합니다. 이 프로젝트는 모든 이동을 `useNavigate`로 처리합니다.

```jsx
// src/components/DiaryList.jsx
const navigate = useNavigate();

<Button text={"새 일기 쓰기"} onClick={() => navigate("/new")} />
```

```jsx
// src/components/DiaryItem.jsx - 동적 경로
<div className="info_section" onClick={() => navigate(`/diary/${id}`)}>...</div>
<Button text={"수정하기"} onClick={() => navigate(`/edit/${id}`)} />
```

#### 뒤로 가기: `navigate(-1)`

```jsx
// src/pages/NewPage.jsx
<Button text={"< 뒤로 가기"} onClick={() => navigate(-1)} />
```

숫자를 넘기면 브라우저 히스토리에서 그만큼 이동합니다. `-1`은 뒤로, `1`은 앞으로입니다.

> 프로젝트 코드에는 `navigate(-1, { replace: true })`처럼 옵션을 함께 넘긴 곳이 있는데, **숫자로 이동할 때는 `replace` 옵션이 적용되지 않습니다.** `navigate(-1)`만 써도 동일합니다.

#### replace 옵션: 뒤로 가기 방지

```jsx
// src/components/DiaryEditor.jsx - 저장 후 홈으로
const onSubmit = () => {
  if (window.confirm("작성한 일기를 저장하시겠습니까?")) {
    onSubmitDiary(inputDiary);
    navigate("/", { replace: true });
  }
};
```

`replace: true`는 히스토리에 새 기록을 **추가하지 않고 현재 기록을 교체**합니다. 저장 후 뒤로 가기를 눌렀을 때 **작성 페이지로 다시 돌아가지 않게** 할 때 사용합니다.

```
replace 없이: [홈] → [새 일기] → [홈]   ← 뒤로 가기 시 [새 일기]로 돌아감
replace 사용: [홈] → [홈](새 일기 자리를 교체)  ← 뒤로 가기 시 이전 페이지로
```

### 4-3. Navigate 컴포넌트 - 렌더링 중 리다이렉트

```jsx
// src/pages/EditPage.jsx
import { Navigate } from "react-router-dom";

if (!diary) {
  return <Navigate to="/" replace />;
}
```

`useNavigate`는 **이벤트 핸들러나 Effect 안에서** 호출하는 함수이고, `<Navigate />`는 **렌더링 결과로 반환**하면 이동시키는 컴포넌트입니다. 존재하지 않는 일기에 접근했을 때처럼 "이 화면을 보여주면 안 되는 경우"에 유용합니다.

---

## 5. URL Parameter: useParams

`/diary/:id`처럼 **콜론(`:`)으로 시작하는 부분**은 변수처럼 동작합니다.

```jsx
// src/pages/DiaryDetailPage.jsx
import { useParams } from "react-router-dom";

const DiaryDetailPage = () => {
  const params = useParams();
  // URL이 /diary/3 이면 params = { id: "3" }

  const [diary] = useDiaryState(params.id);
  usePageTitle(`${params.id}번 일기`);
  // ...
};
```

```jsx
// src/pages/EditPage.jsx - 구조 분해로 바로 꺼내기
const { id } = useParams();
```

> **params 값은 항상 문자열**입니다. 숫자 id와 비교할 때는 `String(diary.id) === String(id)` 또는 `Number(id)`로 변환하세요.

---

## 6. Query String: useSearchParams

`/?q=202612`처럼 `?` 뒤에 붙는 값은 **쿼리 스트링**이라고 하며, `useSearchParams`로 읽고 씁니다. 주로 검색어, 필터, 정렬 같은 **선택적인 값**에 사용합니다.

이 프로젝트는 **일기를 삭제한 후 홈으로 돌아갈 때, 그 일기가 있던 달을 그대로 보여주기** 위해 쿼리 스트링을 활용합니다.

```jsx
// src/pages/EditPage.jsx - 삭제 후 해당 월로 돌아가기
const backToHomeUrl = `/?q=${DateUtils.toDateString_YYYYMM(diary?.createdDate)}`;
// 예: "/?q=202611"

const onClickDeleteButton = () => {
  if (window.confirm("정말로 삭제하시겠습니까?")) {
    onDeleteDiary(diary.id);
    navigate(backToHomeUrl, { replace: true });
  }
};
```

```jsx
// src/pages/HomePage.jsx - 쿼리 스트링으로 초기 월 결정
const [searchParams] = useSearchParams();

const [pivotDate, dispatchPivotDate] = useReducer(
  reducer,
  DateUtils.parseYYYYMM(searchParams.get("q")) ?? new Date(),
);
```

```js
// src/utils/dateUtils.js - "202611" → 2026년 11월 1일 Date 객체
static parseYYYYMM(dateString) {
  const match = /^(\d{4})(0[1-9]|1[0-2])$/.exec(dateString ?? "");
  if (!match) return null;   // 형식이 잘못되면 null → 오늘 날짜 사용
  const [, y, m] = match;
  return new Date(Number(y), Number(m) - 1, 1);
}
```

외부에서 들어온 값(URL)은 **신뢰하지 않고 정규식으로 검증**한 뒤 사용하는 점이 좋은 습관입니다.

### URL Parameter vs Query String

| | URL Parameter | Query String |
|---|---|---|
| 형태 | `/diary/3` | `/?q=202612&sort=latest` |
| Hook | `useParams` | `useSearchParams` |
| 용도 | 리소스 식별 (필수) | 검색, 필터, 정렬 (선택) |

---

## 7. 404 페이지

```jsx
// src/pages/NotFound.jsx
const NotFound = () => {
  return <div>잘못된 페이지입니다.</div>;
};

// App.jsx - 와일드카드 Route
<Route path="*" element={<NotFound />} />
```

React Router v6 이상은 Route를 **선언 순서가 아니라 경로의 구체성(얼마나 정확히 맞는지)** 으로 고르기 때문에, `path="*"`를 어디에 두어도 다른 경로를 가로채지 않습니다. 다만 읽기 쉽도록 마지막에 두는 것이 관례입니다.

---

## 8. 배포 시 주의: 새로고침하면 404?

SPA는 실제 서버에 `/diary/3`이라는 파일이 없습니다. 브라우저에서 `/diary/3`을 직접 입력하거나 새로고침하면 서버가 404를 반환할 수 있습니다. 그래서 배포 시 **모든 경로를 `index.html`로 돌려주도록(rewrite)** 설정해야 합니다.

```json
// vercel.json 예시
{
  "rewrites": [{ "source": "/(.*)", "destination": "/" }]
}
```

호스팅 서비스마다 설정 방법이 다르므로(Vercel의 `rewrites`, Netlify의 `_redirects`, Nginx의 `try_files` 등), 배포 후에는 **하위 경로에서 새로고침이 되는지** 꼭 확인해 보세요.

---

## 정리

- `BrowserRouter`로 앱을 감싸야 라우터 기능을 쓸 수 있다.
- `Routes` + `Route path element`로 URL과 페이지를 연결하고, `path="*"`로 404를 처리한다.
- 이동: `<Link to>` (링크), `navigate(path)` (코드), `<Navigate to />` (렌더링 중 리다이렉트).
- `navigate(-1)`로 뒤로 가기, `{ replace: true }`로 히스토리 교체.
- `useParams`로 `/:id`를, `useSearchParams`로 `?q=`를 읽는다. 값은 항상 **문자열**.

다음 글에서는 새로고침해도 일기가 사라지지 않도록 **localStorage**에 데이터를 저장하는 방법을 알아봅니다.

---

| 이전 글 | 목차 | 다음 글 |
|:---|:---:|---:|
| [← 11. Context API](./11-context.md) | [전체 목차](../README.md) | [13. localStorage로 데이터 저장하기 →](./13-localstorage.md) |
