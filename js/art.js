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
