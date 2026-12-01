import React from "react";
import Header from "../components/Header.jsx";
import Button from "../components/Button.jsx";
import Content from "../components/Content.jsx";
import CalendarInput from "../components/CalendarInput.jsx";
import Emotions from "../components/Emotions.jsx";
import Editor from "../components/Editor.jsx";
import { useNavigate } from "react-router-dom";

const New = () => {
  const navigate = useNavigate();
  return (
    <div>
      <Header
        title={"새 일기 쓰기"}
        leftChild={
          <Button text={"< 뒤로 가기"} onClick={() => navigate("/")} />
        }
      />

      <Content title={"오늘의 날짜"} child={<CalendarInput />} />
      <Content title={"오늘의 감정"} child={<Emotions />} />
      <Content title={"오늘의 일기"} child={<Editor />} />
    </div>
  );
};

export default New;
