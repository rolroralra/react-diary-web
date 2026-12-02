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

  static toDateString(timestamp) {
    return new Date(timestamp).toISOString().split("T")[0];
  }

  static toDateString_YYYYMM(timestamp) {
    const date = new Date(timestamp);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    return `${year}${month}`;
  }

  static toDateString_YYYY_MM_DD(timestamp) {
    const date = new Date(timestamp);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  static parseYYYYMM(dateString) {
    const match = /^(\d{4})(0[1-9]|1[0-2])$/.exec(dateString ?? "");
    if (!match) return null;

    const [, y, m] = match;
    return new Date(Number(y), Number(m) - 1, 1);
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
