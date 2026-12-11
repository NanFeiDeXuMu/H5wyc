// 十位街坊:位置、立绘参数、所属任务,以及三段对话(中 / 英 / 粤)。
//   intro  初见寒暄        ask   提出请求(末尾出现"帮忙 / 等一下")
//   thanks 完成后道谢,带一句文化小知识(说完弹卡)      again  任务做完以后再搭话
// 粤语文案是初稿,待校对。
// scene 为 street 的坐标是骑楼街自己的局部坐标;h 是身高(米),ax 是脚在立绘宽度上的位置;
// look 是没有立绘文件时占位小人的配色。
const L = (zh, en, yue) => ({ zh, en, yue });

export const NPCS = [
  // ---------------- 大院 ----------------
  {
    id: 'jigongfu', scene: 'courtyard', x: 8.0, z: -0.3, h: 1.7, quest: 'olives',
    name: L('鸡公福', 'Jigongfu', '鸡公福'),
    role: L('卖鸡公榄的小贩', 'Street hawker selling preserved olives', '卖鸡公榄嘅小贩'),
    look: { skin: '#f0c9a0', hair: '#1a120c', top: '#8a5a3a', bottom: '#4a3a30', hat: true },
    intro: [L('哎,新街坊!我是鸡公福,在大院门口卖鸡公榄的。', "Hey, a new neighbour! I'm Jigongfu. I sell rooster olives by the courtyard compound gate.", '喂,新街坊!我系鸡公福,喺大院门口卖鸡公榄嘅。')],
    ask: [L('正好,我刚腌好一批橄榄,要摆到竹匾里晒。你帮我把橄榄摆满竹匾,好不好?', "Good timing. I've just cured a batch of olives and they need to dry on the bamboo tray. Help me fill the tray, will you?", '啱啱好,我啱腌好一批榄,要摆上竹匾晒。你帮我摆满个竹匾,好唔好?')],
    thanks: [
      L('摆得真整齐,多谢多谢!', 'Neatly done, thank you!', '摆得真系齐整,多谢晒!'),
      L('知道为什么叫鸡公榄吗?卖榄的人扮成大公鸡,吹着唢呐沿街叫卖。喏,这把竹扇也送你,天热扇一扇。', "Know why they're called rooster olives? The street hawker dresses up as a big rooster and blows a suona as he walks the streets. Here, take this bamboo fan too. It's handy in the heat.", '知唔知点解叫鸡公榄?卖榄嘅人扮成只大鸡公,吹住啲打沿街叫卖。嗱,呢把竹扇都送埋畀你,热就拨下。'),
    ],
    again: [L('鸡公榄,有辣有不辣!想吃随时来找我。', 'Rooster olives—spicy ones and mild ones! Come by whenever you fancy some.', '鸡公榄,有辣有唔辣!想食随时嚟搵我。')],
  },
  {
    id: 'baozupo', scene: 'courtyard', x: 8.1, z: 9.3, h: 1.64, ax: 0.6, quest: 'opera',
    name: L('包租婆', 'Landlady', '包租婆'),
    role: L('大院女主人', 'Mistress of the courtyard compound', '大院女主人'),
    look: { skin: '#f4d0a8', hair: '#14100c', top: '#26345e', bottom: '#26345e', curly: true, dress: true, flowers: true },
    intro: [
      L('你就是新搬来的?我是包租婆,这大院上上下下都归我管。', "So you're the new one? I'm the landlady. Everything in this courtyard compound answers to me.", '你就系新搬嚟嗰个?我系包租婆,呢个大院上上下下都归我管。'),
      L('丑话说在前头:租金每月初一交,迟一天都不行!', 'Let me be clear: pay your rent on the first of every month. Not one day late!', '丑话讲在先:租金每个月初一交,迟一日都唔得!'),
    ],
    ask: [L('站住!我正要开嗓唱两句粤剧,缺个打锣鼓的。你来敲三下,再跟我唱一句!', "Hold it! I'm about to sing some Cantonese opera and I need someone on the drum. Give me three beats, then sing a line with me!", '企喺度!我正话要开声唱两句粤剧,争个打锣鼓嘅。你嚟敲三下,再跟我唱一句!')],
    thanks: [
      L('哼,还算跟得上拍子。', 'Hmph. At least you kept the beat.', '哼,算你跟得上拍子。'),
      L('粤剧是我们广东人的大戏,用粤语唱,唱腔婉转。记住了,别说包租婆没教你!', "Cantonese opera is our grand theatre, sung in Cantonese with a graceful, winding melody. Remember that, and don't say the landlady never taught you anything!", '粤剧系我哋广东人嘅大戏,用粤语唱,唱腔婉转。记住喇,唔好话包租婆冇教你!'),
    ],
    again: [L('看什么看?租金记得初一交!', 'What are you staring at? Remember to pay your rent on the first!', '睇乜嘢睇?租金记得初一交!')],
  },
  {
    id: 'baozugong', scene: 'courtyard', x: -0.8, z: -11.2, h: 1.7, quest: 'window',
    name: L('包租公(太子炳)', 'Landlord Bing', '包租公(太子炳)'),
    role: L('大院男主人', 'Master of the courtyard compound', '大院男主人'),
    look: { skin: '#f2cda0', hair: '#14100c', top: '#9aa38a', bottom: '#5a5a50', suit: true },
    intro: [
      L('咳咳……新房客是吧?我太子炳做人最公道了!', "Ahem... the new tenant, yes? As for me, I’m the fairest person alive!", '咳咳……新房客系嘛?我太子炳份人就最公道㗎啦!'),
      L('看到我家这扇满洲窗没有?彩色玻璃,西关大屋才有的气派。', 'See this Manchu window of mine? Coloured glass, the pride of a true Xiguan mansion.', '见唔见到我屋企呢扇满洲窗?彩色玻璃,西关大屋先有嘅气派。'),
    ],
    ask: [L('可惜蒙了一层灰……你帮我把这扇窗擦干净,我……我记你一功!', "Pity it's gathered dust... Wipe this window clean for me and I'll... I'll remember the favour!", '可惜蒙咗一层尘……你帮我抹干净呢扇窗,我……我记你一功!')],
    thanks: [
      L('亮了亮了!还是你手脚麻利。', "It shines! You've got quick hands.", '光晒光晒!都系你手脚快。'),
      L('满洲窗用彩色玻璃拼出来,采光、通风、好看,三样都占了。西关大屋才有这气派,咳咳。', 'A Manchu window is pieced together from coloured glass: light, air, and good looks all in one. Only a Xiguan mansion has this kind of style. Ahem.', '满洲窗用彩色玻璃砌出嚟,采光、通风、好睇,三样都占晒。西关大屋先有呢种气派,咳咳。'),
    ],
    again: [L('我太子炳做人最公道了……租金的事,找我老婆。', "As for me, I’m the fairest person alive... About the rent, talk to my wife.", '我太子炳份人就最公道㗎啦……租金嘅事,搵我老婆。')],
  },
  {
    id: 'lanyi', scene: 'courtyard', x: -10.4, z: -8.3, h: 1.62, quest: 'qipao',
    name: L('兰姨', 'Aunt Lan', '兰姨'),
    role: L('瑞记洗衣铺 · 洗衣婆', "Rui’s Tailor & Laundry · Washerwoman", '瑞记洗衣铺 · 洗衫婆'),
    look: { skin: '#f4d0a8', hair: '#14100c', top: '#b9b4ae', bottom: '#3a3a40', bun: true, apron: '#2f4a7a' },
    intro: [L('新街坊来啦?我是兰姨,和瑞叔在这开洗衣铺。', "A new neighbour? I'm Aunt Lan. Uncle Rui and I run the laundry here.", '新街坊嚟咗呀?我系兰姨,同瑞叔喺度开洗衣铺。')],
    ask: [L('有件旗袍要赶着交货。你帮我搓洗几下,再用瑞叔的熨斗把褶子熨平,行吗?', "There's a cheongsam due today. Could you give it a good scrub, then run Uncle Rui's iron over the creases?", '有件旗袍赶住交货。你帮我搓几下,再用瑞叔个烫斗烫平啲折,得唔得?')],
    thanks: [
      L('洗得干净,熨得平整,多谢你。', 'Clean and smooth. Thank you.', '洗得干净,烫得平直,多谢你。'),
      L('旗袍剪裁贴身,西关的小姐太太过节、会客都爱穿,又温婉又时髦。', 'A cheongsam is cut close to the figure. The ladies of Xiguan wore it for festivals and visits: graceful and modern at once.', '旗袍剪裁贴身,西关啲小姐太太过节、见客都钟意着,又斯文又时髦。'),
    ],
    again: [L('西装唐装、旗袍长衫,有要洗要熨的就拿来。', 'Western suits, Chinese jackets, cheongsams, changshan (long gowns): bring anything that needs washing or pressing.', '西装唐装、旗袍长衫,有嘢要洗要烫就攞嚟。')],
  },
  {
    id: 'ruishu', scene: 'courtyard', x: -6.9, z: -8.3, h: 1.7, quest: 'qipao',
    name: L('瑞叔', 'Uncle Rui', '瑞叔'),
    role: L('瑞记洗衣铺 · 裁缝', "Rui’s Tailor & Laundry · Tailor", '瑞记洗衣铺 · 裁缝佬'),
    look: { skin: '#f0c9a0', hair: '#1a120c', top: '#efe9dc', bottom: '#4a4a48', vest: '#8a8a86', glasses: true },
    intro: [L('你好你好,我是瑞叔。', "Hello, hello. I'm Uncle Rui.", '你好你好,我系瑞叔。')],
    ask: [L('做街坊嘛,能帮就帮。兰姨那件旗袍,你搭把手,洗一洗、熨一熨?', "Neighbours help each other out. That cheongsam of Aunt Lan's, could you lend a hand with the washing and pressing?", '做街坊啫,帮得就帮。兰姨件旗袍,你帮下手,洗下、烫下?')],
    thanks: [
      L('好,好,平平整整。', 'Good, good. Nice and flat.', '好,好,平平直直。'),
      L('做衣服和做人一样,能忍就忍,慢工出细活。旗袍讲究的就是这份细。', 'Tailoring is like life: endure it if you can, and fine work takes time. A cheongsam is all about that care.', '做衫同做人一样,忍得咪忍,慢工出细货。旗袍讲究嘅就系呢份细。'),
    ],
    again: [L('多一事不如少一事……你慢慢逛。', 'Better fewer troubles than more... Take your time looking around.', '多一事不如少一事……你慢慢行。')],
  },
  {
    id: 'jinyisheng', scene: 'courtyard', x: 20.6, z: 3.6, h: 1.7, quest: 'herbs',
    name: L('金医生', 'Dr. Kim', '金医生'),
    role: L('惠民诊所 · 老医生', 'Huimin Clinic · Elderly doctor', '惠民诊所 · 老医生'),
    look: { skin: '#f0c9a0', hair: '#2a2420', top: '#b3c2cc', bottom: '#3a3a40', vest: '#3a3a40', glasses: true, tie: true, balding: true },
    intro: [L('不要紧,让我看看……嗯,气色不错,是新来的街坊吧?', "It’s all right; let me take a look... Hm, good colour. You must be the new neighbour.", '唔紧要,畀我睇下……唔,气色唔错,系新嚟嘅街坊啦?')],
    ask: [L('年轻人,来得正好。帮我把这几味药材放进对应的药柜抽屉,顺便认一认。', "Young friend, good timing. Put these herbal medicines into the right drawers of the medicine cabinet for me, and learn their names while you're at it.", '后生仔,嚟得啱。帮我将呢几味药材放入对应嘅药柜柜桶,顺便认下。')],
    thanks: [
      L('不错,没有放错。', 'Good. Not one out of place.', '唔错,冇放错。'),
      L('金银花、菊花、夏枯草,都是煲凉茶的料。岭南湿热,喝凉茶清热祛湿——养生要趁早,记住了。', 'Honeysuckle, chrysanthemum, and self-heal all go into herbal tea. Lingnan is hot and damp, and herbal tea clears the heat. Look after your health early. Remember that.', '金银花、菊花、夏枯草,都系煲凉茶嘅料。岭南湿热,饮凉茶清热祛湿——养生要趁早,记住喇。'),
    ],
    again: [L('不要紧,让我看看……嗯,你气色不错。记得多喝凉茶。', 'It’s all right; let me take a look... Hm, good colour. Keep drinking your herbal tea.', '唔紧要,畀我睇下……唔,你气色唔错。记得饮多啲凉茶。')],
  },
  // ---------------- 骑楼街 ----------------
  {
    id: 'xiyangcai', scene: 'street', x: -19.6, z: -3.5, h: 1.7, quest: 'congee',
    name: L('西洋蔡', 'Xiyang Cai', '西洋蔡'),
    role: L('蔡祝行 · 落魄的洋行先生', 'Choi Chuk Hong · Broke ex-clerk', '蔡祝行 · 落魄嘅洋行先生'),
    look: { skin: '#f2cda0', hair: '#14100c', top: '#8a8a8e', bottom: '#8a8a8e', suit: true, tie: true },
    intro: [L('My dear,这事我懂!我西洋蔡当年可是在洋行做事的。', 'My dear, I know all about this! I, Xiyang Cai, once worked for a foreign trading house.', 'My dear,呢啲嘢我识嘅!我西洋蔡当年喺洋行做嘢㗎。')],
    ask: [L('正好来了客人!你帮我做一碗艇仔粥:接单、下料、端上桌。Easy,我教你!', "A customer, right on cue! Help me make a bowl of sampan congee: take the order, add the toppings, serve it up. Easy, I'll show you!", '啱啱有客!你帮我整碗艇仔粥:接单、落料、捧上枱。Easy,我教你!')],
    thanks: [
      L('Very good!和我当年在洋行的手艺差不多。', 'Very good! Nearly as good as my own work back at the trading house.', 'Very good!同我当年喺洋行嘅手势差唔多。'),
      L('艇仔粥最早是珠江上的船家,用刚捞上来的鱼虾煮的。Number one,全广州第一!', 'Sampan congee was first cooked by boat families on the Pearl River, with fish and shrimp fresh from the water. Number one in all of Guangzhou!', '艇仔粥最初系珠江上面啲船家,用啱啱捞上嚟嘅鱼虾煲嘅。Number one,全广州第一!'),
    ],
    again: [L('My dear,想吃粥随时来,我给你打个……九九折。', "My dear, come for congee any time. I'll give you a... one percent discount.", 'My dear,想食粥随时嚟,我同你打个……九九折。')],
  },
  {
    id: 'ameui', scene: 'street', x: 3.6, z: -3.1, h: 1.58, quest: 'cigs',
    name: L('奀妹', 'Little Mui', '奀妹'),
    role: L('巷口卖烟仔的妹子', 'The cigarette girl at the alley mouth', '巷口卖烟仔嘅妹仔'),
    look: { skin: '#f6d6b0', hair: '#14100c', top: '#a9c4dc', bottom: '#3a3a48', bob: true, clip: true, apron: '#3a3a48', tray: true },
    intro: [L('先生小姐,要买烟仔吗?……咦,你是大院新来的街坊!', "Cigarettes, sir, miss? ... Oh, you're the new neighbour from the courtyard compound!", '先生小姐,买唔买烟仔呀?……咦,你系大院新嚟嘅街坊喎!')],
    ask: [L('客人多,我忙不过来!客人要哪一盒,你帮我递过去,好不好?', "So many customers, I can't keep up! Hand each one the box they ask for, will you?", '客多到做唔切!啲客要边盒,你帮我递过去,好唔好?')],
    thanks: [
      L('多谢你!手脚真快。', "Thank you! You're quick.", '多谢你!手脚真系快。'),
      L('你知道吗,那盒雪茄是舶来货,贵得很——听说一支就抵得上佃农半年的口粮。', "You know, that box of cigars is imported and terribly dear. They say a single one is worth half a year's food for a tenant farmer.", '你知唔知,嗰盒雪茄系舶来货,贵到飞起——听讲一支就抵得佃农半年口粮。'),
    ],
    again: [L('这条骑楼街我最熟,想找哪家铺子,问我就对了。', 'Nobody knows this arcade street better than me. Looking for a shop? Just ask.', '呢条骑楼街我最熟,想搵边间铺,问我就啱喇。')],
  },
  {
    id: 'fazai', scene: 'street', x: -6.3, z: 2.7, h: 1.74, ax: 0.42, quest: 'rickshaw',
    name: L('发仔', 'Fat Jai', '发仔'),
    role: L('拉人力车的后生', 'A young rickshaw puller', '拉车仔嘅后生'),
    look: { skin: '#e8bf96', hair: '#1a120c', top: '#d9d6cc', bottom: '#5a5248', messy: true },
    intro: [L('坐、坐车吗?……哦,是新街坊啊,不好意思。', 'N-need a ride? ... Oh, a new neighbour. Sorry about that.', '坐、坐唔坐车呀?……哦,系新街坊呀,唔好意思。')],
    ask: [L('那个……能不能帮我把车拉到街那头?路上有水坑,溅到客人我要赔钱的……', 'Um... could you pull my rickshaw to the far end of the street? Mind the puddles. If a customer gets splashed, I have to pay...', '嗰个……可唔可以帮我拉架车去街尾?路上有水氹,溅亲人客我要赔钱㗎……')],
    thanks: [
      L('到了到了!多谢你,真的多谢。', 'We made it! Thank you, truly.', '到喇到喇!多谢你,真系多谢。'),
      L('我们叫它“车仔”。从前西关的人出门,最常坐的就是它。', 'We call it "che zai". In the old days it was the most common way for Xiguan folk to get around.', '我哋叫佢做“车仔”。旧阵时西关啲人出街,最常坐嘅就系佢。'),
    ],
    again: [L('今天总算开张了。拉车辛苦,但总算是凭力气吃饭。', "Got a fare at last today. Pulling a rickshaw is hard work, but it's an honest living.", '今日总算开张喇。拉车辛苦,不过总算系靠力气揾食。')],
  },
  {
    id: 'axiang', scene: 'street', x: 13, z: -6.4, h: 1.6, quest: 'slang',
    name: L('阿香', 'A-Heung', '阿香'),
    role: L('包租婆的养女', "Landlady’s adopted daughter", '包租婆嘅养女'),
    look: { skin: '#f6d6b0', hair: '#14100c', top: '#3f68b0', bottom: '#2f3a5a', braids: true, bangs: true, scarf: true, flowers: true, flowerColor: '#e9eef5' },
    intro: [L('你好呀!我是阿香,你就是新搬来的街坊吧?', "Hello! I'm A-Heung. You must be the neighbour who just moved in.", '你好呀!我系阿香,你就系新搬嚟嘅街坊啦?')],
    ask: [L('我教你三句广州话,你猜猜是什么意思,好不好?', 'Let me teach you three Cantonese sayings. Guess what each one means!', '我教你三句广州话,你估下咩意思,好唔好?')],
    thanks: [L('三句都学会啦!以后你就是半个老广。得闲饮茶!', "You've learned all three! You're half a local now. Dak haan yam cha!", '三句都识晒喇!以后你就系半个老广。得闲饮茶!')],
    again: [L('得闲饮茶呀!', 'Dak haan yam cha! (Let\'s catch up sometime!)', '得闲饮茶呀!')],
  },
];

