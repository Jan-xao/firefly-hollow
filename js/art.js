(() => {
  "use strict";

  const colors = {
    K:"#242f31", D:"#483c34", B:"#70503a", N:"#966643", R:"#b67244", O:"#df9250",
    A:"#edb65f", Y:"#ffdb85", I:"#fff1c3", W:"#f4e6cb", S:"#cab696", F:"#af9377",
    V:"#384d46", G:"#526e4b", L:"#79965b", H:"#a4b76b", J:"#cbd284",
    U:"#385a69", T:"#547e88", M:"#7faaa7", E:"#afcebf", C:"#d7e4ce",
    P:"#8e6d92", Q:"#b79bb4", Z:"#e3cdd4", X:"#965357", e:"#ed9778", h:"#cd7669"
  };
  const patterns = {
    lantern: [
      ".......DDDDD.......","......DBAAABD......","......DA...AD......","......DB...BD......",
      ".....DDDDDDDDD.....",".....DBNAAANBD.....","...DDBBBAAABBBBD...","..DBNNAAAAAANNBBD..",
      "...DDDBBBBBDDDDD...","....DBYYYYYYABD....","....DNYYIIYYAND....","....DAYIIIYYAND....",
      "....DAYIIIIYAND....","....DNYIIIYYOND....","....DNYYIYYYOND....","....DBYYYYAAOND....",
      "....DBOAAAOOBBD....","...DDBBBBBBBBBDD...","...DBNNAAAAANNBD...","....DDDBBBBDDDD....",
      ".......DBBD........"
    ],
    hand: [
      ".........DD........","........DSSDD......",".....DD.DIWDWDD....","....DWSDDIWDWWSD...",
      "...DWIWDWIWDWIWD...","...DSIWDWIWDWIWD...","...DSIWWWIWWWIWD...",
      ".DDDSWWWWWWWWISD...",".DWWDWWWWWWWWISD...",".DSWWWWWWWWWISD....",
      "..DSWWWWWWWWISD....","...DSWWWWWWISD.....","....DDSSSSSSD......",".....DVMMMTVD......",
      ".....DVMETTVD......",".....DDDDDDDD......"
    ],
    seedbag: [
      ".....DBD...DBD.....","....DRAABDBAAD.....",".....DRRAAAAD......","......DBBBBD.......",
      ".....DAAYYAAD......","....DBBBBBBBBD.....","...DBNNRROORRBD....","...DNRRROOOAAND....",
      "..DBRROOOJJOORND..","..DNRROOJGJOORND...","..DNRROOJGGOORND...",
      "..DNRRLHGGJOORND...","..DBRRRGGGOOORND...","..DBRRROGROOORBD...","...DBRRRRROORBD....",
      "....DBBNNNNNBD.....",".....DDDDDDDD......"
    ],
    can: [
      "...........KKKKK....","..........KTMEMTK...","..........KMK..KTK..","......KKKKKTK..KTK..",
      ".KKK.KTMMEETTKTMTK..","KMEUKKUMMMTTTKTUK...","KMMUKKTEEMMTTUKK....",".KUTUKTEEMMTTUK.....",
      "..KTMKTMEMMTTUK.....","...KTKTEEMMTTUK.....","....KTTMMMMTTUK.....",".....KUMMMTTUUK.....",
      "......KTTTTUUK......",".......KKKKKK......."
    ],
    basket: [
      "......DDDDDDD......",".....DBNAAANBD.....",".....DAB...BAD.....","....DAB..L..BAD....",
      "....DB.LGL.GDBD....","....DDGGLLOOGDD....","...DDORLJROARHDD...","..DOAARROOOARRAAD..",
      ".DBNNAAAAAAAYYANNBD.",".DDBBBBBBBBBBBBBBDD.","..DBAANRAANRAAANBD..",
      "..DBNRANNRANNRANBD..","...DBAANRAANRAABD...","...DBNRANNRANRNBD...","....DBNNNNNNNNBD....",
      ".....DDDDDDDDDD....."
    ],
    pack: [
      ".......DDDDD.......","......DBAAABD......","......DBD.DBD......","....DDDBBBBBBDD....",
      "...DBNROOOOORRBD...","...DRROAAAOOORND...","..DBRRAAAAAOORRBD..","..DBRRAAAAOORRNBD..",
      "..DBBBRRRRRBBBBBD..",".DBNRNBBBBBBNRRNBD.",".DBNRNORNNNORRNNBD.",
      ".DBNRNAYNNNAYRNNBD.",".DBNRNABNNNABRNNBD.",".DBNNNRRROORRNNNBD.",
      "..DBBBNRROORRNBBD..","...DBBNNNNNNNNBBD...",".....DDDDDDDDDD....."
    ],
    shop: [
      "....DDDDDDDDDD....","...DRRWWAAWWRRD...","..DhhWWYAAYWWhhD..",".DhhhWWAAYYWWhhhD.",
      ".DhhDWWDAADWWDhhD.","..DBN........NBD..","..DB..GL..YY..BD..","..DB.ORO.AYYA.BD..",
      "..DDDDDDDDDDDDDD..","..DBNNNNNNNNNNBD..","..DBNRROOOORRNBD..","..DBBNNNNNNNNBBD..",
      "..DBB........BBD..","..DDD........DDD.."
    ],
    book: [
      ".....DDDDDDDDDDD..","....DNYYYYYYYYYBD.","...DNIIIIIYYYYYBD.","..DBBBBBBBBBBBBD..",
      "..DBGLHLLLLLLGBD..","..DBGLJGLLLLLGBD..","..DBGLJGLLJHLGBD..","..DBGLJGLJHJLGBD..",
      "..DBGLJGJHLLLGBD..","..DBGLJGHLLLLGBD..","..DBGLJGLLLLLGBD..","..DBGGGGGGGGGGBD..",
      "..DBBBBBBBBBBBBD..","..DBSWWWSSSSSSBD..","...DBBBBBBBBBBBD..",".....DXXD........."
    ],
    coin: [
      ".....BBBBB.....","...BBAAYAABB...","..BAYYYYYAANB..",".BAYAAAAAYAANB.",
      ".BAYAYYJAYAANB.","BAYAAYJJAYAANNB","BAYAJGJAAYAANNB","BAYAGJJYAYAANNB",
      "BAYAAGJAAYAANNB",".BAYAAAAAYAANB.",".BAYYYYYYAAANB.","..BAAAAAAANNB..","...BBNNNNNBB...",".....BBBBB....."
    ],
    carrot: [
      "...........VG..V..","...........VLGVLV.",".........VGVJVLHV.","..........VLHGLV..",
      ".......DDDNVGGVVV.","......DROAONLLGV..",".....DROAAYORVV...","....DROBRRAOND....",
      "....DOAAOOORND....","...DROOOOORND.....","...DOOBRRRND......","..DROAAORND.......",
      "..DOOOORND........",".DROOORND.........",".DOOBBND..........","DROOORD...........",
      "DRRND.............","DBD..............."
    ],
    bell: [
      "......VGGGV.........","....VGLHHHLGV.......","...VGHJGGGHLGV......","...VLGV...VLGLGV....",
      "..VLGV....VGGGGV....","..VGV....V..VGV.....","..VGV...PKK.KKK.....","..VGV..PZZQKPZQK....",
      "..VGV..PZIQQPZQQK...","..VGV.PZIIQQPZIQK...","..VGV.KQPQPPKZIQPK..","..VGV..K..K.KPKK....",
      "VGVGV...............","VLHGV..VGV..........",".VHLGVGLV...........","..VGGGHV............",
      "...VGV..............","...VGV.............."
    ],
    berry: [
      "........VGV.......",".......VGHGV......","...VVV.VGLGV......","..VGHHLGVLGVV.....",
      "...VLLLGGGLHHV....","....VVVGVVGHGV....","......VGV.VV......","....VVGGGV........",
      "...VGHVGLLV.......","..DBGGBVVLV.......",".DhhehDBBGB.......",".DeYYhhDhheD......",
      ".DheehXDheeXD.....","..DhhXDDhYeXD.....","...DXXD.DhhXD.....","....DD...DXD......","..........D......."
    ],
    sprout: [
      "...........VVV....","..........VJHGV...",".........VJHHLV...","..VVVV..VHLLGV....",
      ".VHHHLGVLHGGV.....",".VLJHHLGLGVV......","..VGLLGGGV........","...VVGGGV.........",
      "......VGV.........","......VGV.........","......VGV.........",".....DBBBD........"
    ],
    fox: [
      "..........KK......KK......","..........KOK....KOK......","..........KOOK..KOOK......",
      ".........KOSOKKKKOSOK.....",".........KOSOOOOOOSOK.....",".........KROOAAOOOORK.....",
      "..KK.....KOOAAOOAAAOK.....",".KWWK...KROOOOOKOOKORK....","KWWWSK..KROOWWWWWWWWOK....",
      "KWWOAOK.KROWIWWKKWWIOK....",".KSOAORK.KOOWWWSWWWOK.....",".KROAORKKKROOWWWWWOK......",
      "..KROAAORROOOOWWWORK......","...KROOOOOOOOOWWSORK......","....KROOAOOOOOWWSORK......",
      ".....KROOOOOOOOSORK.......","......KRRRRRROOORK........","......KRBDKKRNBDK.........",
      "......KKKK..KKKK.........."
    ],
    fox_blink: [
      "..........KK......KK......","..........KOK....KOK......","..........KOOK..KOOK......",
      ".........KOSOKKKKOSOK.....",".........KOSOOOOOOSOK.....",".........KROOAAOOOORK.....",
      "..KK.....KOOAAOOAAAOK.....",".KWWK...KROOOODDOODDRK....","KWWWSK..KROOWWWWWWWWOK....",
      "KWWOAOK.KROWIWWKKWWIOK....",".KSOAORK.KOOWWWSWWWOK.....",".KROAORKKKROOWWWWWOK......",
      "..KROAAORROOOOWWWORK......","...KROOOOOOOOOWWSORK......","....KROOAOOOOOWWSORK......",
      ".....KROOOOOOOOSORK.......","......KRRRRRROOORK........","......KRBDKKRNBDK.........",
      "......KKKK..KKKK.........."
    ],
    fox_happy: [
      "..........KK......KK......","..........KOK....KOK......","..........KOOK..KOOK......",
      ".........KOSOKKKKOSOK.....",".........KOSOOOOOOSOK.....",".........KROOAAOOOORK.....",
      "..KK.....KOOAAOOAAAOK.....",".KWWK...KROOOODKOOKDRK....","KWWWSK..KROOWWWWWWWWOK....",
      "KWWOAOK.KROWeeWKKWeeOK....",".KSOAORK.KOOWWWhWWWOK.....",".KROAORKKKROOWWWWWOK......",
      "..KROAAORROOOOWWWORK......","...KROOOOOOOOOWWSORK......","....KROOAOOOOOWWSORK......",
      ".....KROOOOOOOOSORK.......","......KRRRRRROOORK........","......KRBDKKRNBDK.........",
      "......KKKK..KKKK.........."
    ],
    fox_blush: [
      "..........KK......KK......","..........KOK....KOK......","..........KOOK..KOOK......",
      ".........KOSOKKKKOSOK.....",".........KOSOOOOOOSOK.....",".........KROOAAOOOORK.....",
      "..KK.....KOOAAOOAAAOK.....",".KWWK...KROOOODDOODDRK....","KWWWSK..KROeWWWWWWWeOK....",
      "KWWOAOK.KROWehWKKWheOK....",".KSOAORK.KOOWWWhWWWOK.....",".KROAORKKKROOWWWWWOK......",
      "..KROAAORROOOOWWWORK......","...KROOOOOOOOOWWSORK......","....KROOAOOOOOWWSORK......",
      ".....KROOOOOOOOSORK.......","......KRRRRRROOORK........","......KRBDKKRNBDK.........",
      "......KKKK..KKKK.........."
    ],
    fox_curious: [
      "..........KK......KK......","..........KOK....KOK......","..........KOOK..KOOK......",
      ".........KOSOKKKKOSOK.....",".........KOSOOOOOOSOK.....",".........KROOAAOOOORK.....",
      "..KK.....KOOAAOOAAAOK.....",".KWWK...KROOOOIKOOKIRK....","KWWWSK..KROOWWKWKWKWOK....",
      "KWWOAOK.KROWIWWKKWWIOK....",".KSOAORK.KOOWWWDWWWOK.....",".KROAORKKKROOWWWWWOK......",
      "..KROAAORROOOOWWWORK......","...KROOOOOOOOOWWSORK......","....KROOAOOOOOWWSORK......",
      ".....KROOOOOOOOSORK.......","......KRRRRRROOORK........","......KRBDKKRNBDK.........",
      "......KKKK..KKKK.........."
    ],
    fox_sleep: [
      "..........KK......KK......","..........KOK....KOK......","..........KOOK..KOOK......",
      ".........KOSOKKKKOSOK.....",".........KOSOOOOOOSOK.....",".........KROOAAOOOORK.....",
      "..KK.....KOOAAOOAAAOK.....",".KWWK...KROOOOOOOOOORK....","KWWWSK..KROOWWDDWWDDOK....",
      "KWWOAOK.KROWIWWKKWWIOK....",".KSOAORK.KOOWWWSWWWOK.....",".KROAORKKKROOWWWWWOK......",
      "..KROAAORROOOOWWWORK......","...KROOOOOOOOOWWSORK......","....KROOAOOOOOWWSORK......",
      ".....KROOOOOOOOSORK.......","......KRRRRRROOORK........","......KRBDKKRNBDK.........",
      "......KKKK..KKKK.........."
    ],
    fox_surprised: [
      "..........KK......KK......","..........KOK....KOK......","..........KOOK..KOOK......",
      ".........KOSOKKKKOSOK.....",".........KOSOOOOOOSOK.....",".........KROOAAOOOORK.....",
      "..KK.....KOOAAOOAAAOK.....",".KWWK...KROOOOKIOIKORK....","KWWWSK..KROOWWWKWWKWOK....",
      "KWWOAOK.KROWIWWKKWWIOK....",".KSOAORK.KOOWWWXWWWOK.....",".KROAORKKKROOWWWWWOK......",
      "..KROAAORROOOOWWWORK......","...KROOOOOOOOOWWSORK......","....KROOAOOOOOWWSORK......",
      ".....KROOOOOOOOSORK.......","......KRRRRRROOORK........","......KRBDKKRNBDK.........",
      "......KKKK..KKKK.........."
    ],
    emote_music: [
      "....DDDDD..",
      "...DYYYYYD.",
      "...DYIIIYD.",
      "...DYDDDID.",
      "..DDYD..DDD",
      ".DYYYD.DYYD",
      ".DYIYD.DYID",
      "..DDD...DD.",
      "..........."
    ],
    emote_question: [
      "..DDDDD..",
      ".DIIIIID.",
      ".DIWWWID.",
      "..DDDIID.",
      "...DDIID.",
      "...DDDD..",
      "...DIID..",
      "...DDDD..",
      "........."
    ],
    emote_exclaim: [
      "...DDDD..",
      "..DYYYYD.",
      "..DYIIYD.",
      "..DYIIYD.",
      "..DYYYYD.",
      "...DDDD..",
      "..DYYYYD.",
      "...DDDD..",
      "........."
    ],
    emote_sparkle: [
      "....D....",
      "...DID...",
      "..DYIYD..",
      ".DIYIID..",
      "DIIIIIIID",
      ".DIYIID..",
      "..DYIYD..",
      "...DID...",
      "....D...."
    ],
    emote_zzz: [
      "UUUU..UUU",
      "UCCC..UCU",
      "..UC..UC.",
      ".UCC.UUU.",
      "UUUU.....",
      "....UUUU.",
      "....UUCC.",
      ".....UUU.",
      "........."
    ],
    heart: [
      "..DDD..DDD..",".DhehDDhehD.","DheeehheehhD","DheeheeehhhD","DheeeeehhhhD",".DheeehhhhD.",
      "..DheehhhD..","...DhhhhD...","....DhhD....",".....DD....."
    ],
    windmill: [
      "......DD......",".DD..DBBD..DD.",".DAADDBBDDAAD.","..DAADNNDAAD..",
      "...DANNANAD...","....DBYYBD....","...DANNANAD...","..DAADNNDAAD..",
      ".DAADDBBDDAAD.",".DD..DBBD..DD.","....DBNNBD....","....DBNNBD....",
      "...DBNDDNBD...","...DBNDDNBD...","..DBNNNNNNBD..","..DDDDDDDDDD.."
    ],
    stone_lantern: [
      ".....KK.....","...KKMMKK...",".KKMGLEEMKK.","KMMCCCCCCMMK",
      ".KKKKKKKKKK.","..KMYYYYMK..","..KMYIIYMK..","..KMYYYYMK..",
      ".KKMEEEEMKK.","..KKMMMMKK..","....KMMK....","...KMEEMK...",
      "...KMMMMK...",".KGMMEEMMGK.",".KKKKKKKKKK."
    ],
    firefly_jar: [
      "...DDDDDD...","..DBNNNNBD..","...DDDDDD...","..KCCCCCCK..",
      ".KCEEEEEECK.",".KCEMYYMECK.",".KCEEYYEECK.",".KCEEEEEECK.",
      ".KCJYEEYJCK.",".KCEJYYJECK.",".KCEEEEEECK.",".KTMEEEEMTK.",
      "..KKKKKKKK.."
    ],
    tea_table: [
      "....C.........",".....C...C....","....C.........","...KKKK..DD...",
      "...KWWK.DAAD..","...KGGK.DBBD..",".DDDDDDDDDDDD.","DRRROOOOOORRRD",
      "DBNNNNNNNNNNBD",".DDDDDDDDDDDD.","..DBB....BBD..","..DBB....BBD..",
      "..DDD....DDD.."
    ],
    mail: [
      "..DDDDDDDDDDDD..",
      ".DWWWWWWWWWWWWD.",
      ".DWWDDDDDDDDWWD.",
      ".DWDWWWWWWWWDWD.",
      ".DWWDWWhhWWDWWD.",
      ".DWWWDhhhWDWWWD.",
      ".DWWWDhXhWDWWWD.",
      ".DWWWDWWWWWDWWD.",
      ".DWDWWWWWWWWDWD.",
      ".DWWWWWWWWWWWWD.",
      "..DDDDDDDDDDDD.."
    ]
  };
  const sprites = new Map();
  const cursors = new Map();
  function sprite(rows) {
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(...rows.map(row => row.length)); canvas.height = rows.length;
    const g = canvas.getContext("2d");
    rows.forEach((row, y) => Array.from(row).forEach((c, x) => {
      if (colors[c]) { g.fillStyle = colors[c]; g.fillRect(x, y, 1, 1); }
    }));
    return canvas;
  }
  for (const [name, rows] of Object.entries(patterns)) sprites.set(name, sprite(rows));

  function poly(g, points, color) {
    g.fillStyle = color; g.beginPath();
    points.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
    g.closePath(); g.fill();
  }
  function rect(g, x,y,w,h,color) { g.fillStyle=color; g.fillRect(x,y,w,h); }
  function glyph(name) {
    const c = document.createElement("canvas"); c.width = c.height = 24;
    const g = c.getContext("2d");
    const r = (x,y,w,h,color) => rect(g,x,y,w,h,color);
    const light = "#e8ddba", dim = "#a3b5a4", gold = "#e9c478";
    function cloud(y = 0) {
      r(3,y+11,17,4,"#688d90"); r(5,y+8,12,6,"#9eb8b5"); r(8,y+6,5,7,"#bdd0c2");
      r(13,y+8,4,5,"#a8c1bb"); r(2,y+12,19,2,"#b5c8ba"); r(4,y+14,15,2,"#7b9b9b");
    }
    function sun(x,y) {
      r(x-3,y-5,6,10,gold); r(x-5,y-3,10,6,gold); r(x-3,y-3,6,5,"#ffe1a0");
      [[0,-9],[0,8],[-9,0],[8,0],[-7,-7],[6,-7],[-7,6],[6,6]].forEach(([a,b]) => r(x+a,y+b,2,2,gold));
    }
    if (name === "sun") sun(12,12);
    if (name === "sunrise" || name === "sunset") {
      sun(12,14); g.clearRect(0,15,24,9);
      r(2,15,20,2,gold); r(5,18,13,1,"#c5ac80"); r(9,20,7,1,"#9a8b74");
      if (name === "sunset") { r(4,9,7,2,"#9fa7a1"); r(1,11,7,1,"#afb5aa"); }
    }
    if (name === "moon") {
      const rows=["......YYYY....","....YYYYY.....","...YYYYY......","..YYYYY.......",".YYYYYY.......",".YYYYYY.......",".YYYYYYY......",".AYYYYYYY.....","..AYYYYYYY...Y","..AAYYYYYYYYYY","...AAYYYYYYYY.","....AAYYYYYY..","......AAAA...."];
      g.drawImage(sprite(rows),3,5); r(18,3,1,3,gold); r(17,4,3,1,gold); r(20,10,1,1,light);
    }
    if (name === "rain") { cloud(-2); [[6,16],[12,17],[18,15],[9,20],[15,20]].forEach(([x,y]) => {r(x,y,1,2,"#a8cbd0");r(x-1,y+2,1,1,"#799ea9");}); }
    if (name === "mist") {cloud(-2); r(2,16,14,1,dim);r(8,18,14,1,light);r(4,20,13,1,dim);}
    if (name === "cloudy") {
      r(14,4,5,5,gold); r(15,5,3,3,"#ffe1a0"); r(16,2,1,2,gold); r(20,6,2,1,gold);
      cloud(1);
    }
    if (name === "overcast") {
      r(6,6,11,4,"#5f7f83"); r(4,8,15,5,"#7b9b9b"); cloud(2);
    }
    if (name === "heavy_rain") {
      cloud(-3);
      [[5,14],[9,16],[13,14],[17,15],[7,19],[11,20],[15,19],[19,18]].forEach(([x,y]) => {
        r(x,y,1,3,"#b5dcda"); r(x-1,y+3,1,1,"#799ea9");
      });
    }
    if (name === "thunder") {
      cloud(-3);
      r(12,13,3,2,gold); r(10,15,4,2,"#fff1c3"); r(11,17,4,2,gold); r(10,19,3,2,"#fff1c3"); r(9,21,2,1,gold);
      [[6,15],[17,16],[5,19],[18,20]].forEach(([x,y]) => r(x,y,1,2,"#a8cbd0"));
    }
    if (name === "snow") {
      cloud(-3);
      [[6,15],[12,17],[17,15],[8,20],[15,20]].forEach(([x,y]) => {
        r(x,y,2,2,"#e8f6f2"); r(x-1,y,1,1,"#a8cbd0");
      });
    }
    if (name === "blizzard") {
      r(3,6,11,1,"#a8cbd0"); r(6,9,13,1,"#e8f6f2"); r(4,12,14,1,"#a8cbd0");
      [[5,7],[16,7],[11,11],[7,15],[14,15],[4,18],[11,19],[18,17],[8,21]].forEach(([x,y]) => r(x,y,2,2,"#f4e6cb"));
    }
    if (name === "hail") {
      cloud(-3);
      [[6,15],[12,16],[17,14],[9,19],[15,20]].forEach(([x,y]) => {
        r(x,y,2,2,"#e8f6f2"); r(x+1,y+1,1,1,"#7faaa7");
      });
    }
    if (name === "typhoon") {
      r(7,4,10,2,"#7faaa7"); r(4,6,5,2,"#a8cbd0"); r(15,6,4,2,"#7faaa7");
      r(3,8,3,4,"#a8cbd0"); r(8,9,8,2,"#e8f6f2"); r(18,8,3,4,"#7faaa7");
      r(6,11,4,2,"#7faaa7"); r(10,11,4,2,"#fff1c3"); r(14,11,4,2,"#a8cbd0");
      r(3,12,3,4,"#7faaa7"); r(8,14,8,2,"#a8cbd0"); r(18,12,3,4,"#7faaa7");
      r(5,16,5,2,"#7faaa7"); r(15,16,4,2,"#a8cbd0"); r(7,18,10,2,"#7faaa7");
    }
    if (name === "rainbow") {
      const bands=[[4,"#cd7669"],[6,"#df9250"],[8,"#ffdb85"],[10,"#79965b"],[12,"#7faaa7"]];
      for(const [rad,col] of bands){
        for(let a=Math.PI;a<=Math.PI*2;a+=0.14){
          const x=Math.round(12+Math.cos(a)*(14-rad)), y=Math.round(17+Math.sin(a)*(12-rad*.7));
          r(x,y,2,2,col);
        }
      }
      r(2,15,6,4,"#e8f6f2"); r(16,15,6,4,"#e8f6f2"); r(3,14,4,2,"#ffffff"); r(17,14,4,2,"#ffffff");
    }
    if (name === "sound" || name === "mute") {
      r(3,10,4,5,light);r(7,9,2,7,light);r(9,7,2,11,light);r(11,5,2,15,light);
      if(name==="sound"){r(15,9,1,7,dim);r(16,10,1,5,light);r(18,6,1,2,dim);r(19,8,1,9,light);r(18,17,1,2,dim);}
      else for(let i=0;i<5;i++){r(16+i,10+i,1,1,dim);r(20-i,10+i,1,1,dim);}
    }
    if(name==="sky") { r(3,13,18,1,dim); r(5,16,14,1,light); r(8,19,8,1,dim);sun(10,9); g.clearRect(0,13,24,9);r(2,14,20,2,dim);r(6,18,12,1,dim); }
    if (name === "view") {
      [[4,5,6,2],[4,5,2,6],[14,5,6,2],[18,5,2,6],[4,17,6,2],[4,13,2,6],[14,17,6,2],[18,13,2,6]].forEach(a=>r(...a,light));
    }
    if(name==="help"){r(8,5,7,2,light);r(6,7,2,3,light);r(15,7,2,5,light);r(13,12,2,2,light);r(11,14,2,2,light);r(11,18,2,2,gold);}
    if(name==="check"){for(let i=0;i<4;i++)r(4+i,11+i,2,2,light);for(let i=0;i<10;i++)r(8+i,14-i,2,2,gold);}
    if(name==="spark"){r(11,3,2,18,gold);r(3,11,18,2,gold);r(9,8,6,8,gold);r(8,9,8,6,gold);r(10,10,4,4,light);}
    if(name==="dew"){
      r(11,3,2,2,"#7faaa7");r(10,5,4,3,"#a8cbd0");r(8,8,8,4,"#a8cbd0");r(7,12,10,5,"#7faaa7");
      r(8,17,8,3,"#547e88");r(10,20,4,1,"#385a69");r(9,10,2,4,"#e8f6f2");r(11,8,1,2,"#e8f6f2");
    }
    if(name==="timer"){
      r(6,4,12,2,gold);r(6,18,12,2,gold);r(7,6,10,2,light);r(8,8,8,2,gold);r(10,10,4,2,gold);
      r(10,12,4,2,light);r(8,14,8,2,light);r(7,16,10,2,gold);r(7,6,1,12,"#966643");r(16,6,1,12,"#966643");
    }
    return c;
  }
  function get(name) {
    if(!sprites.has(name)) sprites.set(name,glyph(name));
    return sprites.get(name);
  }
  function icons(root = document) {
    root.querySelectorAll("[data-icon]").forEach(node => {
      const name=node.dataset.icon;
      if (node.dataset.drawn===name) return;
      const src=get(name), c=document.createElement("canvas");
      c.width=c.height=26; c.setAttribute("aria-hidden","true");
      const g=c.getContext("2d");
      g.drawImage(src,Math.round((26-src.width)/2),Math.round((26-src.height)/2));
      node.replaceChildren(c); node.dataset.drawn=name;
    });
  }
  function cursor(name, hx = 26, hy = 26, scale = 2) {
    const key = `${name}:${hx},${hy}:${scale}`;
    if (cursors.has(key)) return cursors.get(key);
    const src = get(name), c = document.createElement("canvas");
    c.width = c.height = 52;
    const g = c.getContext("2d");
    g.imageSmoothingEnabled = false;
    g.shadowColor = "rgba(10, 22, 18, 0.75)";
    g.shadowBlur = 3;
    g.shadowOffsetY = 2;
    const w = src.width * scale, h = src.height * scale;
    g.drawImage(src, Math.round((52 - w) / 2), Math.round((52 - h) / 2), w, h);
    const value = `url("${c.toDataURL("image/png")}") ${hx} ${hy}, pointer`;
    cursors.set(key, value);
    return value;
  }
  window.Pixel = {get, icons, sprite, poly, rect, cursor};
})();
