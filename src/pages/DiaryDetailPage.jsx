import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import Header from "../components/Header.jsx";
import Button from "../components/Button.jsx";
import useDiaryState from "../hooks/useDiaryState.jsx";
import DateUtils from "../utils/dateUtils.js";
import DiaryViewer from "../components/DiaryViewer.jsx";
import usePageTitle from "../hooks/usePageTitle.jsx";

const DiaryDetailPage = () => {
  const params = useParams();

  const [diary] = useDiaryState(params.id);

  const navigate = useNavigate();

  usePageTitle(`${params.id}번 일기`)

  return (
    <div>
      <section>
        <Header
          title={`${DateUtils.toDateString_YYYY_MM_DD(diary?.createdDate)} 기록`}
          leftChild={
            <Button
              text={"< 뒤로 가기"}
              onClick={() => navigate(-1, { replace: true })}
            />
          }
          rightChild={
            <Button
              text={"수정하기"}
              onClick={() => navigate(`/edit/${params.id}`)}
            />
          }
        />
      </section>
      <section>
        <DiaryViewer diary={diary} />
      </section>
    </div>
  );
};

export default DiaryDetailPage;
