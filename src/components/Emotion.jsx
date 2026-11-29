import "./Emotion.css";
import React from "react";

const Emotion = ({ emotion }) => {
  return (
    <div className={"Emotion"}>
      <div className={"emotion_img"}>
        <img src={emotion.img} alt={`emition-${emotion.id}`} />
      </div>
      <div className={"emotion_name"}>{emotion.name}</div>
    </div>
  );
};

export default Emotion;
