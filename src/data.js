// 所有文案和内容数据。每段文字都是 { zh, en, yue } 三语。
// 目前放的是 10 位街坊的"初见寒暄"和各处的查看说明;任务和卡片下一步再接。
// 卡片类的说明(满洲窗、鸡公榄、粤剧、凉茶、人力车、艇仔粥、雪茄)中英文取自需求文档,粤语为初稿,待校对。

const TY = 0.9; // 露台高度,与 world/courtyard.js 保持一致

export const STR = {
  title: { zh: '岭南街坊 · 互动探索', en: 'Lingnan Neighbours · Explore', yue: '岭南街坊 · 互动探索' },
  toScene: {
    street: { zh: '去骑楼街 ▸', en: 'To Arcade Street ▸', yue: '去骑楼街 ▸' },
    courtyard: { zh: '回大院 ▸', en: 'To Courtyard ▸', yue: '返大院 ▸' },
  },
  sceneName: {
    courtyard: { zh: '七十二家大院', en: 'The Seventy-Two Tenants Courtyard', yue: '七十二家大院' },
    street: { zh: '太平街 · 骑楼街', en: 'Taiping Street · The Arcades', yue: '太平街 · 骑楼街' },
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
  talk: { zh: '对话', en: 'Talk', yue: '倾偈' },
  look: { zh: '查看', en: 'Look', yue: '睇下' },
  space: { zh: '空格', en: 'Space', yue: '空格' },
  next: { zh: '下一句 ▸', en: 'Next ▸', yue: '下一句 ▸' },
  bye: { zh: '再见', en: 'Goodbye', yue: '拜拜' },
  close: { zh: '知道了', en: 'Got it', yue: '知道喇' },
  welcomeBack: {
    zh: '欢迎回来,进度已恢复。',
    en: 'Welcome back. Your progress has been restored.',
    yue: '返嚟喇,进度已经恢复。',
  },
  introTitle: { zh: '租房契约', en: 'Tenancy Agreement', yue: '租屋契约' },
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

// 立绘在 assets/portraits/<id>.webp(由 tools/portraits.py 从"人物立绘"文件夹生成)。
// h 是场景里的身高(米);ax 是脚在立绘宽度上的位置(0~1,默认 0.5,包租婆伸着手所以偏右)。
// look 是没有立绘时那个占位小人的配色和特征。
export const NPCS = [
  // ---------------- 大院 ----------------
  {
    id: 'jigongfu', scene: 'courtyard', x: 8.0, z: -0.3, h: 1.7,
    name: { zh: '鸡公福', en: 'Jigongfu', yue: '鸡公福' },
    role: { zh: '卖鸡公榄的小贩', en: 'Rooster-olive hawker', yue: '卖鸡公榄嘅小贩' },
    look: { skin: '#f0c9a0', hair: '#1a120c', top: '#8a5a3a', bottom: '#4a3a30', hat: true },
    lines: [
      {
        zh: '哎,新街坊!我是鸡公福,在大院门口卖鸡公榄的。',
        en: "Hey, a new neighbour! I'm Jigongfu. I sell rooster olives by the courtyard gate.",
        yue: '喂,新街坊!我系鸡公福,喺大院门口卖鸡公榄嘅。',
      },
      {
        zh: '鸡公榄,有辣有不辣!改天请你尝两颗,包你一试难忘。',
        en: "Rooster olives, spicy ones and mild ones! I'll treat you to a couple someday. One bite and you'll be back.",
        yue: '鸡公榄,有辣有唔辣!第日请你试两粒,包你食过返寻味。',
      },
      {
        zh: '初来乍到别拘束,院子里随便逛,有事尽管找我。',
        en: 'Make yourself at home. Wander around the courtyard, and find me if you need anything.',
        yue: '初嚟报到唔使拘谨,大院随便行,有事即管搵我。',
      },
    ],
  },
  {
    id: 'baozupo', scene: 'courtyard', x: 8.1, z: 9.3, h: 1.64, ax: 0.6,
    name: { zh: '包租婆', en: 'The Landlady', yue: '包租婆' },
    role: { zh: '大院女主人', en: 'Mistress of the courtyard', yue: '大院女主人' },
    look: { skin: '#f4d0a8', hair: '#14100c', top: '#26345e', bottom: '#26345e', curly: true, dress: true, flowers: true },
    lines: [
      {
        zh: '你就是新搬来的?我是包租婆,这大院上上下下都归我管。',
        en: "So you're the new one? I'm the landlady. Everything in this courtyard answers to me.",
        yue: '你就系新搬嚟嗰个?我系包租婆,呢个大院上上下下都归我管。',
      },
      {
        zh: '丑话说在前头:租金每月初一交,迟一天都不行!',
        en: 'Let me be clear: rent is due on the first of every month. Not one day late!',
        yue: '丑话讲在先:租金每个月初一交,迟一日都唔得!',
      },
      {
        zh: '行了行了,别傻站着,自己去认认街坊。',
        en: "All right, don't just stand there. Go and meet the neighbours.",
        yue: '得啦得啦,唔好企喺度发吽哣,自己去识下啲街坊。',
      },
    ],
  },
  {
    id: 'baozugong', scene: 'courtyard', x: -0.8, z: -11.2, h: 1.7,
    name: { zh: '包租公(太子炳)', en: 'Landlord Bing', yue: '包租公(太子炳)' },
    role: { zh: '大院男主人', en: 'Master of the courtyard', yue: '大院男主人' },
    look: { skin: '#f2cda0', hair: '#14100c', top: '#9aa38a', bottom: '#5a5a50', suit: true },
    lines: [
      {
        zh: '咳咳……新房客是吧?我太子炳做人最公道了!',
        en: "Ahem... the new tenant, yes? As for me, I'm the fairest man alive!",
        yue: '咳咳……新房客系嘛?我太子炳份人就最公道㗎啦!',
      },
      {
        zh: '看到我家这扇满洲窗没有?彩色玻璃,西关大屋才有的气派。',
        en: 'See this Manchu window of mine? Coloured glass, the pride of a true Xiguan mansion.',
        yue: '见唔见到我屋企呢扇满洲窗?彩色玻璃,西关大屋先有嘅气派。',
      },
      {
        zh: '可惜蒙了一层灰……改天你有空,帮我擦擦?',
        en: "Pity it's gathered some dust... Perhaps you could give it a wipe someday?",
        yue: '可惜蒙咗一层尘……第日你得闲,帮我抹下?',
      },
    ],
  },
  {
    id: 'lanyi', scene: 'courtyard', x: -10.4, z: -8.3, h: 1.62,
    name: { zh: '兰姨', en: 'Aunt Lan', yue: '兰姨' },
    role: { zh: '瑞记洗衣铺 · 洗衣婆', en: "Washerwoman at Rui's Laundry", yue: '瑞记洗衣铺 · 洗衫婆' },
    look: { skin: '#f4d0a8', hair: '#14100c', top: '#b9b4ae', bottom: '#3a3a40', bun: true, apron: '#2f4a7a' },
    lines: [
      {
        zh: '新街坊来啦?我是兰姨,和瑞叔在这开洗衣铺。',
        en: "A new neighbour? I'm Aunt Lan. Uncle Rui and I run the laundry here.",
        yue: '新街坊嚟咗呀?我系兰姨,同瑞叔喺度开洗衣铺。',
      },
      {
        zh: '西装唐装、旗袍长衫,我们都洗得干净、熨得平整。',
        en: 'Western suits, Chinese gowns, cheongsams: we wash them clean and press them smooth.',
        yue: '西装唐装、旗袍长衫,我哋都洗得干净、熨得平直。',
      },
    ],
  },
  {
    id: 'ruishu', scene: 'courtyard', x: -6.9, z: -8.3, h: 1.7,
    name: { zh: '瑞叔', en: 'Uncle Rui', yue: '瑞叔' },
    role: { zh: '瑞记洗衣铺 · 裁缝', en: "Tailor at Rui's Laundry", yue: '瑞记洗衣铺 · 裁缝佬' },
    look: { skin: '#f0c9a0', hair: '#1a120c', top: '#efe9dc', bottom: '#4a4a48', vest: '#8a8a86', glasses: true },
    lines: [
      { zh: '你好你好,我是瑞叔。', en: "Hello, hello. I'm Uncle Rui.", yue: '你好你好,我系瑞叔。' },
      {
        zh: '做街坊嘛,能忍就忍,多一事不如少一事。',
        en: 'Between neighbours, endure what you can. Better fewer troubles than more.',
        yue: '做街坊啫,忍得咪忍,多一事不如少一事。',
      },
    ],
  },
  {
    id: 'jinyisheng', scene: 'courtyard', x: 20.6, z: 3.6, h: 1.7,
    name: { zh: '金医生', en: 'Dr. Kim', yue: '金医生' },
    role: { zh: '惠民诊所 · 老医生', en: 'The old doctor of Huimin Clinic', yue: '惠民诊所 · 老医生' },
    look: { skin: '#f0c9a0', hair: '#2a2420', top: '#b3c2cc', bottom: '#3a3a40', vest: '#3a3a40', glasses: true, tie: true, balding: true },
    lines: [
      {
        zh: '不要紧,让我看看……嗯,气色不错,是新来的街坊吧?',
        en: "It's all right, let me take a look... Hm, good colour. You must be the new neighbour.",
        yue: '唔紧要,畀我睇下……唔,气色唔错,系新嚟嘅街坊啦?',
      },
      {
        zh: '岭南湿热,记得多喝凉茶。年轻人,养生要趁早。',
        en: 'Lingnan is hot and damp, so drink your herbal tea. Young people should look after their health early.',
        yue: '岭南湿热,记得饮多啲凉茶。后生仔,养生要趁早。',
      },
    ],
  },
  // ---------------- 骑楼街 ----------------
  {
    id: 'xiyangcai', scene: 'street', x: -19.6, z: -3.5, h: 1.7,
    name: { zh: '西洋蔡', en: 'Xiyang Cai', yue: '西洋蔡' },
    role: { zh: '蔡祝行 · 落魄的洋行先生', en: 'Choi Chuk Hong · A clerk fallen on hard times', yue: '蔡祝行 · 落魄嘅洋行先生' },
    look: { skin: '#f2cda0', hair: '#14100c', top: '#8a8a8e', bottom: '#8a8a8e', suit: true, tie: true },
    lines: [
      {
        zh: 'My dear,这事我懂!我西洋蔡当年可是在洋行做事的。',
        en: 'My dear, I know all about this! I, Xiyang Cai, once worked for a foreign trading house.',
        yue: 'My dear,呢啲嘢我识嘅!我西洋蔡当年喺洋行做嘢㗎。',
      },
      {
        zh: '尝过我们蔡祝行的艇仔粥没有?Number one,全广州第一!',
        en: 'Have you tried the sampan congee at our Choi Chuk Hong? Number one in all of Guangzhou!',
        yue: '试过我哋蔡祝行嘅艇仔粥未?Number one,全广州第一!',
      },
    ],
  },
  {
    id: 'ameui', scene: 'street', x: 3.6, z: -3.1, h: 1.58,
    name: { zh: '奀妹', en: 'Little Mui', yue: '奀妹' },
    role: { zh: '巷口卖烟仔的妹子', en: 'The cigarette girl at the alley mouth', yue: '巷口卖烟仔嘅妹仔' },
    look: { skin: '#f6d6b0', hair: '#14100c', top: '#a9c4dc', bottom: '#3a3a48', bob: true, clip: true, apron: '#3a3a48', tray: true },
    lines: [
      {
        zh: '先生小姐,要买烟仔吗?……咦,你是大院新来的街坊!',
        en: "Cigarettes, sir, miss? ... Oh, you're the new neighbour from the courtyard!",
        yue: '先生小姐,买唔买烟仔呀?……咦,你系大院新嚟嘅街坊喎!',
      },
      {
        zh: '这条骑楼街我最熟,想找哪家铺子,问我就对了。',
        en: 'Nobody knows this arcade street better than me. Looking for a shop? Just ask.',
        yue: '呢条骑楼街我最熟,想搵边间铺,问我就啱喇。',
      },
    ],
  },
  {
    id: 'fazai', scene: 'street', x: -6.3, z: 2.7, h: 1.74, ax: 0.42,
    name: { zh: '发仔', en: 'Fat Jai', yue: '发仔' },
    role: { zh: '拉人力车的后生', en: 'A young rickshaw puller', yue: '拉车仔嘅后生' },
    look: { skin: '#e8bf96', hair: '#1a120c', top: '#d9d6cc', bottom: '#5a5248', messy: true },
    lines: [
      {
        zh: '坐、坐车吗?……哦,是新街坊啊,不好意思。',
        en: 'N-need a ride? ... Oh, a new neighbour. Sorry about that.',
        yue: '坐、坐唔坐车呀?……哦,系新街坊呀,唔好意思。',
      },
      {
        zh: '今天还没开张呢。拉车辛苦,但总算是凭力气吃饭。',
        en: "No fares yet today. Pulling a rickshaw is hard work, but it's an honest living.",
        yue: '今日仲未开张。拉车辛苦,不过总算系靠力气揾食。',
      },
    ],
  },
  {
    id: 'axiang', scene: 'street', x: 13, z: -6.4, h: 1.6,
    name: { zh: '阿香', en: 'A-Heung', yue: '阿香' },
    role: { zh: '包租婆的养女', en: "The landlady's adopted daughter", yue: '包租婆嘅养女' },
    look: { skin: '#f6d6b0', hair: '#14100c', top: '#3f68b0', bottom: '#2f3a5a', braids: true, bangs: true, scarf: true, flowers: true, flowerColor: '#e9eef5' },
    lines: [
      {
        zh: '你好呀!我是阿香,你就是新搬来的街坊吧?',
        en: "Hello! I'm A-Heung. You must be the neighbour who just moved in.",
        yue: '你好呀!我系阿香,你就系新搬嚟嘅街坊啦?',
      },
      {
        zh: '有空我教你几句广州话,保证你一学就会!',
        en: "When you're free I'll teach you some Cantonese. You'll pick it up in no time!",
        yue: '得闲我教你几句广州话,包你一学就识!',
      },
    ],
  },
];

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
      en: "The shade of the banyan is the courtyard's shared living room. Tenants cool off, eat, and talk things over here. If anyone needs help, one shout under the tree brings the neighbours running.",
      yue: '榕树头系大院嘅公共客厅。房客喺树下乘凉、食饭、倾计,边家有事,喺榕树头嗌一声,街坊就齐晒。',
    },
  },
  {
    id: 'rooster', scene: 'courtyard',
    stand: { x: 5.4, z: -0.6 }, look: { x: 6.8, y: 1.2, z: -2.4 }, markerY: 2.4, range: 3.8,
    name: { zh: '大鸡公', en: 'The Big Rooster', yue: '大鸡公' },
    body: {
      zh: '鸡公榄是老广州经典街头小食,以白榄为原料,经腌制等多道工序制成,有辣、甜、咸等多种口味。因卖橄榄的小贩会扮成公鸡模样吹唢呐叫卖,故名鸡公榄。',
      en: 'The rooster olive is a classic street snack of old Guangzhou. It is made from white olives through multiple processes such as curing, and comes in spicy, sweet, salty, and many other flavors. It gets its name because the olive vendors would dress up as roosters and play the suona to hawk their wares.',
      yue: '鸡公榄系老广州经典街头小食,用白榄腌制而成,有辣、甜、咸等多种口味。卖榄嘅小贩会扮成公鸡咁吹住唢呐叫卖,所以叫做鸡公榄。',
    },
  },
  {
    id: 'gate', scene: 'courtyard',
    stand: { x: -10.8, z: -3 }, look: { x: -15, y: 1.8, z: -3 }, markerY: 5.0, range: 5.4,
    name: { zh: '“出入平安”拱门', en: '"Safe Travels" Moon Gate', yue: '“出入平安”拱门' },
    body: {
      zh: '月洞门是岭南庭院常见的门式。门额上的“出入平安”按老规矩从右往左读,是街坊对每个进出的人最朴素的祝福。穿过拱门左转,沿着院墙外的夹道一直走,就是骑楼街。',
      en: 'The round moon gate is a common sight in Lingnan courtyards. The plaque wishes everyone who passes a safe journey, and in the old style the Chinese text reads from right to left. Go through the gate, turn left, and follow the lane along the wall to reach Arcade Street.',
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
      en: 'The qilou, or arcade building, is the signature of Lingnan streets: homes upstairs, shops below, with the upper floor reaching out over the pavement. Under the colonnade, pedestrians are shaded from the sun and sheltered from the rain.',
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
