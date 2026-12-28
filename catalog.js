'use strict';
// Only our own games run inside PlayIsle. Other games open on their authors’ sites.
const titles = [
 ['breakwater','Breakwater','shooter','action',
  'harbor missions Breakwater 闯关 海港',
  {"author":"Usazxc","device":"desktop","mode":"frame","url":"https://usazxc.github.io/breakwater/"}],
 ['earth','Beyond Earth','simulation','space',
  'launch orbit exploration 超越地球 星际探索 发射',
  {"author":"Usazxc","device":"desktop","mode":"frame","url":"https://usazxc.github.io/beyond-earth-play/?v=131"}],
 ['saltyknuckles','Salty Knuckles','fighting','action',
  'arcade brawler co-op two players gamepad saltyknuckles 街机 横版 双人 海港 霓虹 手柄',
  {"author":"Indie AI Labs","device":"both","mode":"link","url":"https://indieailabs.com/saltyknuckles/","preview":"https://indieailabs.com/saltyknuckles/preview.jpg?v=5"}],
 ['asteroid','Asteroid Outlaw: The Cove Runner','shooter','space',
  'arcade ship mining cargo gamepad 小行星 星际 飞船 3D 街机 采矿 货运 手柄',
  {"author":"Sketch & Script Studio","device":"both","mode":"link","url":"https://sketchnscript.com/software/asteroid-outlaw/app.html","preview":"https://sketchnscript.com/software/asteroid-outlaw/media/share.jpg"}],
 ['theogony','THEOGONY','strategy','rts',
  'island tribe god game 神谱 部落 海岛 群岛 神明 模拟 RTS Hauvelo Demo 1v1',
  {"author":"theogony.app","device":"desktop","requires":"WebGPU","mode":"link","url":"https://theogony.app/"}],
 ['baller','Baller','football','sports',
  'soccer league training gamepad 足球 运动 体育 竞技 3D 联赛 训练 世界超级联赛 World Super League WSL Beta 手柄 横屏 5v5 11v11',
  {"author":"Nick Pravorov","device":"both","mode":"link","url":"https://pravorovnick.tech/baller/play/","preview":"https://pravorovnick.tech/baller/img/shot-player-comet-shot.webp"}]
];
const catalog = titles.map(([id,title,genre,tag,keywords,source])=>{
  const game={id,...source,texts:{}};
  for(const [lang,copy] of Object.entries(locales)){
    let name=title;
    if(id==='breakwater')name=({zh:'破浪突击',tw:'破浪突擊'})[lang]||title;
    if(id==='theogony')name+=' · '+copy.demo;
    if(id==='baller')name+=' · '+copy.beta;
    game.texts[lang]={name,genre:copy[genre],tag:copy[tag],keywords,help:copy['help_'+id]};
  }
  return game;
});
