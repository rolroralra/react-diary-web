class ArrayUtils {
  static max(arr, initialValue = Number.MIN_SAFE_INTEGER) {
    if (!Array.isArray(arr)) {
      return undefined;
    }

    return arr.reduce((accMax, curr) => Math.max(accMax, curr), initialValue);
  }

  static min(arr, initialValue = Number.MAX_SAFE_INTEGER) {
    if (!Array.isArray(arr)) {
      return undefined;
    }

    return arr.reduce((accMin, curr) => Math.min(accMin, curr), initialValue);
  }
}

export default ArrayUtils;
