import "./Button.css";
import React from "react";
import ButtonType from "../constants/ButtonType.js";

const Button = ({ text = "Button", type = ButtonType.DEFAULT, onClick }) => {
  return (
    <button className={`Button Button_${type}`} onClick={onClick}>
      {text}
    </button>
  );
};

export default Button;
