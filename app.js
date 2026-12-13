'use strict';
const $=id=>document.getElementById(id), {nodes,bg,face,fx,music,sounds}=STORY, root='assets/';
const storeKey='naijia-love-story.echo.01';
let db={vol:.55,speed:32,mute:false,still:matchMedia('(prefers-reduced-motion:reduce)').matches,done:[],slots:{}};
try {Object.assign(db,JSON.parse(localStorage.getItem(storeKey)||'{}'))}catch{}
let msg;
function note(t){$('notice').textContent=t;$('notice').hidden=false;clearTimeout(msg);msg=setTimeout(()=>$('notice').hidden=true,1800)}
function save(){try{localStorage.setItem(storeKey,JSON.stringify(db))}catch{note('当前浏览器仅支持本次阅读存档')}}
for(let i=0;i<60;i++)$('ticks').insertAdjacentHTML('beforeend','<path transform="rotate('+i*6+' 250 250)" d="M250 12v'+(i%5?6:16)+'" stroke="currentColor"/>');
for(let i=0;i<46;i++)$('dust').insertAdjacentHTML('beforeend','<i style="left:'+i*37%98+'%;top:'+i*53%100+'%;animation-delay:-'+i*2.31+'s"></i>');
for(let i=0;i<37;i++)$('signal').insertAdjacentHTML('beforeend','<i style="height:'+(5+Math.abs(Math.cos(i*5))*45/(1+Math.abs(i-18)*.16))+'px;animation-delay:-'+(i%9)*.1+'s"></i>');
let ctx,bus,score='',beat=0,loop,ambient,env='',clips=new Set(),voices=new Set();
const tunes={tide:[62,69,71,0,66,64,0,0,62,69,73,0,71,69,0,0],step:[57,64,0,66,69,66,0,64,59,66,0,69,71,0,64,0],light:[74,0,73,69,0,71,0,66,64,0,69,0,71,73,0,0],home:[69,66,64,62,0,57,59,0,62,66,69,0,71,69,0,0]};
function volume(){
  if(bus)bus.gain.setTargetAtTime(db.mute?0:db.vol,ctx.currentTime,.025);
  for(const a of clips)a.volume=db.mute?0:db.vol*a.level;
  $('audioBtn').textContent=db.mute?'♪　静音':'♫　声音';
  document.documentElement.classList.toggle('still',db.still);
}
function audio(){
 if(!window.AudioContext)return; if(!ctx){ctx=new AudioContext();bus=ctx.createGain();bus.connect(ctx.destination);volume()}
 if(ctx.state==='suspended')ctx.resume().catch(()=>{});
}
function tone(n,len=.8,v=.12,wait=0,kind='sine'){
 if(!ctx||!n||db.mute)return;
 const a=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+wait;
 a.type=kind;a.frequency.value=440*Math.pow(2,(n-69)/12);
 g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(v,t+.018);g.gain.exponentialRampToValueAtTime(.00001,t+len);
 a.connect(g);g.connect(bus);a.start(t);a.stop(t+len+.02);voices.add(a);a.onended=()=>voices.delete(a);
}
function playScore(m){
 if(score===m)return;
 clearInterval(loop);score=m;beat=0;
 if(m==='-'){for(const a of voices)a.stop();return}
 const pulse=()=>{let idx=beat++%16,n=tunes[m][idx];
 if(idx%4===0){let bass=[38,35,31,33][idx/4];tone(bass,3,.105);tone(bass+7,2,.05,.13)}
 if(n){tone(n,2.4,.13);tone(n+12,1.4,.023,.035);tone(n,2,.035,.33)}
 };pulse();loop=setInterval(pulse,{home:550,step:348,tide:605,light:455}[m]);
}
function clip(s,repeat=false){
 const a=new Audio(root+(document.createElement('audio').canPlayType('audio/ogg; codecs="vorbis"')?fx[s]:s+'.mp3'));a.loop=repeat;a.level=repeat?.45:.7;clips.add(a);volume();
 a.onended=()=>clips.delete(a);a.play().catch(()=>clips.delete(a));return a;
}
function hush(){for(const a of clips)a.pause();clips.clear();env='';ambient=null;playScore('-')}
function cue(sh){
 const s=sh.s;playScore(sh.m);
 const newEnv=['wind','rain','surf'].includes(s)?s:'';
 if(env!==newEnv){if(ambient){ambient.pause();clips.delete(ambient)}env=newEnv;ambient=env?clip(env,true):null}
 if(!newEnv&&fx[s])clip(s);
 if(s==='ring'){tone(88,.65,.12);if(sh.id!=='D1-078'){tone(85,.7,.12,.16);tone(88,1.4,.09,.6)}}
 if(s==='click')tone(69,.09,.09,0,'triangle');
 if(s==='paper')for(let i=0;i<12;i++)tone(74+i%5,.045,.017,i*.012,'triangle');
}
const boothTimes={'F-029':'08:32','F-030':'08:32','F-031':'08:32','W-048':'17:15','W1-051':'17:15','W2-054':'17:15','W3-097':'17:15','S1-060':'09:12','S1-061':'09:12','T-069':'13:00','T1-070':'13:00','T2-072':'13:00','T3-100':'13:00','F1-087':'12:33','F2-088':'12:33','F3-090':'12:33','F4-104':'12:33'};
function booths(sh){
 const east=boothTimes[sh.id];$('booths').hidden=!east;
 if(!east)return;
 const [h,m]=east.split(':').map(Number),pad=n=>String(n).padStart(2,'0');
 $('east').textContent=east;$('west').textContent=pad(h+Math.floor((m+27)/60))+':'+pad((m+27)%60);
 $('booths').classList.toggle('sent',sh.time.endsWith($('west').textContent));
}
function playback(l){
 if(l.text==='听筒里是它捧腹大笑的声音。停了一下，又来一阵。')clip('laugh');
 if(l.text==='最后是四下轻轻的响动。'||l.text==='就是这四声。'||l.text.startsWith('它笑得说不出话')||l.text.startsWith('我剪好两阵笑')){
  [0,.26,.54,.93].forEach(t=>tone(57,.18,.16,t,'triangle'));
 }
}
let path=[],pos=0,stack=[],shotID='',front=0,showBoard=false,typing,full='',mode='cover';
const key=()=>path.at(-1), scene=()=>nodes[key()], lines=()=>scene().lines.filter(l=>!l.cond||path.includes(l.cond));
function snapshot(){return {path:path.slice(),pos}}
function stash(){return {here:snapshot(),stack:stack.slice()}}
function restore(s){stack=s.stack.slice();path=s.here.path.slice();pos=s.here.pos;shotID='';hush();draw()}
function cover(){
 clearInterval(typing);typing=null;hush();mode='cover';$('cover').hidden=false;$('play').hidden=true;
 $('resume').disabled=!db.resume;shotID='';volume();
}
function start(k){
 hush();stack=[];path=['P','A','B','shared','C','stay','D','keep','E','F','G','H'];
 if(k==='X')path=['X'];else if(path.includes(k))path=path.slice(0,path.indexOf(k)+1);else path.push(k);
 pos=0;shotID='';draw();
}
function go(k){stack.push(snapshot());path=[...path,k];pos=0;draw()}
function button(a,t,v=''){let b=document.createElement('button');b.dataset.a=a;b.dataset.v=v;b.textContent=t;return b}
function finish(){clearInterval(typing);typing=null;$('line').textContent=full}
function advance(){
 if(mode!=='text')return;
 if(typing){finish();return}
 if(pos+1>=lines().length&&scene().next){go(scene().next);return}
 stack.push(snapshot());pos++;draw()
}
function back(){
 if(!stack.length){note('已到本次阅读的开头');return}
 let last=stack.pop();pos=last.pos;path=last.path;draw()
}
function draw(){
 clearInterval(typing);typing=null;
 $('cover').hidden=true;$('play').hidden=false;
 const sc=scene(),l=lines()[pos],ch=$('choices');
 ch.hidden=!!l;ch.replaceChildren();$('box').hidden=!l;$('tools').hidden=false;
 $('board').hidden=true;$('clock').textContent=(l?.shot.time||sc.date)+'　／　'+sc.title;
 db.resume=stash();save();
 if(!l){
   mode='choice';$('tools').hidden=true;$('booths').hidden=true;
   if(sc.end){
     mode='end';shotID='';hush();playScore('home');
     db.replays??={};db.replays[key()]={here:{path:path.slice(),pos:0},stack:[]};save();if(!db.done.includes(key())){db.done.push(key());save()}
     const title=document.createElement('h2');title.textContent=sc.end[1];ch.append(sc.end[0],title);
     ch.append(button('scenes','章节选读'),button('cover','返回标题'))
   }else for(let o of sc.options)ch.append(button('go',o.text,o.to));
   if(stack.length)ch.append(button('back','↶　回退'));return;
 }
 mode='text';
 const sh=l.shot;
 booths(sh);
 if(sh.id!==shotID){
   front=1-front;
   const layer=$('bg'+front);
   layer.style.backgroundImage=bg[sh.pic]?'url("'+root+bg[sh.pic]+'")':'none';
   layer.style.backgroundColor='#061d30';layer.classList.add('front');$('bg'+(1-front)).classList.remove('front');
   $('signal').hidden=sh.pic!=='black'||key()==='X';cue(sh);shotID=sh.id;
 }
 playback(l);
 $('board').hidden=!showBoard;
 $('board').innerHTML='<b>'+sh.id+'　留 '+sh.d+' 秒　·　'+music[sh.m]+' / '+sounds[sh.s]+'</b><br>'+sh.lens+'<br>'+sh.sound;
 $('toggle').classList.toggle('on',showBoard);
 let actor=l.who;
 if(sh.s==='laugh'&&!l.who&&pos===sc.lines.indexOf(sc.lines.find(a=>a.shot.id===sh.id)))actor='欢';
 if(actor==='奶蛙'&&['rain','down','near','eye'].includes(sh.pic))actor='静';
 $('speaker').hidden=!actor;$('face').hidden=!face[actor];if(face[actor])$('face').src=root+face[actor];$('name').textContent=l.who;
 full=l.text;let i=0;$('line').textContent='';
 if(db.speed&&!db.still)typing=setInterval(()=>{$('line').textContent=full.slice(0,++i);if(i>=full.length)finish()},db.speed);else finish();
}
function popup(a){
 const c=$('content'),d=$('modal');c.replaceChildren();
 $('title').textContent={scenes:'章节选读',config:'声画设置',history:'对白回顾',save:'存档',load:'读档'}[a];
 const add=(op,t,v,off=false)=>{const b=button(op,t,v);b.className='list';b.disabled=off;c.append(b)};
 if(a==='scenes'){
 c.innerHTML='<p>跳读会替换自动进度。个人篇从邀约开始，默认沿用「身旁、陪坐、留票」。</p>';
 for(let k of ['P','A','F','G','H','W','S','T','D1','F1'])add('chapter',nodes[k].title,k);
 const got=new Set(db.done.map(k=>nodes[k]?.route).filter(k=>k&&k!=='隐藏')).size;
 add('chapter',got<5?'未拆的来信　·　已读 '+got+' / 5 条个人线':'失物招领　·　附录与尾声','X',got<5);
 for(let k of db.done)if(nodes[k])add('replay',nodes[k].route+'　·　'+nodes[k].end[1],k);
 }else if(a==='config'){
 c.innerHTML='<label>总音量<input id="vol" type="range" min="0" max="1" step=".01"></label><label>逐字间隔 · 毫秒<input id="speed" type="range" min="0" max="80"></label><label>减少动效并即时显示文字<input id="still" type="checkbox"></label><p>空格推进，方向左键回退，D 键切换分镜，Esc 关闭窗口。声音从开始阅读时启用。</p><p>概念样片采用现有场景代景、合成配乐和少量原声。角色对白以文字呈现。</p><a style="color:var(--ray)" href="boards.html" target="_blank" rel="noopener">打开导演分镜台 ↗</a>';
 for(let k of ['vol','speed','still']){const el=$(k);if(k==='still')el.checked=db.still;else el.value=db[k];el.oninput=()=>{db[k]=k==='still'?el.checked:+el.value;volume();save()}}
 }else if(a==='history'){
 for(const r of [...stack,snapshot()]){let l=nodes[r.path.at(-1)].lines.filter(o=>!o.cond||r.path.includes(o.cond))[r.pos];if(l){let p=document.createElement('p');p.textContent=(l.who?l.who+'　':'')+l.text;c.append(p)}}
 }else for(let i=1;i<=5;i++){const r=db.slots[i]?.here;add(a==='save'?'write':'read','0'+i+'　'+(r?nodes[r.path.at(-1)].title+'　·　'+(r.pos+1):'空白页'),i,!r&&a==='load')}
 d.showModal();d.scrollTop=a==='history'?d.scrollHeight:0;
}
function action(a,v){
 if(['save','load','scenes','config','history'].includes(a)){popup(a);return}
 $('modal').close();
 switch(a){
 case 'cover':cover();break;
 case 'start':start('P');break;
 case 'chapter':start(v);break;
 case 'replay':if(db.replays?.[v])restore(db.replays[v]);else start(v);break;
 case 'resume':restore(db.resume);break;
 case 'go':go(v);break;
 case 'back':back();break;
 case 'sound':db.mute=!db.mute;volume();save();break;
 case 'full':(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>note('请使用 F11 全屏'));break;
 case 'board':showBoard=!showBoard;$('board').hidden=!showBoard;$('toggle').classList.toggle('on',showBoard);break;
 case 'write':db.slots[v]=stash();save();note('已保存至 0'+v);break;
 case 'read':restore(db.slots[v]);break;
 }
}
document.addEventListener('click',e=>{
 audio();const b=e.target.closest('button');if(b){b.blur();action(b.dataset.a,b.dataset.v)}
 else if(e.target===$('modal'))$('modal').close();
 else if(!$('modal').open&&!e.target.closest('#board'))advance()
});
document.addEventListener('keydown',e=>{
 if($('modal').open||mode==='cover'||e.target.closest('button')&&[' ','Enter'].includes(e.key))return;
 if([' ','Enter','ArrowRight'].includes(e.key)){e.preventDefault();advance()}
 if(e.key==='ArrowLeft')back();
 if(e.key.toLowerCase()==='d'&&mode==='text')action('board');
 if(e.key==='Escape')popup('config');
});
cover();
