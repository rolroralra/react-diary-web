import "./DiaryList.css";

import React, { useContext, useMemo, useState } from "react";
import DiaryItem from "./DiaryItem.jsx";
import Button from "./Button.jsx";
import ButtonType from "../constants/ButtonType.js";
import { useNavigate } from "react-router-dom";

class DiarySortType {
  static LATEST = "latest";
  static OLDEST = "oldest";

  static compareByLatest(a, b) {
    return Number(b.createdDate) - Number(a.createdDate);
  }

  static compareByOldest(a, b) {
    return Number(a.createdDate) - Number(b.createdDate);
  }
}

const DiaryList = ({ diaryList }) => {
  const navigate = useNavigate();
  const [sortType, setSortType] = useState(DiarySortType.LATEST);

  const sortedDiaryList = useMemo(() => {
    const sortedList = [...diaryList];
    switch (sortType) {
      case DiarySortType.LATEST:
        return sortedList.toSorted(DiarySortType.compareByLatest);
      case DiarySortType.OLDEST:
        return sortedList.toSorted(DiarySortType.compareByOldest);
      default:
        return sortedList;
    }
  }, [diaryList, sortType]);

  const onChangeSelectBox = (e) => {
    setSortType(e.target.value);
  };

  return (
    <div className={"DiaryList"}>
      <div className="menu_bar">
        <select value={sortType} onChange={onChangeSelectBox}>
          <option value={DiarySortType.LATEST}>최신순</option>
          <option value={DiarySortType.OLDEST}>오래된 순</option>
        </select>
        <Button
          text={"새 일기 쓰기"}
          type={ButtonType.POSITIVE}
          onClick={() => navigate("/new")}
        ></Button>
      </div>
      <div className="list_wrapper">
        {sortedDiaryList.map((diary) => (
          <DiaryItem key={diary.id} {...diary} />
        ))}
      </div>
    </div>
  );
};

export default DiaryList;
