import React, { useContext, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import Button from "../components/Button.jsx";
import Header from "../components/Header.jsx";
import ButtonType from "../constants/ButtonType.js";
import Content from "../components/Content.jsx";
import CalendarInput from "../components/CalendarInput.jsx";
import Emotions from "../components/Emotions.jsx";
import Editor from "../components/Editor.jsx";
import { DispatchContext, StateContext } from "../App.jsx";
import DateUtils from "../utils/dateUtils.js";

const Edit = () => {
  const { id } = useParams();
  const data = useContext(StateContext);
  const { onUpdateDiary, onDeleteDiary } = useContext(DispatchContext);
  const [diary, setDiary] = useState(() =>
    data.find((d) => Number(d.id) === Number(id)),
  );

  const navigate = useNavigate();

  if (!diary) {
    // 삭제 직후 리렌더에서는 diary가 없는 게 정상이므로 alert 없이 종료
    alert("존재하지 않는 일기입니다.");
    return <Navigate to="/" replace />;
  }

  const backToHomeUrl = `/?q=${DateUtils.toDateString_YYYYMM(diary?.createdDate)}`;

  return (
    <div>
      <Header
        title={"일기 수정하기"}
        leftChild={
          <Button
            text={"< 뒤로 가기"}
            onClick={() => {
              navigate(backToHomeUrl);
            }}
          />
        }
        rightChild={
          <Button
            text={"삭제하기"}
            type={ButtonType.NEGATIVE}
            onClick={() => {
              onDeleteDiary(diary.id);
              navigate(backToHomeUrl, { replace: true });
            }}
          />
        }
      />

      <Content
        title={"오늘의 날짜"}
        child={
          <CalendarInput
            inputDate={diary?.createdDate}
            onChangeDiaryCreatedDate={(createdDate) =>
              onUpdateDiary(diary?.id, { createdDate: createdDate })
            }
          />
        }
      />
      <Content
        title={"오늘의 감정"}
        child={
          <Emotions
            emotionId={diary?.emotionId}
            onChangeDiaryEmotionId={(emotionId) =>
              onUpdateDiary(diary?.id, { emotionId: emotionId })
            }
          />
        }
      />
      <Content
        title={"오늘의 일기"}
        child={
          <Editor
            text={diary?.content}
            onChangeDiaryContent={(content) =>
              onUpdateDiary(diary?.id, { content: content })
            }
          />
        }
      />
    </div>
  );
};

export default Edit;
