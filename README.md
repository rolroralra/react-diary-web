# 감정 일기장 (diary-web)

오늘의 감정과 일기를 기록하는 React 웹 앱입니다.
[한입 크기로 잘라먹는 리액트 강의 원본 레포지토리(winterlood/onebite-react-v2)](https://github.com/winterlood/onebite-react-v2)를 기반으로 직접 구현하면서, 일부 구조를 리팩토링하고 기능을 확장했습니다.

## 기술 스택

| 구분 | 사용 기술 |
|---|---|
| UI | React 19 |
| 빌드 도구 | Vite |
| 라우팅 | React Router (`react-router-dom`) |
| 유틸 훅 | react-use (`useMount`) |
| 데이터 저장 | Web Storage (localStorage) |
| 코드 품질 | ESLint (`eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`) |

## 주요 기능

- 월별 일기 목록 조회 (이전 달 / 다음 달 이동)
- 최신순 / 오래된 순 정렬
- 일기 작성 (날짜, 5단계 감정, 내용)
- 일기 상세 보기, 수정, 삭제
- localStorage를 이용한 데이터 영구 저장
- 페이지별 브라우저 탭 제목, Open Graph 메타 태그

## 실행 방법

```bash
npm install       # 의존성 설치
npm run dev       # 개발 서버 실행 (http://localhost:5173)
npm run build     # 배포용 빌드 (dist/)
npm run preview   # 빌드 결과 미리보기
npm run lint      # ESLint 검사
```

## 프로젝트 구조

```
src/
├── main.jsx        # 진입점 (BrowserRouter)
├── App.jsx         # 전역 상태(useReducer), Context, 라우팅
├── pages/          # HomePage, NewPage, DiaryDetailPage, EditPage, NotFound
├── components/     # Button, Header, DiaryList, DiaryItem, DiaryEditor, DiaryViewer ...
├── hooks/          # usePageTitle, useDiaryState
├── constants/      # ActionType, ButtonType
└── utils/          # DateUtils, EmotionUtils, ArrayUtils
```

---

## 기술 블로그: 감정 일기장으로 배우는 React 입문

React를 처음 배우는 분들을 위해, 이 프로젝트의 코드와 커밋 내역, 강의 원본 코드를 바탕으로 핵심 개념을 주제별로 정리했습니다. 순서대로 읽는 것을 권장합니다.

### Part 1. 시작하기

| # | 제목 | 핵심 키워드 |
|:---:|---|---|
| 01 | [React App 생성과 프로젝트 설정 (Vite)](./docs/01-react-app-setup.md) | Vite, 프로젝트 구조, `createRoot`, `public` vs `assets`, ESLint |
| 02 | [React 컴포넌트와 JSX](./docs/02-component-jsx.md) | 컴포넌트, JSX 규칙, Fragment, 조건부 렌더링, `map`과 `key`, CSS |

### Part 2. React의 기본 요소

| # | 제목 | 핵심 키워드 |
|:---:|---|---|
| 03 | [Props - 컴포넌트에 데이터 전달하기](./docs/03-props.md) | 구조 분해, 기본값(React 19), spread, `children`, 슬롯 패턴, 함수 props |
| 04 | [이벤트 처리 (Event Handling)](./docs/04-event-handling.md) | `onClick`, `onChange`, SyntheticEvent, `window.confirm`, 키보드 이벤트 |
| 05 | [State와 useState - 변하는 값 다루기](./docs/05-state.md) | `useState`, 리렌더링, 불변성, 함수형 업데이트, 제어 컴포넌트, State 끌어올리기 |
| 06 | [useRef - 리렌더링 없이 값 기억하기 & DOM 접근](./docs/06-useref.md) | `useRef`, id 생성기, DOM 포커스, ref as prop |

### Part 3. Hooks 심화

| # | 제목 | 핵심 키워드 |
|:---:|---|---|
| 07 | [React Hooks와 커스텀 훅](./docs/07-react-hooks.md) | Hook 규칙, 커스텀 훅, `usePageTitle`, `useDiaryState`, react-use |
| 08 | [컴포넌트 라이프사이클과 useEffect](./docs/08-lifecycle-useeffect.md) | Mount/Update/Unmount, 의존성 배열, clean-up, `useMount`, 사이드 이펙트 |
| 09 | [useReducer - 상태 변경 로직 분리하기](./docs/09-usereducer.md) | reducer, dispatch, action, CRUD, ActionType 상수 |
| 10 | [최적화: useMemo, React.memo, useCallback](./docs/10-optimization.md) | 메모이제이션, 얕은 비교, `toSorted`, React Compiler |

### Part 4. 앱 구조 완성하기

| # | 제목 | 핵심 키워드 |
|:---:|---|---|
| 11 | [Context API - StateContext / DispatchContext](./docs/11-context.md) | Props Drilling, `createContext`, `useContext`, State/Dispatch 분리 |
| 12 | [React Router - BrowserRouter, Routes/Route, useNavigate](./docs/12-react-router.md) | SPA, `Routes`/`Route`, `useNavigate`, `useParams`, `useSearchParams`, `Navigate` |
| 13 | [localStorage로 데이터 저장하기](./docs/13-localstorage.md) | Web Storage, `JSON.stringify`/`parse`, 데이터 로드, 검증 |
| 14 | [감정 일기장 프로젝트 회고 - 전체 구조와 개선 포인트](./docs/14-project-retrospective.md) | 아키텍처, 데이터 흐름, 커밋 히스토리, 강의 비교, 개선점, 배포 |

### 강의 원본 섹션과의 대응

| 강의 원본 | 내용 | 블로그 글 |
|---|---|---|
| [section04](https://github.com/winterlood/onebite-react-v2/tree/main/section04) | React 앱 생성 | 01 |
| [section05](https://github.com/winterlood/onebite-react-v2/tree/main/section05) | 컴포넌트, JSX, Props, 이벤트, State, useRef, Hooks | 02 ~ 07 |
| [section06](https://github.com/winterlood/onebite-react-v2/tree/main/section06) | 카운터 앱 (State 끌어올리기) | 05 |
| [section07](https://github.com/winterlood/onebite-react-v2/tree/main/section07) | 라이프사이클, useEffect | 08 |
| [section08](https://github.com/winterlood/onebite-react-v2/tree/main/section08) | Todo 앱 | 04, 06 |
| [section09](https://github.com/winterlood/onebite-react-v2/tree/main/section09) | useReducer | 09 |
| [section10](https://github.com/winterlood/onebite-react-v2/tree/main/section10) | 최적화 (useMemo, React.memo, useCallback) | 10 |
| [section11](https://github.com/winterlood/onebite-react-v2/tree/main/section11) | Context | 11 |
| [section12](https://github.com/winterlood/onebite-react-v2/tree/main/section12) | 감정 일기장 (Router, localStorage) | 12 ~ 14 |
