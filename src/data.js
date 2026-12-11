// 所有通用界面文案和场景查看点数据。每段文字都是 { zh, en, yue } 三语。
// 10 位街坊的数据和对话在 npcs.js,任务和 9 张收集卡在 cards.js。
// 卡片类的说明(满洲窗、鸡公榄、粤剧、凉茶、人力车、艇仔粥、雪茄)中英文取自需求文档,粤语为初稿,待校对。

const TY = 0.9; // 露台高度,与 world/courtyard.js 保持一致

export const STR = {
  title: { zh: '岭南街坊 · 互动探索', en: 'Lingnan Neighbours · Explore', yue: '岭南街坊 · 互动探索' },
  toScene: {
    street: { zh: '去骑楼街 ▸', en: 'To Arcade Street ▸', yue: '去骑楼街 ▸' },
    courtyard: { zh: '回大院 ▸', en: 'To Courtyard Compound ▸', yue: '返大院 ▸' },
  },
  sceneName: {
    courtyard: { zh: '七十二家大院', en: 'The Seventy-Two Tenants Courtyard', yue: '七十二家大院' },
    street: { zh: '太平街 · 骑楼街', en: 'Taiping Street (Peace Street) · The Arcades', yue: '太平街 · 骑楼街' },
  },
  reset: { zh: '重置', en: 'Reset', yue: '重置' },
  resetAgain: { zh: '再点一次确认', en: 'Click again to confirm', yue: '再点一次确认' },
  hint: {
    zh: 'WASD / 方向键 行走 · 按住拖动 转视角 · 点地面 自动走 · 空格 / 点击 交互 · F 自由相机',
    en: 'WASD / Arrows: walk · Drag: look · Click ground: auto-walk · Space / Click: interact · F: free camera',
    yue: 'WASD / 方向键 行路 · 揿住拖 转视角 · 点地面 自动行 · 空格 / 点击 互动 · F 自由相机',
  },
  hintFly: {
    zh: 'WASD 飞行 · E / 空格 上升 · Q 下降 · 按住拖动 转视角 · 滚轮 推拉 · Shift 加速 · F 返回',
    en: 'WASD: fly · E / Space: up · Q: down · Drag: look · Wheel: push / pull · Shift: faster · F: back',
    yue: 'WASD 飞 · E / 空格 升 · Q 降 · 揿住拖 转视角 · 滚轮 推拉 · Shift 加速 · F 返回',
  },
  cam: { zh: '自由相机', en: 'Free Camera', yue: '自由相机' },
  camBack: { zh: '回到第一人称', en: 'Back to First Person', yue: '返去第一人称' },
  bgmOn: { zh: '♪ 音乐 开', en: '♪ BGM On', yue: '♪ 音乐 开' },
  bgmOff: { zh: '♪ 音乐 关', en: '♪ BGM Off', yue: '♪ 音乐 关' },
  operaVideoTitle: { zh: '粤剧赏析 · 《帝女花》', en: 'Cantonese Opera · The Floral Princess', yue: '粤剧赏析 · 《帝女花》' },
  videoSkip: { zh: '跳过继续 ▸', en: 'Skip & Continue ▸', yue: '跳过继续 ▸' },
  videoDone: { zh: '欣赏完毕,继续 ▸', en: 'Continue ▸', yue: '睇完喇,继续 ▸' },
  talk: { zh: '对话', en: 'Chat', yue: '倾偈' },
  look: { zh: '查看', en: 'Look', yue: '睇下' },
  space: { zh: '空格', en: 'Space', yue: '空格' },
  next: { zh: '下一句 ▸', en: 'Next ▸', yue: '下一句 ▸' },
  bye: { zh: '再见', en: 'Goodbye', yue: '拜拜' },
  help: { zh: '帮忙', en: 'Help out', yue: '帮手' },
  agree: { zh: '好呀', en: 'Sure!', yue: '好呀' },
  later: { zh: '等一下', en: 'Maybe later', yue: '阵间先' },
  replay: { zh: '再玩一次', en: 'Play again', yue: '再玩一次' },
  close: { zh: '知道了', en: 'Got it', yue: '知道喇' },
  welcomeBack: {
    zh: '欢迎回来,进度已恢复。',
    en: 'Welcome back. Your progress has been restored.',
    yue: '返嚟喇,进度已经恢复。',
  },
  introTitle: { zh: '租房契约', en: 'Lease Agreement', yue: '租屋契约' },
  introLines: {
    zh: ['今租得西关七十二家大院厢房一间。', '租金按月缴交,街坊和睦相处。', '即日入住——去认识一下街坊吧。'],
    en: [
      'One room rented in the Seventy-Two Tenants Courtyard, Xiguan.',
      'Rent is paid monthly. Live in harmony with the neighbours.',
      'Move in today, and go meet them.',
    ],
    yue: ['今租得西关七十二家大院厢房一间。', '租金按月交,街坊和睦共处。', '即日入伙——去识下啲街坊啦。'],
  },
  introBtn: { zh: '签字入住', en: 'Sign and move in', yue: '签名入伙' },
  noWebGL: {
    zh: '这个浏览器无法启用 WebGL,游戏不能运行。请换用新版 Chrome 或 Edge。',
    en: 'WebGL is unavailable in this browser. Please use a recent Chrome or Edge.',
    yue: '呢个浏览器开唔到 WebGL,游戏行唔到。请转用新版 Chrome 或 Edge。',
  },
};

