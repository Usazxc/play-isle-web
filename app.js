'use strict';
const $ = s => document.querySelector(s);
const escapes = {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
const esc = s => String(s).replace(/[&<>"']/g,c=>escapes[c]);
const paths = {
  search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
  clock:'<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6m3-3v5l3 2"/>',
  plus:'<path d="M5 12h14M12 5v14"/>',
  play:'<path fill="currentColor" stroke="none" d="M5 3.9Q5 2 6.8 3L21 11Q22.5 12 21 13L6.8 21Q5 22 5 20Z"/>',
  cup:'<path d="M7 3h10v6a5 5 0 0 1-10 0zM7 5H3q0 6 5 6M17 5h4q0 6-5 6M12 14v4m-5 3h10M9 21l1-3h4l1 3"/>',
  arrow:'<path d="m9 5 7 7-7 7"/>',
  x:'<path d="M5 5l14 14M5 19 19 5"/>',
  down:'<path d="m6 9 6 6 6-6"/>', up:'<path d="m6 15 6-6 6 6"/>',
  heart:'<path d="M20.3 5.2a5.45 5.45 0 0 0-7.7 0L12 6l-.7-.8a5.46 5.46 0 1 0-7.7 7.75L12 21l8.3-8.05a5.45 5.45 0 0 0 0-7.75Z"/>',
  desktop:'<rect x="2" y="4" width="20" height="14" rx="2"/><path d="M12 18v3m-4 0h8"/>',
  mobile:'<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18.5h2"/>',
  devices:'<path d="M11 17H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h13q2 0 2 2v2M7 21h4M9 17v4"/><rect x="14" y="9" width="8" height="13" rx="1.5"/>',
  full:'<path d="M4 10V4h6m4 0h6v6M4 14v6h6m4 0h6v-6"/>',
  back:'<path d="M5 12h15M11 5l-7 7 7 7"/>',next:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  share:'<path d="m9 15 6-6m-4-3 2-2a5 5 0 1 1 7 7l-2 2M6 11l-2 2a5 5 0 0 0 7 7l2-2"/>',
  restart:'<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>',
  open:'<path d="M13 4h7v7M20 4 10 14m-1-9H5a2 2 0 0 0-2 2v12q0 2 2 2h12q2 0 2-2v-4"/>'
};
const icon = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[k]}</svg>`;
document.querySelectorAll('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon));
const nav={home:'游戏库',likes:'我的收藏',recent:'最近玩过',rank:'排行榜'};
const release=document.documentElement.dataset.release;
const github='https://github.com/Usazxc/play-isle-web';
const desc={rank:'每周一按北京时间重新统计推荐票。',likes:'点击爱心可取消收藏。',recent:'按最近打开的顺序排列。'};
const devices={desktop:'电脑键鼠',both:'手机 · 电脑'};
const platform=g=>g.requires?`${devices[g.device]} · ${g.requires}`:devices[g.device];
const read=(k,f=[])=>{try{return JSON.parse(localStorage.getItem('isle.'+k))??f}catch{return f}};
const save=(k,v)=>{try{localStorage.setItem('isle.'+k,JSON.stringify(v))}catch{}};
const items=catalog;
const findGame=id=>items.find(g=>g.id===id);
function savedIds(key){
 const ids=read(key);
 return Array.isArray(ids)?[...new Set(ids.filter(findGame))]:[];
}
let likes=savedIds('likes'),recent=savedIds('recent'),votes={},mine=[],online=false,lan='';
let view='home',active=null,lastTop=0,task=0;
const phone=()=>matchMedia('(pointer:coarse) and (max-width:1100px), (max-width:740px)').matches;
const notify=t=>{clearTimeout(task);$('#toast').textContent=t;$('#toast').hidden=false;task=setTimeout(()=>$('#toast').hidden=true,2500)};
const local=location.protocol==='file:';
if(release){
  nav.rank='精选榜单';
  desc.rank='按编辑精选顺序展示。点击卡片上的置顶按钮，可在当前浏览器优先看到喜欢的游戏。';
  $('footer span').insertAdjacentHTML('afterend',`<a href="${github}/commits/main/" target="_blank" rel="noopener noreferrer">v${esc(release)} 更新记录 ${icon('open')}</a>`);
  mine=savedIds('pins');
}
const query=()=>$('#search').value.toLowerCase().trim();
const weekly=id=>release?Number(mine.includes(id)):votes[id]||0;
const remember=id=>{recent=[id,...recent.filter(x=>x!==id)].slice(0,40);save('recent',recent)};
const official=g=>`href="${esc(g.url)}" target="_blank" rel="noopener noreferrer" data-leave="${g.id}"`;
document.addEventListener('error',e=>{
  if(e.target instanceof HTMLImageElement && e.target.classList.contains('remote'))e.target.hidden=true;
},true);
function cover(g){
  if(g.preview)return `<span class="fallback" aria-hidden="true">${esc(g.name)}</span>
    <img class="art remote" alt="${esc(g.name)} 官方预览" src="${esc(g.preview)}" referrerpolicy="no-referrer" decoding="async">`;
  const version=document.documentElement.dataset.assets||'9';
  return `<img class="art" alt="${esc(g.name)}实机画面" width="960" height="540" src="assets/shots/${encodeURIComponent(g.id)}.jpg?v=${version}" decoding="async" loading="eager">`;
}
const sprig=`<svg viewBox="0 0 16 32" aria-hidden="true" fill="currentColor">
 <path d="M14 31C3 24 0 12 9 2C1 13 5 25 14 31" />
 <path d="M6 7Q5 2 11 0Q10 5 6 7M4 12Q0 9 3 4Q6 7 4 12M4 12Q5 7 10 7Q8 11 4 12M4 18Q-1 16 .5 11Q4 13 4 18M4 18Q4 13 9 12Q8 16 4 18M6 24Q1 23 0 18Q5 19 6 24M6 24Q4 20 8 17Q10 21 6 24M11 29Q5 30 3 25Q8 24 11 29M11 29Q7 26 11 22Q13 26 11 29"/>
</svg>`;
function badge(n){
  if(!n)return '';
  const twig=n<=3?sprig:'';
  return `<span aria-label="第 ${n} 名" class="rank medal-${n}">${twig}<b>${n}</b>${twig}</span>`;
}
function ranked(){
  const mobileHome=view==='home'&&phone();
  return [...items].sort((a,b)=>weekly(b.id)-weekly(a.id)||
    (mobileHome?Number(b.device==='both')-Number(a.device==='both'):0));
}
function tile(g,n){
  const link=g.mode==='link';
  const target=link?official(g):`href="#play/${g.id}"`;
  return `<article class="card${link?' external':''}${n?' podium top'+n:''}">
    <div class="cover">${cover(g)}${badge(n)}
      <span class="hoverPlay" aria-hidden="true">${link?icon('open')+'官网开玩':icon('play')+'Play'}</span>
    </div>
    <div class="row"><div class="details"><h3><a ${target} title="${esc(g.name)} · ${esc(g.help)}">${esc(g.name)}${link?icon('open'):''}</a></h3>
    <small><span>${link?'':'@'}${esc(g.author)}</span><span>${g.genre} · ${esc(platform(g))}</span></small></div>
    <div class="react">${heart(g)}${vote(g)}</div></div>
  </article>`;
}
const toggle=(action,g,cls,pressed,symbol,word,inner='')=>`<button class="${cls} ${pressed?(action==='vote'?'voted':'liked'):''}" aria-pressed="${pressed}" aria-label="${pressed?'取消':''}${word}《${esc(g.name)}》" title="${pressed?'取消':''}${word}" data-id="${g.id}" data-action="${action}">${icon(symbol)}${inner}</button>`;
const heart=(g,card=true)=>toggle('like',g,card?'heart':'action',likes.includes(g.id),'heart','收藏',card?'':`<span>${likes.includes(g.id)?'已收藏':'收藏'}</span>`);
function vote(g,card=true){
 const on=mine.includes(g.id);
 if(release)return toggle('vote',g,card?'vote pin':'action',on,'up','置顶',`<span>${on?'已置顶':'置顶'}</span>`);
 return toggle('vote',g,card?'vote':'action',on,'up','推荐',card?weekly(g.id):`<span>推荐</span>${weekly(g.id)}`);
}
function filter(){
  let list=ranked().filter(g=>!query()||[g.name,g.genre,g.tag,g.author,g.keywords,platform(g)].join(' ').toLowerCase().includes(query()));
  if(view==='likes')list=list.filter(g=>likes.includes(g.id));
  if(view==='recent')list=recent.map(id=>list.find(g=>g.id===id)).filter(Boolean);
  return list;
}
function render(){
  const list=filter(),home=view==='home'&&!query();
  $('.hero').hidden=!home;$('.pageIntro').hidden=home;
  $('#nav').innerHTML=Object.entries(nav).map(([k,n])=>`<a href="#${k}" class="${view===k?'current':''}">${n}</a>`).join('');
  $('#pageTitle').textContent=query()?'搜索结果':nav[view];
  $('#caption').textContent=query()?`“${$('#search').value}” · 找到 ${list.length} 款游戏`:desc[view]||'';
  $('#grid').innerHTML=list.map((g,i)=>tile(g,view==='rank'?i+1:0)).join('');
  $('#empty').hidden=!!list.length;
  $('#empty h2').textContent=({likes:!likes.length&&'还没有收藏，点游戏旁边的爱心试试',recent:!recent.length&&'玩过的游戏会出现在这里'})[view]||'没有符合条件的游戏，换个筛选试试';
}
function buttons(){
 if(!active)return;
 $('#social').innerHTML=heart(active,false)+vote(active,false)+`<button class="action" data-action="share" aria-label="复制链接">${icon('share')}<span>分享</span></button>`;
}
function launch(g){
  active=g;
  const ok=g.mode==='frame'&&!phone();
  const original=`<a class="action" ${official(g)}>${icon('open')}独立打开</a>`;
  let stage;
  if(g.mode==='link'){
    stage=`${cover(g)}<a class="primary visit" ${official(g)}>${icon('open')}前往官网开玩</a>`;
  }else if(ok){
    stage=`<iframe title="${esc(g.name)}" src="${esc(g.url)}" sandbox="allow-scripts allow-same-origin allow-pointer-lock" allow="fullscreen; gamepad" referrerpolicy="no-referrer"></iframe>
      <button class="icon shrink" data-action="full" aria-label="退出全屏">${icon('x')}</button>`;
  }else{
    stage=`<div class="warning"><h2>建议使用电脑键鼠</h2><p>你可以复制游戏链接，在电脑浏览器中继续。</p>${original}</div>`;
  }
  $('#play').innerHTML=`<div class="playHead"><button class="back" data-action="back">${icon('back')}返回</button>
    <div class="meta"><h2>${esc(g.name)}</h2><span>${esc(g.author)} · ${esc(platform(g))}</span></div>
    <div class="playActions" id="social"></div></div>
    <div class="stage ${g.mode}">${stage}</div>
    <div class="toolbar"><p><strong>玩法</strong>${esc(g.help)}</p><div class="playActions">
    ${ok?original:''}${ok?`<button class="action" data-action="restart">${icon('restart')}重开</button><button class="action" data-action="full">${icon('full')}全屏</button>`:''}
    <button class="primary" data-action="next">下一款${icon('next')}</button></div></div>`;
  buttons();
  if(ok)remember(g.id);
}
function route(){
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 const hash=location.hash.slice(1),game=hash.startsWith('play/')&&findGame(hash.slice(5));

 if(game&&!active)lastTop=scrollY;
 const returning=!!active;
 active=null;
 $('#play').innerHTML='';$('#play').hidden=!game;$('#shelf').hidden=!!game;
 document.body.classList.toggle('playing',!!game);
 if(game){document.title=game.name+' · 即玩岛';launch(game);window.scrollTo(0,0);return}
 const next=Object.keys(nav).includes(hash)?hash:'home';
 if(hash&&next!==hash)history.replaceState(null,'','#home');
 if(next!==view||!returning){reset();lastTop=0}
 view=next;document.title='PlayIsle 即玩岛 · '+nav[view];render();window.scrollTo(0,lastTop);
}
function reset(){$('#search').value=''}
function go(target){
 if(location.hash==='#'+target)route();else location.hash=target;
}
function randomGame(){
 const rest=items.filter(g=>g!==active);
 const mobile=phone()?rest.filter(g=>g.device==='both'):[];
 const pool=mobile.length?mobile:rest;
 if(!pool.length)return;
 const dest='#play/'+pool[Math.floor(Math.random()*pool.length)].id;
 if(active)location.replace(dest);else location.hash=dest;
}
async function api(path,data){
 const response=await fetch('/api/'+path,data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{cache:'no-store'});
 if(!response.ok){const error=await response.json().catch(()=>({}));throw new Error(error.error||'服务暂时不可用')}
 return response.json();
}
function apply(data){
 votes=data.votes;mine=data.mine;
 lan=data.lan||'';

}
async function load(){
 if(!local&&!release){
   try{apply(await api('shelf'));online=true}catch{notify('当前为离线试玩，投票暂不可用')}
 }
 route();
}
let voting=false;
async function recommend(id){
 if(voting)return;
 if(release){
   const on=!mine.includes(id);
   mine=on?[id,...mine]:mine.filter(x=>x!==id);
   save('pins',mine);render();buttons();
   notify(on?'已在本浏览器置顶':'已取消置顶');
   return;
 }
 if(!online){notify('请通过本地服务打开网站后投票');return}
 voting=true;
 const on=!mine.includes(id);
 try{apply(await api('vote',{id,on}));render();buttons();notify(on?'已推荐，计入本周排行榜':'已取消推荐')}
 catch{notify('投票未保存，请刷新重试')}finally{voting=false}
}
async function toggleFull(){
 const stage=$('.stage');
 if(document.fullscreenElement){await document.exitFullscreen();return}
 if(stage.classList.contains('expand')){stage.classList.remove('expand');return}
 try{await stage.requestFullscreen()}catch{stage.classList.add('expand')}
}
async function share(){
 const url=new URL(location.href);
 if(lan)url.hostname=lan;
 try{await navigator.clipboard.writeText(url.href);notify(lan?'已复制链接，同一局域网内可打开':'已复制游戏链接')}
 catch{window.prompt('复制游戏链接',url.href)}
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button,a');if(!el)return;
 if(el.dataset.leave){remember(el.dataset.leave);return}
 if(el.getAttribute('href')?.startsWith('#')&&el.hash&&location.hash===el.hash){e.preventDefault();route();return}
 const id=el.dataset.id;
 switch(el.dataset.action){
 case 'search':
   $('#searchBox').classList.toggle('open');
   if($('#searchBox').classList.contains('open'))$('#search').focus();break;
 case 'recent':go('recent');break;
 case 'reset':reset();go('home');break;
 case 'random':case 'next':randomGame();break;
 case 'like':
   likes=likes.includes(id)?likes.filter(k=>k!==id):[id,...likes];save('likes',likes);
   render();buttons();notify(likes.includes(id)?'已加入我的收藏':'已取消收藏');break;
 case 'vote':recommend(id);break;
 case 'back':location.replace('#'+view);break;
 case 'restart':launch(active);break;
 case 'full':toggleFull();break;
 case 'share':share();break;
 case 'about':$('#about').showModal();break;
 case 'dismiss':el.closest('dialog').close();break;
 }
});
$('#search').oninput=()=>{
 if(active||view!=='home'){
   const val=$('#search').value;history.replaceState(null,'','#home');route();$('#search').value=val;
 }
 render();window.scrollTo(0,0);
};
$('#search').onblur=()=>$('#searchBox').classList.remove('open');
window.addEventListener('hashchange',route);
window.addEventListener('keydown',e=>{
 if($('dialog[open]')||e.target.matches('input,select'))return;
 if(e.key==='/'){e.preventDefault();$('#searchBox').classList.add('open');$('#search').focus()}
 if(e.key==='Escape'&&active&&!document.fullscreenElement){
   if($('.stage.expand'))$('.stage').classList.remove('expand');else location.replace('#'+view);
 }
});
window.addEventListener('focus',()=>{if(online&&!active)api('shelf').then(d=>{apply(d);render()}).catch(()=>{})});
load();
