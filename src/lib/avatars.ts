// Custom pixel-art avatars (not emoji). Each is a square grid of
// palette-key characters; "." is transparent. Grids may be any square
// size — the renderer reads the dimensions from the data.
export const PIXEL_PALETTE: Record<string, string> = {
  K: "#1a1208", // outline / near-black
  k: "#4a4652", // dark grey
  W: "#fbf4e4", // cream white
  w: "#c9d6e3", // snow shadow / light grey
  S: "#f0c08a", // skin
  P: "#f49ab0", // pink
  R: "#d23c3c", // cranberry red
  r: "#8e1f26", // dark red
  G: "#1f7a45", // christmas green
  g: "#5cbf5c", // leaf green
  D: "#0f4a2a", // dark green
  Y: "#f3c14a", // gold
  y: "#fde98f", // pale yellow
  B: "#6b4226", // brown
  b: "#a8703f", // light brown
  O: "#e8752c", // orange
  U: "#3b78d8", // blue
  u: "#a6dcf7", // ice blue
};

export interface PixelAvatar {
  name: string;
  grid: string[];
}

// ORDER MATTERS: saved games store avatars by index, so only ever append
// new characters — never reorder or remove existing ones.
export const PIXEL_AVATARS: PixelAvatar[] = [
  {
    name: "Santa",
    grid: [
      "......RRRR..",
      "....RRRRRRR.",
      "...RRRRRRRWW",
      "..RRRRRRRRWW",
      ".WWWWWWWWWW.",
      ".SSSSSSSSSS.",
      ".SSKSSSSKSS.",
      ".SPSSSSSSPS.",
      "WWWWWSSWWWWW",
      "WWWWWWWWWWWW",
      ".WWWWWWWWWW.",
      "...WWWWWW...",
    ],
  },
  {
    name: "Elf",
    grid: [
      ".........YY.",
      "........GGY.",
      "......GGGG..",
      "....GGGGGG..",
      "...GGGGGGGG.",
      "..WWWWWWWWW.",
      ".SSSSSSSSSS.",
      "SSSKSSSSKSSS",
      ".SSSSSSSSSS.",
      ".SPSSSSSSPS.",
      "..SSKKKKSS..",
      "...GRRRRG...",
    ],
  },
  {
    name: "Snowman",
    grid: [
      "...KKKKKK...",
      "...KKKKKK...",
      "...KRRRRK...",
      ".KKKKKKKKKK.",
      "..WWWWWWWW..",
      ".WWKWWWWKWW.",
      ".WWWWOOOWWW.",
      ".WWWWWWWWWW.",
      ".RRRRRRRRRR.",
      "WWWWWWWRrWWW",
      "WWWWWKWRrWWW",
      ".WWWWWWWWWW.",
    ],
  },
  {
    name: "Reindeer",
    grid: [
      "B.B......B.B",
      "BBB......BBB",
      ".BB......BB.",
      "..BBbbbbBB..",
      "..bbbbbbbb..",
      ".bbKbbbbKbb.",
      ".bbbbbbbbbb.",
      "..bbyyyybb..",
      "..byyyyyyb..",
      "..byyRRyyb..",
      "...byRRyb...",
      "....bbbb....",
    ],
  },
  {
    name: "Penguin",
    grid: [
      "....KKKK....",
      "..KKKKKKKK..",
      "..KWWKKWWK..",
      "..KWKWWKWK..",
      "..KWWOOWWK..",
      ".KKWWWWWWKK.",
      "KKKWWWWWWKKK",
      "K.KWWWWWWK.K",
      "..KWWWWWWK..",
      "..KWWWWWWK..",
      "...KKKKKK...",
      "..OOO..OOO..",
    ],
  },
  {
    name: "Gingerbread",
    grid: [
      "....bbbb....",
      "...bbbbbb...",
      "...bKbbKb...",
      "...bbbbbb...",
      "...bbWWbb...",
      ".bbbbbbbbbb.",
      "bWbbbRbbbbWb",
      "...bbbbbb...",
      "...bbRbbb...",
      "...bbbbbb...",
      "..bbb..bbb..",
      "..bWb..bWb..",
    ],
  },
  {
    name: "Nacho",
    grid: [
      ".....YY.....",
      ".....YY.....",
      "....YYYY....",
      "....YgYY....",
      "...YYYYYY...",
      "...YKYYKY...",
      "..YYYYYYYY..",
      "..YYYKKYYY..",
      ".OYYYYYYYYO.",
      ".OOYYYYYYOO.",
      "OOOOOOOOOOOO",
      ".O..O..O..O.",
    ],
  },
  {
    name: "Present Pal",
    grid: [
      "...YY..YY...",
      "....YYYY....",
      ".....YY.....",
      "RRRRRYYRRRRR",
      "RRRRRYYRRRRR",
      "YYYYYYYYYYYY",
      "rRRRRYYRRRRr",
      "rRRKRYYRKRRr",
      "rRRRRYYRRRRr",
      "rRRRRYYRRRRr",
      "rRRRRYYRRRRr",
      "rrrrrYYrrrrr",
    ],
  },
  // ---- added Nov 2026 ----
  {
    name: "Xmas Tree",
    grid: [
      ".....YY.....",
      "....YYYY....",
      "....GGGG....",
      "....GRGG....",
      "...GGGGGG...",
      "...GGGGUG...",
      "..GGYGGGGG..",
      "..GGGGGGRG..",
      ".GGRGGGGGGG.",
      ".GGGGGYGGGG.",
      "GGGGGGGGGGGG",
      ".....BB.....",
    ],
  },
  {
    name: "Polar Bear",
    grid: [
      "............",
      ".ww......ww.",
      "wWWw....wWWw",
      "wWWWWWWWWWWw",
      ".WWWWWWWWWW.",
      ".WWKWWWWKWW.",
      ".WWWWWWWWWW.",
      ".WWWWKKWWWW.",
      ".WWWKWWKWWW.",
      "..WWWKKWWW..",
      "...wWWWWw...",
      "....wwww....",
    ],
  },
  {
    name: "Ginger Cat",
    grid: [
      ".O........O.",
      ".OO......OO.",
      ".OPO....OPO.",
      ".OOObObOOOO.",
      "OOOOOOOOOOOO",
      "OOgKOOOOgKOO",
      "OOOOOOOOOOOO",
      "OOOOOPPOOOOO",
      "kkOOKOOKOOkk",
      ".OOOOOOOOOO.",
      "..OOOOOOOO..",
      "....OOOO....",
    ],
  },
  {
    name: "Pup",
    grid: [
      "..BB....BB..",
      ".BBBbbbbBBB.",
      ".BBbbbbbbBB.",
      "BBBbbbbbbBBB",
      "BBbKbbbbKbBB",
      "BBbbbbbbbbBB",
      "BBbbbbbbbbBB",
      "BB.bWKKWb.BB",
      "B..bWWWWb..B",
      "...bbKKbb...",
      "....bPPb....",
      ".....PP.....",
    ],
  },
  {
    name: "Fox",
    grid: [
      "O..........O",
      "OO........OO",
      "OKO......OKO",
      "OOOOOOOOOOOO",
      "OOOOOOOOOOOO",
      "OOKOOOOOOKOO",
      "WOOOOOOOOOOW",
      "WWOOOOOOOOWW",
      ".WWWOOOOWWW.",
      "..WWWWWWWW..",
      "...WWKKWW...",
      ".....WW.....",
    ],
  },
  {
    name: "Owl",
    grid: [
      ".B........B.",
      ".BB......BB.",
      ".BBBBBBBBBB.",
      "BWWWWBBWWWWB",
      "BWYKYWWYKYWB",
      "BWWWWOOWWWWB",
      "BBBBBOOBBBBB",
      "BBbbbbbbbbBB",
      "BBbbBbbBbbBB",
      "BBbbbbbbbbBB",
      ".BBbbbbbbBB.",
      "..OO....OO..",
    ],
  },
  {
    name: "Frog",
    grid: [
      "..ggg..ggg..",
      ".gWWWggWWWg.",
      ".gWKWggWKWg.",
      "gggggggggggg",
      "gggggggggggg",
      "gPggggggggPg",
      "ggKggggggKgg",
      "gggKKKKKKggg",
      ".gggggggggg.",
      "..gGGGGGGg..",
      ".gGgg..ggGg.",
      "gg........gg",
    ],
  },
  {
    name: "Candy Cane",
    grid: [
      "...RRRWWW...",
      "..WWW..RRR..",
      ".RRR....WWW.",
      ".WWW....RRR.",
      ".RR.....WWW.",
      "....GG..RRR.",
      "...GGGGGWWW.",
      "....GG..RRR.",
      "........WWW.",
      "........RRR.",
      "........WWW.",
      "........RRR.",
    ],
  },
  {
    name: "Hot Cocoa",
    grid: [
      "...w..w.....",
      "....w..w....",
      "...w..w.....",
      ".RRRRRRRRR..",
      ".RbBWBBWbR..",
      ".RRRRRRRRRRR",
      ".RRWRRRRRR.R",
      ".RWWWRRRRR.R",
      ".RRWRRRRRRRR",
      ".RRRRRRRRR..",
      "..RRRRRRR...",
      ".kkkkkkkkkk.",
    ],
  },
  {
    name: "Star",
    grid: [
      ".....YY.....",
      ".....YY.....",
      "....YYYY....",
      "YYYYYYYYYYYY",
      ".YYYYYYYYYY.",
      "..YYKYYKYY..",
      "..YYYYYYYY..",
      "..YYYKKYYY..",
      ".YYYYYYYYYY.",
      ".YYYY..YYYY.",
      "YYY......YYY",
      "YY........YY",
    ],
  },
  {
    name: "Bauble",
    grid: [
      ".....YY.....",
      "....Y..Y....",
      "....kkkk....",
      "...UUUUUU...",
      "..UuUUUUUU..",
      ".UuUUUUUUUU.",
      ".WYWWYWWYWW.",
      ".UUUUUUUUUU.",
      ".UUUUUUUUUU.",
      "..UUUUUUUU..",
      "...UUUUUU...",
      "....UUUU....",
    ],
  },
  {
    name: "Stocking",
    grid: [
      "...WWWWWW...",
      "...WWWWWW...",
      "...RRRRRR...",
      "...RRGRRR...",
      "...RRRRRR...",
      "...RRRRGR...",
      "...RRRRRR...",
      "...RRRRRRR..",
      "..RRRRRRRRR.",
      "..RRGRRRRRRR",
      "..RRRRRRRRRR",
      "...RRRRRRRR.",
    ],
  },
  {
    name: "Avocado",
    grid: [
      "....DDDD....",
      "...DggggD...",
      "..DgyyyygD..",
      "..DyKyyKyD..",
      "..DyKyyKyD..",
      ".DgyyBByygD.",
      ".DyyBbbByyD.",
      "DgyyBbbByygD",
      "DgyyyBByyygD",
      ".DgyyyyyygD.",
      "..DDggggDD..",
      "....DDDD....",
    ],
  },
  {
    name: "Chilli",
    grid: [
      ".......gg...",
      "......gg....",
      "....GGGG....",
      "...RRRRRR...",
      "..RRRRRRRR..",
      "..RKRRRKRR..",
      "..RRRRRRRR..",
      "..RRKKKRR...",
      "...RRRRRR...",
      "....RRRRR...",
      ".....RRRR...",
      "......RR....",
    ],
  },
  {
    name: "Cheese",
    grid: [
      "............",
      ".........YY.",
      ".......YYYY.",
      ".....YYYYYY.",
      "...YYYYYYYY.",
      ".YYYYYYYYYYY",
      "YYYYYYYYYYYY",
      "YOYYKYYYKYOY",
      "YYYYYYYYYYYY",
      "YYOYYKKKYYYY",
      "YYYYYYYYYOYY",
      "OOOOOOOOOOOO",
    ],
  },
  {
    name: "Kaya Toast",
    grid: [
      "..bbbbbbbb..",
      ".byyyyyyyyb.",
      "byyyyyyyyyyb",
      "byyKyyyyKyyb",
      "byyyyKKyyyyb",
      "bggggggggggb",
      "byyyyyyyyyyb",
      "bWWWWWWWWWWb",
      "byyyyyyyyyyb",
      "bggggggggggb",
      "byyyyyyyyyyb",
      ".bbbbbbbbbb.",
    ],
  },
];

export function randomAvatarId(used: number[] = []): number {
  const ids = PIXEL_AVATARS.map((_, i) => i);
  const available = ids.filter((id) => !used.includes(id));
  const pool = available.length ? available : ids;
  return pool[Math.floor(Math.random() * pool.length)];
}
