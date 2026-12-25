window.GAME_DATA = window.GAME_DATA || {};
window.GAME_DATA.places = window.GAME_DATA.places || {};
window.GAME_DATA.places.tomb = {
  "id": "tomb",
  "name": "青州古修残墓",
  "lighting": {
    "clearColor": [
      0.06,
      0.05,
      0.09
    ],
    "fogRange": [
      0,
      0
    ],
    "lightDir": [
      0.55,
      0.95,
      0.45
    ]
  },
  "floorColor": "#241f31",
  "buildings": [
    {
      "type": "tomb_pillar",
      "x": -9.5,
      "z": -6.9,
      "scale": 1
    },
    {
      "type": "tomb_pillar",
      "x": -3.2,
      "z": -6.9,
      "scale": 1
    },
    {
      "type": "tomb_pillar",
      "x": 3.2,
      "z": -6.9,
      "scale": 1
    },
    {
      "type": "tomb_pillar",
      "x": 9.5,
      "z": -6.9,
      "scale": 1
    }
  ],
  "hazards": [
    {
      "type": "gas",
      "x": 295,
      "y": 180,
      "r": 46,
      "ttl": 999
    },
    {
      "type": "gas",
      "x": 425,
      "y": 285,
      "r": 48,
      "ttl": 999
    },
    {
      "type": "water",
      "x": 410,
      "y": 170,
      "r": 44,
      "ttl": 999
    }
  ],
  "chests": [
    {
      "x": 345,
      "y": 145,
      "secret": false,
      "label": "前人石棺"
    },
    {
      "x": 525,
      "y": 230,
      "secret": false,
      "label": "古修主棺"
    },
    {
      "x": 535,
      "y": 130,
      "secret": true,
      "label": "真图密室·逆天遗蜕"
    }
  ],
  "monsters": [
    {
      "kind": "corpse",
      "x": 300,
      "y": 185
    },
    {
      "kind": "corpse",
      "x": 425,
      "y": 285
    },
    {
      "kind": "bronze",
      "x": 415,
      "y": 175
    },
    {
      "kind": "tomb_boss",
      "x": 530,
      "y": 235
    }
  ]
};
