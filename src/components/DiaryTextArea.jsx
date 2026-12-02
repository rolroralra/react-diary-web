import "./DiaryTextArea.css";

import React, { useState } from "react";

const DiaryTextArea = ({ text = "", onChangeDiaryContent }) => {
  const [currentText, setcurrentText] = useState(text);
  const onChangeTextArea = (e) => {
    setcurrentText(e.target.value);
    onChangeDiaryContent(e.target.value);
  };

  return (
    <div className={"Editor"}>
      <textarea
        placeholder={"오늘은 어땟나요?"}
        value={currentText}
        onChange={onChangeTextArea}
      />
    </div>
  );
};

export default DiaryTextArea;
