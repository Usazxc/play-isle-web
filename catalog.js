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
 ['handle','汉兜','益智','成语','在作者网站用汉字和拼音提示猜出每日成语。','汉字 填词 中文'],
 ['life','人生重开模拟器','模拟','人生','抽取天赋，分配属性，体验另一种人生。','重启 文字 中文'],
 ['sand','Sandspiel','模拟','沙盒','选择水、沙子、植物等材料，拖动画笔试试它们相遇时的变化。','沙画 物理'],
 ['tiles','2048','益智','数字','滑动或按方向键合并相同数字。','合成 数字']
];
const originals = titles.map(([id,name,genre,tag,help,keywords],art)=>({
  id,name,genre,tag,help,keywords,art,device:'both',author:'即玩岛',mode:'native',cn:false,
  ...({
    breakwater:{device:'desktop',mode:'frame',author:'Usazxc',cn:true,url:'https://usazxc.github.io/breakwater/'},
    earth:{device:'desktop',mode:'frame',author:'Usazxc',cn:true,url:'https://usazxc.github.io/beyond-earth-play/?v=131'},
    handle:{mode:'link',author:'antfu',url:'https://handle.antfu.me/'},
    life:{mode:'link',author:'VickScarlet',url:'https://liferestart.syaro.io/'},
    sand:{mode:'link',author:'Sandspiel',url:'https://sandspiel.club/'},
    tiles:{mode:'link',author:'Gabriele Cirulli',url:'https://play2048.co/'}
  }[id]||{})
}));
