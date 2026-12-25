window.GAME_DATA = window.GAME_DATA || {};
window.GAME_DATA.places = window.GAME_DATA.places || {};
window.GAME_DATA.plants = {
  "ancient_tree": {
    "name": "村中心古树",
    "trunk": {
      "w": 1.6,
      "h": 4,
      "d": 1.6,
      "color": "#5c3a21"
    },
    "roots": {
      "w": 2.5,
      "h": 0.7,
      "d": 2.5,
      "color": "#451a03"
    },
    "canopyLayers": [
      {
        "w": 6.4,
        "h": 2,
        "d": 6.4,
        "y": 4.8,
        "color": "#15803d",
        "emissive": 0
      },
      {
        "w": 4.8,
        "h": 1.7,
        "d": 4.8,
        "y": 6.3,
        "color": "#22c55e",
        "emissive": 0
      },
      {
        "w": 3,
        "h": 1.2,
        "d": 3,
        "y": 7.4,
        "color": "#86efac",
        "emissive": 0.2
      }
    ],
    "petals": {
      "count": 8,
      "colors": [
        "#7AF0FF",
        "#FFD166"
      ],
      "radius": 3.1
    },
    "colliders": [
      {
        "ox": 0,
        "oy": 0,
        "oz": 0,
        "w": 1.9,
        "h": 4.2,
        "d": 1.9,
        "solid": true
      }
    ]
  },
  "pine_tree": {
    "name": "森林松树",
    "trunk": {
      "w": 0.55,
      "h": 2.2,
      "d": 0.55,
      "color": "#5c3a21"
    },
    "canopyLayers": [
      {
        "w": 2.5,
        "h": 1.3,
        "d": 2.5,
        "y": 2.5,
        "color": "#166534",
        "emissive": 0
      },
      {
        "w": 1.8,
        "h": 1.1,
        "d": 1.8,
        "y": 3.5,
        "color": "#15803d",
        "emissive": 0
      },
      {
        "w": 1,
        "h": 0.9,
        "d": 1,
        "y": 4.3,
        "color": "#22c55e",
        "emissive": 0
      }
    ],
    "colliders": [
      {
        "ox": 0,
        "oy": 0,
        "oz": 0,
        "w": 0.75,
        "h": 3.6,
        "d": 0.75,
        "solid": true
      }
    ]
  },
  "rice_patch": {
    "name": "灵谷稻田簇",
    "waterColor": "#6BA8A9",
    "ridgeColor": "#7c6f52",
    "stalkColors": [
      "#ca8a04",
      "#eab308"
    ],
    "w": 8.4,
    "d": 6.2,
    "swaySpeed": 2.4,
    "colliders": []
  },
  "rice_node": {
    "name": "发光灵谷",
    "color": "#facc15",
    "sparkColor": "#fef08a",
    "w": 0.9,
    "h": 1.15,
    "d": 0.9,
    "colliders": []
  },
  "herb_node": {
    "name": "灵雾草药",
    "color": "#22c55e",
    "sparkColor": "#86efac",
    "w": 0.75,
    "h": 0.75,
    "d": 0.75,
    "colliders": []
  },
  "home_herb": {
    "name": "青木灵草圃",
    "soilColor": "#713f12",
    "leafColors": [
      "#22c55e",
      "#4ade80"
    ],
    "colliders": [
      {
        "ox": 0,
        "oy": 0,
        "oz": 0,
        "w": 1.1,
        "h": 0.35,
        "d": 1.1,
        "solid": true
      }
    ]
  }
};
