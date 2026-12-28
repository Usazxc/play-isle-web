'use strict';
// The playfield uses a fixed 600-unit logical square, independent of the device.
function startGame(canvas,id) {
  const c=canvas.getContext('2d'), PI=Math.PI;
  c.scale(2,2);
  let frame, last=0, ended='', started=false, paused=false, elapsed=0;
  let pointer=null, keys=new Set(), outcome='', record=read('best.'+id,0), effects=[];
  let update=()=>{}, draw=()=>{}, tap=()=>{}, drag=()=>{}, press=()=>{};
  const listeners=[];
  function on(target,type,fn){target.addEventListener(type,fn);listeners.push(()=>target.removeEventListener(type,fn))}
  const rand=(a,b)=>a+Math.random()*(b-a), int=n=>Math.floor(Math.random()*n);
  const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
  const pick=arr=>arr[int(arr.length)];
  const dist=(a,b,x,y)=>Math.hypot(a-x,b-y);
  function shuffle(a){for(let i=a.length-1;i>0;i--){const j=int(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
  const fill=(color,x=0,y=0,w=600,h=600)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  function back(a,b){
    const g=c.createLinearGradient(0,0,0,600);g.addColorStop(0,a);g.addColorStop(1,b);fill(g)
  }
  function rect(x,y,w,h,r,color){
    c.fillStyle=color;c.beginPath();
    if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);
    c.fill()
  }
  function disk(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()}
  function line(x,y,X,Y,w,color){
    c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
  }
  function poly(color,...p){
    c.fillStyle=color;c.beginPath();c.moveTo(p[0],p[1]);
    for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);
    c.closePath();c.fill()
  }
  function label(s,x,y,size=24,color='#fff',align='center'){
    c.font=`bold ${size}px -apple-system,"PingFang SC","Microsoft Yahei",sans-serif`;
    c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(s,x,y)
  }
  function hud(l,r){rect(14,10,572,46,9,'#0c0c0cd9');label(l,32,34,21,'#fff','left');label(r,568,34,20,'#ffda48','right')}
  function sparks(x,y,color,n=9){
    for(let i=0;i<n;i++)effects.push({x,y,vx:rand(-150,150),vy:rand(-230,-10),life:.5,color})
  }
  function badge(s){
    rect(144,454,312,53,9,'#0e0e0eeb');label(s,300,481,22)
  }
  function finish(s,detail,score=0){
    if(ended)return;
    ended=s;outcome=detail;
    if(score>record){record=score;save('best.'+id,record);outcome+='  ·  新纪录'}
  }
  const stars=Array.from({length:85},()=>[rand(0,600),rand(0,600),rand(.5,2.2)]);
  function night(offset=0){
    back('#121233','#452a75');
    for(const [x,y,r] of stars)disk(x,(y+offset*r)%600,r,'#e1dfffbd')
  }
  const landscape=['race','sword'].includes(id)&&typeof Image==='function'?new Image():null;
  if(landscape)landscape.src='assets/landscapes.jpg?v=927294b638d0';
  function scenery(index){
    if(landscape?.naturalWidth){
      const width=landscape.naturalWidth;
      c.drawImage(landscape,1,width*index+1,width-2,width-2,0,0,600,600)
    }else if(index)back('#f7e4c9','#94928e');
    else back('#17202b','#090e12')
  }
  function tint(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,'#0000');disk(x,y,r,g)
  }
  function scene(){
    scenery(1);
    for(let i=0;i<27;i++){
      const x=632-((i*177+elapsed*(44+5*(i%7)))%692);
      const y=33+(i*197)%531+Math.sin(elapsed*1.7+i)*16;
      c.save();c.translate(x,y);c.rotate(i+elapsed);
      const s=1+i%4;c.scale(s,s);
      poly(i%2?'#9f311dba':'#d4582ba4',-1.7,0,0,-.58,1.45,.15,-.25,.6);
      c.restore()
    }
  }
  function cliff(){
    poly('#272b28',-31,615,-29,85,-23,52,-26,35,-14,8,7,0,23,9,29,56,31,615);
    for(let i=0;i<8;i++){
      const x=-23+i*6,y=8+Math.abs(x)*1.4;
      const g=c.createLinearGradient(x-6,0,x+7,0);
      g.addColorStop(0,['#585651','#817666','#443f35'][i%3]);g.addColorStop(1,'#22272a');
      poly(g,x-3,y+17,x+3,y,x+6,y+9,x+5,155,x+10,222,x+4,515,x-4,484,x-2,230)
    }
    for(let i=0;i<46;i++){
      const x=Math.sin(i*164)*24,y=10+i*i%443;
      line(x,y,x+Math.sin(i)*3,y+20+i%8,.7,i%2?'#0c171abc':'#d8ba7f85')
    }
    for(let i=0;i<60;i++){
      const x=Math.sin(i*66)*29,y=7+Math.cos(i)*5+Math.abs(x)*.28;
      disk(x,y,1+(i%5)*.73,['#222827','#474936','#323825','#616043'][i%4])
    }
  }
  function rider(x,y,vy){
    c.save();c.translate(x,y);c.rotate(vy/1200);
    const wave=Math.sin(elapsed*13);
    tint(-2,9,42,'#fff7d587');
    // Robes, hair, scarf and blade are independently drawn in rider coordinates.
    poly('#171717',-6,-20,-14,-15,-26,-9,-48,-8,-31,-4,-19,-4,-35,7,-13,2,6,-5,8,-22);
    poly('#292825',-7,-20,9,-22,4,-8,13,4,19,6,11,7,1,1,-2,7,-13,8,-9,5,-12,3,-22,4,-9,-9);
    poly('#111311',6,-21,12,-13,24,-14,20,-9,7,-7,-2,-15);
    line(-11,-10,3,-10,1.3,'#c5a372');
    disk(7,-28,6,'#1a1715');disk(5,-34,3,'#161514');
    poly('#171717',6,-32,-11,-28,-26,-31,-34,-28,-19,-25,1,-25,-3,-20,5,-24);
    poly('#c02317',10,-24,2,-26,-19,-21,-41,-28+wave*5,-62,-18-wave*4,-83,-24,-62,-15-wave*4,-41,-22+wave*5,-21,-15,5,-22,10,-21);
    line(-44,10,39,10,3.4,'#343531');line(-30,9,40,9,2.1,'#fffcdf');
    poly('#fffbe7',32,8,50,9,33,12);
    line(-104,10,-28,10,.9,'#fff8e5db');line(-62,15,32,11,.8,'#fff9efc9');
    c.restore()
  }

  function sword(){
    let y=268,vy=0,gates=[],cool=.2,score=0;
    const x=108;
    tap=press=()=>{vy=-140};
    update=dt=>{
      vy=clamp(vy+((pointer||keys.has(' '))?-780:710)*dt,-305,305);y+=vy*dt;
      cool-=dt;
      if(cool<=0){
        const speed=Math.min(248,155+score*1.6);
        cool=296/speed;
        gates.push({x:653,mid:rand(190,445),gap:Math.max(87,113-score*.5),coin:true,passed:false})
      }
      for(const b of gates){
        b.x-=dt*Math.min(248,155+score*1.6);
        if(Math.abs(b.x-x)<41&&Math.abs(y-b.mid)>b.gap-13)finish('撞上山崖了',`得分 ${score}`,score);
        if(b.coin&&dist(x,y,b.x,b.mid)<35){b.coin=false;score+=2;sparks(b.x,b.mid,'#ffef6e')}
        if(b.x<x-40&&!b.passed){b.passed=true;score++}
      }
      gates=gates.filter(b=>b.x>-60);
      if(y<15||y>585)finish('飞出了云海',`得分 ${score}`,score)
    };
    draw=()=>{
      scene();
      for(const b of gates){
        for(const side of [-1,1]){
          c.save();c.translate(b.x,b.mid+b.gap*side);c.scale(1,side);
          cliff();
          c.restore()
        }
        if(b.coin){disk(b.x,b.mid,20,'#fffc946e');disk(b.x,b.mid,13,'#ffb923');disk(b.x,b.mid,7,'#ffffaa')}
      }
      rider(x,y,vy);
      hud(`剑气  ${score}`,`最高  ${record}`);if(!started)badge('按住上升，松开下落')
    }
  }
  function race(){
    let lane=1,x=300,obstacles=[],score=0,cool=.55,road=0;
    const center=i=>144+i*156;
    tap=drag=(x)=>{lane=clamp(Math.floor((x-66)/156),0,2)};
    press=k=>{lane=clamp(lane+(k==='ArrowLeft'?-1:k==='ArrowRight'?1:0),0,2)};
    // The road and vehicles share a depth projection. Collision tests stay in track space.
    function depth(y){return 1/(1+(490-y)/225)}
    function car(X,Y,paint,own=false){
      const z=depth(Y), x=300+(X-300)*z,y=254+254*z;
      c.save();c.translate(x,y);c.scale(z,z);
      const turn=own?clamp((center(lane)-X)*.09,-11,11):0;
      const metallic=c.createLinearGradient(0,-68,0,0);
      for(const [at,col] of [[0,'#e4eeff'],[.08,paint],[.3,'#20262a'],[.42,paint],[.5,'#ffddbc'],[.58,paint],[1,'#141415']])metallic.addColorStop(at,col);
      rect(-63,-9,126,11,5,'#02060beb');
      poly('#05090c',-61,-4,-65,-40,-47+turn,-49,-36+turn,-65,36+turn,-65,47+turn,-49,65,-40,61,-4);
      for(const s of [-1,1]){
        rect(s*51-10,-33,20,36,3,'#050708');
        for(let i=0;i<4;i++)line(s*51+i*4-7,-15,s*51+i*4-7,1,1,'#24292d')
      }
      poly(metallic,-62,-12,-66,-39,-58,-45,-48+turn,-48,-37+turn,-64,-24+turn,-67,24+turn,-67,37+turn,-64,48+turn,-48,58,-45,66,-39,62,-12,36,-8,-36,-8);
      poly('#0f171f',-42+turn,-47,-32+turn,-61,32+turn,-61,42+turn,-47);
      poly('#a8cee484',-40+turn,-48,-31+turn,-61,12+turn,-61,-21+turn,-58,-30+turn,-48);
      for(let i=0;i<3;i++)line(-35,-45+i*2,35,-45+i*2,1.1,'#1a1110');
      poly('#100f0e',-62,-36,-33,-32,33,-32,62,-36,54,-19,-54,-19);
      poly('#0c0f14',-54,-7,-30,-16,30,-16,54,-7);
      for(const s of [-1,1]){
        const h=own?28:22;
        line(s*60,-34,s*h,-31,4.5,'#e6211b');
        line(s*60,-34,s*h,-31,1.5,'#fff5ce');
        line(s*60,-33,s*53,-27,2.5,'#ff4437');
        tint(s*46,-31,24,'#ff2400ab');
        disk(s*43,-12,5,'#8b8a81');disk(s*43,-12,3.6,'#17191a');
        const ref=c.createLinearGradient(0,4,0,75);
        ref.addColorStop(0,'#f62c1f72');ref.addColorStop(1,'#99000000');
        poly(ref,s*33,4,s*58,4,s*78,75,s*37,75);
        if(own)line(s*34,-45,s*40,-54,4,'#121413')
      }
      if(own){
        poly('#141b21',-68,-59,68,-59,64,-53,-64,-53);
        line(-67,-59,67,-59,1,'#d2d7da');line(-27,-31,27,-31,2,'#ff5444')
      }
      rect(-11,-26,22,7,1,'#dbceaf');line(-8,-23,8,-23,2,'#2b2c2e');
      c.restore()
    }

    update=dt=>{
      x+=clamp(center(lane)-x,-dt*850,dt*850);
      const speed=Math.min(535,275+score*5);road+=speed*dt;cool-=dt;
      if(cool<=0){
        const gap=int(3);
        for(let l=0;l<3;l++)if(l!==gap&&(Math.random()>.35||l===(gap+1)%3))obstacles.push({x:center(l),y:-55,col:pick(['#8471ff','#4acfe3','#e5b754'])});
        if(Math.random()<.65)obstacles.push({x:center(gap),y:-55,coin:true});
        cool=410/speed
      }
      for(const b of obstacles){
        b.y+=speed*dt;
        if(b.coin&&dist(x,490,b.x,b.y)<56){score+=3;b.dead=true;sparks(x,480,'#ffe082')}
        if(!b.coin&&Math.abs(x-b.x)<61&&Math.abs(490-b.y)<99)finish('赛车碰撞',`得分 ${score}`,score);
        if(b.y>650&&!b.coin)score++
      }
      obstacles=obstacles.filter(b=>b.y<=650&&!b.dead)
    };
    draw=()=>{
      scenery(0);
      const t=road/850;
      for(let i=0;i<120;i++){
        const q=(i*.381+t*(.26+i%5*.17))%1;
        const x=i*247%650-25,y=q*645;
        line(x,y,x+(x-300)*.008,y+5+i%17,.8,'#c6eaff38')
      }
      for(const s of [-1,1]){
        for(let j=0;j<24;j++){
          const d=1/(.6+((j*112-road%112)/225)),e=1/(.6+((j*112+45-road%112)/225));
          poly('#e6e7ebBF',300+s*76*d,254+254*d,300+s*80*d,254+254*d,300+s*80*e,254+254*e,300+s*76*e,254+254*e)
        }
        line(300+s*35,292,300+s*333,600,2,'#ffcc6d9c')
      }
      if(!started){car(144,64,'#688497');car(456,205,'#d2d5db')}
      for(const b of [...obstacles].reverse()){
        if(!b.coin){car(b.x,b.y,b.col);continue}
        const z=depth(b.y),X=300+(b.x-300)*z,Y=254+216*z;
        tint(X,Y,z*52,'#ffba18cc');disk(X,Y,21*z,'#ffd252');disk(X,Y,17*z,'#9d5012');disk(X,Y,14*z,'#ffbc17');
        poly('#fff2b6',X,Y-11*z,X+6*z,Y,X,Y+11*z,X-6*z,Y)
      }
      car(x,490,'#ff6d0c',true);
      hud(`得分  ${score}`,`最高  ${record}`);
      if(!started){rect(130,161,340,51,9,'#080909dd');label('点击车道或用 ← → 变道',300,188,21)}
    }
  }

  function cats(){
    const faces=shuffle(Array.from('🐱🐯🦊🐼🐰🐶🐸🐨'.repeat(2)));
    const done=new Set();let a=-1,b=-1,lock=0,steps=0;
    tap=(x,y)=>{
      const i=Math.floor((x-40)/132),j=Math.floor((y-68)/131),k=i+j*4;
      if(j<0||i<0||j>3||i>3||lock||done.has(k)||k===a)return;
      if(a===-1)a=k;else{b=k;steps++;lock=faces[a]===faces[b]?.28:.78}
    };
    update=dt=>{
      if(lock>0&&(lock=Math.max(0,lock-dt))===0){
        if(faces[a]===faces[b]){done.add(a);done.add(b);sparks(300,320,'#ffd879')}
        a=b=-1;
        if(done.size===16)finish('全部配对成功',`翻牌 ${steps} 轮`,Math.max(0,1000-steps))
      }
    };
    draw=()=>{
      back('#542b61','#bc6255');
      faces.forEach((face,i)=>{
        const x=40+i%4*132,y=68+Math.floor(i/4)*131,visible=i===a||i===b||done.has(i);
        rect(x,y+5,122,121,19,'#4520417f');rect(x,y,122,121,19,done.has(i)?'#bcf0d4':visible?'#fff7d4':'#f1b58c');
        if(!visible)rect(x+7,y+7,108,107,15,'#cb6963');
        label(visible?face:'?',x+61,y+63,visible?66:52,'#fff3bd')
      });
      hud('找出两张相同的牌',`${done.size/2} / 8 对   ·   ${steps} 轮`)
    }
  }
  function gomoku(){
    const n=13,board=new Uint8Array(n*n),dirs=[[1,0],[0,1],[1,1],[1,-1]];
    let ai=0,prev=-1,count=0;
    function runs(k,color){
      return dirs.map(([dx,dy])=>{
        let len=1,space=0;
        for(const sign of [-1,1]){
          let x=k%n,y=Math.floor(k/n);
          while(true){
            x+=sign*dx;y+=sign*dy;if(x<0||x>=n||y<0||y>=n)break;
            const stone=board[x+y*n];if(!stone)space++;
            if(stone!==color)break;
            len++
          }
        }
        return [len,space]
      })
    }
    function put(k,color){
      board[k]=color;prev=k;count++;
      if(runs(k,color).some(([l])=>l>=5))finish(color===1?'黑棋获胜':'白棋获胜',color===1?'你赢了这一局':'再试一局吧');
      else if(count===n*n)finish('和棋','棋盘已满')
    }
    function strength(k,color){
      return runs(k,color).reduce((v,[l,s])=>v+(l>=5?1e7:s?Math.pow(10,l)*(s===2?4:1):0),0)
    }
    update=dt=>{
      if(ai>0&&(ai=Math.max(ai-dt,0))===0){
        let best=-1,move=0;
        board.forEach((b,k)=>{
          if(b)return;
          const val=strength(k,2)*1.13+strength(k,1)+rand(0,3);
          if(val>best){move=k;best=val}
        });
        put(move,2)
      }
    };
    tap=(x,y)=>{
      const i=Math.round((x-48)/42),j=Math.round((y-78)/42),k=i+j*n;
      if(i<0||j<0||i>=n||j>=n||board[k]||ai)return;
      put(k,1);ai=.35
    };
    draw=()=>{
      back('#e3aa62','#f4cc89');
      for(let i=0;i<n;i++){line(48,78+i*42,552,78+i*42,1.5,'#8c542c');line(48+i*42,78,48+i*42,582,1.5,'#8c542c')}
      for(const i of [3,6,9])for(const j of [3,6,9])disk(48+i*42,78+j*42,4,'#553a20');
      board.forEach((v,i)=>{
        if(!v)return;
        const x=48+i%n*42,y=78+Math.floor(i/n)*42,g=c.createRadialGradient(x-6,y-7,1,x,y,20);
        g.addColorStop(0,v===1?'#595259':'#fff');g.addColorStop(1,v===1?'#090914':'#c6c6c7');
        disk(x+1,y+2,19,'#70391588');disk(x,y,19,g);if(i===prev)disk(x,y,4,'#ff6048')
      });
      hud(ai?'白棋思考中…':'轮到你执黑落子',`第 ${count+1} 手`)
    }
  }
  function star(){
    let x=300,y=496,shots=[],enemies=[],bullets=[],life=3,count=0,reload=0,cool=.1,shield=0;
    tap=drag=(X,Y)=>{x=clamp(X,30,570);y=clamp(Y,90,564)};
    function ship(x,y,color,scale){
      c.save();c.translate(x,y);c.scale(scale,scale);
      poly('#8dffff',-7,16,0,40,7,16);poly(color,-32,20,-9,-5,0,-32,9,-5,32,20,10,14,0,21,-10,14);
      poly('#453081',-6,4,0,-16,6,4,0,10);c.restore()
    }
    update=dt=>{
      const speed=310*dt;
      x=clamp(x+speed*(keys.has('ArrowRight')-keys.has('ArrowLeft')),30,570);
      y=clamp(y+speed*(keys.has('ArrowDown')-keys.has('ArrowUp')),90,564);
      cool-=dt;reload-=dt;shield-=dt;
      if(cool<=0){cool=rand(.48,.82);enemies.push({x:rand(60,540),y:-26,vy:rand(78,135)+count*2,next:rand(.9,2.1)})}
      if(reload<=0){reload=.145;shots.push({x,y:y-24})}
      for(const b of shots)b.y-=dt*570;
      function hit(b,r){
        if(shield<=0&&dist(x,y,b.x,b.y)<r){
          sparks(x,y,'#ff8b6b');shield=1.25;life--;b.dead=true;
          if(!life)finish('护盾耗尽',`击落了 ${count} 架敌机`,count)
        }
      }
      for(const b of bullets){b.y+=dt*235;hit(b,21)}
      for(const e of enemies){
        e.y+=dt*e.vy;e.next-=dt;
        const shot=shots.find(b=>!b.dead&&dist(b.x,b.y,e.x,e.y)<30);
        if(shot){
          shot.dead=e.dead=true;count++;sparks(e.x,e.y,'#87f5ff');
          if(count===30)finish('突围成功','已击毁 30 架敌机',count);
        }else{
          if(e.next<=0){e.next=2;bullets.push({x:e.x,y:e.y+21})}
          hit(e,35)
        }
      }
      shots=shots.filter(b=>!b.dead&&b.y>-20);enemies=enemies.filter(b=>!b.dead&&b.y<630);bullets=bullets.filter(b=>!b.dead&&b.y<620)
    };
    draw=()=>{
      night(elapsed*78);
      disk(517,195,105,'#674daa66');disk(506,188,99,'#39286e');
      for(const b of shots)rect(b.x-3,b.y-10,6,20,3,'#89ffff');
      for(const b of bullets)disk(b.x,b.y,7,'#ff6b67');
      for(const e of enemies)ship(e.x,e.y,'#fc708d',-.84);
      if(shield>0)disk(x,y,43,'#65f2ff66');
      ship(x,y,'#eeeaff',1);hud('护盾  '+'♥ '.repeat(Math.max(0,life)),`击毁 ${count} / 30`);
      if(!started){rect(108,260,384,62,26,'#231848');label('拖动战机，自动射击',300,292)}
    }
  }
  function maze(){
    const size=15,s=35,open=new Set([0]),path=[0],dirs=[1,-1,size,-size],track=new Set([0]);
    let p=0,steps=0,anchor=null;
    const inside=(a,b)=>b>=0&&b<size*size&&Math.abs(a%size-b%size)<=2;
    while(path.length){
      const a=path[path.length-1],opts=dirs.filter(d=>inside(a,a+2*d)&&!open.has(a+2*d));
      if(!opts.length){path.pop();continue}
      const d=pick(opts);open.add(a+d);open.add(a+d*2);path.push(a+d*2)
    }
    function move(d){
      if(!inside(p,p+d)||!open.has(p+d))return false;
      p+=d;track.add(p);steps++;
      if(p===size*size-1)finish('找到出口啦',`用了 ${steps} 步`);
      return true
    }
    press=k=>{move(({ArrowLeft:-1,ArrowRight:1,ArrowUp:-size,ArrowDown:size})[k])};
    tap=(x,y)=>{
      anchor=[x,y];
      const i=Math.floor((x-37)/s),j=Math.floor((y-65)/s),dx=i-p%size,dy=j-Math.floor(p/size);
      if(dx&&dy||i<0||j<0||i>=size||j>=size)return;
      for(let n=0;n<Math.abs(dx+dy)&&!ended;n++)if(!move(Math.sign(dx+dy)*(dx?1:size)))break
    };
    drag=(x,y)=>{
      const dx=x-anchor[0],dy=y-anchor[1];
      if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;
      move(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):Math.sign(dy)*size);anchor=[x,y]
    };
    draw=()=>{
      back('#134a44','#1a7055');
      for(let k=0;k<size*size;k++){
        const x=37+k%size*s,y=65+Math.floor(k/size)*s;
        if(open.has(k)){
          fill('#ffedb8',x,y,s+.5,s+.5);
          if(track.has(k))disk(x+17,y+17,5,'#f1ac64')
        }else{
          rect(x+1,y+1,s-2,s-2,6,'#449547');rect(x+1,y+1,s-2,s-7,6,'#73bd50');disk(x+9,y+9,3,'#a5d964')
        }
        if(k===size*size-1)label('🚩',x+17,y+18,26);
        if(k===p)label('🦊',x+17,y+19,29)
      }
      hud('帮小狐狸走到红旗',`${steps} 步`)
    }
  }
  function bamboo(){
    let pieces=[],cool=.2,score=0,miss=0,streak=[];
    function cut(x,y){
      streak.push({x,y,at:elapsed});
      for(const b of pieces){
        if(!b.dead&&dist(x,y,b.x,b.y)<48){
          b.dead=true;sparks(b.x,b.y,b.bomb?'#ff705a':'#c3ff72',17);
          if(b.bomb)finish('碰到了炸弹',`切中 ${score} 段竹子`,score);else score++
        }
      }
    }
    tap=cut;
    drag=(x,y)=>{
      const n=Math.ceil(dist(x,y,pointer.x,pointer.y)/16);
      for(let i=1;i<=n;i++)cut(pointer.x+(x-pointer.x)*i/n,pointer.y+(y-pointer.y)*i/n)
    };
    update=dt=>{
      cool-=dt;
      if(cool<=0){
        cool=Math.max(.32,.96-score*.018);
        const x=rand(72,526);
        pieces.push({x,y:642,vx:(300-x)*.48,vy:rand(-930,-730),bomb:score>1&&Math.random()<.22})
      }
      for(const b of pieces){
        b.vy+=dt*850;b.y+=dt*b.vy;b.x+=dt*b.vx;
        if(b.y>650&&!b.dead&&!b.bomb&&++miss>=3)finish('竹子落地了',`切中 ${score} 段竹子`,score)
      }
      pieces=pieces.filter(b=>!b.dead&&b.y<=650);streak=streak.filter(p=>elapsed-p.at<.17)
    };
    draw=()=>{
      back('#22423b','#659368');
      for(let i=0;i<10;i++)line(i*72-52,0,i*69,600,25,'#1e47356b');
      for(const b of pieces){
        c.save();c.translate(b.x,b.y);c.rotate(elapsed*3);
        if(b.bomb){disk(0,0,35,'#ff3f54');label('×',0,1,45)}
        else{
          rect(-24,-47,48,94,10,'#84d83e');rect(-19,-45,9,86,3,'#c9ff70');
          for(const z of [-25,22])rect(-27,z,54,7,3,'#e7ffbb');
          rect(-22,-48,44,10,5,'#cdf093')
        }
        c.restore()
      }
      streak.forEach((pt,i)=>{if(i)line(streak[i-1].x,streak[i-1].y,pt.x,pt.y,4,'#fffeed')});
      hud(`斩竹  ${score}`,`漏掉  ${miss} / 3`);if(!started)badge('滑动斩竹，避开红色炸弹')
    }
  }
  function gems(){
    const colors=['#fa6a96','#58dbff','#ffcb4d','#79ee98','#b086ff'];
    let cells=Array.from({length:64},()=>int(5)),score=0,steps=20;
    function group(k){
      const seen=new Set([k]);
      for(const n of seen)for(const i of [n+1,n-1,n-8,n+8]){
        if(Math.abs(i%8-n%8)<=1&&cells[i]===cells[n])seen.add(i)
      }
      return seen
    }
    function guarantee(){
      if(!cells.some((_,i)=>group(i).size>1))cells[0]=cells[1]
    }
    guarantee();
    tap=(x,y)=>{
      const i=Math.floor((x-36)/66),j=Math.floor((y-65)/66);
      if(i<0||j<0||i>7||j>7)return;
      const set=group(j*8+i);
      if(set.size<2)return;
      steps--;score+=set.size*set.size*4;
      for(const k of set)sparks(69+k%8*66,98+Math.floor(k/8)*66,colors[cells[k]],4);
      for(let col=0;col<8;col++){
        let write=7;
        for(let row=7;row>=0;row--)if(!set.has(row*8+col))cells[(write--)*8+col]=cells[row*8+col];
        while(write>=0)cells[(write--)*8+col]=int(5)
      }
      guarantee();
      if(score>=900||!steps)finish(score>=900?'挑战成功':'步数用完了',`得分 ${score}`,score)
    };
    draw=()=>{
      night();
      cells.forEach((color,i)=>{
        const x=69+i%8*66,y=98+Math.floor(i/8)*66;
        rect(x-29,y-29,58,58,14,colors[color]);poly('#fff5',x-22,y-20,x+20,y-20,x+11,y-10,x-10,y-10,x-22,y+4);
        poly('#2206373b',x-23,y+11,x+12,y+11,x+23,y,x+23,y+20,x-17,y+20);
        label(['♥','◆','★','●','✦'][color],x,y+1,28,'#21123c9e')
      });
      hud(`得分 ${score} / 900`,`剩余 ${steps} 步`)
    }
  }
  function stack(){
    const blocks=[{x:300,w:245,face:'🐼'}],faces=['🐯','🐷','🐰','🐱','🦊','🐻'];
    let x=150,dir=1,w=210;
    function block(x,y,w,i){
      rect(x-w/2,y,w,47,10,['#faf4df','#ffac82','#ffd563','#80e9e1','#ffa7c8'][i%5]);
      rect(x-w/2,y+39,w,8,4,'#34224a28');
      label(i===0?'🐼':faces[(i-1)%6],x,y+23,Math.min(w,36))
    }
    tap=press=()=>{
      const b=blocks[blocks.length-1],left=Math.max(b.x-b.w/2,x-w/2),right=Math.min(b.x+b.w/2,x+w/2);
      if(right-left<16)return finish('没接住小动物',`叠了 ${blocks.length-1} 层`,blocks.length-1);
      if(Math.abs(x-b.x)>10){x=(left+right)/2;w=right-left}else{x=b.x;w=Math.min(w+10,240);sparks(x,220,'#fff29b')}
      blocks.push({x,w});x=dir===1?w/2:600-w/2;
      if(blocks.length===16)finish('叠上云端！','成功叠起 15 层',15)
    };
    update=dt=>{
      x+=dt*dir*(165+blocks.length*17);
      if(x<w/2||x>600-w/2){dir*=-1;x=clamp(x,w/2,600-w/2)}
    };
    draw=()=>{
      back('#5094dc','#bdfff4');
      for(let i=0;i<10;i++)disk(i*76-40,570+22*Math.sin(i),80,'#f3fffb');
      const base=530+Math.max(0,blocks.length-9)*47;
      blocks.forEach((b,i)=>block(b.x,base-i*47,b.w,i));
      block(x,base-blocks.length*47-30,w,blocks.length);
      hud(`高度  ${blocks.length-1} / 15`,`最高  ${record}`);
      if(!started)label('点击或按空格叠放',300,268,27,'#173d6a')
    }
  }
  function lantern(){
    const lit=Array(25).fill(true);let count=0;
    function flip(k){
      for(const j of [k,k-5,k+5,k-1,k+1])if(j>=0&&j<25&&Math.abs(j%5-k%5)<=1)lit[j]=!lit[j]
    }
    for(const k of shuffle(Array.from(lit.keys())).slice(0,4))flip(k);
    if(lit.every(Boolean))flip(12);
    tap=(x,y)=>{
      const i=Math.floor((x-50)/100),j=Math.floor((y-70)/100);
      if(i<0||i>4||j<0||j>4)return;
      flip(i+j*5);count++;if(lit.every(Boolean))finish('长安灯火通明',`用了 ${count} 步`)
    };
    draw=()=>{
      night();
      lit.forEach((on,i)=>{
        const x=100+i%5*100,y=119+Math.floor(i/5)*100;
        if(on){disk(x,y,47,'#ffb7321a');disk(x,y,39,'#ffb73236')}
        line(x,y+30,x,y+46,4,on?'#ffc057':'#967685');
        rect(x-17,y-37,34,74,4,on?'#ffc468':'#766485');
        rect(x-37,y-29,74,58,23,on?'#f15e3d':'#51496c');
        rect(x-23,y-29,46,58,19,on?'#ff913c':'#635673');
        rect(x-11,y-29,22,58,10,on?'#ffce63':'#756286')
      });
      hud(`点亮 ${lit.filter(Boolean).length} / 25`,`${count} 步`)
    }
  }
  ({sword,race,cats,gomoku,star,maze,bamboo,gems,stack,lantern})[id]();
  function pos(e){
    const r=canvas.getBoundingClientRect();
    return {x:(e.clientX-r.left)/r.width*600,y:(e.clientY-r.top)/r.height*600}
  }
  function resume(){
    if(ended){launch(active);return false}
    started=true;paused=false;return true
  }
  on(canvas,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||!resume())return;
    canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);
    pointer=pos(e);tap(pointer.x,pointer.y)
  });
  on(canvas,'pointermove',e=>{
    if(!pointer||!e.isPrimary||ended||paused)return;
    const p=pos(e);drag(p.x,p.y);pointer=p
  });
  on(canvas,'lostpointercapture',()=>pointer=null);
  on(window,'keydown',e=>{
    if(e.target.closest('button,input,select,dialog,a')||document.querySelector('dialog[open]'))return;
    if(![' ','ArrowRight','ArrowLeft','ArrowDown','ArrowUp','Enter'].includes(e.key))return;
    e.preventDefault();if(e.repeat||!resume())return;
    keys.add(e.key);press(e.key)
  });
  on(window,'keyup',e=>keys.delete(e.key));
  function pause(){pointer=null;keys.clear();if(started&&!ended)paused=true}
  on(window,'blur',pause);
  on(document,'visibilitychange',()=>{if(document.hidden)pause()});
  function loop(now){
    const dt=Math.min(.04,(now-last)/1000);last=now;
    if(started&&!paused&&!ended){elapsed+=dt;update(dt)}
    draw();
    if(!paused){
      effects=effects.filter(b=>b.life>0);
      for(const b of effects){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=dt*500;b.life-=dt;disk(b.x,b.y,Math.max(0,b.life*9),b.color)}
    }
    if(ended||paused){
      fill('#06060699');rect(99,194,402,211,14,'#171717f5');
      label(ended||'已暂停',300,245,33);label(ended?outcome:'点击画面继续',300,300,22,'#cecece');
      if(ended){rect(194,334,212,48,8,'#ffda48');label('点击再来一局',300,358,21,'#111')}
    }
    frame=requestAnimationFrame(loop)
  }
  loop(0);
  return ()=>{cancelAnimationFrame(frame);listeners.forEach(fn=>fn())};
}
