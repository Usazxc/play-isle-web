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
const categories=['全部游戏','动作','竞速','射击','模拟','益智','棋牌','休闲'];
const nav={home:'发现游戏',china:'国产专区',github:'GitHub',rank:'排行榜',likes:'我的收藏'};
const release=document.documentElement.dataset.release;
const github='https://github.com/Usazxc/play-isle-web';
const more={recent:'最近玩过',search:'搜索结果'};
const desc={github:'在 X 上发现的网页游戏。点击封面直接玩，带箭头的游戏会打开官方试玩页。',china:'收录国内开发者的作品，另设国风与中文精选。欢迎提交游戏。',rank:'本周推荐票 · 每周一北京时间零点重新统计，同票按精选顺序展示。',likes:'保存在当前浏览器，点击爱心可取消收藏。',recent:'按最近打开的顺序排列，记录仅保存在此浏览器。'};
const devices={both:'手机、电脑均可玩',mobile:'手机可玩',desktop:'电脑可玩'};
const read=(k,f=[])=>{try{return JSON.parse(localStorage.getItem('isle.'+k))??f}catch{return f}};
const save=(k,v)=>{try{localStorage.setItem('isle.'+k,JSON.stringify(v))}catch{}};
let items=[...originals], likes=read('likes'),recent=read('recent'),votes={},mine=[],online=false,lan='';
let view='home', category='全部游戏', active=null, stop=null, lastTop=0, task=0;
const phone=()=>matchMedia('(pointer:coarse) and (max-width:1100px), (max-width:740px)').matches;
const ready=g=>g.device==='both'||g.device===(phone()?'mobile':'desktop');
const player=g=>g.mode==='link'?esc(g.url):'#play/'+g.id;
const attrs=g=>g.mode==='link'?`target="_blank" rel="noopener noreferrer" data-leave="${g.id}"`:'';
const notify=t=>{clearTimeout(task);$('#toast').textContent=t;$('#toast').hidden=false;task=setTimeout(()=>$('#toast').hidden=true,2500)};
const local=location.protocol==='file:';
if(release){
  nav.rank='精选榜单';
  desc.rank='按编辑精选顺序展示。点击卡片上的置顶按钮，可在当前浏览器优先看到喜欢的游戏。';
  $('.hero p').textContent='从国风武侠到深空探索，手机、电脑打开即玩。';
  $('.contest strong').textContent=nav.rank;
  $('#about p:last-of-type').textContent='榜单由站长精选。置顶、收藏、最近玩过和个人纪录只保存在当前浏览器。清除浏览器数据会重置记录。';
  $('#submit p').textContent='下一步会将表单内容带到 GitHub。登录并确认发布后，投稿将公开展示。请只填写公开资料，审核通过后收录。';
  $('.send').textContent='前往 GitHub 确认投稿';
  $('footer span').insertAdjacentHTML('afterend',`<a href="${github}/commits/main/" target="_blank" rel="noopener noreferrer">v${esc(release)} 更新记录 ${icon('open')}</a>`);
  mine=read('pins');
  if(!Array.isArray(mine))mine=[];
}
const query=()=>$('#search').value.toLowerCase().trim();
const findGame=id=>items.find(g=>g.id===id);
const weekly=id=>release?Number(mine.includes(id)):votes[id]||0;
const remember=id=>{recent=[id,...recent.filter(x=>x!==id)].slice(0,40);save('recent',recent)};
// Editorial order for equal scores.
const featured=['race','earth','breakwater','sword','gomoku','star'];
const library=[...Object.keys(githubGames),'bamboo','lantern','maze','gems','cats','stack','handle','life','sand','tiles'];
const localPicks=['crystal','tanks','wings','chess','mahjong','pixel','geometry','sword','lantern','gomoku','bamboo','handle','life'];
const notes={
 race:'在夜间车流中变道，收集金币。',
 earth:'从地球出发，飞向空间站和深空。',
 sword:'御剑穿云，在峭壁间收集剑气。',
 gomoku:'执黑先行，与电脑对弈一局五子棋。',
 breakwater:'突入海港，驾驶载具攻克十道防线。',
 star:'躲避弹幕，击落 30 架敌机。',
 bamboo:'斩断飞竹，避开炸弹。',
 lantern:'拨动一盏灯，点亮长安城。',
 maze:'带小狐狸走出迷宫，找到红旗。',
 gems:'消除同色宝石，20 步挑战 900 分。',
 cats:'翻开记忆中的八对动物牌。',
 stack:'找准落点，叠起 15 层动物塔。',
 handle:'根据汉字和拼音猜出每日成语。',
 life:'重选天赋，体验另一种人生。',
 sand:'试试水、沙与火相遇会发生什么。',
 tiles:'滑动合并相同的数字，挑战 2048。'
};
function cover(g,priority=false){
  if(g.preview)return `<span class="previewFallback" aria-hidden="true">${esc(g.name)}</span><img class="art remote" alt="${esc(g.name)}实机画面" width="960" height="540" src="${esc(g.preview)}" loading="${priority?'eager':'lazy'}" decoding="async" referrerpolicy="no-referrer">`;
  const version=document.documentElement.dataset.assets||'4';
  return `<img class="art" alt="${esc(g.name)}实机画面" width="960" height="540" src="assets/shots/${encodeURIComponent(g.id)}.jpg?v=${version}" decoding="async" loading="${priority?'eager':'lazy'}">`;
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
function countdown(){
  const beijing=new Date(Date.now()+8*3600000);
  const left=7-(beijing.getUTCDay()+6)%7;
  const hours=left*24-beijing.getUTCHours();
  return hours>24?`距结榜还有 ${left} 天`:hours>1?`距结榜还有 ${hours} 小时`:'即将结榜';
}
function ranked(){
  const order=[...featured,...library];
  const position=g=>{const i=order.indexOf(g.id);return i<0?order.length:i};
  return [...items].sort((a,b)=>weekly(b.id)-weekly(a.id)||position(a)-position(b));
}
// Keep attribution links above the card-wide play target.
function sources(g){
  if(!g.repo)return '';
  return `<div class="sources"><a href="https://github.com/${esc(g.repo)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(g.name)} GitHub 仓库">GitHub ${icon('open')}</a><a href="https://x.com/${esc(g.post)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(g.name)} X 原帖">X 原帖 ${icon('open')}</a></div>`;
}
document.addEventListener('error',e=>{
  if(e.target instanceof HTMLImageElement&&e.target.classList.contains('remote'))e.target.hidden=true;
},true);
function tile(g,n,priority=false){
  const external=g.mode==='link';
  const mode=external&&!g.repo?'作者网站':g.device==='desktop'?'电脑可玩':g.device==='mobile'?'手机可玩':'双端可玩';
  const hint=esc(notes[g.id]||g.help);
  return `<article class="card${external?' external':''}${n&&n<=3?' podium top'+n:''}">
    ${external?'':`<div class="cover">${cover(g,priority)}${badge(n)}
      <span class="hoverPlay" aria-hidden="true">${icon('play')}Play</span>
    </div>`}
    <div class="row"><div class="details"><h3><a href="${player(g)}" ${attrs(g)} title="${esc(g.name)} · ${hint}">${esc(g.name)}${external?icon('open'):''}</a></h3>
    ${external?`<p>${hint}</p>`:''}
    <small><span title="${esc(g.author)}">${g.repo&&!g.preview&&g.id!=='geometry'?'':'@'}${esc(g.author)}</span><span>${mode}</span></small></div>
    <div class="react">${heart(g)}${vote(g)}</div></div>${sources(g)}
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
  const device=$('#device').value;
  let list=ranked().filter(g=>(category==='全部游戏'||g.genre===category||g.tag===category)
    &&(device==='all'||g.device==='both'||device===g.device)
    &&(!query()||[g.name,g.genre,g.tag,g.author,g.keywords,g.repo,g.repo?'GitHub X 推特':''].join(' ').toLowerCase().includes(query())));
  if(view==='github')list=list.filter(g=>g.repo);
  if(view==='likes')list=list.filter(g=>likes.includes(g.id));
  if(view==='china')list=[...list.filter(g=>g.cn),...list.filter(g=>localPicks.includes(g.id))];
  if(view==='recent')list=recent.map(id=>list.find(g=>g.id===id)).filter(Boolean);
  return list;
}
function render(){
  const list=filter(),home=view==='home'&&!query();
  $('.hero').hidden=!home;$('.pageIntro').hidden=home;
  $('#nav').innerHTML=Object.entries(nav).map(([k,n])=>`<a href="#${k}" class="${view===k?'current':''}">${n}</a>`).join('');
  $('#pageTitle').textContent=query()?'搜索结果':nav[view]||more[view];
  $('#caption').textContent=view==='github'&&!query()?`共 ${list.length} 款 · ${desc.github}`:query()?`“${$('#search').value}” · 找到 ${list.length} 款游戏`:desc[view]||'';
  $('#deviceLabel').textContent=$('#device').selectedOptions[0].textContent;
  $('#countdown').textContent=release?`收录 ${items.length} 款游戏`:countdown();
  $('#chips').innerHTML=categories.map(k=>`<button class="chip ${category===k?'chosen':''}" data-genre="${k}" aria-pressed="${category===k}">${k==='全部游戏'?'全部':k}</button>`).join('');
  const ranks=ranked();
  const spotlight=home&&category==='全部游戏'&&$('#device').value==='all';
  const builtIn=list.filter(g=>g.mode!=='link');
  const external=list.filter(g=>g.mode==='link');
  const picks=spotlight?builtIn.slice(0,3):[];
  $('#spotlight').hidden=!picks.length;
  $('#picks').innerHTML=picks.map(g=>tile(g,0,true)).join('');
  const card=g=>tile(g,view==='rank'?ranks.indexOf(g)+1:0);
  const grid=builtIn.slice(picks.length).map((g,i)=>{
    const section=view==='china'&&!g.cn&&(i===0||builtIn[i-1].cn)?'<h2 class="subhead">国风与中文精选</h2>':'';
    const heading=spotlight&&g.preview&&(!i||!builtIn[picks.length+i-1].preview)?'<h2 class="subhead sectionTitle">GitHub 新游 <a href="#github">查看全部 '+Object.keys(githubGames).length+' 款 '+icon('arrow')+'</a></h2>':spotlight&&!g.preview&&i>0&&builtIn[picks.length+i-1].preview?'<h2 class="subhead">更多站内游戏</h2>':'';
    return section+heading+card(g);
  }).join('');
  const links=external.length?'<h2 class="subhead">前往官方试玩页</h2>'+external.map(card).join(''):'';
  $('#grid').innerHTML=grid+links;
  $('#empty').hidden=!!list.length;
  $('#empty h2').textContent=({likes:!likes.length&&'还没有收藏，点游戏旁边的爱心试试',recent:!recent.length&&'玩过的游戏会出现在这里'})[view]||'没有符合条件的游戏，换个筛选试试';
}
function buttons(){
 if(!active)return;
 $('#social').innerHTML=heart(active,false)+vote(active,false)+`<button class="action" data-action="share" aria-label="复制链接">${icon('share')}<span>分享</span></button>`;
}
function launch(g){
  if(stop)stop(); stop=null;
  active=g;
  const ok=ready(g), native=g.mode==='native', frame=g.mode==='frame';
  const original=g.url?`<a class="action" target="_blank" rel="noopener noreferrer" href="${esc(g.url)}" data-leave="${g.id}">${icon('open')}作者网站</a>`:'';
  $('#play').innerHTML=`<div class="playHead"><button class="back" data-action="back">${icon('back')}返回</button>
    <div class="meta"><h2>${esc(g.name)}</h2><span>${esc(g.author)} · ${devices[g.device]}</span></div>
    <div class="playActions" id="social"></div></div>
    <div class="stage ${g.mode}">
      ${ok&&native?`<canvas id="board" width="1200" height="1200" tabindex="0" aria-label="${esc(g.name)}游戏区"></canvas>`:ok&&frame?`<iframe title="${esc(g.name)}" src="${esc(g.url)}" sandbox="allow-scripts allow-same-origin allow-pointer-lock" allow="fullscreen; gamepad" referrerpolicy="no-referrer"></iframe>`:`<div class="warning"><h2>${ok?'前往作者网站游玩':g.device==='desktop'?'这款游戏需要电脑键鼠':'这款游戏适合手机触控'}</h2><p>${esc(g.help)}</p>${original}<button class="primary" data-action="next">换一款游戏</button></div>`}
      <button class="icon shrink" data-action="full" aria-label="退出全屏">${icon('x')}</button>
    </div>
    <div class="toolbar"><p><strong>玩法</strong>${esc(g.help)}</p><div class="playActions">
    ${ok&&frame?original:''}${ok&&(native||frame)?`<button class="action" data-action="restart">${icon('restart')}重开</button><button class="action" data-action="full">${icon('full')}全屏</button>`:''}
    <button class="primary" data-action="next">下一款${icon('next')}</button></div></div>${sources(g)}`;
  buttons();
  if(!ok||(!frame&&!native))return;
  remember(g.id);
  if(native){
    $('.stage').insertAdjacentHTML('afterbegin','<div class="wash" aria-hidden="true">'+cover(g)+'</div>');
    stop=startGame($('#board'),g.id);
    $('#board').focus({preventScroll:true});
  }
}
function route(){
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 const hash=location.hash.slice(1),game=hash.startsWith('play/')&&findGame(hash.slice(5));
 if(stop)stop();stop=null;
 if(game&&!active)lastTop=scrollY;
 const returning=!!active;
 active=null;
 $('#play').innerHTML='';$('#play').hidden=!game;$('#shelf').hidden=!!game;
 document.body.classList.toggle('playing',!!game);
 if(game){document.title=game.name+' · 即玩岛';launch(game);window.scrollTo(0,0);return}
 const next=[...Object.keys(nav),'recent'].includes(hash)?hash:'home';
 if(next!==view||!returning){reset();lastTop=0}
 view=next;document.title='PlayIsle 即玩岛 · '+(nav[view]||more[view]);render();window.scrollTo(0,lastTop);
}
function reset(){$('#search').value='';category='全部游戏';$('#device').value='all';$('#chips').scrollLeft=0}
function go(target){
 if(location.hash==='#'+target)route();else location.hash=target;
}
function randomGame(){
 let pool=filter().filter(g=>ready(g)&&g.mode!=='link'&&g!==active);
 if(!pool.length&&active)pool=items.filter(g=>ready(g)&&g.mode!=='link'&&g!==active);
 if(!pool.length){notify('没有适合当前设备的游戏，试试其他分类');return}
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
 if(data.games)items=[...originals,...data.games];
}
async function load(){
 if(!local&&!release){
   try{apply(await api('shelf'));online=true}catch{notify('当前为离线试玩，投票和投稿暂不可用')}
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
 if(el.dataset.genre){category=el.dataset.genre;filterChanged();return}
 if(el.hash&&location.hash===el.hash){e.preventDefault();route();return}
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
 case 'submit':
   $('#about').close();$('#formmsg').textContent=online||release?'':'当前为离线试玩，请连接本地服务后投稿';
   $('.send').disabled=!(online||release);$('#submit').showModal();break;
 case 'dismiss':el.closest('dialog').close();break;
 }
});
$('#genre').innerHTML=categories.slice(1).map(x=>`<option>${x}</option>`).join('');
$('#pitch').onsubmit=async e=>{
 e.preventDefault();if(!online&&!release)return;
 const form=e.target,data=Object.fromEntries(new FormData(form));
 if(release){
   const url=new URL(data.url);
   if(url.protocol!=='https:'||url.username||url.password||!url.hostname.includes('.')||url.hostname.endsWith('.local')||/^[\d.]+$/.test(url.hostname)){
     $('#formmsg').textContent='请填写使用公开域名、不含账号密码的 HTTPS 网址';return;
   }
   const issue=new URL(github+'/issues/new');
   issue.searchParams.set('title','游戏投稿 · '+data.name);
   issue.searchParams.set('body',[
     '游戏名称　'+data.name,'游戏网址　'+url.href,'开发团队　'+data.author,
     '游戏类型　'+data.genre,'支持设备　'+devices[data.device],
     '玩法简介　'+data.help,'申请国产专区　'+(data.cn?'是':'否')
   ].map(line=>'    '+line).join('\n'));
   location.assign(issue.href);return;
 }
 $('.send').disabled=true;
 try{
   const result=await api('submit',data);
   form.reset();$('#submit').close();notify(`已收到投稿 #${result.id}，等待站长审核`);
 }catch(err){$('#formmsg').textContent=err.message||'提交失败，请重试'}
 finally{$('.send').disabled=false}
};
$('#search').oninput=()=>{
 if(active||view!=='home'){
   const val=$('#search').value;history.replaceState(null,'','#home');route();$('#search').value=val;
 }
 render();window.scrollTo(0,0);
};
$('#search').onblur=()=>$('#searchBox').classList.remove('open');
function filterChanged(){
 const before=$('.filters').getBoundingClientRect().top;
 render();
 window.scrollBy(0,$('.filters').getBoundingClientRect().top-before);
 $('.chip.chosen').scrollIntoView({block:'nearest',inline:'nearest'});
}
$('#device').onchange=filterChanged;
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
