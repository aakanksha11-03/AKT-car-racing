// ── Constants & Car Definitions ──────────────────────────────────────────
const LANECOUNT = 4;
const CAR_DEFS = [
  {name:'PHANTOM', body:'#00cfff', roof:'#004466', accent:'#00ffee', wheel:'#0a1a22', glow:'#00cfff', trail:'#00ffee'},
  {name:'INFERNO', body:'#ff3311', roof:'#771100', accent:'#ffaa00', wheel:'#1a0500', glow:'#ff5500', trail:'#ffaa00'},
  {name:'VENOM',   body:'#11ff66', roof:'#004422', accent:'#aaffcc', wheel:'#051205', glow:'#00ff88', trail:'#aaffcc'},
  {name:'NOVA',    body:'#cc22ff', roof:'#440077', accent:'#ffaaff', wheel:'#150020', glow:'#dd44ff', trail:'#ffaaff'},
  {name:'TITAN',   body:'#ffaa00', roof:'#663300', accent:'#ffee66', wheel:'#1a0e00', glow:'#ffcc00', trail:'#ffee66'},
];

// ── Animated background canvas ────────────────────────────────────────────
function BgCanvas() {
  const ref = React.useRef(null);
  React.useEffect(() => {
    const cv = ref.current, ctx = cv.getContext('2d');
    let W, H, pts = [], raf;
    const resize = () => {
      W = cv.width = window.innerWidth; H = cv.height = window.innerHeight;
      pts = Array.from({length:80}, () => ({
        x: Math.random()*W, y: Math.random()*H,
        vx: (Math.random()-.5)*.3, vy: (Math.random()-.5)*.3,
        r: Math.random()*1.5+.3, life: Math.random()
      }));
    };
    resize(); window.addEventListener('resize', resize);
    const draw = () => {
      ctx.clearRect(0,0,W,H);
      ctx.fillStyle = '#03030a'; ctx.fillRect(0,0,W,H);
      // nebula
      const nb = ctx.createRadialGradient(W*.5,H*.3,0,W*.5,H*.3,W*.6);
      nb.addColorStop(0,'rgba(30,5,80,.18)'); nb.addColorStop(1,'transparent');
      ctx.fillStyle=nb; ctx.fillRect(0,0,W,H);
      const nb2 = ctx.createRadialGradient(W*.8,H*.7,0,W*.8,H*.7,W*.4);
      nb2.addColorStop(0,'rgba(0,50,100,.12)'); nb2.addColorStop(1,'transparent');
      ctx.fillStyle=nb2; ctx.fillRect(0,0,W,H);
      // stars
      pts.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.life += .005;
        if(p.x<0)p.x=W; if(p.x>W)p.x=0; if(p.y<0)p.y=H; if(p.y>H)p.y=0;
        const a = .2 + .5*Math.abs(Math.sin(p.life));
        ctx.fillStyle = `rgba(255,255,255,${a})`;
        ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2); ctx.fill();
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize',resize); };
  }, []);
  return <canvas ref={ref} style={{position:'fixed',inset:0,width:'100%',height:'100%',zIndex:0,pointerEvents:'none'}}/>;
}

// ── Speedometer ───────────────────────────────────────────────────────────
function Speedometer({value, max=500}) {
  const ref = React.useRef(null);
  React.useEffect(() => {
    const cv = ref.current, ctx = cv.getContext('2d');
    const S = 90, cx = S/2, cy = S/2, r = S*.38;
    ctx.clearRect(0,0,S,S);
    // bg arc
    ctx.beginPath(); ctx.arc(cx,cy,r,Math.PI*.75,Math.PI*2.25);
    ctx.strokeStyle='rgba(255,107,0,.12)'; ctx.lineWidth=6; ctx.lineCap='round'; ctx.stroke();
    // value arc
    const pct = Math.min(value/max,1);
    const startA = Math.PI*.75, endA = startA + pct*Math.PI*1.5;
    const grad = ctx.createLinearGradient(0,S,S,0);
    grad.addColorStop(0,'#00ff88'); grad.addColorStop(.5,'#00cfff'); grad.addColorStop(1,'#ff6b00');
    ctx.beginPath(); ctx.arc(cx,cy,r,startA,endA);
    ctx.strokeStyle=grad; ctx.lineWidth=6; ctx.lineCap='round'; ctx.stroke();
    // glow dot
    const dotA = endA;
    ctx.beginPath(); ctx.arc(cx+Math.cos(dotA)*r, cy+Math.sin(dotA)*r, 4, 0, Math.PI*2);
    ctx.fillStyle='#fff'; ctx.shadowColor='#00cfff'; ctx.shadowBlur=10; ctx.fill(); ctx.shadowBlur=0;
    // tick marks
    for(let i=0;i<=10;i++){
      const a = Math.PI*.75 + i*Math.PI*1.5/10;
      const r1=r+8, r2=r+(i%5===0?14:10);
      ctx.beginPath();
      ctx.moveTo(cx+Math.cos(a)*r1, cy+Math.sin(a)*r1);
      ctx.lineTo(cx+Math.cos(a)*r2, cy+Math.sin(a)*r2);
      ctx.strokeStyle = i%5===0 ? 'rgba(255,107,0,.6)' : 'rgba(255,255,255,.2)';
      ctx.lineWidth=i%5===0?2:1; ctx.stroke();
    }
  }, [value]);
  return (
    <div className="speedo-wrap">
      <canvas ref={ref} width={90} height={90} className="speedo-canvas"/>
      <div className="speedo-val">{value}</div>
      <div className="speedo-unit">KM/H</div>
    </div>
  );
}

