'use strict';
// Embedded games stay on PlayIsle. Links open the original site in a new tab.
const titles = [
 ['duskward','Duskward','openWorld','action',
  'duskward 暮锋 暮鋒 骑马 骑兵 骑战 领军 野外会战 霜鹰 雪岭 天矛峰 长夜堡 中世纪 开放世界 medieval cavalry mounted combat horse knight horseback sword shield castle exploration',
  {author:'Usazxc',device:'both',mode:'frame',url:'https://usazxc.github.io/duskward-play/'}],
 ['killthesky','Kill the Sky','action','shapeshifting',
  'killthesky kill-the-sky rust hound the sovereign Grok Build 3D boss fantasy combat shapeshift 变身 變身 巨眼 猎犬 獵犬 天空 弑天 斩天 奇幻 形态切换',
  {author:'apps.grok.bot',device:'both',mode:'link',url:'https://kill-the-sky.apps.grok.bot/'}],
 ['breakwater','Breakwater','shooter','action',
  'harbor missions Breakwater 闯关 海港',
  {"author":"Usazxc","device":"desktop","mode":"frame","url":"https://usazxc.github.io/breakwater/"}],
 ['earth','Beyond Earth','simulation','space',
  'launch orbit exploration 超越地球 星际探索 发射',
  {"author":"Usazxc","device":"desktop","mode":"frame","url":"https://usazxc.github.io/beyond-earth-play/?v=131"}],
 ['earthonline','Earth Online','interactiveMap','worldNews',
  'earth online earthonline globe world map travel geography videos 地球在线 地球在線 互动地球 探索世界 全球新闻 地图 地理 视频 地球儀 지구 โลก',
  {kind:'app',author:'Usazxc',device:'both',mode:'link',action:'explore',url:'https://usazxc.github.io/earth-online/'}],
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
// Only credit AI models explicitly identified by the creator. A library, IDE or
// rendering API does not identify a model. The source link is shown in Details.
const production = {
  duskward:{
    tech:'Three.js r160 · WebGL',
    source:'https://github.com/Usazxc/duskward-play'
  },
  killthesky:{
    tech:'Three.js · WebGL',studioUnknown:true,
    source:'https://kill-the-sky.apps.grok.bot/'
  },
  breakwater:{
    tech:'JavaScript · WebGL 2',
    source:'https://github.com/Usazxc/breakwater'
  },
  earth:{
    tech:'Three.js r160 · WebGL 2',
    source:'https://github.com/Usazxc/beyond-earth-play/blob/main/CREDITS.md'
  },
  saltyknuckles:{
    tech:'Three.js · JavaScript',model:'Claude Opus 5.6',tool:'Claude Code',
    source:'https://www.reddit.com/r/ClaudeAI/comments/1yrta0l/i_told_opus_56_to_megacook_and_swarm_a_level_of/'
  },
  asteroid:{
    tech:'Unity · WebAssembly',model:'Claude',versionUnknown:true,
    source:'https://sketchnscript.com/software/asteroid-outlaw/'
  },
  theogony:{
    tech:'Three.js · WebGPU',studioUnknown:true,
    source:'https://theogony.app/'
  },
  baller:{
    tech:'Three.js · WebGL · Web Audio',
    source:'https://pravorovnick.tech/'
  }
};
const catalog = titles.map(([id,title,genre,tag,keywords,source])=>{
  const game={id,kind:'game',...source,production:production[id],texts:{}};
  for(const [lang,copy] of Object.entries(locales)){
    let name=title;
    if(id==='duskward')name=({zh:'暮锋',tw:'暮鋒'})[lang]||title;
    if(id==='breakwater')name=({zh:'破浪突击',tw:'破浪突擊'})[lang]||title;
    if(id==='earthonline')name=({zh:'地球在线',tw:'地球在線'})[lang]||title;
    if(id==='theogony')name+=' · '+copy.demo;
    if(id==='baller')name+=' · '+copy.beta;
    game.texts[lang]={name,genre:copy[genre],tag:copy[tag],keywords,help:copy['help_'+id]};
  }
  return game;
});
