import "./DiaryViewer.css";

import React from "react";
import Content from "./Content.jsx";
import Emotion from "./Emotion.jsx";
import EmotionUtils from "../utils/emotionUtils.js";
import DiaryTextArea from "./DiaryTextArea.jsx";

const DiaryViewer = ({ diary }) => {
  console.log("DiaryViewer diary:", diary);
  return (
    <div className={"DiaryViewer"}>
      <Content
        title={"오늘의 감정"}
        child={
          <Emotion
            emotion={EmotionUtils.getEmotionById(diary.emotionId)}
            isSelected={true}
          />
        }
      />

      <Content
        title={"오늘의 일기"}
        child={<DiaryTextArea text={diary.content} />}
      />
    </div>
  );
};

export default DiaryViewer;
