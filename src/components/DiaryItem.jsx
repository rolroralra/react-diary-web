import "./DiaryItem.css";

import React from "react";
import { getEmotionImage } from "../utils/get-emotion-image.js";
import { toLocaleDateString } from "../utils/dateUtils.js";
import Button from "./Button.jsx";

const DiaryItem = ({ id, emotionId, content, createdDate, updatedDate }) => {
  return (
    <div className="DiaryItem">
      <div className={`img_section img_section_${emotionId}`}>
        <img src={getEmotionImage(emotionId)} alt={`emotion-${emotionId}`} />
      </div>
      <div className="info_section">
        <div className="created_date">{toLocaleDateString(createdDate)}</div>
        <div className="content">{content}</div>
      </div>
      <div className="btn_section">
        <Button text={"수정하기"} />
      </div>
    </div>
  );
};

export default DiaryItem;