// 查看点:stand 是玩家走过去站的位置,look 是要看向的位置,markerY 是金色浮标的高度
export const POIS = [
  // ---------------- 大院 ----------------
  {
    id: 'window', scene: 'courtyard',
    stand: { x: 0.8, z: -10.5 }, look: { x: 0.8, y: TY + 2.15, z: -13 }, markerY: TY + 3.75, range: 3.8,
    name: { zh: '满洲窗', en: 'Manchu Window', yue: '满洲窗' },
    body: {
      zh: '满洲窗是老广州西关大屋标志性建筑构件,兼具采光、通风、装饰作用。工匠在传统木雕花窗的基础上,以彩色玻璃为材料,经切割、拼接、镶嵌等工序制成,尽显岭南民居的精巧。',
      en: 'The Manchu window is an iconic architectural element of the Xiguan mansions in old Guangzhou, combining daylighting, ventilation, and decoration. Building on the traditional carved wooden lattice windows, craftsmen cut, join, and inlay colored glass to create these windows, which fully reflect the exquisite craftsmanship of Lingnan vernacular architecture.',
      yue: '满洲窗系老广州西关大屋嘅标志性构件,采光、通风、装饰样样得。工匠喺传统木雕花窗嘅基础上,用彩色玻璃切割、拼接、镶嵌而成,尽显岭南民居嘅精巧。',
    },
  },
  {
    id: 'banyan', scene: 'courtyard',
    stand: { x: -7.5, z: 1.0 }, look: { x: -7.5, y: 2.4, z: -2.6 }, markerY: 3.0, range: 5.0,
    name: { zh: '榕树头', en: 'Banyan Tree Square', yue: '榕树头' },
    body: {
      zh: '榕树头是大院的公共客厅。房客们在树下乘凉、吃饭、议事,谁家有事,在榕树头喊一声,街坊就都来了。',
      en: "Banyan Tree Square is the courtyard compound's shared living room. Tenants cool off, eat, and talk things over here. If anyone needs help, one shout in Banyan Tree Square brings the neighbours running.",
      yue: '榕树头系大院嘅公共客厅。房客喺树下乘凉、食饭、倾计,边家有事,喺榕树头嗌一声,街坊就齐晒。',
    },
  },
  {
    id: 'rooster', scene: 'courtyard',
    stand: { x: 5.4, z: -0.6 }, look: { x: 6.8, y: 1.2, z: -2.4 }, markerY: 2.4, range: 3.8,
    name: { zh: '大鸡公', en: 'The Big Rooster', yue: '大鸡公' },
    body: {
      zh: '鸡公榄是老广州经典街头小食,以白榄为原料,经腌制等多道工序制成,有辣、甜、咸等多种口味。因卖橄榄的小贩会扮成公鸡模样吹唢呐叫卖,故名鸡公榄。',
      en: 'The preserved olive snack (jigong lan), known as the "rooster olive", is a classic street snack of old Guangzhou. It is made from white olives through multiple processes such as curing, and comes in spicy, sweet, salty, and many other flavors. It gets its name because the street hawkers selling olives would dress up as roosters and play the suona to hawk their wares.',
      yue: '鸡公榄系老广州经典街头小食,用白榄腌制而成,有辣、甜、咸等多种口味。卖榄嘅小贩会扮成公鸡咁吹住唢呐叫卖,所以叫做鸡公榄。',
    },
  },
  {
    id: 'gate', scene: 'courtyard',
    stand: { x: -10.8, z: -3 }, look: { x: -15, y: 1.8, z: -3 }, markerY: 5.0, range: 5.4,
    name: { zh: '“出入平安”拱门', en: '"Safe Travels" Moon Gate', yue: '“出入平安”拱门' },
    body: {
      zh: '月洞门是岭南庭院常见的门式。门额上的“出入平安”按老规矩从右往左读,是街坊对每个进出的人最朴素的祝福。穿过拱门左转,沿着院墙外的夹道一直走,就是骑楼街。',
      en: 'The round moon gate is a common sight in Lingnan courtyards. The plaque carries the neighbours’ wish of a safe journey for everyone who passes, and in the old style the Chinese text reads from right to left. Go through the gate, turn left, and follow the lane along the wall to reach Arcade Street.',
      yue: '月洞门系岭南庭院常见嘅门式。门额上嘅“出入平安”照老规矩由右读去左,系街坊对每个出入嘅人最朴素嘅祝福。穿过拱门转左,沿住围墙外面条巷一直行,就系骑楼街。',
    },
  },
  {
    id: 'laundry', scene: 'courtyard',
    stand: { x: -8.5, z: -6.2 }, look: { x: -8.5, y: 2.0, z: -9.5 }, markerY: 4.6, range: 4.6,
    name: { zh: '瑞记洗衣铺', en: "Rui's Tailor & Laundry", yue: '瑞记洗衣铺' },
    body: {
      zh: '兰姨和瑞叔的家,也是他们的铺面。“洋唐洗熨”的意思是西装、唐装都能洗能熨。瑞叔老实,兰姨勤快,一家人就靠这门手艺过日子。',
      en: 'Home and shop of Aunt Lan and Uncle Rui. The sign promises washing and pressing for both Western suits and Chinese dress. He is honest, she is hardworking, and this craft keeps the family going.',
      yue: '兰姨同瑞叔嘅屋企,亦都系佢哋嘅铺头。“洋唐洗熨”即系西装唐装都洗得熨得。瑞叔老实,兰姨勤力,一家人就靠呢门手艺揾食。',
    },
  },
  {
    id: 'stage', scene: 'courtyard',
    stand: { x: 6.6, z: 9.3 }, look: { x: 9.6, y: 2.0, z: 9.3 }, markerY: 2.9, range: 4.6,
    name: { zh: '庭院戏台', en: 'The Courtyard Stage', yue: '庭院戏台' },
    body: {
      zh: '粤剧是广东地方戏曲,是岭南人重要的文化娱乐形式,也是人类非物质文化遗产。粤剧以粤语演唱,唱腔婉转优美,其剧目多取材于民间传说。',
      en: 'Cantonese opera is a regional opera of Guangdong, an important form of cultural entertainment for the people of Lingnan, and an Intangible Cultural Heritage of Humanity. Performed in Cantonese, it features melodious and graceful singing, while its repertoire draws largely on folk legends.',
      yue: '粤剧系广东地方戏曲,系岭南人重要嘅文化娱乐,亦系人类非物质文化遗产。粤剧用粤语演唱,唱腔婉转优美,剧目多数取材自民间传说。',
    },
  },
  {
    id: 'clinic', scene: 'courtyard',
    stand: { x: 22, z: 5.4 }, look: { x: 22, y: 2.0, z: 2.8 }, markerY: 3.8, range: 3.8,
    name: { zh: '惠民诊所', en: 'Huimin Clinic', yue: '惠民诊所' },
    body: {
      zh: '金医生的家,也是街坊看病抓药的地方。门口红底的葫芦是老医馆的标记,取“悬壶济世”之意。',
      en: "Dr. Kim's home, and where the neighbours come for treatment and medicine. The gourd on the red sign is an old emblem of Chinese medicine, from the saying \"hang up the gourd to help the world\".",
      yue: '金医生嘅屋企,亦系街坊睇病执药嘅地方。门口红底嘅葫芦系老医馆嘅标记,取“悬壶济世”嘅意思。',
    },
  },
  {
    id: 'caihome', scene: 'courtyard',
    stand: { x: 28.3, z: 4.5 }, look: { x: 31.1, y: 1.6, z: 4.5 }, markerY: 3.7, range: 4.4,
    name: { zh: '西洋蔡的家', en: "Xiyang Cai's Home", yue: '西洋蔡嘅屋企' },
    body: {
      zh: '西洋蔡住的小屋。深色木门上刻着鱼鳞纹,门上贴着红色“福”字;屋里只有一桌一椅、一张矮榻,朴素得很。门开着,可以走进去看看。',
      en: "Xiyang Cai's little room. The dark wooden door is carved with a fish-scale pattern and bears a red \"fortune\" character. Inside there is just a table, a chair, and a low couch. The door is open, so step in and look around.",
      yue: '西洋蔡住嘅细屋。深色木门刻住鱼鳞纹,门上贴住红色“福”字;屋入面得一张枱一张凳、一张矮榻,好朴素。门开住,可以入去睇下。',
    },
  },
  // ---------------- 骑楼街 ----------------
  {
    id: 'qilou', scene: 'street',
    stand: { x: -3, z: 0.6 }, look: { x: -3, y: 6.4, z: -4.6 }, markerY: 5.1, range: 7.0,
    name: { zh: '骑楼', en: 'Qilou Arcades', yue: '骑楼' },
    body: {
      zh: '骑楼是岭南街市最有代表性的建筑:楼上住人,楼下开铺,二楼向外伸出,盖住人行道。行人在柱廊下走,晴天不晒,雨天不淋。',
      en: 'The qilou, or arcade building, is the signature of Lingnan street markets: homes upstairs, shops below, with the upper floor reaching out over the pavement. Under the colonnade, pedestrians are shaded from the sun and sheltered from the rain.',
      yue: '骑楼系岭南街市最有代表性嘅建筑:楼上住人,楼下开铺,二楼伸出嚟遮住行人路。行人喺柱廊下面行,晴天唔晒,落雨唔湿。',
    },
  },
  {
    id: 'rickshaw', scene: 'street',
    stand: { x: -1.6, z: 0.5 }, look: { x: -1.6, y: 1.0, z: 2.9 }, markerY: 2.5, range: 4.0,
    name: { zh: '人力车', en: 'Rickshaws', yue: '车仔' },
    body: {
      zh: '人力车是老广州重要交通工具,老广习惯称之为“车仔”。车夫拉车载客穿梭街巷,是旧时西关最常见的出行方式,见证老广州城市生活。',
      en: 'The rickshaw was an important means of transport in old Guangzhou, commonly called “che zai” by locals. Pulled through the streets and alleys, it was the most common way to get around in old Xiguan and a witness to city life of old Guangzhou.',
      yue: '人力车系老广州重要嘅交通工具,老广惯叫佢做“车仔”。车夫拉住车仔载客穿街过巷,系旧时西关最常见嘅出行方式,见证住老广州嘅城市生活。',
    },
  },
  {
    id: 'congee', scene: 'street',
    stand: { x: -22.5, z: -6.0 }, look: { x: -22.5, y: 1.6, z: -7.6 }, markerY: 2.9, range: 3.4,
    name: { zh: '蔡祝行 · 艇仔粥', en: 'Choi Chuk Hong · Sampan Congee', yue: '蔡祝行 · 艇仔粥' },
    body: {
      zh: '艇仔粥诞生于老广州珠江水上,最初是由水上小艇的船家妇女就地取材,用新鲜捕捞的鱼虾蟹贝煮成的粥,向客人售卖。它是岭南经典水乡美食,充满老广州的市井味道。',
      en: 'Sampan congee originated on the Pearl River in old Guangzhou. It was first sold by women living on small boats, who used fresh fish, shrimp, crab, and shellfish caught nearby to cook congee for their customers. A classic water-town delicacy of Lingnan, it is full of the everyday street flavor of old Guangzhou.',
      yue: '艇仔粥诞生喺老广州珠江水上,最初系水上小艇嘅船家妇女就地取材,用新鲜捕捞嘅鱼虾蟹贝煲成粥卖畀客人。佢系岭南经典水乡美食,充满老广州嘅市井味道。',
    },
  },
  {
    id: 'herbal', scene: 'street',
    stand: { x: -13.5, z: -6.0 }, look: { x: -13.5, y: 1.6, z: -7.6 }, markerY: 2.9, range: 3.4,
    name: { zh: '百草堂 · 凉茶', en: 'Herbal Hall · Herbal Tea', yue: '百草堂 · 凉茶' },
    body: {
      zh: '广东凉茶是岭南特有的药饮,由多种草本植物熬制而成。岭南气候湿热,老广习惯饮凉茶清热祛湿,是代代相传的养生民俗。',
      en: 'Guangdong herbal tea is a medicinal drink unique to Lingnan, brewed from various herbs. Given Lingnan’s hot and humid climate, local people have long drunk herbal tea to clear heat and dispel dampness; it is a health-preserving folk custom passed down through generations.',
      yue: '广东凉茶系岭南特有嘅药饮,用多种草本植物煲成。岭南气候湿热,老广习惯饮凉茶清热祛湿,系代代相传嘅养生民俗。',
    },
  },
  {
    id: 'cigar', scene: 'street',
    stand: { x: 1.5, z: -1.5 }, look: { x: 1.5, y: 1.0, z: -3.5 }, markerY: 3.3, range: 3.6,
    name: { zh: '烟仔档 · 雪茄', en: 'Cigarette Stall · Cigars', yue: '烟仔档 · 雪茄' },
    body: {
      zh: '民国时期广州商贸发达,外来商品流入西关,见证了老广州中西商贸的交融。雪茄是当时街巷售卖的舶来商品,价比黄金,每支雪茄相当于佃农半年的口粮。',
      en: 'During the Republican era, Guangzhou’s commerce flourished, and foreign goods flowed into Xiguan, bearing witness to the blending of Chinese and Western trade in old Guangzhou. Cigars were imported goods sold in the streets and alleys at that time. Priced as high as gold, a single cigar was worth half a year’s food for a tenant farmer.',
      yue: '民国时期广州商贸发达,外来商品流入西关,见证咗老广州中西商贸嘅交融。雪茄系当时街巷有得卖嘅舶来货,价比黄金,一支雪茄相当于佃农半年嘅口粮。',
    },
  },
];
