import "./Emotion.css";
import React from "react";

const Emotion = ({ emotion, isSelected = false, onClick }) => {
  return (
    <div
      className={"Emotion"}
      style={{ backgroundColor: isSelected ? emotion.color : null }}
      onClick={onClick}
    >
      <div className={"emotion_img"}>
        <img src={emotion.img} alt={`emition-${emotion.id}`} />
      </div>
      <div
        className={"emotion_name"}
        style={{ color: isSelected ? "white" : null }}
      >
        {emotion.name}
      </div>
    </div>
  );
};

export default Emotion;
