import "./DiaryList.css";

import React, { useContext } from "react";
import DiaryItem from "./DiaryItem.jsx";
import { StateContext } from "../App.jsx";
import Button from "./Button.jsx";
import ButtonType from "../constants/ButtonType.js";

const DiaryList = () => {
  const diaryList = useContext(StateContext);
  return (
    <div className={"DiaryList"}>
      <div className="menu_bar">
        <select>
          <option value={"latest"}>최신순</option>
          <option value={"oldest"}>오래된 순</option>
        </select>
        <Button text={"새 일기 쓰기"} type={ButtonType.POSITIVE}></Button>
      </div>
      <div className="list_wrapper">
        {diaryList.map((diary) => (
          <DiaryItem key={diary.id} {...diary} />
        ))}
      </div>
    </div>
  );
};

export default DiaryList;