// ── Car preview card ──────────────────────────────────────────────────────
function drawCarShape(ctx,x,y,w,h,def,angle) {
  ctx.save(); ctx.translate(x,y);
  if(angle) ctx.rotate(angle);
  ctx.shadowColor=def.glow; ctx.shadowBlur=18;
  ctx.fillStyle=def.body; ctx.beginPath(); ctx.roundRect(-w/2,-h/2,w,h,7); ctx.fill();
  ctx.shadowBlur=0;
  ctx.fillStyle=def.roof; ctx.beginPath(); ctx.roundRect(-w/2+5,-h/2+h*.1,w-10,h*.42,5); ctx.fill();
  ctx.fillStyle='rgba(160,220,255,.55)'; ctx.beginPath(); ctx.roundRect(-w/2+8,-h/2+h*.13,w-16,h*.33,3); ctx.fill();
  ctx.fillStyle=def.accent; ctx.fillRect(-w/2+3,h*.05,w-6,3);
  ctx.fillStyle=def.wheel;
  [[-w/2-3,-h/2+3],[w/2-5,-h/2+3],[-w/2-3,h/2-15],[w/2-5,h/2-15]].forEach(([wx,wy])=>{
    ctx.beginPath(); ctx.roundRect(wx,wy,8,12,2); ctx.fill();
  });
  ctx.fillStyle='rgba(255,230,100,.95)'; ctx.shadowColor='#ffee88'; ctx.shadowBlur=10;
  ctx.fillRect(-w/2+3,h/2-9,7,5); ctx.fillRect(w/2-10,h/2-9,7,5);
  ctx.shadowBlur=0; ctx.restore();
}

function CarPreview({def, selected, onClick}) {
  const ref = React.useRef(null), raf = React.useRef(null);
  React.useEffect(() => {
    const cv = ref.current, ctx = cv.getContext('2d'); let t=0;
    const go = () => {
      t++;
      ctx.clearRect(0,0,110,150);
      ctx.fillStyle='#06080f'; ctx.fillRect(0,0,110,150);
      // road
      const rg=ctx.createLinearGradient(15,0,95,0);
      rg.addColorStop(0,'#0a0a0a'); rg.addColorStop(.5,'#161616'); rg.addColorStop(1,'#0a0a0a');
      ctx.fillStyle=rg; ctx.fillRect(15,0,80,150);
      // kerb
      for(let y=-20;y<170;y+=20){const oy=(y+t*2)%40-20;ctx.fillStyle='#cc2200';ctx.fillRect(15,oy,6,10);ctx.fillStyle='#fff';ctx.fillRect(15,oy+10,6,10);ctx.fillStyle='#cc2200';ctx.fillRect(89,oy,6,10);ctx.fillStyle='#fff';ctx.fillRect(89,oy+10,6,10);}
      // lane dash
      ctx.strokeStyle='#ffffff18'; ctx.setLineDash([10,8]); ctx.lineWidth=1;
      ctx.beginPath(); ctx.moveTo(54,(t*2)%18-18); ctx.lineTo(54,150); ctx.stroke();
      ctx.setLineDash([]);
      // speed lines
      for(let i=0;i<4;i++){const ly=((t*3+i*38)%150);ctx.strokeStyle=def.glow+'55';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(25+i*16,ly);ctx.lineTo(25+i*16,ly+16);ctx.stroke();}
      // car bob
      drawCarShape(ctx,55,88+Math.sin(t*.07)*3,34,58,def,0);
      raf.current=requestAnimationFrame(go);
    };
    go(); return ()=>cancelAnimationFrame(raf.current);
  },[def]);
  return (
    <div className={`car-card${selected?' sel':''}`} onClick={onClick}>
      <canvas ref={ref} width={110} height={150}/>
      <div className="car-name">{def.name}</div>
    </div>
  );
}

