'use strict';
// Only these two projects can appear in the catalog or be opened by a shared URL.
const titles = [
 ['breakwater','破浪突击','射击','动作','WASD 移动，J 射击，K 跳跃。按 Enter 开始任务。','Breakwater 闯关 海港'],
 ['earth','Beyond Earth','模拟','太空','使用键鼠选择任务，按提示操控。首次进入轨道需要加载较多资源。','超越地球 星际探索 发射']
];
const originals = titles.map(([id,name,genre,tag,help,keywords])=>({
  id,name,genre,tag,help,keywords,device:'desktop',author:'Usazxc',mode:'frame',
  url:id==='breakwater'?'https://usazxc.github.io/breakwater/':'https://usazxc.github.io/beyond-earth-play/?v=131'
}));
