'use strict';
// Only our own games run inside PlayIsle. Other games open on their authors' sites.
const titles = [
 ['breakwater','破浪突击','射击','动作','WASD 移动，J 射击，K 跳跃。按 Enter 开始任务。','Breakwater 闯关 海港',
  {author:'Usazxc',device:'desktop',mode:'frame',url:'https://usazxc.github.io/breakwater/'}],
 ['earth','Beyond Earth','模拟','太空','使用键鼠选择任务，按提示操控。首次进入轨道需要加载较多资源。','超越地球 星际探索 发射',
  {author:'Usazxc',device:'desktop',mode:'frame',url:'https://usazxc.github.io/beyond-earth-play/?v=131'}],
 ['saltyknuckles','Salty Knuckles','格斗','动作','从三名角色中选一位，在雨夜的码头一路突围。可以单人闯关，也可以两人并肩作战。','saltyknuckles 街机 横版 双人 海港 霓虹 手柄',
  {author:'Indie AI Labs',device:'both',mode:'link',url:'https://indieailabs.com/saltyknuckles/',
   preview:'https://indieailabs.com/saltyknuckles/preview.jpg?v=5'}],
 ['asteroid','Asteroid Outlaw: The Cove Runner','射击','太空','驾驶飞船穿过小行星带，采矿、运货，躲避巡逻队。首次加载需要一点时间，支持触屏、键盘和手柄。','小行星 星际 飞船 3D 街机 采矿 货运 手柄',
  {author:'Sketch & Script Studio',device:'both',mode:'link',url:'https://sketchnscript.com/software/asteroid-outlaw/app.html',
   preview:'https://sketchnscript.com/software/asteroid-outlaw/media/share.jpg'}],
 ['theogony','THEOGONY · 试玩版','策略','即时战略','在 Hauvelo 群岛指挥族人采集、建造，施展法术改变地形。用支持硬件 WebGPU 的电脑浏览器打开官网，点击 Play，再选 Start match。首次开局加载较久。','神谱 部落 海岛 群岛 神明 模拟 RTS Hauvelo Demo 1v1',
  {author:'theogony.app',device:'desktop',requires:'WebGPU',mode:'link',url:'https://theogony.app/'}],
 ['baller','Baller · 测试版','足球','体育','首次进入先选视角，在更衣室点击 Done。主菜单选 Play，挑好球队后点击 Start Match 开球。手机建议横屏，电脑支持键鼠和手柄。','足球 运动 体育 竞技 3D 联赛 训练 世界超级联赛 World Super League WSL Beta 手柄 横屏 5v5 11v11',
  {author:'Nick Pravorov',device:'both',mode:'link',url:'https://pravorovnick.tech/baller/play/',
   preview:'https://pravorovnick.tech/baller/img/shot-player-comet-shot.webp'}]
];
const english = {
  breakwater:{name:'Breakwater',genre:'Shooter',tag:'Action',keywords:'harbor missions',
    help:'Press Enter to start a mission. Move with WASD, shoot with J and jump with K.'},
  earth:{genre:'Simulation',tag:'Space',keywords:'launch orbit exploration',
    help:'Choose a mission with your mouse and keyboard, then follow the prompts. Loading the orbital scene for the first time may take a while.'},
  saltyknuckles:{genre:'Fighting',tag:'Action',keywords:'arcade brawler co-op two players gamepad',
    help:'Pick one of three fighters and battle your way across the docks on a rainy night. Play solo or team up with a friend.'},
  asteroid:{genre:'Shooter',tag:'Space',keywords:'arcade ship mining cargo gamepad',
    help:'Mine asteroids and haul cargo while dodging patrols. Use touch controls, a keyboard or a gamepad. The first load may take a while.'},
  theogony:{name:'THEOGONY · Demo',genre:'Strategy',tag:'Real-time strategy',keywords:'island tribe god game',
    help:'Gather resources, build a settlement and reshape the islands of Hauvelo with spells. In a desktop browser with hardware WebGPU support, select Play, then Start match. The first match may take a while to load.'},
  baller:{name:'Baller · Beta',genre:'Football',tag:'Sports',keywords:'soccer league training gamepad',
    help:'Pick a camera view, then select Done in the locker room. Choose Play, select your teams and press Start Match. On mobile, turn your phone sideways. On desktop, use a mouse and keyboard or a gamepad.'}
};
const catalog = titles.map(([id,name,genre,tag,help,keywords,source])=>({
  id,...source,zh:{name,genre,tag,help,keywords},en:{name,...english[id]}
}));
