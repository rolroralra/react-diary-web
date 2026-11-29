import "./Content.css";
import React from "react";

const Content = ({ title, child }) => {
  return (
    <content className="Content">
      <div className="content_title">{title}</div>
      <div className="content_child">{child}</div>
    </content>
  );
};

export default Content;
