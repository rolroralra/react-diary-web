import "./DiaryItem.css";

import React from "react";
import EmotionUtils from "../utils/emotionUtils.js";
import DateUtils from "../utils/dateUtils.js";
import Button from "./Button.jsx";
import { useNavigate } from "react-router-dom";

const DiaryItem = ({ id, emotionId, content, createdDate, updatedDate }) => {
  const navigate = useNavigate();

  return (
    <div className="DiaryItem">
      <div
        className={`img_section img_section_${emotionId}`}
        onClick={() => navigate(`/diary/${id}`)}
      >
        <img
          src={EmotionUtils.getEmotionImageById(emotionId)}
          alt={`emotion-${emotionId}`}
        />
      </div>
      <div className="info_section" onClick={() => navigate(`/diary/${id}`)}>
        <div className="created_date">
          {DateUtils.toLocaleDateString(createdDate)}
        </div>
        <div className="content">{content}</div>
      </div>
      <div className="btn_section">
        <Button text={"수정하기"} onClick={() => navigate(`/edit/${id}`)} />
      </div>
    </div>
  );
};

export default DiaryItem;
