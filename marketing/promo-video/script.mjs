// The approved script. Each phrase is one caption; `say` overrides only what the voice reads.
export const voice = {
  name: "vi-VN-Chirp3-HD-Sulafat",
  rate: 0.96,
  samples: [
    { name: "vi-VN-Chirp3-HD-Sulafat", label: "1-nu-Sulafat" },
    { name: "vi-VN-Chirp3-HD-Aoede", label: "2-nu-Aoede" },
    { name: "vi-VN-Chirp3-HD-Achird", label: "3-nam-Achird" },
    { name: "vi-VN-Chirp3-HD-Charon", label: "4-nam-Charon" },
  ],
};
export const scenes = [
  {
    id: "hook",
    seconds: 8,
    lead: 0.9,
    title: "Tiền đi đâu hết rồi?",
    phrases: [
      "Lương vừa về.",
      "Vài tuần sau, bạn tự hỏi: tiền đi đâu hết rồi?",
    ],
  },
  {
    id: "brand",
    seconds: 6,
    lead: 0.5,
    title: "Mỗi đồng tiền. Một mục đích.",
    phrases: [
      "Đây là Financial Manager.",
      "Nơi mỗi đồng tiền đều có một mục đích.",
    ],
  },
  {
    id: "jars",
    seconds: 12,
    lead: 0.7,
    title: "Chia trước, chi sau.",
    phrases: [
      "Đầu tháng, bạn chia tiền vào từng hũ:",
      "nhà ở, ăn uống, đi lại, mua sắm, du lịch.",
      "Một lần bấm, hũ nào cũng sẵn sàng.",
    ],
  },
  {
    id: "spend",
    seconds: 10,
    lead: 0.4,
    title: "Vừa chi. Ghi ngay.",
    phrases: [
      "Vừa ăn trưa xong?",
      "Bấm Vừa chi, nhập số tiền.",
      "Hũ còn bao nhiêu, bạn thấy ngay.",
    ],
  },
  {
    id: "overview",
    seconds: 8,
    lead: 0.5,
    title: "Biết mình còn bao nhiêu.",
    phrases: [
      "Trong tháng, mở Tổng quan.",
      "Bạn biết mình còn bao nhiêu,",
      "và hũ nào sắp hết.",
    ],
  },
  {
    id: "fund",
    seconds: 9,
    lead: 0.5,
    title: "Đủ sống mấy tháng?",
    phrases: [
      "Phần để dành cũng có kế hoạch.",
      "Quỹ an toàn cho biết bạn đủ sống được mấy tháng,",
      "nếu thu nhập tạm dừng.",
    ],
  },
  {
    id: "goal",
    seconds: 7,
    lead: 0.5,
    title: "Từng bước, gần hơn.",
    phrases: ["Còn chiếc xe mơ ước?", "Từng khoản góp đưa bạn đến gần hơn."],
  },
  {
    id: "report",
    seconds: 7,
    lead: 0.5,
    title: "Một câu, đủ hiểu.",
    phrases: [
      "Cuối tháng, một câu tóm tắt:",
      "thu bao nhiêu, chi bao nhiêu, còn lại bao nhiêu.",
    ],
  },
  {
    id: "close",
    seconds: 9,
    lead: 0.6,
    title: "Làm chủ tiền bạc. Sống trọn điều bạn muốn.",
    phrases: [
      "Làm chủ tiền bạc. Sống trọn điều bạn muốn.",
      "Financial Manager.",
      "Đăng ký bằng email, bắt đầu ngay hôm nay.",
    ],
  },
];
export const words = (scene) =>
  scene.phrases.map((phrase, i) => scene.say?.[i] ?? phrase).join(" ");