function Gallery({selIdx, onSel, onConfirm}) {
  return (
    <div className="gal-overlay">
      <div className="gal-header">
        <div className="gal-badge">Choose your machine</div>
        <div className="gal-title">CAR GARAGE</div>
      </div>
      <div className="gal-grid">
        {CAR_DEFS.map((d,i)=>(
          <CarPreview key={i} def={d} selected={selIdx===i} onClick={()=>onSel(i)}/>
        ))}
      </div>
      <button className="btn-secondary" style={{maxWidth:280}} onClick={onConfirm}>CONFIRM SELECTION</button>
    </div>
  );
}
// ── Audio ─────────────────────────────────────────────────────────────────
function mkAudio(){
  let ac=null,gn=null,on=false,ns=[];
  const init=()=>{if(ac)return;ac=new(window.AudioContext||window.webkitAudioContext)();gn=ac.createGain();gn.gain.value=.13;gn.connect(ac.destination);};
  const play=()=>{
    if(on)return;init();on=true;
    const B=[55,55,55,55,73,73,73,73,65,65,65,65,61,61,61,61];
    const M=[330,392,440,494,440,392,330,294,330,392,523,494,440,392,330,0];
    let bi=0,mi=0;
    const bass=()=>{if(!on)return;const o=ac.createOscillator(),g=ac.createGain();o.type='sawtooth';o.frequency.value=B[bi%B.length];g.gain.setValueAtTime(.32,ac.currentTime);g.gain.exponentialRampToValueAtTime(.01,ac.currentTime+.22);o.connect(g);g.connect(gn);o.start();o.stop(ac.currentTime+.25);o.onended=()=>{bi++;setTimeout(bass,250);};ns.push(o);};
    const mel=()=>{if(!on)return;const f=M[mi%M.length];if(f>0){const o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.value=f;g.gain.setValueAtTime(.1,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.18);o.connect(g);g.connect(gn);o.start();o.stop(ac.currentTime+.2);ns.push(o);}mi++;setTimeout(mel,200);};
    bass();mel();
  };
  const stop=()=>{on=false;ns.forEach(n=>{try{n.stop();}catch(e){}});ns=[];};
  return{toggle:()=>{on?stop():play();return on;},isOn:()=>on};
}
const SFX=mkAudio();

