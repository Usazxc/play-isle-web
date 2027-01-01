'use strict';
const $ = s => document.querySelector(s);
const escapes = {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
const esc = s => String(s).replace(/[&<>"']/g,c=>escapes[c]);
const paths = {
  info:'<circle cx="12" cy="12" r="9.3"/><path d="M12 11v5m0-9v.3"/>',
  globe:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M2.5 12h19"/>',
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
const release=document.documentElement.dataset.release;
const github='https://github.com/Usazxc/play-isle-web';
const read=(k,f=[])=>{try{return JSON.parse(localStorage.getItem('isle.'+k))??f}catch{return f}};
const save=(k,v)=>{try{localStorage.setItem('isle.'+k,JSON.stringify(v))}catch{}};
const storedLanguage=read('language');
let language=typeof storedLanguage==='string'&&Object.hasOwn(locales,storedLanguage)?storedLanguage:'en';
const t=key=>locales[language][key];
const platform=(g,lang=language)=>[locales[lang][g.device],g.requires].filter(Boolean).join(' · ');
const items=catalog;
const findGame=id=>items.find(g=>g.id===id);
// Search every language, including after the player switches languages mid-search.
const searchIndex=new Map(items.map(g=>[g.id,[g.author,g.production?.tech,g.production?.model,g.production?.tool,...Object.keys(locales).flatMap(lang=>{
  const {name,genre,tag,keywords}=g.texts[lang];
  return [name,genre,tag,keywords,platform(g,lang),g.kind==='app'?locales[lang].apps:''];
})].join(' ').toLowerCase()]));
function savedIds(key){
 const ids=read(key);
 return Array.isArray(ids)?[...new Set(ids.filter(findGame))]:[];
}
let likes=savedIds('likes'),recent=savedIds('recent'),votes={},mine=[],online=false,lan='';
const landing='apps';
let view=landing,active=null,lastTop=0,task=0;
const phone=()=>matchMedia('(pointer:coarse) and (max-width:1100px), (max-width:740px)').matches;
const notify=t=>{clearTimeout(task);$('#toast').textContent=t;$('#toast').hidden=false;task=setTimeout(()=>$('#toast').hidden=true,2500)};
const local=location.protocol==='file:';
if(release){
  $('footer span').insertAdjacentHTML('afterend',`<a id="updates" href="${github}/commits/main/" target="_blank" rel="noopener noreferrer"></a>`);
  mine=savedIds('pins');
}
const switcher=$('#language'),menu=$('#languageMenu'),picker=$('.languagePicker');
const choices=Object.entries(locales).map(([id,copy])=>{
  const option=document.createElement('button');
  option.type='button';
  option.lang=copy.lang;
  option.dataset.locale=id;
  option.innerHTML=`<span>${esc(copy.label)}</span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4 10 4 4 8-9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  $('#languageChoices').append(option);
  return option;
});
let nav,desc;
function translatePage(){
  document.documentElement.lang=t('lang');
  $('meta[name=description]').content='PlayIsle · '+t('tagline');
  for(const el of document.querySelectorAll('[data-text]'))el.textContent=t(el.dataset.text);
  $('#languageCode').textContent=t('short');
  switcher.title=t('language')+' · '+t('label');
  switcher.setAttribute('aria-label',switcher.title);
  for(const button of choices)button.setAttribute('aria-pressed',button.dataset.locale===language);
  $('.brand').setAttribute('aria-label',t('brand')+' · '+t(landing));
  $('.close').setAttribute('aria-label',t('close'));
  $('.mobileSearch').setAttribute('aria-label',t('searchLabel'));
  $('#search').placeholder=t('search');
  $('#search').setAttribute('aria-label',t('searchLabel'));
  $('.add').setAttribute('aria-label',t('random'));
  if(release)$('#updates').innerHTML=`v${esc(release)} ${esc(t('updates'))} ${icon('open')}`;
  nav={apps:t('apps'),games:t('home'),likes:t('likes'),recent:t('recent'),rank:t(release?'picks':'rank')};
  desc={rank:t(release?'curated':'weekly'),likes:t('likeHint'),recent:t('recentHint')};
}
function showLanguages(open,restoreFocus=false){
  menu.hidden=!open;
  switcher.setAttribute('aria-expanded',String(open));
  if(open){
    $('#searchBox').classList.remove('open');
    menu.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
  }else if(restoreFocus)switcher.focus({preventScroll:true});
}
switcher.addEventListener('click',()=>showLanguages(menu.hidden));
menu.addEventListener('click',e=>{
  const option=e.target.closest('[data-locale]');
  if(!option)return;
  showLanguages(false,true);
  if(language===option.dataset.locale)return;
  language=option.dataset.locale;
  save('language',language);
  $('#toast').hidden=true;
  translatePage();
  render();
  if(active)renderPlayerText();
});
picker.addEventListener('keydown',e=>{
  if(menu.hidden)return;
  const steps={ArrowLeft:-1,ArrowRight:1,ArrowUp:-2,ArrowDown:2};
  const at=choices.indexOf(document.activeElement);
  if(e.key==='Escape')showLanguages(false,true);
  else if(e.key==='Home')choices[0].focus();
  else if(e.key==='End')choices.at(-1).focus();
  else if(Object.hasOwn(steps,e.key))choices[(at+steps[e.key]+choices.length)%choices.length].focus();
  else return;
  e.preventDefault();
  e.stopPropagation();
});
function dismissLanguages(e){
  if(!menu.hidden&&!picker.contains(e.target))showLanguages(false);
}
document.addEventListener('pointerdown',dismissLanguages);
document.addEventListener('focusin',dismissLanguages);
window.addEventListener('blur',()=>showLanguages(false));
translatePage();
const query=()=>$('#search').value.toLowerCase().trim();
const weekly=id=>release?Number(mine.includes(id)):votes[id]||0;
const remember=id=>{recent=[id,...recent.filter(x=>x!==id)].slice(0,40);save('recent',recent)};
const official=g=>`href="${esc(g.url)}" target="_blank" rel="noopener noreferrer" data-leave="${g.id}"`;
const playTarget=g=>g.mode==='link'?official(g):`href="#play/${g.id}"`;
document.addEventListener('error',e=>{
  if(e.target instanceof HTMLImageElement && e.target.classList.contains('remote'))e.target.hidden=true;
},true);
function cover(g){
  const name=esc(g.texts[language].name);
  if(g.preview)return `<span class="fallback" aria-hidden="true">${name}</span>
    <img class="art remote" alt="${name} ${t('preview')}" src="${esc(g.preview)}" referrerpolicy="no-referrer" decoding="async">`;
  const version=document.documentElement.dataset.assets||'17';
  const description=g.kind==='app'?g.texts[language].genre:t('gameplay');
  return `<img class="art" alt="${name} ${esc(description)}" width="960" height="540" src="assets/shots/${encodeURIComponent(g.id)}.jpg?v=${version}" decoding="async" loading="eager">`;
}
const sprig=`<svg viewBox="0 0 16 32" aria-hidden="true" fill="currentColor">
 <path d="M14 31C3 24 0 12 9 2C1 13 5 25 14 31" />
 <path d="M6 7Q5 2 11 0Q10 5 6 7M4 12Q0 9 3 4Q6 7 4 12M4 12Q5 7 10 7Q8 11 4 12M4 18Q-1 16 .5 11Q4 13 4 18M4 18Q4 13 9 12Q8 16 4 18M6 24Q1 23 0 18Q5 19 6 24M6 24Q4 20 8 17Q10 21 6 24M11 29Q5 30 3 25Q8 24 11 29M11 29Q7 26 11 22Q13 26 11 29"/>
</svg>`;
function badge(n){
  if(!n)return '';
  const twig=n<=3?sprig:'';
  return `<span aria-label="${t('place').replace('{n}',n)}" class="rank medal-${n}">${twig}<b>${n}</b>${twig}</span>`;
}
function ranked(){
  const mobileGames=view==='games'&&phone();
  return [...items].sort((a,b)=>weekly(b.id)-weekly(a.id)||
    (mobileGames?Number(b.device==='both')-Number(a.device==='both'):0));
}
function appTile(g){
  const {name,genre,help}=g.texts[language];
  return `<article class="card appFeature">
    <div class="cover">${cover(g)}</div>
    <div class="appInfo">
      <div class="appMeta"><span>${esc(genre)}</span> · ${esc(platform(g))} · ${g.author==='Usazxc'?'@':''}${esc(g.author)}</div>
      <h2>${esc(name)}</h2>
      <p>${esc(help)}</p>
      <div class="appActions">
        <a class="primary" ${official(g)}>${esc(t(g.action))}${icon('open')}</a>
        <div class="react">${heart(g)}${vote(g)}</div>
      </div>
    </div>
  </article>`;
}
function tile(g,n){
  const {name,genre,help}=g.texts[language];
  const link=g.mode==='link';
  const more=g.production?`<a class="detailsLink" href="#details/${g.id}" aria-label="${esc(t('details')+' · '+name)}">${icon('info')}${esc(t('details'))}</a>`:'';
  return `<article class="card${link?' external':''}${n?' podium top'+n:''}">
    <div class="cover">${cover(g)}${badge(n)}
      <span class="hoverPlay" aria-hidden="true">${link?icon('open')+t(g.action||'official'):icon('play')+t('play')}</span>
    </div>
    <div class="row"><div class="details"><div class="titleBar">
      <h3><a ${playTarget(g)} title="${esc(name)} · ${esc(help)}">${esc(name)}${link?icon('open'):''}</a></h3>${more}
    </div>
    <small><span>${g.author==='Usazxc'?'@':''}${esc(g.author)}</span><span>${esc(genre)} · ${esc(platform(g))}</span></small></div>
    <div class="react">${heart(g)}${vote(g)}</div></div>
  </article>`;
}
function toggle(action,g,cls,pressed,symbol,label,inner=''){
 const name=g.texts[language].name;
 return `<button class="${cls} ${pressed?(action==='vote'?'voted':'liked'):''}" aria-pressed="${pressed}" aria-label="${esc(label+' · '+name)}" title="${esc(label)}" data-id="${g.id}" data-action="${action}">${icon(symbol)}${inner}</button>`;
}
function heart(g,card=true){
 const on=likes.includes(g.id);
 const label=on?t('unfavorite'):t('favorite');
 return toggle('like',g,card?'heart':'action',on,'heart',label,card?'':`<span>${on?t('saved'):label}</span>`);
}
function vote(g,card=true){
 const on=mine.includes(g.id);
 if(release){
   const label=on?t('unpin'):t('pin');
   return toggle('vote',g,card?'vote pin':'action',on,'up',label,`<span>${on?t('pinned'):label}</span>`);
 }
 const label=on?t('unvote'):t('vote');
 return toggle('vote',g,card?'vote':'action',on,'up',label,card?weekly(g.id):`<span>${t('vote')}</span>${weekly(g.id)}`);
}
function filter(){
  const all=ranked();
  const term=query();
  if(term)return all.filter(g=>searchIndex.get(g.id).includes(term));
  if(view==='games')return all.filter(g=>g.kind==='game');
  if(view==='apps')return all.filter(g=>g.kind==='app');
  let list=all;
  if(view==='likes')list=list.filter(g=>likes.includes(g.id));
  if(view==='recent')list=recent.map(id=>list.find(g=>g.id===id)).filter(Boolean);
  return list;
}
function render(){
  const games=view==='games'&&!query();
  const title=query()?t('results'):nav[view];
  document.title=active?active.texts[language].name+' · '+t('brand'):t('brand')+' · '+title;
  $('#nav').innerHTML=Object.entries(nav).map(([k,n])=>`<a href="#${k}"${view===k&&!query()?' class="current" aria-current="page"':''}>${esc(n)}</a>`).join('');
  if(active)return;
  const list=filter();
  $('.hero').hidden=!games;$('.pageIntro').hidden=games;
  $('#pageTitle').textContent=title;
  const count=t(list.length===1?'one':'count').replace('{n}',list.length);
  $('#caption').textContent=query()?`“${$('#search').value}” · ${count}`:desc[view]||'';
  $('#caption').hidden=!$('#caption').textContent;
  $('#grid').innerHTML=view==='apps'&&!query()?list.map(appTile).join(''):
    list.map((g,i)=>tile(g,view==='rank'?i+1:0)).join('');
  $('#empty').hidden=!!list.length;
  $('#empty h2').textContent=({
    likes:!likes.length&&t('noLikes'),
    recent:!recent.length&&t('noRecent')
  })[view]||t('noResults');
}
function buttons(){
 if(!active)return;
 $('#social').innerHTML=heart(active,false)+vote(active,false)+`<button class="action" data-action="share" aria-label="${t('copy')}">${icon('share')}<span>${t('share')}</span></button>`;
}
function renderDetails(){
  const g=active,meta=g.production;
  const {name,genre,tag,help}=g.texts[language];
  const model=meta.model?meta.model+(meta.versionUnknown?' · '+t('unknownVersion'):''):t('unconfirmed');
  const fact=(key,value)=>`<div><dt>${esc(t(key))}</dt><dd>${esc(value)}</dd></div>`;
  const link=g.mode==='link';
  const sourceHost=new URL(meta.source).hostname.replace(/^www\./,'');
  $('#play').innerHTML=`<div class="playHead">
    <button class="back" data-action="back">${icon('back')}${esc(t('back'))}</button>
    <div class="playActions" id="social"></div></div>
    <section class="gameProfile" aria-labelledby="detailTitle">
      <a class="cover" ${playTarget(g)} aria-label="${esc(t(link?'official':'play')+' · '+name)}">${cover(g)}</a>
      <div class="profileIntro">
        <div class="profileGenre">${esc(genre)} · ${esc(tag)}</div>
        <h1 id="detailTitle" tabindex="-1">${esc(name)}</h1>
        <p>${esc(t('summary_'+g.id))}</p>
        <a class="primary detailPlay" ${playTarget(g)}>${icon(link?'open':'play')}${esc(t(link?'official':'play'))}</a>
      </div>
      <dl class="gameFacts">
        ${fact('developer',meta.studioUnknown?t('unconfirmed'):g.author)}
        ${fact('devices',platform(g))}
        ${fact('aiModel',model)}
        ${meta.tool?fact('devTool',meta.tool):''}
        ${fact('technology',meta.tech)}
        <div><dt>${esc(t('source'))}</dt><dd><a href="${esc(meta.source)}" target="_blank" rel="noopener noreferrer">${esc(sourceHost)}${icon('open')}</a></dd></div>
      </dl>
      <div class="profileHelp"><h2>${esc(t('how'))}</h2><p>${esc(help)}</p></div>
    </section>`;
  buttons();
}
// Keep the live iframe in place when switching languages.
function renderPlayerText(){
  if($('.gameProfile'))return renderDetails();
  const g=active,{name,help}=g.texts[language];
  const stage=$('.stage'),frame=stage.querySelector('iframe');
  const original=`<a class="action" ${official(g)}>${icon('open')}${t('open')}</a>`;
  $('.playHead .back').innerHTML=icon('back')+t('back');
  $('.playHead .meta').innerHTML=`<h2>${esc(name)}</h2><span>${esc(g.author)} · ${esc(platform(g))}</span>`;
  if(g.mode==='link'){
    stage.innerHTML=`${cover(g)}<a class="primary visit" ${official(g)}>${icon('open')}${t(g.action||'official')}</a>`;
  }else if(frame){
    frame.title=name;
    $('.shrink').setAttribute('aria-label',t('exit'));
  }else{
    stage.innerHTML=`<div class="warning"><h2>${t('best')}</h2><p>${t('desktopHint')}</p>${original}</div>`;
  }
  $('.toolbar').innerHTML=`<p><strong>${t(g.kind==='app'?'howApp':'how')}</strong>${esc(help)}</p><div class="playActions">
    ${frame?original+`<button class="action" data-action="restart">${icon('restart')}${t('restart')}</button><button class="action" data-action="full">${icon('full')}${t('fullscreen')}</button>`:''}
    ${g.kind==='app'?`<a class="primary" href="#apps">${t('apps')}${icon('next')}</a>`:
      `<button class="primary" data-action="next">${t('next')}${icon('next')}</button>`}</div>`;
  buttons();
}
function launch(g,details=false){
  active=g;
  if(details){
    render();
    renderDetails();
    $('#detailTitle').focus({preventScroll:true});
    return;
  }
  const embed=g.mode==='frame'&&(g.device==='both'||!phone());
  const frame=embed?`<iframe title="${esc(g.texts[language].name)}" src="${esc(g.url)}" sandbox="allow-scripts allow-same-origin allow-pointer-lock" allow="fullscreen; gamepad" referrerpolicy="no-referrer"></iframe>
      <button class="icon shrink" data-action="full">${icon('x')}</button>`:'';
  $('#play').innerHTML=`<div class="playHead"><button class="back" data-action="back"></button>
    <div class="meta"></div><div class="playActions" id="social"></div></div>
    <div class="stage ${g.mode}${embed&&g.device==='both'?' touchReady':''}">${frame}</div><div class="toolbar"></div>`;
  render();
  renderPlayerText();
  if(embed)remember(g.id);
}
function route(){
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 const hash=location.hash.slice(1);
 const details=hash.startsWith('details/')&&findGame(hash.slice(8));
 const game=details?.production?details:hash.startsWith('play/')&&findGame(hash.slice(5));

 if(game&&!active)lastTop=scrollY;
 const returning=!!active;
 active=null;
 $('#play').innerHTML='';$('#play').hidden=!game;$('#shelf').hidden=!!game;
 document.body.classList.toggle('playing',!!game);
 if(game){
   if(!query()&&(view==='games'||view==='apps'))view=game.kind==='app'?'apps':'games';
   launch(game,!!details);window.scrollTo(0,0);return
 }
 const next=Object.hasOwn(nav,hash)?hash:landing;
 if(hash&&next!==hash)history.replaceState(null,'','#'+landing);
 if(next!==view||!returning){reset();lastTop=0}
 view=next;render();window.scrollTo(0,lastTop);
}
function reset(){$('#search').value=''}
function go(target){
 if(location.hash==='#'+target)route();else location.hash=target;
}
function randomGame(){
 const rest=items.filter(g=>g.kind==='game'&&g!==active);
 const mobile=phone()?rest.filter(g=>g.device==='both'):[];
 const pool=mobile.length?mobile:rest;
 if(!pool.length)return;
 const dest='#play/'+pool[Math.floor(Math.random()*pool.length)].id;
 if(active)location.replace(dest);else location.hash=dest;
}
async function api(path,data){
 const response=await fetch('/api/'+path,data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{cache:'no-store'});
 if(!response.ok){const error=await response.json().catch(()=>({}));throw new Error(error.error||t('unavailable'))}
 return response.json();
}
function apply(data){
 votes=data.votes;mine=data.mine;
 lan=data.lan||'';

}
async function load(){
 if(!local&&!release){
   try{apply(await api('shelf'));online=true}catch{notify(t('offline'))}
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
   notify(on?t('pinnedNote'):t('unpinned'));
   return;
 }
 if(!online){notify(t('offline'));return}
 voting=true;
 const on=!mine.includes(id);
 try{apply(await api('vote',{id,on}));render();buttons();notify(on?t('voted'):t('removedVote'))}
 catch{notify(t('failedVote'))}finally{voting=false}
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
 try{await navigator.clipboard.writeText(url.href);notify(lan?t('localLink'):t('copied'))}
 catch{window.prompt(t('copy'),url.href)}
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
 case 'reset':reset();go('games');break;
 case 'random':case 'next':randomGame();break;
 case 'like':
   likes=likes.includes(id)?likes.filter(k=>k!==id):[id,...likes];save('likes',likes);
   render();buttons();notify(likes.includes(id)?t('added'):t('removed'));break;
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
 if(active||!['games','apps'].includes(view)){
   const val=$('#search').value;history.replaceState(null,'','#'+landing);route();$('#search').value=val;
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
