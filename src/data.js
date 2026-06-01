export const colors = {
  red: { hex: "#df4b3f", name: "Qizil", object: "olma" },
  yellow: { hex: "#f2c84b", name: "Sariq", object: "quyosh" },
  blue: { hex: "#3978c4", name: "Ko'k", object: "osmon" },
  green: { hex: "#4e9f59", name: "Yashil", object: "barg" },
  orange: { hex: "#e88745", name: "To'q sariq", object: "sabzi" },
  pink: { hex: "#d76e97", name: "Pushti", object: "gul" },
  purple: { hex: "#8661a8", name: "Binafsha", object: "uzum" },
  brown: { hex: "#8d6042", name: "Jigarrang", object: "daraxt" },
  white: { hex: "#f7f4eb", name: "Oq", object: "bulut", border: "#d8d2c4" },
  black: { hex: "#2a2f35", name: "Qora", object: "tun" }
};

export const levels = [
  {
    id: 1,
    title: "Birinchi ranglar",
    subtitle: "Olma, quyosh va osmon",
    colors: ["red", "yellow", "blue"],
    questions: 5,
    reward: "Yulduzcha",
    badge: "star"
  },
  {
    id: 2,
    title: "Tabiat ranglari",
    subtitle: "Barg, sabzi va daraxt",
    colors: ["green", "orange", "brown", "yellow"],
    questions: 6,
    reward: "Gulcha",
    badge: "flower"
  },
  {
    id: 3,
    title: "Yumshoq ranglar",
    subtitle: "Gul, uzum va bulut",
    colors: ["pink", "purple", "white", "blue"],
    questions: 6,
    reward: "Tasmancha",
    badge: "ribbon"
  },
  {
    id: 4,
    title: "Aralash ranglar",
    subtitle: "Barcha sevimli ranglar",
    colors: Object.keys(colors),
    questions: 8,
    reward: "Rang ustasi",
    badge: "crown"
  }
];

export const avatars = ["Kapalak", "Quyosh", "Olma", "Yulduz", "Gul", "Raketa"];
