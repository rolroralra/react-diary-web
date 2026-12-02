import "./DiaryEditor.css";

import React, { useState } from "react";
import Content from "./Content.jsx";
import CalendarInput from "./CalendarInput.jsx";
import Emotions from "./Emotions.jsx";
import DiaryTextArea from "./DiaryTextArea.jsx";
import Button from "./Button.jsx";
import ButtonType from "../constants/ButtonType.js";
import { useNavigate } from "react-router-dom";

const DiaryEditor = ({ diary = {}, onSubmitDiary }) => {
  const [inputDiary, setInputDiary] = useState(diary);
  const navigate = useNavigate();

  const onSubmit = () => {
    if (window.confirm("작성한 일기를 저장하시겠습니까?")) {
      onSubmitDiary(inputDiary);
      navigate("/", { replace: true });
    }
  };

  return (
    <div className={"DiaryEditor"}>
      <section className={"diary_editor_date_section"}>
        <Content
          title={"오늘의 날짜"}
          child={
            <CalendarInput
              inputDate={inputDiary?.createdDate}
              onChangeDiaryCreatedDate={(createdDate) =>
                setInputDiary((prevDiary) => ({
                  ...prevDiary,
                  createdDate: createdDate,
                }))
              }
            />
          }
        />
      </section>
      <section className={"diary_editor_emotion_section"}>
        <Content
          title={"오늘의 감정"}
          child={
            <Emotions
              emotionId={inputDiary?.emotionId}
              onChangeDiaryEmotionId={(emotionId) =>
                setInputDiary((prevDiary) => ({
                  ...prevDiary,
                  emotionId: emotionId,
                }))
              }
            />
          }
        />
      </section>
      <section className={"diary_editor_content_section"}>
        <Content
          title={"오늘의 일기"}
          child={
            <DiaryTextArea
              text={inputDiary?.content}
              onChangeDiaryContent={(content) =>
                setInputDiary((prevDiary) => ({
                  ...prevDiary,
                  content: content,
                }))
              }
            />
          }
        />
      </section>
      <section className={"diary_editor_button_section"}>
        <Button
          text={"< 뒤로가기"}
          onClick={() => navigate(-1, { replace: true })}
        />
        <Button
          text={"작성 완료"}
          type={ButtonType.POSITIVE}
          onClick={onSubmit}
        />
      </section>
    </div>
  );
};

export default DiaryEditor;
