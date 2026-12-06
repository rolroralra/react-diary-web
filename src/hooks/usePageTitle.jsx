import React, { useEffect } from "react";
import { useMount } from "react-use";

const usePageTitle = (title) => {
  useMount(() => {
    const $title = document.querySelector("title");
    if ($title) {
      $title.innerText = title;
    }
  });
};

export default usePageTitle;
