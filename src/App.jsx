import "./App.css";
import { Routes, Route, Link, useNavigate } from "react-router-dom";
import Home from "./pages/Home.jsx";
import Diary from "./pages/Diary.jsx";
import New from "./pages/New.jsx";
import NotFound from "./pages/NotFound.jsx";

import { getEmotionImage } from "./utils/get-emotion-image.js";
import Button from "./components/Button.jsx";
import ButtonType from "./constants/ButtonType.js";
import Header from "./components/Header.jsx";

function App() {
  const nav = useNavigate();

  const onClickNewPageButton = () => {
    void nav("/new");
  };

  return (
    <>
      <Header
        title={"Header"}
        leftChild={<Button text={"Left"} />}
        rightChild={<Button text={"Right"} />}
      />
      <Button
        text={"123"}
        onClick={() => {
          console.log(`${ButtonType.DEFAULT} Button Clicked`);
        }}
      />

      <Button
        text={"123"}
        type={ButtonType.POSITIVE}
        onClick={() => {
          console.log(`${ButtonType.POSITIVE} Button Clicked`);
        }}
      />

      <Button
        text={"123"}
        type={ButtonType.NEGATIVE}
        onClick={() => {
          console.log(`${ButtonType.NEGATIVE} Button Clicked`);
        }}
      />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/diary/:id" element={<Diary />} />
        <Route path="/new" element={<New />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

export default App;
