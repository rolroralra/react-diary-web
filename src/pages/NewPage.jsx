import React, { useContext } from "react";
import Header from "../components/Header.jsx";
import Button from "../components/Button.jsx";
import { useNavigate } from "react-router-dom";
import DiaryEditor from "../components/DiaryEditor.jsx";
import { DispatchContext } from "../App.jsx";
import usePageTitle from "../hooks/usePageTitle.jsx";

const NewPage = () => {
  const navigate = useNavigate();

  usePageTitle("새 일기 쓰기");

  const { onCreateDiary } = useContext(DispatchContext);
  return (
    <div>
      <Header
        title={"새 일기 쓰기"}
        leftChild={
          <Button
            text={"< 뒤로 가기"}
            onClick={() => navigate(-1, { replace: true })}
          />
        }
      />

      <DiaryEditor onSubmitDiary={onCreateDiary} />
    </div>
  );
};

export default NewPage;
