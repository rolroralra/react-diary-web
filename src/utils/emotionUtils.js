import emotion1 from "../assets/emotion1.png";
import emotion2 from "../assets/emotion2.png";
import emotion3 from "../assets/emotion3.png";
import emotion4 from "../assets/emotion4.png";
import emotion5 from "../assets/emotion5.png";

export default class EmotionUtils {
  static getEmotionImageById(emotionId) {
    switch (emotionId) {
      case 1:
        return emotion1;
      case 2:
        return emotion2;
      case 3:
        return emotion3;
      case 4:
        return emotion4;
      case 5:
        return emotion5;
      default:
        return null;
    }
  }

  static getEmotionById(emotionId) {
    return EmotionUtils.getAllEmotions().find(
      (emotion) => emotion.id === emotionId,
    );
  }

  static getAllEmotions() {
    return [
      { id: 1, name: "완전 좋음", img: emotion1, color: "rgb(100, 201, 100)" },
      { id: 2, name: "좋음", img: emotion2, color: "rgb(157, 215, 114)" },
      { id: 3, name: "보통", img: emotion3, color: "rgb(253, 206, 23)" },
      { id: 4, name: "나쁨", img: emotion4, color: "rgb(253, 132, 70)" },
      { id: 5, name: "끔찍함", img: emotion5, color: "rgb(253, 86, 95)" },
    ];
  }
}
