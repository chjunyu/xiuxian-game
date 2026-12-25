window.GAME_DATA = window.GAME_DATA || {};
window.GAME_DATA.places = window.GAME_DATA.places || {};
window.GAME_DATA.places.village = {
  "id": "village",
  "name": "新手村 · 青云盆地",
  "size": 120,
  "bounds": {
    "minX": -53,
    "maxX": 53,
    "minZ": -50,
    "maxZ": 50
  },
  "spawn": {
    "x": 0,
    "z": 44,
    "yaw": 3.14159
  },
  "lighting": {
    "clearColor": [
      0.76,
      0.85,
      0.84
    ],
    "fogRange": [
      26,
      128
    ],
    "lightDir": [
      0.65,
      0.92,
      0.55
    ]
  },
  "stream": {
    "minX": -20,
    "maxX": -14,
    "minZ": -44,
    "maxZ": 46,
    "bridgesZ": [
      22,
      -8
    ]
  },
  "buildings": [
    {
      "type": "paifang",
      "x": 0,
      "z": 47.5,
      "scale": 1,
      "label": "村口牌坊"
    },
    {
      "type": "chief_hall",
      "x": 0,
      "z": -2.5,
      "scale": 1.15,
      "label": "村长屋/祠堂"
    },
    {
      "type": "chinese_house",
      "x": -10.5,
      "z": 30,
      "scale": 0.92,
      "label": "玩家初始小屋"
    },
    {
      "type": "chinese_house",
      "x": 11,
      "z": 29,
      "scale": 0.95,
      "label": "东侧民居A"
    },
    {
      "type": "chinese_house",
      "x": 12,
      "z": 11,
      "scale": 0.9,
      "label": "东侧民居B"
    },
    {
      "type": "pavilion",
      "x": -9,
      "z": 11,
      "scale": 1,
      "roofColor": "#166534",
      "label": "药师摊位棚"
    },
    {
      "type": "pavilion",
      "x": 25,
      "z": 18,
      "scale": 1,
      "roofColor": "#78350f",
      "label": "铁匠铺棚"
    },
    {
      "type": "furnace",
      "x": 27.2,
      "z": 18,
      "scale": 1,
      "label": "铁匠露天熔炉"
    },
    {
      "type": "low_fence",
      "x": 26,
      "z": 5,
      "scale": 1,
      "label": "铁匠矿山矮篱笆"
    },
    {
      "type": "wooden_bridge",
      "x": -17,
      "z": 22,
      "scale": 1,
      "label": "南侧小木桥"
    },
    {
      "type": "wooden_bridge",
      "x": -17,
      "z": -8,
      "scale": 1,
      "label": "北侧小木桥"
    },
    {
      "type": "waterwheel",
      "x": -21.2,
      "z": 28,
      "scale": 1,
      "label": "稻田水车"
    },
    {
      "type": "scarecrow",
      "x": -35,
      "z": 23,
      "scale": 1,
      "label": "稻草人"
    },
    {
      "type": "minecart",
      "x": 28,
      "z": -8,
      "scale": 1,
      "label": "木制矿车"
    },
    {
      "type": "north_temple",
      "x": 0,
      "z": -44,
      "scale": 1,
      "label": "北山破旧道观与传送阵"
    }
  ],
  "plants": [
    {
      "type": "ancient_tree",
      "x": 5.4,
      "z": 18,
      "scale": 1
    },
    {
      "type": "rice_patch",
      "x": -31,
      "z": 18,
      "scale": 1
    },
    {
      "type": "rice_patch",
      "x": -39,
      "z": 25,
      "scale": 1
    },
    {
      "type": "rice_patch",
      "x": -33,
      "z": 32,
      "scale": 1
    },
    {
      "type": "rice_patch",
      "x": -42,
      "z": 14,
      "scale": 1
    },
    {
      "type": "pine_tree",
      "x": -25,
      "z": -4,
      "scale": 1
    },
    {
      "type": "pine_tree",
      "x": -30,
      "z": -8,
      "scale": 1.15
    },
    {
      "type": "pine_tree",
      "x": -24,
      "z": -14,
      "scale": 0.95
    },
    {
      "type": "pine_tree",
      "x": -34,
      "z": -12,
      "scale": 1.25
    },
    {
      "type": "pine_tree",
      "x": -42,
      "z": -10,
      "scale": 1.1
    },
    {
      "type": "pine_tree",
      "x": -27,
      "z": -22,
      "scale": 1.2
    },
    {
      "type": "pine_tree",
      "x": -36,
      "z": -22,
      "scale": 1.35
    },
    {
      "type": "pine_tree",
      "x": -46,
      "z": -18,
      "scale": 1.3
    },
    {
      "type": "pine_tree",
      "x": -23,
      "z": -30,
      "scale": 1.25
    },
    {
      "type": "pine_tree",
      "x": -31,
      "z": -32,
      "scale": 1.4
    },
    {
      "type": "pine_tree",
      "x": -48,
      "z": -28,
      "scale": 1.45
    },
    {
      "type": "pine_tree",
      "x": -51,
      "z": -38,
      "scale": 1.5
    },
    {
      "type": "pine_tree",
      "x": -46,
      "z": -46,
      "scale": 1.4
    },
    {
      "type": "pine_tree",
      "x": -34,
      "z": -46,
      "scale": 1.35
    },
    {
      "type": "pine_tree",
      "x": -26,
      "z": -42,
      "scale": 1.2
    }
  ],
  "interactables": [
    {
      "id": "chief",
      "kind": "npc",
      "role": "chief",
      "x": 0,
      "z": 4,
      "label": "村长（主线）"
    },
    {
      "id": "cushion",
      "kind": "cushion",
      "x": -10,
      "z": 26,
      "label": "玩家小屋·打坐蒲团"
    },
    {
      "id": "herbalist",
      "kind": "npc",
      "role": "herbalist",
      "x": -9,
      "z": 11,
      "label": "药师摊位"
    },
    {
      "id": "smith",
      "kind": "npc",
      "role": "smith",
      "x": 23,
      "z": 18,
      "label": "铁匠铺·老铁匠"
    },
    {
      "id": "portal",
      "kind": "portal",
      "x": 0,
      "z": -44,
      "label": "北山·仙门传送阵"
    },
    {
      "id": "rice1",
      "kind": "rice",
      "x": -31,
      "z": 18,
      "label": "发光灵谷"
    },
    {
      "id": "rice2",
      "kind": "rice",
      "x": -38,
      "z": 24,
      "label": "发光灵谷"
    },
    {
      "id": "rice3",
      "kind": "rice",
      "x": -32,
      "z": 31,
      "label": "发光灵谷"
    },
    {
      "id": "rice4",
      "kind": "rice",
      "x": -42,
      "z": 16,
      "label": "发光灵谷"
    },
    {
      "id": "herb1",
      "kind": "herb",
      "x": -27,
      "z": -13,
      "label": "灵雾草药"
    },
    {
      "id": "herb2",
      "kind": "herb",
      "x": -36,
      "z": -19,
      "label": "灵雾草药"
    },
    {
      "id": "herb3",
      "kind": "herb",
      "x": -31,
      "z": -27,
      "label": "灵雾草药"
    },
    {
      "id": "ore1",
      "kind": "ore",
      "x": 29,
      "z": -10,
      "label": "露天铁矿"
    },
    {
      "id": "ore2",
      "kind": "ore",
      "x": 36,
      "z": -17,
      "label": "灵石铁矿"
    },
    {
      "id": "ore3",
      "kind": "ore",
      "x": 43,
      "z": -13,
      "label": "露天铁矿"
    },
    {
      "id": "ore4",
      "kind": "ore",
      "x": 33,
      "z": -25,
      "label": "灵石铁矿"
    }
  ],
  "monsters": [
    {
      "kind": "bug",
      "x": -34,
      "z": 21
    },
    {
      "kind": "bug",
      "x": -40,
      "z": 27
    },
    {
      "kind": "bug",
      "x": -35,
      "z": 14
    },
    {
      "kind": "rabbit",
      "x": -29,
      "z": -16
    },
    {
      "kind": "rabbit",
      "x": -38,
      "z": -24
    },
    {
      "kind": "golem_ore",
      "x": 34,
      "z": -14
    },
    {
      "kind": "golem_ore",
      "x": 40,
      "z": -22
    },
    {
      "kind": "boar_boss",
      "x": -40,
      "z": -38
    }
  ],
  "mountainRidges": [
    {
      "x": -58,
      "z": -50,
      "w": 24,
      "h": 18,
      "d": 22
    },
    {
      "x": 58,
      "z": -50,
      "w": 24,
      "h": 20,
      "d": 22
    },
    {
      "x": -60,
      "z": 0,
      "w": 16,
      "h": 15,
      "d": 42
    },
    {
      "x": 60,
      "z": 0,
      "w": 16,
      "h": 16,
      "d": 42
    },
    {
      "x": -56,
      "z": 52,
      "w": 24,
      "h": 14,
      "d": 18
    },
    {
      "x": 56,
      "z": 52,
      "w": 24,
      "h": 14,
      "d": 18
    },
    {
      "x": -26,
      "z": 58,
      "w": 28,
      "h": 11,
      "d": 14
    },
    {
      "x": 26,
      "z": 58,
      "w": 28,
      "h": 11,
      "d": 14
    }
  ]
};
