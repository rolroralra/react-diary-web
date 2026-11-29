import './CalendarInput.css';
import React, { useState } from "react";

const CalendarInput = () => {
  const [date, setDate] = useState(new Date());
  return (
    <div className={"CalendarInput"}>
      <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
    </div>
  );
};

export default CalendarInput;
