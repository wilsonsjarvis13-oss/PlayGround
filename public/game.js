const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
let W,H,ground,started=false,ended=false,shake=0,timer=60,last=0,aiTime=0;
const keys={};
function resize(){W=canvas.width=innerWidth;H=canvas.height=innerHeight;ground=H*.78} addEventListener('resize',resize);resize();
const mk=(x,face,color)=>({x,y:ground,vy:0,vx:0,face,w:44,h:92,hp:100,chakra:55,combo:0,comboT:0,blocking:false,attacking:0,attackCD:0,hitstun:0,dash:0,color,dead:false,air:false});
let p1,p2,particles=[],projectiles=[],slashes=[];
function reset(){p1=mk(W*.28,1,'#e8a52b');p2=mk(W*.72,-1,'#7040a7');particles=[];projectiles=[];slashes=[];timer=60;ended=false;document.getElementById('timer').textContent=60}
reset();
addEventListener('keydown',e=>{keys[e.key.toLower?e.key.toLower():e.key]=true;if(e.key==='Enter'&&!started)start()});addEventListener('keyup',e=>keys[e.key.toLower?e.key.toLower():e.key]=false);
document.getElementById('start').onclick=start;
function start(){started=true;document.getElementById('intro').classList.add('hidden');last=performance.now();requestAnimationFrame(loop)}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function attack(a,b,heavy=false){if(a.attackCD>0||a.hitstun>0)return;a.attacking=12;a.attackCD=heavy?38:22;a.vx+=a.face*(heavy?3:1.5);slashes.push({x:a.x+a.face*42,y:a.y-58,face:a.face,t:9,heavy});if(Math.abs(a.x-b.x)<82&&Math.abs(a.y-b.y)<105&&!b.blocking){damage(a,b,heavy?16:9,a.face*(heavy?9:5),heavy?-5:0);a.combo++;a.comboT=80}else if(Math.abs(a.x-b.x)<82&&b.blocking)damage(a,b,heavy?4:2,a.face*2,0)}
function jutsu(a,b){if(a.chakra<18||a.attackCD>0)return;a.chakra-=18;a.attacking=18;a.attackCD=30;projectiles.push({x:a.x+a.face*48,y:a.y-58,vx:a.face*12,vy:-.2,life:110,owner:a===p1?1:2,color:a===p1?'#55dcf4':'#bd52ef'})}
function damage(a,b,d,push,vy){b.hp=clamp(b.hp-d,0,100);b.hitstun=18;b.vx=push;b.vy=vy||0;b.y+=vy||0;a.chakra=clamp(a.chakra+6,0,100);shake=8;burst(b.x,b.y-55,b===p1?'#efc44a':'#b85fd4',12)}
function burst(x,y,c,n){for(let i=0;i<n;i++)particles.push({x,y,vx:(Math.random()-0.5)*8,vy:(Math.random()-0.7)*7,life:25+Math.random()*20,c,size:3+Math.random()*7})}
function dash(a){if(a.dash<=0&&a.attackCD<25){a.dash=10;a.vx=a.face*16}}
function updatePlayer(a,dt){
 a.attacking=Math.max(0,a.attacking-dt);a.attackCD=Math.max(0,a.attackCD-dt);a.hitstun=Math.max(0,a.hitstun-dt);a.comboT=Math.max(0,a.comboT-dt);a.dash=Math.max(0,a.dash-dt);if(a.comboT===0)a.combo=0;a.chakra=clamp(a.chakra+.035*dt,0,100);
 if(a.hitstun<=0&&a.dash<=0){a.vx*=.82}else if(a.dash>0)a.vx*=.92;
 a.vy+=.72*dt;a.y+=a.vy*dt;a.x+=a.vx*dt;if(a.y>=ground){a.y=ground;a.vy=0;a.air=false}else a.air=true;a.x=clamp(a.x,35,W-35);
}
function controlP1(){p1.blocking=keys.s&&(p1.hitstun<=0);if(p1.hitstun>0)return;if(p1.dash<=0&&!p1.blocking){if(keys.a){p1.vx-=.9;p1.face=-1}if(keys.d){p1.vx+=.9;p1.face=1}if(keys.w&&p1.y>=ground-1){p1.vy=-13;p1.y-=2}if(keys.j)attack(p1,p2,false);if(keys.k)jutsu(p1,p2);if(keys.l&&p1.dash<=0)dash(p1)}}
function controlAI(){p2.blocking=false;if(p2.hitstun>0)return;let dx=p1.x-p2.x,dist=Math.abs(dx);p2.face=dx<0?-1:1;aiTime-=16.67;if(dist>120){p2.vx+=p2.face*.55}else if(dist<65)p2.vx-=p2.face*.45;if(Math.random()<.012)p2.blocking=Math.random()<.35;if(aiTime<=0){aiTime=220+Math.random()*500;if(dist<82){Math.random()<.65?attack(p2,p1,Math.random()<.25):dash(p2)}else if(dist<350&&p2.chakra>18&&Math.random()<.5)jutsu(p2,p1)}}
function update(dt){if(ended)return;controlP1();controlAI();updatePlayer(p1,dt);updatePlayer(p2,dt);if(p1.hp<=0||p2.hp<=0)finish(p1.hp<=0?p2:p1);
 for(const q of projectiles){q.x+=q.vx*dt;q.life-=dt;const target=q.owner===1?p2:p1;if(Math.abs(q.x-target.x)<38&&Math.abs(q.y-target.y)<70&&!target.blocking){damage(q.owner===1?p1:p2,target,12,q.vx*.55,-2);q.life=0}else if(Math.abs(q.x-target.x)<38&&target.blocking)q.life=0}projectiles=projectiles.filter(q=>q.life>0&&q.x>-60&&q.x<W+60);
 for(const s of slashes)s.t-=dt;slashes=slashes.filter(s=>s.t>0);for(const v of particles){v.x+=v.vx*dt;v.y+=v.vy*dt;v.vy+=.35*dt;v.life-=dt}particles=particles.filter(v=>v.life>0);shake*=.85;
 document.getElementById('p1hp').style.width=p1.hp+'%';document.getElementById('p2hp').style.width=p2.hp+'%';document.getElementById('p1chakra').style.width=p1.chakra+'%';document.getElementById('p2chakra').style.width=p2.chakra+'%';}
