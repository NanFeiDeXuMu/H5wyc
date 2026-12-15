// 第一个字符串为题干，其余四项按题库原序排列。存档用原始选项索引，切换语言不会换位。
export const questions = [
  {
    id: "olive",
    correct: 1,
    zh: ["为什么鸡公榄被称为“鸡公榄”？","它的形状像公鸡。","小贩会扮成公鸡模样吹唢呐叫卖。","它以鸡肉为主要原料。","它通常在清晨售卖。"],
    en: ["Why is this preserved olive snack called “jigong lan” (rooster olive)?","It is shaped like a rooster.","Street vendors dressed as roosters and played the suona.","Chicken is its main ingredient.","It is usually sold early in the morning."],
    yue: ["鸡公榄点解叫「鸡公榄」？","佢个样似鸡公。","小贩会扮成鸡公咁吹住唢呐叫卖。","佢主要用鸡肉整。","通常喺朝早卖。"],
  },
  {
    id: "fan",
    correct: 2,
    zh: ["传统竹编扇主要由什么材料制成？","丝绸","宣纸","细竹篾","棉布"],
    en: ["What material is traditionally used to make bamboo-woven fans?","Silk","Rice paper","Thin bamboo strips","Cotton fabric"],
    yue: ["传统竹织扇主要用咩材料整？","丝绸","宣纸","细竹篾","棉布"],
  },
  {
    id: "window",
    correct: 0,
    zh: ["满洲窗有哪些主要功能？","采光、通风和装饰","储存食物和物品","收集和储存雨水","隔绝室内外声音"],
    en: ["What are the main functions of Manchu windows?","Daylighting, ventilation and decoration","Storing food and household items","Collecting and storing rainwater","Blocking sound between indoors and outdoors"],
    yue: ["满洲窗主要有咩用？","采光、通风同装饰","摆食物同杂物","收集同储起雨水","隔开屋入面同出面嘅声音"],
  },
  {
    id: "qipao",
    correct: 3,
    zh: ["民国时期，西关女性通常在什么场合穿旗袍？","田间劳作","体育比赛","工厂生产","节庆和会客"],
    en: ["On what occasions did women in Xiguan commonly wear cheongsams during the Republican era?","Working in the fields","Sporting competitions","Working in factories","Festivals and receiving guests"],
    yue: ["民国嗰阵，西关女性通常几时会着旗袍？","落田做嘢","参加体育比赛","喺工厂开工","过节同招呼客人"],
  },
  {
    id: "tea",
    correct: 1,
    zh: ["为什么饮凉茶成为岭南传统生活习俗的一部分？","因为岭南气候寒冷干燥。","因为岭南气候湿热，人们传统上饮凉茶清热祛湿。","因为凉茶是海外进口饮品。","因为凉茶主要用于烹饪。"],
    en: ["Why did drinking herbal tea become part of Lingnan’s traditional way of life?","Because Lingnan has a cold and dry climate.","Because of the hot and humid climate, locals traditionally drank herbal tea to clear heat and dispel dampness.","Because herbal tea was an imported drink.","Because herbal tea was mainly used for cooking."],
    yue: ["点解饮凉茶会成为岭南嘅传统习俗？","因为岭南又冻又干燥。","因为岭南湿热，街坊惯咗饮凉茶清热祛湿。","因为凉茶系进口饮品。","因为凉茶主要用嚟煮餸。"],
  },
  {
    id: "rickshaw",
    correct: 2,
    zh: ["老广州人习惯怎样称呼人力车？","花车","马车","车仔","艇仔"],
    en: ["What did people in old Guangzhou commonly call rickshaws?","Fa che","Ma che","Che zai","Sampan"],
    yue: ["老广惯咗点叫人力车？","花车","马车","车仔","艇仔"],
  },
  {
    id: "congee",
    correct: 0,
    zh: ["艇仔粥最初诞生于哪里？","广州珠江上的小艇","西关大屋的庭院","广州的传统戏台","骑楼街的凉茶铺"],
    en: ["Where did sampan congee originate?","Small boats on the Pearl River in Guangzhou","Courtyards of Xiguan mansions","Traditional opera stages in Guangzhou","Herbal tea shops on arcade streets"],
    yue: ["艇仔粥最初喺边度出现？","广州珠江上嘅小艇","西关大屋嘅庭院","广州嘅传统戏台","骑楼街嘅凉茶铺"],
  },
  {
    id: "opera",
    correct: 3,
    zh: ["粤剧主要使用哪种语言演唱？","普通话","客家话","潮州话","粤语"],
    en: ["In which language is Cantonese opera traditionally performed?","Mandarin","Hakka","Teochew","Cantonese"],
    yue: ["粤剧主要用咩话唱？","普通话","客家话","潮州话","粤语"],
  },
  {
    id: "cigar",
    correct: 1,
    zh: ["民国时期，雪茄作为舶来商品出现在广州街巷，反映了什么文化现象？","传统农业的发展","中西商贸的交融","岭南建筑风格的变化","地方戏曲的兴起"],
    en: ["What did the presence of imported cigars in Guangzhou during the Republican era reflect?","The development of traditional agriculture","The blending of Chinese and Western trade","Changes in Lingnan architecture","The rise of regional opera"],
    yue: ["民国嗰阵，外地进口嘅雪茄喺广州街巷有得卖，反映咗咩文化现象？","传统农业嘅发展","中西商贸嘅交融","岭南建筑风格嘅变化","地方戏曲嘅兴起"],
  },
];

export function grade(answers) {
  if (!Array.isArray(answers) || answers.length !== questions.length ||
      !answers.every(n => Number.isInteger(n) && n >= 0 && n < 4)) throw new Error('Invalid answers');
  return questions.flatMap((q, i) => q.correct === answers[i] ? [] : [i]);
}

export function newRound() {
  const orders = questions.map(() => {
    const order = [0,1,2,3];
    for (let i = 3; i > 0; --i) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i],order[j]] = [order[j],order[i]];
    }
    return order;
  });
  return { orders, answers: [], selected: null };
}
