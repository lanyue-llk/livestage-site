export const counts = [
    [[[226,260],[112,130],[114,130]],[[160,260],[84,130],[76,130]],[[210,260],[109,130],[101,130]]],
    [[[74,84],[30,39],[44,45]],[[36,84],[23,39],[13,45]],[[79,84],[35,39],[44,45]]],
    [[[475,498],[382,400],[93,98]],[[112,498],[71,400],[41,98]],[[422,498],[326,400],[96,98]]],
    [[[162,217],[33,37],[23,29],[22,29],[26,35],[14,27],[8,12],[23,29],[13,19]],
     [[63,217],[13,37],[13,29],[8,29],[9,35],[3,27],[3,12],[9,29],[5,19]]],
    [[[0,400],[0,200],[0,200]],[[398,400],[198,200],[200,200]]],
    [[[36,50],[4,10],[7,10],[7,8],[9,12],[9,10]],[[8,50],[3,10],[0,10],[1,8],[2,12],[2,10]],[[14,50],[2,10],[3,10],[1,8],[6,12],[2,10]]],
    [[[4,108]],[[0,108]]],
  ];
export const scores = {miniwob:"86.9%",cekura:"88.1%","full-duplex-bench":"95.4%",macosworld:"74.7%","full-duplex-audio":"99.50%"};
export const recordings = {cekura:45,fullDuplex:890};

export const cases = [
  ["miniwob", ["overall","typed","spoken"], 1],
  ["cekura", ["overall","stop","continue"], 1],
  ["full-duplex-bench", ["overall","stop","continue"], 1],
  ["macosworld", ["overall","sys_apps","sys_and_interface","file_management","productivity","multi_apps","media","safety","advanced"], 1],
  ["full-duplex-audio", ["overall","v1_5","v1_0"], 2],
].map(([id,metrics,decimals],i)=>({id,metrics,decimals,expected:counts[i]}));