function finish(winner){ended=true;setTimeout(()=>{document.getElementById('intro').innerHTML=`<div class="title-mark"><span>${winner===p1?'KAZE':'ONI'}</span><b>WINS</b></div><button id="again">REMATCH</button>`;document.getElementById('intro').classList.remove('hidden');document.getElementById('again').onclick=()=>{document.getElementById('intro').className='hidden';reset();started=true}} ,500)}
function drawBackground(){let sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#8ba9c9');sky.addColorStop(.55,'#c8bea2');sky.addColorStop(1,'#4e3d35');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
 // sun and distant mountains
 ctx.globalAlpha=.65;ctx.fillStyle='#f7d77a';ctx.beginPath();ctx.arc(W*.72,H*.22,70,0,7);ctx.fill();ctx.globalAlpha=1;
 ctx.fillStyle='#627268';ctx.beginPath();ctx.moveTo(0,ground);for(let x=-50;x<W+100;x+=140){ctx.lineTo(x,ground-80-Math.sin(x*.02)*35);ctx.lineTo(x+90,ground)}ctx.lineTo(W,ground);ctx.fill();
 // village roofline
 ctx.fillStyle='#2a3135';for(let x=30;x<W;x+=190){ctx.fillRect(x,ground-55,120,55);ctx.beginPath();ctx.moveTo(x-15,ground-55);ctx.lineTo(x+60,ground-85);ctx.lineTo(x+150,ground-55);ctx.fill()}ctx.fillStyle='#171d20';ctx.fillRect(0,ground-8,W,16);
 // ground
 let g=ctx.createLinearGradient(0,ground,0,H);g.addColorStop(0,'#b79c74');g.addColorStop(1,'#65513b');ctx.fillStyle=g;ctx.fillRect(0,ground,W,H-ground);ctx.fillStyle='rgba(255,255,255,.12)';for(let x=-100;x<W;x+=70)ctx.fillRect(x+(Math.floor(performance.now()/30)%70),ground+12,38,3)}
