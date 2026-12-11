// 任务、收集卡和图鉴的文案。卡片中英文说明取自需求文档,粤语为初稿,待校对。
import { POIS } from './data.js';

// 九张文化卡片实绘图片:assets/cards/<id>.jpg
export const CARD_IMGS = Object.fromEntries(
  Object.entries(import.meta.glob('../assets/cards/*.{jpg,webp,png}', { eager: true, query: '?url', import: 'default' }))
    .map(([p, url]) => [p.split('/').pop().replace(/\.[^.]+$/, ''), url])
);

const L = (zh, en, yue) => ({ zh, en, yue });
// 七张卡的说明和场景里对应查看点的说明是同一段文字,直接共用(改 data.js 的 POIS 即可两边同步)
const P = Object.fromEntries(POIS.map((p) => [p.id, p.body]));

// 任务:game 是 games.js 里的小游戏,cards 是完成后发的卡。兰姨和瑞叔共用一个任务。
export const QUESTS = {
  olives: { cards: ['olive', 'fan'] },
  window: { cards: ['window'] },
  opera: { cards: ['opera'] },
  qipao: { cards: ['qipao'] },
  herbs: { cards: ['tea'] },
  cigs: { cards: ['cigar'] },
  rickshaw: { cards: ['rickshaw'] },
  congee: { cards: ['congee'] },
  slang: { cards: [] }, // 阿香只做对话,不发卡
};

// 九张收集卡,顺序就是图鉴里的顺序
export const CARDS = [
  { id: 'olive', name: L('鸡公榄', 'Preserved Olive Snack (Jigong Lan)', '鸡公榄'), body: P.rooster },
  {
    id: 'fan', name: L('竹编扇子', 'Bamboo-Woven Fan', '竹织扇'),
    body: L(
      '竹编扇是老广州传统手工艺品,以细竹篾编织而成,轻便透气,具有扇凉、提神的功能。竹编扇上印有“痴扇”,意为脑子不清醒时,人可以用扇子提神,也是现年轻人自嘲的方式。',
      'The bamboo-woven fan is a traditional handicraft of old Guangzhou. Woven from thin bamboo strips, it is light and breathable, and can be used to cool oneself and refresh the mind. The fan is printed with the words “chi shan”, meaning that when mind feels muddled, the fan can be used to clear it. It is also a way for today’s young people to make fun of themselves.',
      '竹织扇系老广州传统手工艺品,用细竹篾织成,轻身透气,可以拨凉、提神。扇面印住“痴扇”两个字,意思系个脑唔清醒嗰阵,可以用把扇拨醒自己,亦系而家后生仔自嘲嘅方式。'
    ),
  },
  { id: 'window', name: L('满洲窗', 'Manchu Window', '满洲窗'), body: P.window },
  {
    id: 'qipao', name: L('旗袍', 'Cheongsam', '旗袍'),
    body: L(
      '旗袍是近代流行的女性服饰,在老广州深受喜爱。剪裁贴合身形,面料多样,民国时期西关女性在节庆、会客常穿,既有大家闺秀的温婉底蕴,又有近代新女性的先锋锋芒。',
      "The cheongsam, a women's garment popular in modern times, was widely favored in old Guangzhou. Tailored to fit the figure and made of a variety of fabrics, it was worn by Xiguan women at festivals and when receiving guests during the Republican era. It embodies both the gentle elegance of a well-bred lady and the pioneering spirit of the modern New Woman.",
      '旗袍系近代流行嘅女装,喺老广州好受欢迎。剪裁贴身,面料多样,民国时期西关女性过节、见客都成日着,既有大家闺秀嘅温婉,又有近代新女性嘅先锋锋芒。'
    ),
  },
  { id: 'tea', name: L('广东凉茶', 'Guangdong Herbal Tea', '广东凉茶'), body: P.herbal },
  { id: 'rickshaw', name: L('人力车文化', 'Rickshaw Culture', '车仔文化'), body: P.rickshaw },
  { id: 'congee', name: L('艇仔粥', 'Sampan Congee', '艇仔粥'), body: P.congee },
  { id: 'opera', name: L('粤剧', 'Cantonese Opera', '粤剧'), body: P.stage },
  { id: 'cigar', name: L('雪茄', 'Cigars', '雪茄'), body: P.cigar },
];

export const CARD_STR = {
  album: L('图鉴', 'Album', '图鉴'),
  albumTitle: L('岭南文化图鉴', 'Lingnan Culture Album', '岭南文化图鉴'),
  got: L('获得文化卡片', 'New culture card', '攞到文化卡片'),
  flipTip: L('点卡片翻面,看三语说明', 'Click the card to flip for trilingual text', '点张卡翻转,睇三语说明'),
  take: L('收下', 'Keep it', '收起'),
  close: L('关闭', 'Close', '关闭'),
  locked: L('还没收集到', 'Not collected yet', '仲未收集到'),
  albumHint: L('帮街坊一个小忙,就能收到一张卡片。点已收集的卡片可以放大翻看。', 'Help a neighbour to earn a card. Click a collected card to enlarge and flip it.', '帮街坊一个小忙,就收到一张卡。点已经收集嘅卡可以放大翻睇。'),
  // 集齐九张后的老街印象结语(不超过八十字)
  ending: L(
    '一条老街,七十二家房客。满洲窗的光,鸡公榄的唢呐,艇仔粥的热气,还有一句“得闲饮茶”——岭南的味道,就藏在街坊的日子里。',
    'One old street, seventy-two tenants. The glow of a Manchu window, the suona of the street hawker selling preserved olives, steam rising from sampan congee, and a parting “dak haan yam cha”: the taste of Lingnan lives in the neighbours’ everyday days.',
    '一条老街,七十二家房客。满洲窗嘅光,鸡公榄嘅啲打,艇仔粥嘅热气,仲有一句“得闲饮茶”——岭南嘅味道,就收埋喺街坊嘅日子入面。'
  ),
  allDone: L('九张卡片集齐了!', 'All nine cards collected!', '九张卡集齐喇!'),
};
