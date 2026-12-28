// id, title, genre, short genre/tag, controls, search aliases
const titles = [
 ['sword','云海剑行','动作','国风','按住屏幕或空格御剑上升，松开下落。穿过山隙，收集金色剑气。','武侠 飞行 修仙'],
 ['race','霓虹极速','竞速','赛车','点向目标车道，或用 ← → 变道。避开车流，拾取金币。','跑车 飙车 赛车'],
 ['breakwater','破浪突击','射击','动作','电脑键鼠操作，WASD 移动，J 射击，K 跳跃。按 Enter 开始任务。','Breakwater 闯关'],
 ['cats','猫咪对对碰','休闲','记忆','依次翻开两张牌，找出全部八对相同的小伙伴。','翻牌 猫猫 配对'],
 ['earth','Beyond Earth','模拟','太空','建议电脑横屏游玩。鼠标选择任务，按游戏提示操控。首次进入需要加载较多资源。','超越地球 星际探索 发射'],
 ['gomoku','桃源五子棋','棋牌','人机','你执黑先行，点交叉处落子。横、竖或斜线率先连成五子获胜。','棋类 对战 策略'],
 ['star','星际突围','射击','太空','拖动战机或用方向键移动，自动射击。避开敌机与炮弹，击毁 30 架敌机。','飞机 太空 弹幕'],
 ['maze','小狐迷踪','益智','迷宫','向空地滑动、点击同一直线上的通道，或用方向键带小狐狸到达旗帜。','冒险 探索 狐狸'],
 ['bamboo','竹林快刀','动作','反应','划过或点按飞起的绿竹，避开红色炸弹。漏掉三段竹子或碰到炸弹即结束。','切割 武侠'],
 ['gems','宝石爆破','益智','消除','点击至少两颗相邻的同色宝石。连在一起的越多，得分越高。用 20 步拿到 900 分。','解谜 休闲'],
 ['stack','萌宠叠叠塔','休闲','堆叠','点击或按空格放下小动物。对齐下方的方块，叠到 15 层。','平衡 反应'],
 ['lantern','长安灯会','益智','国风','轻点一盏灯会切换它和上、下、左、右的灯火。让长安城的灯笼全部亮起。','解谜 元宵'],
 ['crystal','晶核守卫','模拟','塔防','在星港沿线放置防御塔，搭配减速和溅射火力，守住十波进攻。','策略 晶核 塔防 tower defense'],
 ['tanks','坦克对战','射击','坦克','用方向键移动、空格射击，或用屏幕摇杆和开火键守住基地。','动作 坦克战 tank battle'],
 ['wings','振翅飞行','休闲','飞行','点击或按空格让纸鸢振翅，穿过山谷里的风车和石柱。','动作 风筝 飞行 wings'],
 ['chess','国际象棋','棋牌','策略','先选棋子再点落点。可以挑战电脑，也可以两个人轮流走棋。','西洋棋 双人 chess'],
 ['mahjong','麻将纸牌','益智','棋牌','挑两张相同、顶上没有压住且至少一侧空出的牌，逐层消除。','麻将 接龙 配对 mahjong solitaire'],
 ['pixel','像素跳跳','动作','平台','用方向键和空格或屏幕按键，二段跳过尖刺，跑到终点旗。','跑酷 闯关 跳跃 pixel jump'],
 ['geometry','几何大战','射击','生存','用 WASD 移动，鼠标瞄准射击，在霓虹网格上躲开包围。','Geometry Wars GameLib Lin Wei 弹幕'],
 ['spectra','SP13KTRA','竞速','赛车','驾驶反重力赛车。W 加速，A、D 转向，Shift 冲刺。','光谱 反重力 赛车 sp13ktra js13k'],
 ['golf','Sunshine Golf Classic','模拟','体育','用鼠标或触屏瞄准，控制击球力度，挑战 18 洞球场。','阳光高尔夫 运动 高尔夫 js13k'],
 ['survivors','Cat Survivors','动作','生存','用虚拟摇杆或方向键控制黑猫，躲避围攻，收集升级道具。','猫咪幸存者 肉鸽 黑猫 js13k'],
 ['squad','SQUAD 13','射击','飞行','驾驶武装直升机执行任务，电脑端按空格出动。','直升机 十三小队 空战 js13k'],
 ['paws','L1TTL3 PAWS','休闲','飞行','下坡时按住、上坡时松开，借山坡的惯性让小猫滑翔。','小猫滑翔 猫爪 little paws js13k'],
 ['handle','汉兜','益智','成语','在作者网站用汉字和拼音提示猜出每日成语。','汉字 填词 中文'],
 ['life','人生重开模拟器','模拟','人生','抽取天赋，分配属性，体验另一种人生。','重启 文字 中文'],
 ['sand','Sandspiel','模拟','沙盒','选择水、沙子、植物等材料，拖动画笔试试它们相遇时的变化。','沙画 物理'],
 ['tiles','2048','益智','数字','滑动或按方向键合并相同数字。','合成 数字']
];
// External projects stay at their original hosts. Only fixed, reviewed URLs go in iframes.
function mini(slug){
  return {
    mode:'frame',author:'cholf5',url:'https://cholf5.github.io/minigames/#/games/'+slug,
    repo:'cholf5/minigames/tree/main/src/games/'+slug,
    post:'cholf5/status/2133547443652624662',
    preview:'https://raw.githubusercontent.com/cholf5/minigames/b730c5da8daef26a1e50568efdddca396158a3b3/docs/media/game-'+slug+'.webp'
  };
}
function competition(slug,author,post,device='both'){
  return {mode:'link',author,device,url:'https://play.js13kgames.com/'+slug+'/',repo:'js13kGames/'+slug,post};
}
const githubGames={
  crystal:mini('tower-defense'),tanks:mini('tank-battle'),wings:mini('wings'),
  chess:mini('chess'),mahjong:mini('mahjong-solitaire'),pixel:mini('pixel-jump'),
  geometry:{mode:'link',author:'skywind3000',device:'desktop',url:'https://skywind3000.github.io/games/geometry/',
    repo:'skywind3000/GameSample/tree/master/GeometryWars',post:'skywind3000/status/2050093572951834662'},
  spectra:competition('sp13ktra','Frank Force','KilledByAPixel/status/2099251436336873666','desktop'),
  golf:competition('sunshine-golf-classic','Frank Force','KilledByAPixel/status/2096403973821407326'),
  survivors:competition('cat-survivors','Elias Ku & Alexandra Al','eliaskuvoice/status/1966874573997068346'),
  squad:competition('squad-13','Rémi Vansteelandt','KilledByAPixel/status/1838983326192783654'),
  paws:competition('l1ttl3-paws','Frank Force','KilledByAPixel/status/1967047617055257007')
};
const originals = titles.map(([id,name,genre,tag,help,keywords],art)=>({
  id,name,genre,tag,help,keywords,art,device:'both',author:'即玩岛',mode:'native',cn:false,
  ...githubGames[id],
  ...({
    breakwater:{device:'desktop',mode:'frame',author:'Usazxc',cn:true,url:'https://usazxc.github.io/breakwater/'},
    earth:{device:'desktop',mode:'frame',author:'Usazxc',cn:true,url:'https://usazxc.github.io/beyond-earth-play/?v=131'},
    handle:{mode:'link',author:'antfu',url:'https://handle.antfu.me/'},
    life:{mode:'link',author:'VickScarlet',url:'https://liferestart.syaro.io/'},
    sand:{mode:'link',author:'Sandspiel',url:'https://sandspiel.club/'},
    tiles:{mode:'link',author:'Gabriele Cirulli',url:'https://play2048.co/'}
  }[id]||{})
}));
