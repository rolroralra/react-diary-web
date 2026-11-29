import "./Emotions.css";

import React from "react";
import EmotionUtils from "../utils/emotionUtils.js";
import Emotion from "./Emotion.jsx";

const Emotions = () => {
  return (
    <div className={"Emotions"}>
      {EmotionUtils.getAllEmotions().map((emotion) => (
        <Emotion key={emotion.id} emotion={emotion} />
      ))}
    </div>
  );
};

export default Emotions;
