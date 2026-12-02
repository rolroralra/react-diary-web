import { useContext, useState } from "react";
import { StateContext } from "../App.jsx";

const useDiaryState = (diaryId) => {
  const data = useContext(StateContext);

  return useState(data.find((diary) => String(diary.id) === String(diaryId)));
};

export default useDiaryState;
