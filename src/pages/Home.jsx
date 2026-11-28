import React from "react";
import { useSearchParams } from "react-router-dom";

const Home = () => {
  const [params, setParams] = useSearchParams();

  console.log(params);
  return (
    <>
      <div>{params.get("value")} Home</div>
      <button
        onClick={() => setParams({ value: params.get("value"), lang: "ko" })}
      >
        test
      </button>
    </>
  );
};

export default Home;
