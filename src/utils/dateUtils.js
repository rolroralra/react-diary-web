class DateUtils {
  static toLocaleDateString(timestamp) {
    return new Date(timestamp).toLocaleDateString("ko-KR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }

  static toLocalDateString_YYYY_MM(timestamp) {
    return new Date(timestamp).toLocaleDateString("ko-KR", {
      year: "numeric",
      month: "long",
    });
  }

  static compareDate_YYYY_MM(date1, date2) {
    const d1 = new Date(date1);
    const d2 = new Date(date2);

    return (
      d1.getFullYear() === d2.getFullYear() && d1.getMonth() === d2.getMonth()
    );
  }

  static addMonth(date, month = 1) {
    const newDate = new Date(date);
    newDate.setMonth(newDate.getMonth() + month);
    return newDate;
  }
}

export default DateUtils;