function drawNinja(a){ctx.save();ctx.translate(a.x,a.y);if(a.hitstun>0)ctx.rotate((a.hitstun%4-2)*.04);ctx.scale(a.face,1);ctx.translate(0,shake?(Math.random()-0.5)*shake:0);
 // shadow
 ctx.save();ctx.scale(a.face,1);ctx.fillStyle='rgba(0,0,0,.32)';ctx.beginPath();ctx.ellipse(0,2,45,8,0,0,7);ctx.fill();ctx.restore();
 // scarf
 ctx.fillStyle=a.color;ctx.beginPath();ctx.moveTo(-12,-72);ctx.lineTo(-50-Math.sin(performance.now*.01)*8,-58);ctx.lineTo(-26,-48);ctx.lineTo(-8,-62);ctx.fill();
 // legs
 ctx.strokeStyle='#202735';ctx.lineWidth=18;ctx.lineCap='round';let run=Math.sin(performance.now*.018)*3;ctx.beginPath();ctx.moveTo(-12,-38);ctx.lineTo(-17+run,-8);ctx.moveTo(12,-38);ctx.lineTo(18-run,-8);ctx.stroke();ctx.strokeStyle='#e9e4d5';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(-22,-10);ctx.lineTo(-10,-10);ctx.moveTo(10,-10);ctx.lineTo(24,-10);ctx.stroke();
 // body
 ctx.fillStyle=a===p1?'#263e68':'#482d67';ctx.beginPath();ctx.moveTo(-27,-82);ctx.quadraticCurveTo(-35,-58,-24,-38);ctx.lineTo(24,-38);ctx.quadraticCurveTo(35,-58,27,-82);ctx.closePath();ctx.fill();ctx.fillStyle=a.color;ctx.fillRect(-28,-62,56,10);
 // head
 ctx.fillStyle='#d9a276';ctx.beginPath();ctx.arc(0,-96,21,0,7);ctx.fill();ctx.fillStyle=a===p1?'#192943':'#21172f';ctx.beginPath();ctx.moveTo(-21,-100);ctx.quadraticCurveTo(0,-125,21,-100);ctx.lineTo(16,-108);ctx.quadraticCurveTo(0,-135,-18,-108);ctx.fill();ctx.fillStyle='#b9c6c8';ctx.fillRect(-19,-104,38,7);ctx.fillStyle='#25313b';ctx.fillRect(2,-103,8,5);
 // arms
 ctx.strokeStyle='#d9a276';ctx.lineWidth=14;ctx.beginPath();ctx.moveTo(-23,-72);ctx.lineTo(a.attacking>0?-48:-29,a.attacking>0?-52:-45);ctx.moveTo(23,-72);ctx.lineTo(a.attacking>0?55:28,a.attacking>0?-48:-45);ctx.stroke();ctx.strokeStyle=a===p1?'#263e68':'#482d67';ctx.lineWidth=13;ctx.beginPath();ctx.moveTo(-25,-74);ctx.lineTo(-31,-60);ctx.moveTo(25,-74);ctx.lineTo(31,-60);ctx.stroke();
 if(a.blocking){ctx.strokeStyle='#75eff8';ctx.globalAlpha=.6;ctx.lineWidth=5;ctx.beginPath();ctx.arc(35,-66,36,-1.5,1.5);ctx.stroke();ctx.globalAlpha=1}
 ctx.restore();}
function draw(){ctx.clearRect(0,0,W,H);drawBackground();ctx.save();if(shake)ctx.translate((Math.random()-0.5)*shake,(Math.random()-0.5)*shake);
 for(const q of projectiles){ctx.save();ctx.translate(q.x,q.y);ctx.shadowBlur=25;ctx.shadowColor=q.color;ctx.fillStyle=q.color;ctx.beginPath();ctx.arc(0,0,14,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,0,6,0,7);ctx.fill();ctx.restore()}
 drawNinja(p1);drawNinja(p2);
 for(const s of slashes){ctx.save();ctx.translate(s.x,s.y);ctx.scale(s.face,1);ctx.strokeStyle=s.heavy?'#fff4a6':'#fff';ctx.lineWidth=s.heavy?8:5;ctx.shadowBlur=18;ctx.shadowColor=s.heavy?'#ffc400':'#84efff';ctx.beginPath();ctx.arc(0,0,s.heavy?55:40,-1.1,1.1);ctx.stroke();ctx.restore()}for(const v of particles){ctx.globalAlpha=clamp(v.life/30,0,1);ctx.fillStyle=v.c;ctx.fillRect(v.x,v.y,v.size,v.size)}ctx.globalAlpha=1;ctx.restore();
 if(p1.combo>1&&p1.comboT>0)drawCombo(p1,'KAZE');if(p2.combo>1&&p2.comboT>0)drawCombo(p2,'ONI')}
function drawCombo(a,name){ctx.save();ctx.font="24px 'Black Ops One'";ctx.fillStyle='#fff';ctx.strokeStyle='#171d28';ctx.lineWidth=6;ctx.textAlign=a===p1?'left':'right';ctx.strokeText(a.combo+' HIT',a===p1?35:W-35,ground-160);ctx.fillText(a.combo+' HIT',a===p1?35:W-35,ground-160);ctx.restore()}
function loop(now){let dt=Math.min((now-last)/16.67,2)||1;last=now;if(started&&!ended){timer-=dt/60;if(timer<=0){timer=0;finish(p1.hp>=p2.hp?p1:p2)}document.getElementById('timer').textContent=Math.ceil(timer)}update(dt);draw();requestAnimationFrame(loop)}
</script>
