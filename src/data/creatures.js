export const creaturesData = [
  {
    id: 'qinglong',
    name: '青龙',
    pinyin: 'Qīng Lóng',
    category: ['siling', 'linchong'],
    source: '《礼记·礼运》、《淮南子》',
    meaning: '东方之神，主春，象征生机、权威与祥瑞，代表木德，为四灵之首，守护东方七宿。',
    color: 0x00bcd4,
    position: { x: -8, y: 0, z: -8 },
    effectType: 'cloud'
  },
  {
    id: 'baihu',
    name: '白虎',
    pinyin: 'Bái Hǔ',
    category: ['siling', 'maochong'],
    source: '《礼记·曲礼上》、《山海经》',
    meaning: '西方之神，主秋，象征军威、勇猛与辟邪，代表金德，为战神、杀伐之神，守护西方七宿。',
    color: 0xffd700,
    position: { x: 8, y: 0, z: -8 },
    effectType: 'wind'
  },
  {
    id: 'zhuque',
    name: '朱雀',
    pinyin: 'Zhū Què',
    category: ['siling', 'yuchong'],
    source: '《楚辞》、《山海经》',
    meaning: '南方之神，主夏，象征烈火、重生与光明，代表火德，浴火重生，为凤凰之尊，守护南方七宿。',
    color: 0xff5722,
    position: { x: 0, y: 0, z: -12 },
    effectType: 'fire'
  },
  {
    id: 'xuanwu',
    name: '玄武',
    pinyin: 'Xuán Wǔ',
    category: ['siling', 'jiechong'],
    source: '《楚辞·远游》、《史记》',
    meaning: '北方之神，主冬，象征长寿、智慧与稳固，代表水德，龟蛇合体，为北方水神，守护北方七宿。',
    color: 0x2196f3,
    position: { x: 0, y: 0, z: 12 },
    effectType: 'water'
  },
  {
    id: 'taotie',
    name: '饕餮',
    pinyin: 'Tāo Tiè',
    category: ['sixiong'],
    source: '《左传》、《山海经》',
    meaning: '四凶之一，羊身人面，虎齿人爪，贪吃无厌。象征贪欲与警戒，后世鼎彝多铸其形以警示。',
    color: 0x4a148c,
    position: { x: 10, y: 0, z: 4 },
    effectType: 'smoke'
  },
  {
    id: 'hundun',
    name: '混沌',
    pinyin: 'Hùn Dùn',
    category: ['sixiong'],
    source: '《庄子》、《神异经》',
    meaning: '四凶之一，其状如犬，长毛四足，似罴而无爪，有目而不见，有两耳而不闻。象征浑沌未分之道。',
    color: 0x455a64,
    position: { x: -10, y: 0, z: 4 },
    effectType: 'smoke'
  },
  {
    id: 'taowu',
    name: '梼杌',
    pinyin: 'Táo Wù',
    category: ['sixiong'],
    source: '《左传》、《史记》',
    meaning: '四凶之一，其状如虎而犬毛，人面虎足，猪口牙，尾长一丈八尺。象征顽固不化、态度凶恶。',
    color: 0x5d4037,
    position: { x: 10, y: 0, z: -4 },
    effectType: 'wind'
  },
  {
    id: 'qiongqi',
    name: '穷奇',
    pinyin: 'Qióng Qí',
    category: ['sixiong'],
    source: '《山海经》、《神异经》',
    meaning: '四凶之一，其状如虎而有翼，能飞行，知人言语。喜食忠信之人，逢争讼食正直者。象征邪恶与悖逆。',
    color: 0x37474f,
    position: { x: -10, y: 0, z: -4 },
    effectType: 'wind'
  },
  {
    id: 'qilin',
    name: '麒麟',
    pinyin: 'Qí Lín',
    category: ['xiangrui', 'maochong'],
    source: '《春秋》、《诗经》',
    meaning: '仁兽，麋身牛尾，马蹄鱼鳞，设武备而不为害，不履生虫，不折生草。象征圣王出世、太平盛世。',
    color: 0xffd700,
    position: { x: -4, y: 0, z: 0 },
    effectType: 'light'
  },
  {
    id: 'fenghuang',
    name: '凤凰',
    pinyin: 'Fèng Huáng',
    category: ['xiangrui', 'yuchong'],
    source: '《山海经》、《尚书》',
    meaning: '百鸟之王，鸡头蛇颈，燕颔龟背，鱼尾五色，非梧桐不栖，非竹实不食。象征吉祥、太平与爱情。',
    color: 0xff9800,
    position: { x: 4, y: 0, z: 0 },
    effectType: 'trail'
  },
  {
    id: 'baize',
    name: '白泽',
    pinyin: 'Bái Zé',
    category: ['xiangrui', 'maochong'],
    source: '《抱朴子》、《轩辕本纪》',
    meaning: '神兽，狮子身姿，头生两角，山羊须，能言，达于万物之情，知天下鬼神之事。象征智慧、辟邪。',
    color: 0xecf0f1,
    position: { x: -6, y: 0, z: 8 },
    effectType: 'light'
  },
  {
    id: 'jiuweihu',
    name: '九尾狐',
    pinyin: 'Jiǔ Wěi Hú',
    category: ['xiangrui', 'maochong'],
    source: '《山海经》、《吴越春秋》',
    meaning: '四脚九尾，声音如婴，食者不蛊。早期为祥瑞，象征多子多福、国运昌盛，亦象征美丽与智慧。',
    color: 0xe91e63,
    position: { x: 6, y: 0, z: 8 },
    effectType: 'trail'
  }
]

export const categories = [
  { id: 'all', name: '全部' },
  { id: 'siling', name: '四灵' },
  { id: 'sixiong', name: '四凶' },
  { id: 'xiangrui', name: '祥瑞' },
  { id: 'linchong', name: '鳞虫' },
  { id: 'yuchong', name: '羽虫' },
  { id: 'maochong', name: '毛虫' },
  { id: 'jiechong', name: '介虫' }
]
