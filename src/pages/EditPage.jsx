import React, { useContext } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import Button from "../components/Button.jsx";
import Header from "../components/Header.jsx";
import ButtonType from "../constants/ButtonType.js";
import { DispatchContext } from "../App.jsx";
import DateUtils from "../utils/dateUtils.js";
import DiaryEditor from "../components/DiaryEditor.jsx";
import useDiaryState from "../hooks/useDiaryState.jsx";
import usePageTitle from "../hooks/usePageTitle.jsx";

const EditPage = () => {
  const { id } = useParams();
  const { onUpdateDiary, onDeleteDiary } = useContext(DispatchContext);
  const [diary] = useDiaryState(id);

  const navigate = useNavigate();

  usePageTitle(`${id}번 일기 수정하기`);

  if (!diary) {
    // 삭제 직후 리렌더에서는 diary가 없는 게 정상이므로 alert 없이 종료
    alert("존재하지 않는 일기입니다.");
    return <Navigate to="/" replace />;
  }

  const backToHomeUrl = `/?q=${DateUtils.toDateString_YYYYMM(diary?.createdDate)}`;

  const onClickDeleteButton = () => {
    if (window.confirm("정말로 삭제하시겠습니까?")) {
      onDeleteDiary(diary.id);
      navigate(backToHomeUrl, { replace: true });
    }
  };

  return (
    <div>
      <section className={"header_section"}>
        <Header
          title={"일기 수정하기"}
          leftChild={
            <Button
              text={"< 뒤로 가기"}
              onClick={() => {
                navigate(-1, { replace: true });
              }}
            />
          }
          rightChild={
            <Button
              text={"삭제하기"}
              type={ButtonType.NEGATIVE}
              onClick={onClickDeleteButton}
            />
          }
        />
      </section>
      <DiaryEditor
        diary={diary}
        onSubmitDiary={(diary) => onUpdateDiary(diary.id, diary)}
      />
    </div>
  );
};

export default EditPage;