// 阿香的俚语问答:三句,每句三选一。答错不扣分,再选就是。
export const SLANG = [
  {
    phrase: '得闲饮茶',
    voice: 'slang_yamcha',
    options: [L('有空再聚(告别时的客气话)', "Let's catch up sometime (a polite goodbye)", '得闲再聚(告别嘅客气说话)'), L('现在就去喝茶', "Let's go for tea right now", '而家就去饮茶'), L('茶已经凉了', 'The tea has gone cold', '啲茶已经冻咗')],
    answer: 0,
    explain: L('对啦!“得闲饮茶”是告别时的客气话:有空再聚。', "Right! It's what you say when parting: let's catch up when you're free.", '啱喇!“得闲饮茶”系告别嗰阵嘅客气说话:得闲再聚。'),
  },
  {
    phrase: '搞掂',
    voice: 'slang_gaodim',
    options: [L('搞砸了', 'Messed it up', '整衰咗'), L('办妥了', 'All done, sorted', '做妥咗'), L('还没开始', "Haven't started yet", '仲未开始')],
    answer: 1,
    explain: L('没错!“搞掂”就是办妥了、没问题。', 'Yes! It means the job is done and all is well.', '冇错!“搞掂”即系做妥咗、冇问题。'),
  },
  {
    phrase: '走鬼',
    voice: 'slang_zaugwai',
    options: [L('闹鬼了', 'The place is haunted', '有鬼呀'), L('跑步比赛', 'A running race', '跑步比赛'), L('小贩见巡警来了,赶紧收摊走人', 'Street hawkers packing up fast when the patrolman comes', '小贩见到巡警嚟,即刻收档走人')],
    answer: 2,
    explain: L('厉害!“走鬼”是街边小贩的暗号:巡警来了,快收摊!', "Well done! It's the street hawkers' warning cry: the patrolman is coming, pack up and go!", '犀利!“走鬼”系街边小贩嘅暗号:巡警嚟喇,快啲收档!'),
  },
];
export const SLANG_STR = {
  question: L('“{p}”是什么意思?', 'What does "{p}" mean?', '“{p}”系咩意思?'),
  wrong: L('不对哦,再想想~', 'Not quite. Try again!', '唔啱喎,再谂下~'),
  listen: L('听读音', 'Listen', '听读音'),
};
