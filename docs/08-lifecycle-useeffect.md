# 08. 컴포넌트 라이프사이클과 useEffect

> 컴포넌트도 사람처럼 **태어나고(Mount), 변하고(Update), 사라집니다(Unmount)**. 이 글에서는 컴포넌트의 생명주기를 이해하고, 각 시점에 원하는 코드를 실행하게 해주는 `useEffect`를 알아봅니다. 감정 일기장에서 앱 시작 시 localStorage 데이터를 불러오는 코드가 바로 여기에 해당합니다.

- 강의 원본 코드: [section07 (라이프사이클)](https://github.com/winterlood/onebite-react-v2/tree/main/section07)
- 관련 커밋: `22b5922 feat: implement local storage integration ...`, `6b91118 feat: add page title management ...`

---

## 1. 컴포넌트 라이프사이클

```
  ┌──────────┐        ┌──────────┐        ┌───────────┐
  │  Mount   │ ─────▶ │  Update  │ ─────▶ │  Unmount  │
  │ (탄생)    │        │ (변화)    │        │ (죽음)     │
  └──────────┘        └──────────┘        └───────────┘
  처음 화면에          state/props 변경     화면에서
  나타날 때            으로 리렌더링될 때     사라질 때
```

| 단계 | 언제? | 이 프로젝트에서의 예 |
|---|---|---|
| **Mount** | 컴포넌트가 처음 렌더링될 때 | 앱 시작 시 localStorage에서 일기 불러오기, 탭 제목 설정 |
| **Update** | 리렌더링될 때 | 월을 바꿀 때마다 목록 갱신 |
| **Unmount** | 화면에서 제거될 때 | 페이지 이동 시 이전 페이지 컴포넌트 제거, 타이머/구독 정리 |

---

## 2. useEffect 기본 문법

```jsx
import { useEffect } from "react";

useEffect(() => {
  // 실행할 코드 (사이드 이펙트)

  return () => {
    // 정리(clean-up) 코드 - 선택
  };
}, [의존성 배열]);
```

`useEffect`는 **렌더링이 끝나고 화면에 반영된 뒤** 실행됩니다. 두 번째 인자인 **의존성 배열(deps)** 에 따라 언제 실행될지가 결정됩니다.

### 의존성 배열에 따른 3가지 패턴

```jsx
// 1) Mount 시 한 번만 - 빈 배열
useEffect(() => {
  console.log("mount");
}, []);

// 2) 특정 값이 바뀔 때마다 (Mount 포함)
useEffect(() => {
  console.log(`count가 ${count}로 바뀜`);
}, [count]);

// 3) 매 렌더링마다 - 배열 생략 (거의 쓸 일 없음)
useEffect(() => {
  console.log("렌더링됨");
});
```

---

## 3. Mount: 앱 시작 시 데이터 불러오기

감정 일기장은 앱이 처음 켜질 때 localStorage에서 일기 목록을 불러옵니다. 이 작업은 **딱 한 번만** 필요하므로 Mount 시점에 실행합니다.

```jsx
// src/App.jsx
import { useMount } from "react-use";

function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [data, dispatch] = useReducer(reducer, []);
  const idRef = useRef(1);

  useMount(() => {
    const diaryDataJsonString = localStorage.getItem("diaryData");
    const diaryData = diaryDataJsonString
      ? JSON.parse(diaryDataJsonString)
      : mockData;

    if (!Array.isArray(diaryData)) {
      setIsLoading(false);
      return;
    }

    dispatch({ type: ActionType.INIT, data: diaryData });
    idRef.current = ArrayUtils.max(diaryData.map((it) => Number(it.id)), 0) + 1;
    setIsLoading(false);
  });

  if (isLoading) {
    return <div>Data Loading...</div>;
  }
  // ...
}
```

`useMount(fn)`은 `react-use`가 제공하는 훅으로, 아래 코드와 같은 의미입니다. 강의 원본은 이렇게 `useEffect`를 직접 사용합니다.

```jsx
// 강의 원본 section12/chapter18/src/App.jsx
useEffect(() => {
  const storedData = localStorage.getItem("diary");
  if (!storedData) {
    setIsLoading(false);
    return;
  }
  // ...
  dispatch({ type: "INIT", data: parsedData });
  setIsLoading(false);
}, []); // 빈 배열 = Mount 시 한 번
```

### 왜 isLoading이 필요할까?

1. **첫 렌더링**: `data`는 초기값 `[]`. 아직 Effect가 실행되지 않았습니다.
2. **Effect 실행**: localStorage를 읽어 `INIT` dispatch.
3. **두 번째 렌더링**: 실제 데이터가 채워짐.

만약 로딩 처리가 없다면, 1번 시점에 `/diary/3` 같은 상세 페이지가 먼저 렌더링되면서 "일기가 없다"고 판단해 버리는 버그가 생깁니다. 그래서 **데이터 준비가 끝날 때까지 페이지를 렌더링하지 않도록** `isLoading`으로 막아줍니다.

```
렌더링 1: isLoading=true  → "Data Loading..." 표시
          ↓ (Effect 실행: INIT, setIsLoading(false))
렌더링 2: isLoading=false → <Routes> 렌더링 (데이터 준비 완료)
```

---

## 4. Update: 값이 바뀔 때마다 실행

강의의 카운터 앱(section07)에서는 `count`가 바뀔 때마다 Effect를 실행하는 예제를 다룹니다.

```jsx
// 강의 section07 카운터 앱 형태
function App() {
  const [count, setCount] = useState(0);
  const [input, setInput] = useState("");

  useEffect(() => {
    console.log(`count: ${count} / input: ${input}`);
  }, [count, input]); // count 또는 input이 바뀔 때마다 실행
  // ...
}
```

### "Mount는 빼고 Update일 때만" 실행하고 싶다면?

`useEffect`는 기본적으로 Mount 때도 실행됩니다. Update 때만 실행하려면 **useRef로 마운트 여부를 기억**합니다.

```jsx
const isMount = useRef(false);

useEffect(() => {
  if (!isMount.current) {
    isMount.current = true;  // 첫 실행(Mount)은 표시만 하고 건너뛴다
    return;
  }
  console.log("update!");
}); // 의존성 배열 생략 = 매 렌더링 후 실행
```

### usePageTitle을 다시 보자

```jsx
// 이 프로젝트 - Mount 시 한 번만
const usePageTitle = (title) => {
  useMount(() => {
    document.querySelector("title").innerText = title;
  });
};

// 강의 원본 - title이 바뀔 때마다
const usePageTitle = (title) => {
  useEffect(() => {
    const $title = document.getElementsByTagName("title")[0];
    $title.innerText = title;
  }, [title]);
};
```

현재 프로젝트 방식은 `/diary/1`에서 `/diary/2`처럼 **같은 페이지 컴포넌트가 유지된 채 id만 바뀌면** 제목이 갱신되지 않습니다. Effect 안에서 사용하는 값(`title`)을 의존성 배열에 넣어주는 강의 방식이 더 정확합니다.

> **의존성 배열 규칙**: Effect 안에서 사용하는 **props, state, 그리고 그것으로 계산한 값은 모두 의존성 배열에 넣는다.** ESLint의 `react-hooks/exhaustive-deps` 규칙이 빠진 의존성을 알려줍니다.

---

## 5. Unmount: 정리(Clean-up) 함수

Effect에서 **함수를 반환**하면, 그 함수는 컴포넌트가 Unmount될 때(그리고 다음 Effect 실행 직전에) 호출됩니다.

```jsx
// 강의 section07 형태 - 홀수/짝수 표시 컴포넌트
const Even = () => {
  useEffect(() => {
    return () => {
      console.log("unmount"); // 화면에서 사라질 때 호출
    };
  }, []);

  return <div>짝수입니다</div>;
};

// 부모: count가 짝수일 때만 Even을 렌더링
{count % 2 === 0 ? <Even /> : null}
```

실무에서는 **타이머, 이벤트 리스너, 구독**을 정리할 때 꼭 필요합니다. 정리하지 않으면 컴포넌트가 사라진 뒤에도 계속 실행되어 **메모리 누수**가 생깁니다.

```jsx
useEffect(() => {
  const timer = setInterval(() => console.log("tick"), 1000);
  const onResize = () => console.log(window.innerWidth);
  window.addEventListener("resize", onResize);

  return () => {
    clearInterval(timer);                           // 타이머 정리
    window.removeEventListener("resize", onResize); // 리스너 정리
  };
}, []);
```

---

## 6. 렌더링 중에 사이드 이펙트를 하지 말자

**사이드 이펙트(부수 효과)** 란 렌더링(화면 계산) 외의 모든 작업을 말합니다. `alert`, `localStorage` 접근, 네트워크 요청, DOM 직접 조작, `document.title` 변경 등이 해당됩니다.

컴포넌트 함수 본문은 **같은 입력이면 같은 JSX를 반환하는 순수한 계산**이어야 합니다. React는 필요하면 렌더링을 여러 번 하거나(StrictMode), 중간에 취소할 수도 있기 때문입니다.

```jsx
// src/pages/EditPage.jsx - 현재 코드
if (!diary) {
  alert("존재하지 않는 일기입니다.");   // 렌더링 중 사이드 이펙트
  return <Navigate to="/" replace />;
}
```

위 코드는 대부분 잘 동작하지만, 렌더링이 반복되면 alert가 여러 번 뜰 수 있습니다. 사이드 이펙트는 **이벤트 핸들러** 또는 **useEffect** 안으로 옮기는 것이 원칙입니다.

```jsx
// 개선 아이디어
useEffect(() => {
  if (!diary) {
    alert("존재하지 않는 일기입니다.");
    navigate("/", { replace: true });
  }
}, [diary, navigate]);

if (!diary) return null;
```

---

## 7. useEffect가 필요 없는 경우

초보자가 흔히 하는 실수는 **계산으로 충분한 것을 Effect + State로 처리**하는 것입니다.

```jsx
// X 불필요한 Effect
const [monthlyList, setMonthlyList] = useState([]);
useEffect(() => {
  setMonthlyList(diaryList.filter(/* 이번 달 */));
}, [diaryList, pivotDate]);

// O 렌더링 중에 바로 계산 (무거우면 useMemo - 10편)
const monthlyList = diaryList.filter(/* 이번 달 */);
```

Effect는 **React 바깥 세계(브라우저 API, 서버, 외부 라이브러리)와 동기화**할 때 쓰는 도구라고 기억하세요.

---

## 정리

- 컴포넌트 생명주기: **Mount → Update → Unmount**.
- `useEffect(fn, deps)`는 렌더링 후 실행된다.
  - `[]` → Mount 1회, `[a, b]` → a/b 변경 시, 생략 → 매 렌더링.
- 반환 함수(clean-up)로 Unmount 시 타이머, 리스너를 정리한다.
- Effect 안에서 쓰는 값은 **의존성 배열에 모두** 넣는다.
- 사이드 이펙트는 렌더링 본문이 아니라 **Effect나 이벤트 핸들러**에서.
- `react-use`의 `useMount`는 `useEffect(fn, [])`의 축약이다.

다음 글에서는 일기 추가/수정/삭제처럼 **복잡한 상태 변경 로직을 컴포넌트 밖으로 분리**하는 `useReducer`를 알아봅니다.

---

| 이전 글 | 목차 | 다음 글 |
|:---|:---:|---:|
| [← 07. React Hooks와 커스텀 훅](./07-react-hooks.md) | [전체 목차](../README.md) | [09. useReducer →](./09-usereducer.md) |
