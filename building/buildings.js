window.GAME_DATA = window.GAME_DATA || {};
window.GAME_DATA.places = window.GAME_DATA.places || {};
window.GAME_DATA.buildings = {
  "chinese_house": {
    "name": "中式民居",
    "wallColor": "#e2d9c8",
    "baseColor": "#64748b",
    "pillarColor": "#5c3a21",
    "doorColor": "#78350f",
    "roofColor": "#334155",
    "lanternColor": "#f97316",
    "colliders": [
      {
        "ox": 0,
        "oy": 0,
        "oz": 0,
        "w": 5.5,
        "h": 3.45,
        "d": 4.3,
        "solid": true
      }
    ]
  },
  "chief_hall": {
    "name": "村长屋/祠堂",
    "wallColor": "#e2d9c8",
    "baseColor": "#64748b",
    "pillarColor": "#5c3a21",
    "doorColor": "#78350f",
    "roofColor": "#1e293b",
    "lanternColor": "#f97316",
    "goldPlaque": true,
    "colliders": [
      {
        "ox": 0,
        "oy": 0,
        "oz": 0,
        "w": 5.5,
        "h": 3.55,
        "d": 4.3,
        "solid": true
      }
    ]
  },
  "paifang": {
    "name": "村口牌坊",
    "pillarColor": "#991b1b",
    "beamColor": "#78350f",
    "roofColor": "#1e293b",
    "plaqueColor": "#f59e0b",
    "colliders": [
      {
        "ox": -3.6,
        "oy": 0,
        "oz": 0,
        "w": 0.75,
        "h": 5.2,
        "d": 0.75,
        "solid": true
      },
      {
        "ox": 3.6,
        "oy": 0,
        "oz": 0,
        "w": 0.75,
        "h": 5.2,
        "d": 0.75,
        "solid": true
      },
      {
        "ox": 0,
        "oy": 4.6,
        "oz": 0,
        "w": 10.6,
        "h": 1,
        "d": 1.6,
        "solid": true
      }
    ]
  },
  "pavilion": {
    "name": "开放式凉亭棚子",
    "baseColor": "#64748b",
    "pillarColor": "#5c3a21",
    "roofColor": "#78350f",
    "colliders": [
      {
        "ox": -2,
        "oy": 0,
        "oz": -1.8,
        "w": 0.36,
        "h": 2.9,
        "d": 0.36,
        "solid": true
      },
      {
        "ox": 2,
        "oy": 0,
        "oz": -1.8,
        "w": 0.36,
        "h": 2.9,
        "d": 0.36,
        "solid": true
      },
      {
        "ox": -2,
        "oy": 0,
        "oz": 1.8,
        "w": 0.36,
        "h": 2.9,
        "d": 0.36,
        "solid": true
      },
      {
        "ox": 2,
        "oy": 0,
        "oz": 1.8,
        "w": 0.36,
        "h": 2.9,
        "d": 0.36,
        "solid": true
      },
      {
        "ox": 0,
        "oy": 2.85,
        "oz": 0,
        "w": 5.2,
        "h": 0.55,
        "d": 4.8,
        "solid": true
      }
    ]
  },
  "furnace": {
    "name": "露天熔炉与铁砧",
    "stoneColor": "#44403c",
    "fireColor": "#FF7A29",
    "coreColor": "#fde047",
    "colliders": [
      {
        "ox": 0,
        "oy": 0,
        "oz": 0,
        "w": 2,
        "h": 2,
        "d": 2,
        "solid": true
      },
      {
        "ox": -2.8,
        "oy": 0,
        "oz": 1.6,
        "w": 1.2,
        "h": 0.72,
        "d": 0.75,
        "solid": true
      },
      {
        "ox": -2.7,
        "oy": 0,
        "oz": -2.2,
        "w": 2.1,
        "h": 1.4,
        "d": 0.35,
        "solid": true
      }
    ]
  },
  "wooden_bridge": {
    "name": "溪流小木桥",
    "deckColor": "#92400e",
    "railColor": "#78350f",
    "colliders": [
      {
        "ox": 0,
        "oy": 0.34,
        "oz": -2.12,
        "w": 7.4,
        "h": 0.88,
        "d": 0.28,
        "solid": true
      },
      {
        "ox": 0,
        "oy": 0.34,
        "oz": 2.12,
        "w": 7.4,
        "h": 0.88,
        "d": 0.28,
        "solid": true
      }
    ]
  },
  "minecart": {
    "name": "木制矿车",
    "woodColor": "#78350f",
    "oreColor": "#4EE2EC",
    "colliders": [
      {
        "ox": 0,
        "oy": 0,
        "oz": 0,
        "w": 1.9,
        "h": 1.25,
        "d": 1.3,
        "solid": true
      }
    ]
  },
  "ore_node": {
    "name": "露天灵矿石",
    "rockColor": "#475569",
    "crystalColors": [
      "#4EE2EC",
      "#FFD166"
    ],
    "colliders": [
      {
        "ox": 0,
        "oy": 0,
        "oz": 0,
        "w": 1.45,
        "h": 1.25,
        "d": 1.35,
        "solid": true
      }
    ]
  },
  "north_temple": {
    "name": "北山破旧道观与传送阵",
    "pillarColor": "#991b1b",
    "roofColor": "#334155",
    "runeColors": [
      "#4EE2EC",
      "#FFD166",
      "#7AF0FF"
    ],
    "colliders": [
      {
        "ox": -6.5,
        "oy": 0,
        "oz": -5,
        "w": 1,
        "h": 4.9,
        "d": 1,
        "solid": true
      },
      {
        "ox": 6.5,
        "oy": 0,
        "oz": -5,
        "w": 1,
        "h": 4.9,
        "d": 1,
        "solid": true
      }
    ]
  },
  "stone_coffin": {
    "name": "古墓石棺",
    "bodyColor": "#78350f",
    "lidColor": "#a16207",
    "secretColor": "#facc15",
    "colliders": [
      {
        "ox": 0,
        "oy": 0,
        "oz": 0,
        "w": 1.55,
        "h": 0.86,
        "d": 1,
        "solid": true
      }
    ]
  },
  "spirit_core": {
    "name": "家园灵脉阵心",
    "baseColor": "#334155",
    "crystalColor": "#38bdf8",
    "colliders": [
      {
        "ox": 0,
        "oy": 0,
        "oz": 0,
        "w": 1.9,
        "h": 1.6,
        "d": 1.9,
        "solid": true
      }
    ]
  },
  "arrow_tower": {
    "name": "五行箭塔",
    "bodyColor": "#78350f",
    "roofColor": "#f59e0b",
    "colliders": [
      {
        "ox": 0,
        "oy": 0,
        "oz": 0,
        "w": 1.05,
        "h": 2,
        "d": 1.05,
        "solid": true
      }
    ]
  },
  "thunder_pillar": {
    "name": "引雷聚灵柱",
    "bodyColor": "#334155",
    "orbColor": "#38bdf8",
    "colliders": [
      {
        "ox": 0,
        "oy": 0,
        "oz": 0,
        "w": 0.85,
        "h": 2.3,
        "d": 0.85,
        "solid": true
      }
    ]
  },
  "tomb_pillar": {
    "name": "古墓石柱",
    "bodyColor": "#332c45",
    "flameColor": "#34d399",
    "colliders": [
      {
        "ox": 0,
        "oy": 0,
        "oz": 0,
        "w": 1.05,
        "h": 3.9,
        "d": 1.05,
        "solid": true
      }
    ]
  },
  "cushion": {
    "name": "打坐蒲团",
    "outerColor": "#b45309",
    "innerColor": "#f59e0b",
    "colliders": []
  },
  "scarecrow": {
    "name": "稻田稻草人",
    "woodColor": "#78350f",
    "hatColor": "#fde047",
    "colliders": [
      {
        "ox": 0,
        "oy": 0,
        "oz": 0,
        "w": 0.45,
        "h": 1.8,
        "d": 0.45,
        "solid": true
      }
    ]
  },
  "waterwheel": {
    "name": "木制水车",
    "woodColor": "#78350f",
    "colliders": [
      {
        "ox": 0,
        "oy": 0,
        "oz": 0,
        "w": 0.9,
        "h": 2.4,
        "d": 2.6,
        "solid": true
      }
    ]
  },
  "low_fence": {
    "name": "矮竹篱笆",
    "postColor": "#a16207",
    "railColor": "#ca8a04",
    "colliders": [
      {
        "ox": 0,
        "oy": 0,
        "oz": 0,
        "w": 15,
        "h": 0.92,
        "d": 0.35,
        "solid": true
      }
    ]
  }
};
