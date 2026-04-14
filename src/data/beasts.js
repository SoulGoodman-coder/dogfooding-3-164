export const beasts = [
  {
    id: 'qinglong',
    name: '青龙',
    pinyin: 'Qīng Lóng',
    category: ['四灵', '鳞虫'],
    tags: ['神兽', '东方'],
    source: '《山海经》·《淮南子》',
    meaning: '青龙为四灵之首，主东方，属木，代表春季与生机。其形如长蛇，集鹿角、鹰爪、鱼鳞于一身，守护东方疆域，象征尊贵与权威。',
    position: { x: 0, y: 0, z: 8 },
    color: 0x00ffaa,
    effect: 'cloud'
  },
  {
    id: 'baihu',
    name: '白虎',
    pinyin: 'Bái Hǔ',
    category: ['四灵', '毛虫'],
    tags: ['神兽', '西方'],
    source: '《山海经》·《淮南子》',
    meaning: '白虎主西方，属金，代表秋季与肃杀。身为白色条纹虎，额有王字，为西方守护神，象征正义与勇猛，能镇守邪祟。',
    position: { x: 8, y: 0, z: 0 },
    color: 0xffdd44,
    effect: 'wind'
  },
  {
    id: 'zhuque',
    name: '朱雀',
    pinyin: 'Zhū Què',
    category: ['四灵', '羽虫'],
    tags: ['神兽', '南方'],
    source: '《山海经》·《淮南子》',
    meaning: '朱雀主南方，属火，代表夏季与炽热。其形如凤凰，羽色赤红，鸣声清越，为南方守护神，象征祥瑞与重明。',
    position: { x: 0, y: 0, z: -8 },
    color: 0xff4422,
    effect: 'fire'
  },
  {
    id: 'xuanwu',
    name: '玄武',
    pinyin: 'Xuán Wǔ',
    category: ['四灵', '介虫'],
    tags: ['神兽', '北方'],
    source: '《山海经》·《淮南子》',
    meaning: '玄武主北方，属水，代表冬季与玄冥。身为龟蛇合体，黑色鳞甲，为北方守护神，象征长寿与智慧，镇守北疆。',
    position: { x: -8, y: 0, z: 0 },
    color: 0x4488ff,
    effect: 'water'
  },
  {
    id: 'taotie',
    name: '饕餮',
    pinyin: 'Tāo Tiè',
    category: ['四凶'],
    tags: ['凶兽', '贪欲'],
    source: '《山海经》·《吕氏春秋》',
    meaning: '饕餮为四凶之一，贪婪无度。其形兽身人面，目在腋下，贪于饮食。象征贪欲之祸，常用于青铜器纹饰以示警戒。',
    position: { x: 5.5, y: 0, z: 5.5 },
    color: 0x660066,
    effect: 'smoke'
  },
  {
    id: 'hundun',
    name: '混沌',
    pinyin: 'Hùn Dùn',
    category: ['四凶'],
    tags: ['凶兽', '愚昧'],
    source: '《山海经》·《神异经》',
    meaning: '混沌为四凶之一，颠倒是非。其形如犬，有目不见，有耳不闻，象征蒙昧与混乱。相传为帝鸿氏之后裔。',
    position: { x: -5.5, y: 0, z: 5.5 },
    color: 0x888888,
    effect: 'dark'
  },
  {
    id: 'taowu',
    name: '梼杌',
    pinyin: 'Táo Wù',
    category: ['四凶'],
    tags: ['凶兽', '顽固'],
    source: '《山海经》·《左传》',
    meaning: '梼杌为四凶之一，顽固不化。其形似虎，毛长二尺，人面猪牙，凶顽无比。象征冥顽不灵，为西方之荒神。',
    position: { x: 5.5, y: 0, z: -5.5 },
    color: 0x884422,
    effect: 'thorn'
  },
  {
    id: 'qionggi',
    name: '穷奇',
    pinyin: 'Qióng Qí',
    category: ['四凶'],
    tags: ['凶兽', '邪恶'],
    source: '《山海经》·《淮南子》',
    meaning: '穷奇为四凶之一，助恶惩善。其形如牛，刺猬毛皮，声如狗吠。象征背信弃义，为北方之荒神，所至之处大旱。',
    position: { x: -5.5, y: 0, z: -5.5 },
    color: 0x33aa66,
    effect: 'corruption'
  },
  {
    id: 'qilin',
    name: '麒麟',
    pinyin: 'Qí Lín',
    category: ['祥瑞', '鳞虫'],
    tags: ['瑞兽', '仁兽'],
    source: '《山海经》·《麒麟赋》',
    meaning: '麒麟为瑞兽之王，仁慈祥和。鹿角牛尾鱼鳞身，足踏祥云，蹄不踏生草。象征圣明盛世出现，仁德之君在位则麒麟至。',
    position: { x: 3, y: 0, z: 0 },
    color: 0xffaa00,
    effect: 'aura'
  },
  {
    id: 'fenghuang',
    name: '凤凰',
    pinyin: 'Fèng Huáng',
    category: ['祥瑞', '羽虫'],
    tags: ['瑞兽', '百鸟之王'],
    source: '《山海经》·《说文解字》',
    meaning: '凤凰为百鸟之王，火之精灵。头部似鸡，颈部似燕，背部似龟，翼展千里。象征天下太平，亦象征爱情与忠贞。',
    position: { x: -3, y: 0, z: 0 },
    color: 0xff6688,
    effect: 'feather'
  },
  {
    id: 'baize',
    name: '白泽',
    pinyin: 'Bái Zé',
    category: ['祥瑞'],
    tags: ['瑞兽', '神兽'],
    source: '《山海经》·《抱朴子》',
    meaning: '白泽为神兽之首，通万物之情。狮身羊角，面白毛润，能言人语。相传黄帝巡游时曾见白泽，晓喻天下鬼神之事。',
    position: { x: 0, y: 0, z: 3 },
    color: 0xffffff,
    effect: 'wisdom'
  },
  {
    id: 'baihu2',
    name: '九尾狐',
    pinyin: 'Jiǔ Wěi Hú',
    category: ['祥瑞', '毛虫'],
    tags: ['瑞兽', '灵兽'],
    source: '《山海经》·《吴越春秋》',
    meaning: '九尾狐为灵兽，千年方生九尾。青色毛发，尾分九枝。象征祥瑞与多子，大禹治水时曾娶涂山氏九尾狐为妻。',
    position: { x: 0, y: 0, z: -3 },
    color: 0xff88aa,
    effect: 'spirit'
  }
]

export const categories = [
  { id: 'all', name: '全部' },
  { id: '四灵', name: '四灵' },
  { id: '四凶', name: '四凶' },
  { id: '祥瑞', name: '祥瑞' },
  { id: '鳞虫', name: '鳞虫' },
  { id: '羽虫', name: '羽虫' },
  { id: '毛虫', name: '毛虫' },
  { id: '介虫', name: '介虫' }
]
