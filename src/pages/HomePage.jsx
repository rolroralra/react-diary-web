import React, { useContext, useMemo, useReducer } from "react";
import Header from "../components/Header.jsx";
import Button from "../components/Button.jsx";
import DiaryList from "../components/DiaryList.jsx";
import DateUtils from "../utils/dateUtils.js";
import { StateContext } from "../App.jsx";
import { useSearchParams } from "react-router-dom";
import usePageTitle from "../hooks/usePageTitle.jsx";

const reducer = (state, action) => {
  if (Math.abs(action?.data) !== 1) {
    return state;
  }

  return DateUtils.addMonth(state, action.data);
};

const HomePage = () => {
  const [searchParams] = useSearchParams();
  const diaryList = useContext(StateContext);
  const [pivotDate, dispatchPivotDate] = useReducer(
    reducer,
    DateUtils.parseYYYYMM(searchParams.get("q")) ?? new Date(),
  );

  usePageTitle("감정 일기장")

  const monthlyDiaryList = useMemo(() => {
    return diaryList.filter((diary) =>
      DateUtils.compareDate_YYYY_MM(diary.createdDate, pivotDate),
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
        title={DateUtils.toLocalDateString_YYYY_MM(pivotDate)}
        leftChild={<Button text={"<"} onClick={onDecreaseMonth} />}
        rightChild={<Button text={">"} onClick={onIncreaseMonth} />}
      />

      <DiaryList diaryList={monthlyDiaryList} />
    </div>
  );
};

export default HomePage;
