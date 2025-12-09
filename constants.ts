import { Formation, Position, Ball } from './types';

// Images
export const DEFAULT_BANNER = 'https://i.postimg.cc/DzMYxgPX/Banner.png';
export const DEFAULT_AVATAR = 'https://i.postimg.cc/fydC2fq9/empty-avatar.png';
export const APP_LOGO = 'https://i.postimg.cc/rmkpbSJQ/LOGO-Without-Back.png';

export const PITCHES = [
  'https://i.postimg.cc/ZKj5Qzkd/pel1.png',
  'https://i.postimg.cc/K8z8SpF8/Pel2.png',
  'https://i.postimg.cc/y8d84pBY/pel3.png',
  'https://i.postimg.cc/W131LYjp/pel4.png',
  'https://i.postimg.cc/T3w3MNGL/pel5.png',
  'https://i.postimg.cc/YC9CKDkW/pel6.png'
];

export const DEFAULT_BALLS: Ball[] = [
  { id: 'b1', name: 'Classique', imageUrl: 'https://i.postimg.cc/NMLkL9S8/Sans-titre-2.png' },
  { id: 'b2', name: 'Moderne', imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6e/Football_%28soccer_ball%29.svg/1200px-Football_%28soccer_ball%29.svg.png' }
];

// --- DATABASE OF FAMOUS PLAYERS IMAGES ---
// Normalized keys (lowercase) mapped to reliable URLs
export const FAMOUS_PLAYER_IMAGES: Record<string, string> = {
  // Transfermarkt & Wiki Sources
  "lamine yamal": "https://img.a.transfermarkt.technology/portrait/header/937958-1746563945.jpg?lm=1",
  "kylian mbappé": "https://img.a.transfermarkt.technology/portrait/header/342229-1682683695.jpg?lm=1",
  "erling haaland": "https://img.a.transfermarkt.technology/portrait/header/418560-1694590614.jpg?lm=1",
  "jude bellingham": "https://img.a.transfermarkt.technology/portrait/header/581678-1693987944.jpg?lm=1",
  "vinicius junior": "https://img.a.transfermarkt.technology/portrait/header/371998-1664869583.jpg?lm=1",
  "kevin de bruyne": "https://img.a.transfermarkt.technology/portrait/header/88755-1684145612.jpg?lm=1",
  "lionel messi": "https://img.a.transfermarkt.technology/portrait/header/28003-1694590254.jpg?lm=1",
  "cristiano ronaldo": "https://img.a.transfermarkt.technology/portrait/header/8198-1694609670.jpg?lm=1",
  "rodri": "https://img.a.transfermarkt.technology/portrait/header/357565-1682509269.jpg?lm=1",
  "harry kane": "https://img.a.transfermarkt.technology/portrait/header/132098-1700212711.jpg?lm=1",
  "mohamed salah": "https://img.a.transfermarkt.technology/portrait/header/148455-1546611604.jpg?lm=1",
  "bukayo saka": "https://img.a.transfermarkt.technology/portrait/header/433177-1684155060.jpg?lm=1",
  "antoine griezmann": "https://img.a.transfermarkt.technology/portrait/header/125781-1699019623.jpg?lm=1",
  "robert lewandowski": "https://img.a.transfermarkt.technology/portrait/header/38253-1701118759.jpg?lm=1",
  "pedri": "https://img.a.transfermarkt.technology/portrait/header/683840-1620304992.jpg?lm=1",
  "gavi": "https://img.a.transfermarkt.technology/portrait/header/646740-1682686036.jpg?lm=1",
  "jamal musiala": "https://img.a.transfermarkt.technology/portrait/header/580195-1694605996.jpg?lm=1",
  "phil foden": "https://img.a.transfermarkt.technology/portrait/header/406635-1694590666.jpg?lm=1",
  "virgil van dijk": "https://img.a.transfermarkt.technology/portrait/header/139208-1694591418.jpg?lm=1",
  "achraf hakimi": "https://img.a.transfermarkt.technology/portrait/header/398073-1701292021.jpg?lm=1",
  
  // Managers
  "pep guardiola": "https://img.a.transfermarkt.technology/portrait/header/5672-1663147573.jpg?lm=1",
  "carlo ancelotti": "https://img.a.transfermarkt.technology/portrait/header/523-1696451633.jpg?lm=1",
  "jurgen klopp": "https://img.a.transfermarkt.technology/portrait/header/118-1661852467.jpg?lm=1",
  "xabi alonso": "https://img.a.transfermarkt.technology/portrait/header/5312-1697637841.jpg?lm=1",
  "zinédine zidane": "https://img.a.transfermarkt.technology/portrait/header/21283-1610720760.jpg?lm=1"
};

// Portrait Coordinates: X (0-100 Left->Right), Y (0-100 Bottom->Top)
// Y: 0 is Bottom (GK), 100 is Top.
export const FORMATIONS: Record<string, Formation> = {
  '4-4-2 Classique': {
    name: '4-4-2 Classique',
    positions: {
      0: { x: 50, y: 6 },  // GK
      1: { x: 10, y: 25 }, // LB
      2: { x: 35, y: 20 }, // CB
      3: { x: 65, y: 20 }, // CB
      4: { x: 90, y: 25 }, // RB
      5: { x: 10, y: 65 }, // LM
      6: { x: 35, y: 55 }, // CM
      7: { x: 65, y: 55 }, // CM
      8: { x: 90, y: 65 }, // RM
      9: { x: 35, y: 85 }, // ST
      10: { x: 65, y: 85 }, // ST
    }
  },
  '4-4-2 Losange': {
    name: '4-4-2 Losange',
    positions: {
      0: { x: 50, y: 6 },
      1: { x: 10, y: 25 },
      2: { x: 35, y: 20 },
      3: { x: 65, y: 20 },
      4: { x: 90, y: 25 },
      5: { x: 50, y: 38 }, // CDM
      6: { x: 20, y: 55 }, // CM
      7: { x: 80, y: 55 }, // CM
      8: { x: 50, y: 70 }, // CAM
      9: { x: 35, y: 88 }, // ST
      10: { x: 65, y: 88 }, // ST
    }
  },
  '4-3-3 Attaque': {
    name: '4-3-3 Attaque',
    positions: {
      0: { x: 50, y: 6 },
      1: { x: 10, y: 25 },
      2: { x: 35, y: 20 },
      3: { x: 65, y: 20 },
      4: { x: 90, y: 25 },
      5: { x: 50, y: 45 }, // CM
      6: { x: 25, y: 58 }, // CM
      7: { x: 75, y: 58 }, // CM
      8: { x: 15, y: 80 }, // LW
      9: { x: 50, y: 88 }, // ST
      10: { x: 85, y: 80 }, // RW
    }
  },
  '4-3-3 Défensif': {
    name: '4-3-3 Défensif',
    positions: {
      0: { x: 50, y: 6 },
      1: { x: 10, y: 25 },
      2: { x: 35, y: 20 },
      3: { x: 65, y: 20 },
      4: { x: 90, y: 25 },
      5: { x: 35, y: 40 }, // CDM
      6: { x: 65, y: 40 }, // CDM
      7: { x: 50, y: 58 }, // CM
      8: { x: 15, y: 80 }, // LW
      9: { x: 50, y: 88 }, // ST
      10: { x: 85, y: 80 }, // RW
    }
  },
  '4-2-3-1': {
    name: '4-2-3-1',
    positions: {
      0: { x: 50, y: 6 },
      1: { x: 10, y: 25 },
      2: { x: 35, y: 20 },
      3: { x: 65, y: 20 },
      4: { x: 90, y: 25 },
      5: { x: 35, y: 40 }, // CDM
      6: { x: 65, y: 40 }, // CDM
      7: { x: 15, y: 65 }, // LAM
      8: { x: 50, y: 65 }, // CAM
      9: { x: 85, y: 65 }, // RAM
      10: { x: 50, y: 88 }, // ST
    }
  },
  '3-5-2': {
    name: '3-5-2',
    positions: {
      0: { x: 50, y: 6 },
      1: { x: 20, y: 20 },
      2: { x: 50, y: 18 },
      3: { x: 80, y: 20 },
      4: { x: 10, y: 45 }, // LM
      5: { x: 90, y: 45 }, // RM
      6: { x: 40, y: 40 }, // CDM
      7: { x: 60, y: 40 }, // CDM
      8: { x: 50, y: 65 }, // CAM
      9: { x: 35, y: 85 }, // ST
      10: { x: 65, y: 85 }, // ST
    }
  },
  '3-4-3': {
    name: '3-4-3',
    positions: {
      0: { x: 50, y: 6 },
      1: { x: 20, y: 20 },
      2: { x: 50, y: 18 },
      3: { x: 80, y: 20 },
      4: { x: 10, y: 50 }, // LM
      5: { x: 90, y: 50 }, // RM
      6: { x: 40, y: 45 }, // CM
      7: { x: 60, y: 45 }, // CM
      8: { x: 15, y: 80 }, // LW
      9: { x: 50, y: 85 }, // ST
      10: { x: 85, y: 80 }, // RW
    }
  },
  '5-3-2': {
    name: '5-3-2',
    positions: {
      0: { x: 50, y: 6 },
      1: { x: 10, y: 30 }, // LWB
      2: { x: 30, y: 20 }, // CB
      3: { x: 50, y: 18 }, // CB
      4: { x: 70, y: 20 }, // CB
      5: { x: 90, y: 30 }, // RWB
      6: { x: 30, y: 55 }, // CM
      7: { x: 50, y: 50 }, // CM
      8: { x: 70, y: 55 }, // CM
      9: { x: 35, y: 82 }, // ST
      10: { x: 65, y: 82 }, // ST
    }
  },
  '5-2-3': {
    name: '5-2-3',
    positions: {
      0: { x: 50, y: 6 },
      1: { x: 10, y: 32 }, // LWB
      2: { x: 30, y: 22 }, // CB
      3: { x: 50, y: 20 }, // CB
      4: { x: 70, y: 22 }, // CB
      5: { x: 90, y: 32 }, // RWB
      6: { x: 40, y: 50 }, // CM
      7: { x: 60, y: 50 }, // CM
      8: { x: 20, y: 80 }, // LW
      9: { x: 50, y: 85 }, // ST
      10: { x: 80, y: 80 }, // RW
    }
  },
  '4-1-4-1': {
    name: '4-1-4-1',
    positions: {
      0: { x: 50, y: 6 },
      1: { x: 10, y: 25 },
      2: { x: 35, y: 20 },
      3: { x: 65, y: 20 },
      4: { x: 90, y: 25 },
      5: { x: 50, y: 38 }, // CDM
      6: { x: 10, y: 60 }, // LM
      7: { x: 35, y: 55 }, // CM
      8: { x: 65, y: 55 }, // CM
      9: { x: 90, y: 60 }, // RM
      10: { x: 50, y: 85 }, // ST
    }
  },
  '4-5-1': {
    name: '4-5-1',
    positions: {
      0: { x: 50, y: 6 },
      1: { x: 10, y: 25 },
      2: { x: 35, y: 20 },
      3: { x: 65, y: 20 },
      4: { x: 90, y: 25 },
      5: { x: 50, y: 45 }, // CM
      6: { x: 10, y: 55 }, // LM
      7: { x: 30, y: 45 }, // CM
      8: { x: 70, y: 45 }, // CM
      9: { x: 90, y: 55 }, // RM
      10: { x: 50, y: 85 }, // ST
    }
  },
  '4-3-2-1 (Sapin)': {
    name: '4-3-2-1',
    positions: {
      0: { x: 50, y: 6 },
      1: { x: 10, y: 25 },
      2: { x: 35, y: 20 },
      3: { x: 65, y: 20 },
      4: { x: 90, y: 25 },
      5: { x: 25, y: 45 }, // CM
      6: { x: 50, y: 45 }, // CM
      7: { x: 75, y: 45 }, // CM
      8: { x: 35, y: 70 }, // LF
      9: { x: 65, y: 70 }, // RF
      10: { x: 50, y: 88 }, // ST
    }
  }
};