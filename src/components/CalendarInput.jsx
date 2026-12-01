import "./CalendarInput.css";
import React, { useState } from "react";
import DateUtils from "../utils/dateUtils.js";

const CalendarInput = ({ inputDate, onChangeDiaryCreatedDate }) => {
  const [date, setDate] = useState(inputDate ?? Date.now);

  const onChangeCalendarInput = (e) => {
    const newDate = new Date(e.target.value).getTime();
    setDate(newDate);
    onChangeDiaryCreatedDate(newDate);
  };

  return (
    <div className={"CalendarInput"}>
      <input
        type="date"
        value={DateUtils.toDateString(date)}
        onChange={onChangeCalendarInput}
      />
    </div>
  );
};

export default CalendarInput;
