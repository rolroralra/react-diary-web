import "./App.css";
import Home from "./pages/Home.jsx";
import Diary from "./pages/Diary.jsx";
import New from "./pages/New.jsx";
import NotFound from "./pages/NotFound.jsx";
import Edit from "./pages/Edit.jsx";
import { createContext, useMemo, useReducer, useRef } from "react";
import { Routes, Route } from "react-router-dom";
import { ActionType } from "./constants/ActionType.js";

const mockData = [
  {
    id: 1,
    emotionId: 1,
    content: "오늘의 일기 1번",
    createdDate: new Date("2026-10-01").getTime(),
    updatedDate: Date.now(),
  },
  {
    id: 2,
    emotionId: 2,
    content: "오늘의 일기 2번",
    createdDate: new Date("2026-11-01").getTime(),
    updatedDate: Date.now(),
  },
  {
    id: 3,
    emotionId: 3,
    content: "오늘의 일기 3번",
    createdDate: new Date("2026-11-21").getTime(),
    updatedDate: Date.now(),
  },
  {
    id: 4,
    emotionId: 4,
    content: "오늘의 일기 4번",
    createdDate: new Date("2026-10-11").getTime(),
    updatedDate: Date.now(),
  },
  {
    id: 5,
    emotionId: 5,
    content: "오늘의 일기 5번",
    createdDate: new Date("2026-10-05").getTime(),
    updatedDate: Date.now(),
  },
];

const mockMaxId = mockData.reduce(
  (accMax, curr) => Math.max(accMax, curr.id),
  0,
);

function reducer(state, action) {
  switch (action.type) {
    case ActionType.CREATE: {
      return [action.data, ...state];
    }
    case ActionType.UPDATE: {
      return state.map((it) => {
        return String(it.id) === String(action.data.id)
          ? { ...it, ...action.data }
          : it;
      });
    }
    case ActionType.DELETE: {
      return state.filter((it) => String(it.id) !== String(action.data.id));
    }
    default:
      return state;
  }
}

export const StateContext = createContext([]);
export const DispatchContext = createContext({});

function App() {
  const [data, dispatch] = useReducer(reducer, mockData);
  const idRef = useRef(mockMaxId + 1);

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
      data: {
        ...updateProps,
        id: id,
        updatedDate: Date.now(),
      },
    });
  };

  const onDeleteDiary = (id) => {
    dispatch({
      type: ActionType.DELETE,
      data: {
        id: id,
      },
    });
  };

  const memoizedDispatch = useMemo(() => {
    return {
      onCreateDiary,
      onUpdateDiary,
      onDeleteDiary,
    };
  }, []);

  return (
    <StateContext.Provider value={data}>
      <DispatchContext.Provider value={memoizedDispatch}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/diary/:id" element={<Diary />} />
          <Route path="/new" element={<New />} />
          <Route path="/edit/:id" element={<Edit />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </DispatchContext.Provider>
    </StateContext.Provider>
  );
}

export default App;
