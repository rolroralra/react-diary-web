import "./Emotions.css";

import React, { useState } from "react";
import EmotionUtils from "../utils/emotionUtils.js";
import Emotion from "./Emotion.jsx";

const Emotions = ({ emotionId, onChangeDiaryEmotionId }) => {
  const [selectedEmotionId, setSelectedEmotionId] = useState(emotionId ?? null);

  const onClick = (emotionId) => {
    setSelectedEmotionId(emotionId);
    onChangeDiaryEmotionId(emotionId);
  };

  return (
    <div className={"Emotions"}>
      {EmotionUtils.getAllEmotions().map((emotion) => (
        <Emotion
          key={emotion.id}
          emotion={emotion}
          isSelected={emotion.id === selectedEmotionId}
          onClick={() => onClick(emotion.id)}
        />
      ))}
    </div>
  );
};

export default Emotions;