// ── Main Game ─────────────────────────────────────────────────────────────
function Game(){
  const cvRef=React.useRef(null), wrapRef=React.useRef(null);
  const G=React.useRef({
    st:'menu',score:0,level:1,lives:3,frame:0,hi:0,
    roadY:0,spd:5,diff:'easy',
    player:null,enemies:[],pickups:[],particles:[],
    keys:{},laneT:0,lvlT:0,flipT:0,rafId:null,selCar:0,
    W:800,H:600,LANES:[],showLvl:0,
  }).current;
  const [ui,setUi]=React.useState({st:'menu',score:0,level:1,lives:3,spd:0,hi:0,diff:'easy',gallery:false,selCar:0,music:false,nitro:0,showLvl:false});
  const DS={easy:{spd:16,spawn:88,nv:25},medium:{spd:22,spawn:58,nv:20},hard:{spd:30,spawn:38,nv:15}};

  const resize=React.useCallback(()=>{
    const wrap=wrapRef.current,cv=cvRef.current;
    if(!wrap||!cv)return;
    const W=wrap.clientWidth,H=wrap.clientHeight;
    cv.width=W;cv.height=H;G.W=W;G.H=H;
    const rL=W*.12,rW=W*.76;
    G.LANES=[0,1,2,3].map(i=>Math.round(rL+rW/8+i*(rW/4)));
    if(G.player){G.player.x=G.LANES[G.player.lane];G.player.y=H-H*.13;}
  },[]);

  React.useEffect(()=>{
    resize();
    const ro=new ResizeObserver(resize);
    if(wrapRef.current)ro.observe(wrapRef.current);
    const kd=e=>{G.keys[e.key]=true;['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)&&e.preventDefault();};
    const ku=e=>{G.keys[e.key]=false;};
    window.addEventListener('keydown',kd);window.addEventListener('keyup',ku);
    return()=>{ro.disconnect();window.removeEventListener('keydown',kd);window.removeEventListener('keyup',ku);if(G.rafId)cancelAnimationFrame(G.rafId);};
  },[]);

  const sync=()=>setUi(p=>({...p,st:G.st,score:G.score,level:G.level,lives:G.lives,spd:Math.floor(G.spd*18),hi:G.hi,nitro:G.player?G.player.nitro:0,showLvl:G.showLvl>0}));

  function mkPlayer(ci){
    const w=Math.round(G.W*.055),h=Math.round(G.W*.1);
    return{x:G.LANES[1],y:G.H-G.H*.13,w,h,lane:1,nitro:0,nitroMax:100,inv:0,trail:[],ci:ci||0};
  }
  function emit(x,y,col,n){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,s=Math.random()*4+1;G.particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:1,col,r:Math.random()*5+2});}}
  function hit(a,b){const aw=(a.w||a.r*2)/2-3,ah=(a.h||a.r*2)/2-3,bw=(b.w||b.r*2)/2-3,bh=(b.h||b.r*2)/2-3;return Math.abs(a.x-b.x)<aw+bw&&Math.abs(a.y-b.y)<ah+bh;}
  function loseLife(){const p=G.player;if(p.inv>0)return;G.lives--;emit(p.x,p.y,'#ff4444',28);G.flipT=70;p.inv=150;if(G.lives<=0)endGame();sync();}
  function endGame(){G.st='over';if(G.score>G.hi)G.hi=G.score;sync();}

  function startGame(ci){
    const c=ci!==undefined?ci:G.selCar;G.selCar=c;
    G.st='playing';G.score=0;G.level=1;G.lives=3;G.frame=0;G.showLvl=0;
    G.spd=DS[G.diff].spd;G.enemies=[];G.pickups=[];G.particles=[];
    G.flipT=0;G.laneT=0;G.lvlT=0;
    G.player=mkPlayer(c);sync();
    if(G.rafId)cancelAnimationFrame(G.rafId);
    loop();
  }

  function spawnEnemy(){
    const lane=Math.floor(Math.random()*LANECOUNT),truck=Math.random()<.22;
    const cols=['#ff4444','#ffaa00','#44ff88','#ff44ff','#ff8800','#ff0080','#aaffff'];
    const col=cols[Math.floor(Math.random()*cols.length)];
    const pw=G.player.w,ph=G.player.h,w=truck?pw*1.1:pw,h=truck?ph*1.35:ph*.95;
    G.enemies.push({x:G.LANES[lane],y:-h,w,h,lane,truck,col,spd:G.spd*.72+Math.random()*2});
  }

  function spawnPickup(){
    const blocked=Array.from({length:LANECOUNT},()=>[]);
    G.enemies.forEach(e=>blocked[e.lane].push(true));
    G.pickups.forEach(pk=>blocked[pk.lane].push(true));
    const free=[0,1,2,3].filter(l=>blocked[l].length===0);
    if(!free.length)return;
    const lane=free[Math.floor(Math.random()*free.length)];
    const types=['nitro','coin','coin','coin','shield'];
    const t=types[Math.floor(Math.random()*types.length)];
    G.pickups.push({x:G.LANES[lane],y:-20,type:t,r:Math.round(G.W*.019),vy:G.spd*.55+1,lane});
  }
  function drawRoad(ctx){
    const {W,H,roadY}=G,rL=W*.12,rR=W*.88,rW=rR-rL;
    ctx.fillStyle='#060608';ctx.fillRect(0,0,W,H);
    const rg=ctx.createLinearGradient(rL,0,rR,0);
    rg.addColorStop(0,'#0e0e0e');rg.addColorStop(.5,'#181818');rg.addColorStop(1,'#0e0e0e');
    ctx.fillStyle=rg;ctx.fillRect(rL,0,rW,H);
    // animated kerb
    for(let y=-40;y<H+40;y+=40){
      const oy=(y+roadY*2.2)%80-40;
      ctx.fillStyle='#bb1f00';ctx.fillRect(rL-14,oy,14,20);ctx.fillStyle='#eee';ctx.fillRect(rL-14,oy+20,14,20);
      ctx.fillStyle='#bb1f00';ctx.fillRect(rR,oy,14,20);ctx.fillStyle='#eee';ctx.fillRect(rR,oy+20,14,20);
    }
    // road glow edges
    const eg=ctx.createLinearGradient(rL-30,0,rL+40,0);
    eg.addColorStop(0,'transparent');eg.addColorStop(1,'rgba(255,107,0,.06)');
    ctx.fillStyle=eg;ctx.fillRect(rL-30,0,70,H);
    const eg2=ctx.createLinearGradient(rR-40,0,rR+30,0);
    eg2.addColorStop(0,'rgba(255,107,0,.06)');eg2.addColorStop(1,'transparent');
    ctx.fillStyle=eg2;ctx.fillRect(rR-40,0,70,H);
    // lane dashes
    ctx.strokeStyle='rgba(255,255,255,.1)';ctx.lineWidth=2;ctx.setLineDash([34,24]);
    for(let i=1;i<LANECOUNT;i++){const lx=rL+i*(rW/LANECOUNT);ctx.beginPath();ctx.moveTo(lx,(roadY%58)-58);ctx.lineTo(lx,H+58);ctx.stroke();}
    ctx.setLineDash([]);
    // horizon glow
    const hg=ctx.createLinearGradient(0,0,0,H*.25);
    hg.addColorStop(0,'rgba(30,5,80,.15)');hg.addColorStop(1,'transparent');
    ctx.fillStyle=hg;ctx.fillRect(0,0,W,H*.25);
  }

  function drawEnemy(ctx,e){
    ctx.save();ctx.translate(e.x,e.y);
    if(e.truck){
      ctx.fillStyle='#333';ctx.beginPath();ctx.roundRect(-e.w/2,-e.h*.38,e.w,e.h*.76,4);ctx.fill();
      ctx.fillStyle=e.col;ctx.beginPath();ctx.roundRect(-e.w/2+2,-e.h/2,e.w-4,e.h*.56,5);ctx.fill();
      ctx.fillStyle='#111';ctx.fillRect(-e.w/2,-e.h*.1,7,e.h*.48);ctx.fillRect(e.w/2-7,-e.h*.1,7,e.h*.48);
    }else{
      ctx.shadowColor=e.col;ctx.shadowBlur=12;
      ctx.fillStyle=e.col;ctx.beginPath();ctx.roundRect(-e.w/2,-e.h/2,e.w,e.h,6);ctx.fill();
      ctx.shadowBlur=0;
      ctx.fillStyle='#111827';ctx.beginPath();ctx.roundRect(-e.w/2+4,-e.h/2+e.h*.14,e.w-8,e.h*.36,3);ctx.fill();
      ctx.fillStyle='rgba(120,200,255,.4)';ctx.beginPath();ctx.roundRect(-e.w/2+7,-e.h/2+e.h*.17,e.w-14,e.h*.28,2);ctx.fill();
      ctx.fillStyle='#111';
      [[-e.w/2+1,-e.h/2+2],[e.w/2-9,-e.h/2+2],[-e.w/2+1,e.h/2-13],[e.w/2-9,e.h/2-13]].forEach(([wx,wy])=>ctx.fillRect(wx,wy,8,10));
      ctx.fillStyle='rgba(255,60,60,.9)';ctx.fillRect(-e.w/2+2,-e.h/2+2,6,4);ctx.fillRect(e.w/2-8,-e.h/2+2,6,4);
    }
    ctx.restore();
  }

  function drawPickup(ctx,pk){
    ctx.save();ctx.translate(pk.x,pk.y);
    const p=.8+.2*Math.sin(G.frame*.15);
    if(pk.type==='coin'){
      // outer pulse ring
      ctx.strokeStyle='rgba(255,220,0,'+p*.35+')';ctx.lineWidth=8;
      ctx.beginPath();ctx.arc(0,0,pk.r+7,0,Math.PI*2);ctx.stroke();
      ctx.shadowColor='#ffdd00';ctx.shadowBlur=24;
      ctx.fillStyle='rgba(255,210,0,'+p+')';ctx.beginPath();ctx.arc(0,0,pk.r,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle='#fff9aa';ctx.lineWidth=2.5;ctx.stroke();
      ctx.shadowBlur=0;
      ctx.strokeStyle='rgba(160,100,0,.7)';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,pk.r*.55,0,Math.PI*2);ctx.stroke();
      ctx.fillStyle='#3a2000';ctx.font='bold '+Math.round(pk.r*1.1)+'px monospace';
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('C',0,1);
    }else if(pk.type==='nitro'){
      ctx.strokeStyle='rgba(0,255,180,'+p*.35+')';ctx.lineWidth=8;
      ctx.beginPath();ctx.arc(0,0,pk.r+7,0,Math.PI*2);ctx.stroke();
      ctx.shadowColor='#00ffcc';ctx.shadowBlur=20;
      ctx.fillStyle='rgba(0,255,180,'+p+')';ctx.beginPath();ctx.arc(0,0,pk.r,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle='#aaffee';ctx.lineWidth=2;ctx.stroke();
      ctx.shadowBlur=0;
      ctx.fillStyle='#002a1a';ctx.font='bold '+Math.round(pk.r*.82)+'px monospace';
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('NOS',0,1);
    }else{
      ctx.strokeStyle='rgba(60,120,255,'+p*.35+')';ctx.lineWidth=8;
      ctx.beginPath();ctx.arc(0,0,pk.r+7,0,Math.PI*2);ctx.stroke();
      ctx.shadowColor='#4488ff';ctx.shadowBlur=20;
      ctx.fillStyle='rgba(50,110,255,'+p+')';ctx.beginPath();ctx.arc(0,0,pk.r,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle='#88aaff';ctx.lineWidth=2;ctx.stroke();
      ctx.shadowBlur=0;
      ctx.fillStyle='#000a22';ctx.font='bold '+Math.round(pk.r*1.1)+'px monospace';
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('S',0,1);
    }
    ctx.restore();
  }

  function drawPlayer(ctx){
    const p=G.player,def=CAR_DEFS[p.ci||0];
    p.trail.forEach(t=>{
      ctx.save();ctx.globalAlpha=t.a;
      ctx.shadowColor=def.trail;ctx.shadowBlur=12;
      ctx.fillStyle=def.trail;ctx.beginPath();
      ctx.ellipse(t.x,t.y,p.w*.2,p.h*.18,0,0,Math.PI*2);ctx.fill();
      ctx.restore();
    });
    const blink=p.inv>0&&Math.floor(G.frame/4)%2===0;
    if(blink){ctx.save();ctx.globalAlpha=.25;}
    const angle=G.flipT>0?(1-G.flipT/70)*Math.PI*2:0;
    drawCarShape(ctx,p.x,p.y,p.w,p.h,def,angle);
    const nos=p.nitro>0;
    for(let s=-1;s<=1;s+=2){
      ctx.save();ctx.globalAlpha=nos?.9:.65;
      const g=ctx.createLinearGradient(0,p.y+p.h/2,0,p.y+p.h/2+(nos?28:16));
      g.addColorStop(0,nos?def.glow:'#ff8800');g.addColorStop(1,'transparent');
      ctx.fillStyle=g;ctx.beginPath();
      ctx.ellipse(p.x+s*p.w*.22,p.y+p.h/2+(nos?12:7),4,nos?18:11,0,0,Math.PI*2);ctx.fill();
      ctx.restore();
    }
    if(blink)ctx.restore();
  }
  function loop(){
    if(G.st!=='playing')return;
    G.frame++;
    const ds=DS[G.diff],{W,H,LANES}=G;
    G.roadY=(G.roadY+G.spd)%58;
    G.lvlT++;
    if(G.lvlT>600){G.lvlT=0;G.level++;G.spd=Math.min(ds.spd+G.level*2.8,65);G.showLvl=90;}
    if(G.showLvl>0)G.showLvl--;
    const sr=Math.max(ds.spawn-G.level*4,20);
    if(G.frame%sr===0)spawnEnemy();
    if(G.frame%130===0)spawnPickup();
    const p=G.player;
    if(G.laneT>0)G.laneT--;
    if((G.keys['ArrowLeft']||G.keys['a']||G.keys['A'])&&p.lane>0&&G.laneT===0){p.lane--;p.x=LANES[p.lane];G.laneT=18;}
    if((G.keys['ArrowRight']||G.keys['d']||G.keys['D'])&&p.lane<LANECOUNT-1&&G.laneT===0){p.lane++;p.x=LANES[p.lane];G.laneT=18;}
    if((G.keys['ArrowUp']||G.keys['w']||G.keys['W'])&&p.nitro>0){p.nitro=Math.max(0,p.nitro-1.5);G.spd=Math.min(ds.spd+18,70);}
    else{G.spd=ds.spd+(G.level-1)*2;if(p.nitro<p.nitroMax)p.nitro+=.15;}
    p.trail.unshift({x:p.x,y:p.y+p.h/2,a:.45});
    if(p.trail.length>12)p.trail.pop();
    p.trail.forEach(t=>t.a*=.76);
    if(p.inv>0)p.inv--;
    if(G.flipT>0)G.flipT--;
    G.enemies.forEach(e=>{e.y+=e.spd+(G.spd-ds.spd)*.3;});
    G.enemies=G.enemies.filter(e=>e.y<H+140);
    G.pickups.forEach(pk=>{pk.y+=pk.vy;});
    G.pickups=G.pickups.filter(pk=>pk.y<H+50);
    G.enemies.forEach(e=>{if(p.inv===0&&hit(p,e))loseLife();});
    G.pickups=G.pickups.filter(pk=>{
      if(hit(p,pk)){
        if(pk.type==='nitro'){p.nitro=Math.min(p.nitro+ds.nv,p.nitroMax);emit(pk.x,pk.y,'#00ffcc',10);}
        else if(pk.type==='coin'){G.score+=50*G.level;emit(pk.x,pk.y,'#ffdd00',14);}
        else{p.inv=200;emit(pk.x,pk.y,'#4488ff',10);}
        return false;
      }
      return true;
    });
    G.score+=Math.floor(G.spd*.1);
    G.particles=G.particles.filter(pt=>{pt.x+=pt.vx;pt.y+=pt.vy;pt.life-=.033;return pt.life>0;});
    const cv=cvRef.current;if(!cv)return;
    const ctx=cv.getContext('2d');
    ctx.clearRect(0,0,W,H);
    drawRoad(ctx);
    G.enemies.forEach(e=>drawEnemy(ctx,e));
    G.pickups.forEach(pk=>drawPickup(ctx,pk));
    drawPlayer(ctx);
    G.particles.forEach(pt=>{
      ctx.save();ctx.globalAlpha=pt.life;ctx.shadowColor=pt.col;ctx.shadowBlur=6;
      ctx.fillStyle=pt.col;ctx.beginPath();ctx.arc(pt.x,pt.y,pt.r*pt.life,0,Math.PI*2);ctx.fill();ctx.restore();
    });
    // speed lines
    if(G.spd>14){ctx.save();ctx.globalAlpha=(G.spd-14)/20;for(let i=0;i<10;i++){const lx=W*.12+Math.random()*W*.76,ly=Math.random()*H;ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(lx,ly);ctx.lineTo(lx,ly+24);ctx.stroke();}ctx.restore();}
    // level up text on canvas
    if(G.showLvl>0){
      const a=G.showLvl>60?1:(G.showLvl/60);
      ctx.save();ctx.globalAlpha=a;
      ctx.font='bold '+Math.round(W*.06)+'px Orbitron,monospace';
      ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillStyle='#ffcc00';ctx.shadowColor='#ffcc00';ctx.shadowBlur=30;
      ctx.fillText('LEVEL '+G.level,W/2,H/2);
      ctx.restore();
    }
    sync();
    G.rafId=requestAnimationFrame(loop);
  }

  const setDiff=d=>{G.diff=d;setUi(p=>({...p,diff:d}));};
  const selCar=i=>{G.selCar=i;setUi(p=>({...p,selCar:i}));};
  const closeGal=()=>setUi(p=>({...p,gallery:false}));
  const toggleMusic=()=>{SFX.toggle();setUi(p=>({...p,music:!p.music}));};
  const press=(k,v)=>()=>{G.keys[k]=v;};

  const nitroPct = Math.round((ui.nitro/100)*100);

  return (
    <div style={{position:'relative',width:'100vw',height:'100vh',overflow:'hidden'}}>
      <BgCanvas/>
      <div className="game-shell">

        {/* HEADER */}
        <header className="header">
          <div>
            <div className="title-text">AKT TURBO ARENA</div>
            <div className="title-sub">Street Racing Championship</div>
          </div>
          <div className="diff-row" style={{display:'flex',gap:8}}>
            {['easy','medium','hard'].map(d=>(
              <button key={d} className={`diff-btn${ui.diff===d?' active':''}`} onClick={()=>setDiff(d)} style={{padding:'6px 16px'}}>{d.toUpperCase()}</button>
            ))}
          </div>
          <button className={`music-btn${ui.music?' on':''}`} onClick={toggleMusic}>{ui.music?'🔊':'🔇'}</button>
        </header>

        {/* LEFT PANEL */}
        <aside className="left-panel">
          <div className="panel-label">Dashboard</div>
          <div className="stat-card">
            <div className="stat-label">Score</div>
            <div className="stat-val">{ui.score.toLocaleString()}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Best</div>
            <div className="stat-val gold">{ui.hi.toLocaleString()}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Level</div>
            <div className="stat-val cyan">{ui.level}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Lives</div>
            <div className="lives-wrap">
              {[0,1,2].map(i=><span key={i} className={`heart-icon${i>=ui.lives?' dead':''}`}></span>)}
            </div>
          </div>
          <div className="stat-card" style={{marginTop:'auto'}}>
            <div className="nitro-wrap">
              <div className="nitro-label">Nitro Boost</div>
              <div className="nitro-track">
                <div className="nitro-fill" style={{width:nitroPct+'%'}}/>
                {nitroPct>10&&<div className="nitro-glow"/>}
              </div>
              <div style={{fontSize:9,color:'rgba(0,255,136,.4)',textAlign:'right',marginTop:2,letterSpacing:2}}>{nitroPct}%</div>
            </div>
          </div>
        </aside>

        {/* CANVAS */}
        <main className="canvas-area" ref={wrapRef}>
          <canvas ref={cvRef} className="game-canvas"/>
          <div className="corner tl"/><div className="corner tr"/>
          <div className="corner bl"/><div className="corner br"/>

          {ui.st!=='playing'&&(
            <div className="overlay">
              <div className="ov-box">
                <div className="ov-badge">{ui.st==='over'?'Race Ended':'Ready to Race'}</div>
                <div className={`ov-title${ui.st==='over'?' over':''}`}>{ui.st==='over'?'GAME OVER':'TURBO ARENA'}</div>
                {ui.st==='over'?(
                  <div className="ov-scores">
                    <div className="ov-score-box"><div className="ov-score-label">Score</div><div className="ov-score-val">{ui.score.toLocaleString()}</div></div>
                    <div className="ov-score-box"><div className="ov-score-label">Best</div><div className="ov-score-val gold">{ui.hi.toLocaleString()}</div></div>
                  </div>
                ):(
                  <p className="ov-sub">Dodge traffic · Collect coins · Use NOS · Survive!</p>
                )}
                <div className="ov-divider"/>
                <button className="btn-primary" onClick={()=>startGame(G.selCar)}>{ui.st==='over'?'PLAY AGAIN':'START ENGINE'}</button>
                <button className="btn-secondary" onClick={()=>setUi(p=>({...p,gallery:true}))}>CAR GARAGE</button>
              </div>
            </div>
          )}
          {ui.gallery&&<Gallery selIdx={ui.selCar} onSel={selCar} onConfirm={closeGal}/>}
        </main>

        {/* RIGHT PANEL */}
        <aside className="right-panel">
          <div className="panel-label">Telemetry</div>
          <Speedometer value={ui.spd} max={580}/>
          <div className="stat-card" style={{marginTop:8}}>
            <div className="stat-label">Car</div>
            <div className="stat-val" style={{fontSize:'clamp(12px,1.2vw,16px)',color:CAR_DEFS[ui.selCar].glow,textShadow:'0 0 16px '+CAR_DEFS[ui.selCar].glow}}>{CAR_DEFS[ui.selCar].name}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Difficulty</div>
            <div className="stat-val" style={{fontSize:'clamp(11px,1.1vw,15px)',color:ui.diff==='hard'?'#ff4444':ui.diff==='medium'?'#ffaa00':'#00ff88'}}>{ui.diff.toUpperCase()}</div>
          </div>
          <div className="diff-group" style={{marginTop:'auto'}}>
            <div className="panel-label" style={{marginBottom:6}}>Difficulty</div>
            {['easy','medium','hard'].map(d=>(
              <button key={d} className={`diff-btn${ui.diff===d?' active':''}`} onClick={()=>setDiff(d)}>{d.toUpperCase()}</button>
            ))}
          </div>
        </aside>

        {/* FOOTER */}
        <footer className="footer">
          <button className="ctrl-btn" onMouseDown={press('ArrowLeft',true)} onMouseUp={press('ArrowLeft',false)} onMouseLeave={press('ArrowLeft',false)} onTouchStart={e=>{e.preventDefault();G.keys['ArrowLeft']=true;}} onTouchEnd={()=>G.keys['ArrowLeft']=false}>◀ LEFT</button>
          <button className="ctrl-btn nos" onMouseDown={press('ArrowUp',true)} onMouseUp={press('ArrowUp',false)} onMouseLeave={press('ArrowUp',false)} onTouchStart={e=>{e.preventDefault();G.keys['ArrowUp']=true;}} onTouchEnd={()=>G.keys['ArrowUp']=false}>⚡ NOS BOOST</button>
          <button className="ctrl-btn" onMouseDown={press('ArrowRight',true)} onMouseUp={press('ArrowRight',false)} onMouseLeave={press('ArrowRight',false)} onTouchStart={e=>{e.preventDefault();G.keys['ArrowRight']=true;}} onTouchEnd={()=>G.keys['ArrowRight']=false}>RIGHT ▶</button>
        </footer>
      </div>
    </div>
  );
}
ReactDOM.createRoot(document.getElementById('root')).render(<Game/>);
