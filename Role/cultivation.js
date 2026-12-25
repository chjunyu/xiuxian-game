window.GAME_DATA = window.GAME_DATA || {};
window.GAME_DATA.places = window.GAME_DATA.places || {};
window.GAME_DATA.cultivation = {
  "solarTerms": [
    {
      "name": "惊蛰",
      "bonusElem": "thunder",
      "label": "雷+30%",
      "mult": 1.3
    },
    {
      "name": "谷雨",
      "bonusElem": "water",
      "label": "水润+30%",
      "mult": 1.3
    },
    {
      "name": "大暑",
      "bonusElem": "fire",
      "label": "火爆+30%",
      "mult": 1.3
    },
    {
      "name": "白露",
      "bonusElem": "metal",
      "label": "金锐+25%",
      "mult": 1.25
    },
    {
      "name": "霜降",
      "bonusElem": "ice",
      "label": "冰封+30%",
      "mult": 1.3
    },
    {
      "name": "立春",
      "bonusElem": "wood",
      "label": "木愈+30%",
      "mult": 1.3
    }
  ],
  "baguaList": [
    {
      "name": "乾卦·天行",
      "desc": "阳刚锐进，暴击率偏高",
      "atk": 84,
      "def": 72,
      "spd": 80,
      "spi": 86
    },
    {
      "name": "坤卦·厚德",
      "desc": "大地承载，体魄厚实",
      "atk": 72,
      "def": 88,
      "spd": 70,
      "spi": 82
    },
    {
      "name": "震卦·惊雷",
      "desc": "动若奔雷，攻速极高",
      "atk": 82,
      "def": 70,
      "spd": 88,
      "spi": 79
    },
    {
      "name": "巽卦·随风",
      "desc": "灵动飘逸，闪避窗口长",
      "atk": 76,
      "def": 72,
      "spd": 89,
      "spi": 84
    },
    {
      "name": "坎卦·玄水",
      "desc": "润物藏锋，灵力回速快",
      "atk": 75,
      "def": 79,
      "spd": 78,
      "spi": 89
    },
    {
      "name": "离卦·明火",
      "desc": "烈焰灼魂，爆燃增伤",
      "atk": 88,
      "def": 68,
      "spd": 81,
      "spi": 83
    },
    {
      "name": "艮卦·镇山",
      "desc": "稳如泰山，受击稳固",
      "atk": 78,
      "def": 89,
      "spd": 68,
      "spi": 76
    },
    {
      "name": "兑卦·泽润",
      "desc": "机缘深厚，奇珍爆率高",
      "atk": 77,
      "def": 76,
      "spd": 82,
      "spi": 85
    }
  ],
  "dantianElems": [
    {
      "id": "fire",
      "name": "离火",
      "color": "#f97316",
      "skill": "天罡·三昧焚野"
    },
    {
      "id": "thunder",
      "name": "震雷",
      "color": "#38bdf8",
      "skill": "天罡·九霄引雷"
    },
    {
      "id": "water",
      "name": "玄水",
      "color": "#06b6d4",
      "skill": "天罡·沧浪镇岳"
    },
    {
      "id": "wood",
      "name": "青木",
      "color": "#22c55e",
      "skill": "天罡·万木回春"
    },
    {
      "id": "metal",
      "name": "庚金",
      "color": "#cbd5e1",
      "skill": "天罡·剑气凌霄"
    },
    {
      "id": "earth",
      "name": "厚土",
      "color": "#eab308",
      "skill": "天罡·山岳镇魂"
    }
  ],
  "dishaSpells": [
    {
      "id": "fire",
      "name": "🔥 引火焚瘴",
      "mp": 14,
      "color": "#fb923c"
    },
    {
      "id": "water",
      "name": "💧 呼水润地",
      "mp": 12,
      "color": "#22d3ee"
    },
    {
      "id": "acid",
      "name": "🧪 毒酸蚀甲",
      "mp": 14,
      "color": "#4ade80"
    },
    {
      "id": "thunder",
      "name": "⚡ 掌心引雷",
      "mp": 16,
      "color": "#60a5fa"
    }
  ],
  "realmTree": [
    {
      "r": 0,
      "name": "凡人境 · 序章",
      "combo": "奠基",
      "desc": "择18般武器，练技巧熟练度，开凡乡小家园，战山野精怪。"
    },
    {
      "r": 1,
      "name": "1. 感气境 · 开丹田",
      "combo": "1 技",
      "desc": "选丹田主属性，开360穴窍，选器境，周身亮起3D属性灵珠。"
    },
    {
      "r": 2,
      "name": "2. 凝灵境 · 定阴阳",
      "combo": "1×2 = 2",
      "desc": "开丹田阴阳护盾、360神窍，铸本命器坯（男角色女武器），融2辅材。"
    },
    {
      "r": 3,
      "name": "3. 筑台境 · 三才天地人",
      "combo": "2（固基）",
      "desc": "筑道基、炼体铸器完成，引天地人三气开自身空白小世界。"
    },
    {
      "r": 4,
      "name": "4. 筑灵境 · 寻四相",
      "combo": "2×4 = 8",
      "desc": "捕捉4只灵兽补齐小世界四柱。"
    },
    {
      "r": 5,
      "name": "5. 铭纹境 · 补五行",
      "combo": "8×5 = 40",
      "desc": "将万物天材地宝与理化生道痕刻入道基。"
    },
    {
      "r": 6,
      "name": "6. 御灵境 · 历六道",
      "combo": "1×40 = 40",
      "desc": "历六道劫化身6种生物闯新关，100%得特殊灵体。"
    },
    {
      "r": 7,
      "name": "7. 养灵境 · 开七星",
      "combo": "40+7 = 47",
      "desc": "器开灵智，开北斗七星直指丹田北极星，每星创1技。"
    },
    {
      "r": 8,
      "name": "8. 化胎境 · 体八卦",
      "combo": "40×8 = 320",
      "desc": "本命器化形；开八卦8宫与生门死门收徒试炼；小天道托管。"
    },
    {
      "r": 9,
      "name": "9. 化神境 · 九九归一",
      "combo": "斩道 vs 九脉",
      "desc": "硬核斩道（主技+50%旁支-70%）或 九脉同修（9技连锁共振）。"
    },
    {
      "r": 10,
      "name": "10. 破天境 · 走出世界",
      "combo": "破天无界",
      "desc": "打破天道90桎梏，跨越九州与24星辰壁垒。"
    }
  ],
  "achievements": [
    {
      "id": "a1",
      "name": "1. 开路",
      "quote": "少年开始你的征程吧",
      "type": "main",
      "playable": true
    },
    {
      "id": "a2",
      "name": "2. 定阴阳",
      "quote": "事都是有两面的",
      "type": "main",
      "playable": false
    },
    {
      "id": "a3",
      "name": "3. 开界",
      "quote": "这世界以你为尊（空的世界）",
      "type": "main",
      "playable": false
    },
    {
      "id": "a4",
      "name": "4. 修4柱",
      "quote": "世界是需要支柱的（为界立柱）",
      "type": "main",
      "playable": false
    },
    {
      "id": "a5",
      "name": "5. 轮转不息",
      "quote": "世界的运行之道（生生不息）",
      "type": "main",
      "playable": false
    },
    {
      "id": "a6",
      "name": "6. 补灵韵",
      "quote": "给这世界加点颜色吧（种种草吧）",
      "type": "main",
      "playable": false
    },
    {
      "id": "a7",
      "name": "7. 养生灵",
      "quote": "这世界空荡荡的（开始养殖）",
      "type": "main",
      "playable": false
    },
    {
      "id": "a8",
      "name": "8. 孕自生",
      "quote": "最忠诚的世界（开始生灵智）",
      "type": "main",
      "playable": false
    },
    {
      "id": "a9",
      "name": "9. 道道化神",
      "quote": "孩子，你的路走通了",
      "type": "main",
      "playable": false
    },
    {
      "id": "a10",
      "name": "10. 走出了世界",
      "quote": "孩子，你长大了",
      "type": "main",
      "playable": false
    },
    {
      "id": "h_mentor",
      "name": "拜师学艺",
      "quote": "踏入仙途的第一盏引路灯",
      "type": "life",
      "playable": true
    },
    {
      "id": "h_teach",
      "name": "传道授业",
      "quote": "培养下一个天才",
      "type": "life",
      "playable": false
    },
    {
      "id": "h_master",
      "name": "授业恩师",
      "quote": "你或许能成为一个好师父",
      "type": "life",
      "playable": false
    },
    {
      "id": "h_love",
      "name": "爱的延续",
      "quote": "共同培养新生命吧",
      "type": "life",
      "playable": true
    },
    {
      "id": "h_return",
      "name": "反哺天地",
      "quote": "死了就反哺天地（无道侣无子嗣）",
      "type": "life",
      "playable": true
    },
    {
      "id": "h_sky",
      "name": "翻天",
      "quote": "天道忌满，人道忌全（被雷劈吧）",
      "type": "life",
      "playable": true
    },
    {
      "id": "h_home",
      "name": "归家",
      "quote": "孩子回来了",
      "type": "life",
      "playable": true
    }
  ]
};
