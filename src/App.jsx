import "./App.css";
import { Routes, Route, Link, useNavigate } from "react-router-dom";
import Home from "./pages/Home.jsx";
import Diary from "./pages/Diary.jsx";
import New from "./pages/New.jsx";
import NotFound from "./pages/NotFound.jsx";

import { getEmotionImage } from "./utils/get-emotion-image.js";

function App() {
  const nav = useNavigate();

  const onClickNewPageButton = () => {
    void nav("/new");
  };

  return (
    <>
      {/*<div>*/}
      {/*  <img src="/emotion1.png" alt="" />*/}
      {/*  <img src="/emotion2.png" alt="" />*/}
      {/*  <img src="/emotion3.png" alt="" />*/}
      {/*  <img src="/emotion4.png" alt="" />*/}
      {/*  <img src="/emotion5.png" alt="" />*/}
      {/*</div>*/}

      <div>
        <img src={getEmotionImage(1)} alt="" />
        <img src={getEmotionImage(2)} alt="" />
        <img src={getEmotionImage(3)} alt="" />
        <img src={getEmotionImage(4)} alt="" />
        <img src={getEmotionImage(5)} alt="" />
      </div>
      <div>
        <Link to={"/"}>Home</Link>
        <Link to={"/diary"}>Diary</Link>
        <Link to={"/new"}>New</Link>
      </div>
      <button onClick={onClickNewPageButton}>New 페이지로 이동</button>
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
