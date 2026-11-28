import React from "react";
import Header from "../components/Header.jsx";
import Button from "../components/Button.jsx";
import DiaryList from "../components/DiaryList.jsx";
import { toLocalDateString_YYYY_MM } from "../utils/dateUtils.js";

const Home = () => {
  return (
    <div>
      <Header
        title={toLocalDateString_YYYY_MM(new Date("2026-10-01").getTime())}
        leftChild={<Button text={"<"} onClick={() => {}} />}
        rightChild={<Button text={">"} onClick={() => {}} />}
      />

      <DiaryList />
    </div>
  );
};

export default Home;
