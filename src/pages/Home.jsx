import React, { useContext, useMemo, useReducer, useState } from "react";
import Header from "../components/Header.jsx";
import Button from "../components/Button.jsx";
import DiaryList from "../components/DiaryList.jsx";
import {
  addMonth,
  compareDate_YYYY_MM,
  toLocalDateString_YYYY_MM,
} from "../utils/dateUtils.js";
import { StateContext } from "../App.jsx";

const reducer = (state, action) => {
  if (Math.abs(action?.data) !== 1) {
    return state;
  }

  return addMonth(state, action.data);
};

const Home = () => {
  const diaryList = useContext(StateContext);
  const [pivotDate, dispatchPivotDate] = useReducer(reducer, new Date());

  const monthlyDiaryList = useMemo(() => {
    return diaryList.filter((diary) =>
      compareDate_YYYY_MM(diary.createdDate, pivotDate),
    );
  }, [pivotDate, diaryList]);

  const onIncreaseMonth = () => {
    dispatchPivotDate({ data: 1 });
  };

  const onDecreaseMonth = () => {
    dispatchPivotDate({ data: -1 });
  };

  return (
    <div>
      <Header
        title={toLocalDateString_YYYY_MM(pivotDate)}
        leftChild={<Button text={"<"} onClick={onDecreaseMonth} />}
        rightChild={<Button text={">"} onClick={onIncreaseMonth} />}
      />

      <DiaryList diaryList={monthlyDiaryList} />
    </div>
  );
};

export default Home;
