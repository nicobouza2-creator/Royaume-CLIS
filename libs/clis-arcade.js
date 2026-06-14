/**
 * CLIS ARCADE v2.1 — 2026-06-03
 * Libs locales : animate.css · anime.js · canvas-confetti · granim.js
 */

(function loadLibs() {
  const base = (function () {
    const s = document.querySelectorAll('script[src*="clis-arcade"]');
    return s.length ? s[s.length-1].src.replace('clis-arcade.js','') : 'libs/';
  })();
  if (!document.querySelector('link[href*="animate.min.css"]')) {
    const l = document.createElement('link'); l.rel='stylesheet'; l.href=base+'animate.min.css'; document.head.appendChild(l);
  }
  function ls(src,cb){ const s=document.createElement('script'); s.src=src; s.onload=cb||null; document.head.appendChild(s); }
  if (typeof anime==='undefined') ls(base+'anime.min.js');
  if (typeof confetti==='undefined') ls(base+'confetti.min.js');
  if (typeof Granim==='undefined') ls(base+'granim.min.js', function(){ if(window._clisInitGranim) window._clisInitGranim(); });
})();

(function(){
'use strict';

/* 1. AUDIO */
let _ctx=null;
function getCtx(){ if(!_ctx) _ctx=new(window.AudioContext||window.webkitAudioContext)(); if(_ctx.state==='suspended')_ctx.resume(); return _ctx; }
function playTone(f,t,d,v,sd,ge){try{const c=getCtx(),o=c.createOscillator(),g=c.createGain();o.connect(g);g.connect(c.destination);o.type=t||'sine';o.frequency.setValueAtTime(f,c.currentTime+(sd||0));g.gain.setValueAtTime(v||0.4,c.currentTime+(sd||0));g.gain.exponentialRampToValueAtTime(ge||0.001,c.currentTime+(sd||0)+d);o.start(c.currentTime+(sd||0));o.stop(c.currentTime+(sd||0)+d);}catch(e){}}
function playNoise(d,v,sd){try{const c=getCtx(),b=c.createBuffer(1,c.sampleRate*d,c.sampleRate),dd=b.getChannelData(0);for(let i=0;i<dd.length;i++)dd[i]=Math.random()*2-1;const s=c.createBufferSource();s.buffer=b;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=400;const g=c.createGain();g.gain.setValueAtTime(v||0.3,c.currentTime+(sd||0));g.gain.exponentialRampToValueAtTime(0.001,c.currentTime+(sd||0)+d);s.connect(f);f.connect(g);g.connect(c.destination);s.start(c.currentTime+(sd||0));}catch(e){}}
const S={
  click:()=>{playTone(800,'sine',0.06,0.15);playTone(1000,'sine',0.04,0.08,0.04);},
  correct:()=>{[523,659,784,1047].forEach((f,i)=>playTone(f,'triangle',0.18,0.35,i*0.07,0.001));},
  wrong:()=>{playTone(300,'sawtooth',0.08,0.4);playTone(220,'sawtooth',0.08,0.35,0.08);playTone(160,'sawtooth',0.12,0.3,0.16);playNoise(0.15,0.1,0.1);},
  combo:()=>{[784,988,1175,1568].forEach((f,i)=>playTone(f,'square',0.1,0.2,i*0.05,0.001));},
  victory:()=>{[523,523,523,415,523,659,392].forEach((f,i)=>playTone(f,'square',0.14,0.4,i*0.14,0.001));[262,262,262,207,262,330,196].forEach((f,i)=>playTone(f,'triangle',0.12,0.2,i*0.14,0.001));},
  generate:()=>{playTone(440,'sine',0.05,0.2);playTone(550,'sine',0.05,0.15,0.06);playTone(660,'sine',0.08,0.1,0.11);},
  star:()=>{[1760,2093,2637].forEach((f,i)=>playTone(f,'sine',0.1,0.15,i*0.04,0.001));}
};

/* 2. CONFETTIS */
const CC=['#f44336','#e91e63','#9c27b0','#3f51b5','#2196f3','#00bcd4','#4caf50','#ffeb3b','#ff9800','#ff5722','#ffd700','#00ff7f','#ff69b4','#87ceeb'];
function _fire(o){if(typeof confetti==='function')confetti(o);}
function spawnConfetti(x,y,n){_fire({particleCount:n||60,spread:70,origin:{x:x!=null?x/window.innerWidth:0.5,y:y!=null?y/window.innerHeight:0.4},colors:CC,ticks:200,gravity:1.2,scalar:1.1});}
function spawnExplosion(x,y){
  const ox=x!=null?x/window.innerWidth:0.5,oy=y!=null?y/window.innerHeight:0.4;
  _fire({particleCount:80,spread:100,origin:{x:ox,y:oy},colors:CC,ticks:300,startVelocity:45});
  setTimeout(()=>_fire({particleCount:60,spread:120,origin:{x:ox,y:oy},colors:CC,ticks:250,startVelocity:35,angle:60}),150);
  setTimeout(()=>_fire({particleCount:60,spread:120,origin:{x:ox,y:oy},colors:CC,ticks:250,startVelocity:35,angle:120}),150);
  setTimeout(()=>_fire({particleCount:40,spread:80,origin:{x:ox,y:oy},shapes:['star'],colors:['#ffd700','#ff9800','#fff'],ticks:350,startVelocity:40,scalar:1.4}),300);
}

/* 3. FLASH */
function flash(c,d){const e=document.createElement('div');Object.assign(e.style,{position:'fixed',inset:0,background:c||'rgba(0,255,100,0.25)',pointerEvents:'none',zIndex:99998,animation:`clisFlash ${d||400}ms ease-out forwards`});document.body.appendChild(e);setTimeout(()=>e.remove(),d||400);}

/* 4. TOASTS */
let _tc=null;
const TM={correct:['⭐ Bravo !','🎯 Super !','✨ Excellent !','🔥 Parfait !','💪 Très bien !'],wrong:['💡 Essaie encore !','🤔 Presque !','💪 Continue !'],combo3:['🔥 Combo x3 !'],combo5:['⚡ Super Combo x5 !'],combo10:['💥 INCROYABLE ! x10 !!'],victory:['🏆 BRAVO CHAMPION !','🎉 VICTOIRE !','🌈 FANTASTIQUE !']};
function rnd(k){const a=TM[k]||[k];return a[Math.floor(Math.random()*a.length)];}
function toast(txt,col,dur){
  if(!_tc){_tc=document.createElement('div');Object.assign(_tc.style,{position:'fixed',top:'20px',left:'50%',transform:'translateX(-50%)',zIndex:100000,display:'flex',flexDirection:'column',alignItems:'center',gap:'8px',pointerEvents:'none'});document.body.appendChild(_tc);}
  const t=document.createElement('div');Object.assign(t.style,{background:col||'#4caf50',color:'white',padding:'10px 22px',borderRadius:'30px',fontSize:'22px',fontWeight:'bold',fontFamily:'Verdana,Arial,sans-serif',boxShadow:'0 4px 20px rgba(0,0,0,0.35)',animation:'clisToast 0.4s cubic-bezier(0.34,1.56,0.64,1) forwards',whiteSpace:'nowrap'});
  t.textContent=txt;_tc.appendChild(t);
  setTimeout(()=>{t.style.animation='clisToastOut 0.3s ease-in forwards';setTimeout(()=>t.remove(),300);},dur||1800);
}

/* 5. MASCOTTE */
let _m=null,_sb=null;
const ME={idle:'🦁',correct:'🤩',wrong:'😅',victory:'🎉',think:'🤔'};
function ensureMascotte(){
  if(_m)return;
  _m=document.createElement('div');_m.id='clis-mascotte';
  Object.assign(_m.style,{position:'fixed',bottom:'12px',right:'14px',zIndex:99990,fontSize:'46px',cursor:'pointer',userSelect:'none',animation:'clisFloat 3s ease-in-out infinite',filter:'drop-shadow(0 3px 6px rgba(0,0,0,0.3))',transition:'font-size 0.2s',lineHeight:1});
  _m.textContent='🦁';
  _sb=document.createElement('div');Object.assign(_sb.style,{position:'absolute',top:'-10px',right:'-8px',background:'#f4c430',color:'#222',fontSize:'12px',fontWeight:'bold',borderRadius:'12px',padding:'2px 7px',fontFamily:'Verdana,Arial,sans-serif',boxShadow:'0 2px 6px rgba(0,0,0,0.25)',minWidth:'28px',textAlign:'center',display:'none'});
  _sb.textContent='0';_m.appendChild(_sb);
  _m.addEventListener('click',()=>{S.star();setM('think');spawnConfetti(_m.getBoundingClientRect().left+25,_m.getBoundingClientRect().top+25,30);setTimeout(()=>setM('idle'),1500);});
  document.body.appendChild(_m);
}
function setM(s){if(!_m)return;_m.textContent=ME[s]||'🦁';if(_sb)_m.appendChild(_sb);if(s!=='idle'){_m.style.fontSize='58px';setTimeout(()=>{if(_m)_m.style.fontSize='46px';},600);}}

/* 6. SCORE */
let _score=0,_combo=0,_ct=null;
function addScore(pts){
  _score+=pts;
  if(_sb){_sb.style.display='block';_sb.textContent=_score;if(typeof anime!=='undefined')anime({targets:_sb,scale:[1,1.5,1],duration:300,easing:'easeOutElastic(1,.5)'});}
  const p=document.createElement('div');Object.assign(p.style,{position:'fixed',right:'65px',bottom:'20px',zIndex:99995,color:pts>0?'#4caf50':'#f44336',fontWeight:'bold',fontSize:pts>=50?'28px':'20px',fontFamily:'Verdana,Arial,sans-serif',pointerEvents:'none',animation:'clisPoints 1s ease-out forwards',textShadow:'0 2px 4px rgba(0,0,0,0.4)'});
  p.textContent=(pts>0?'+':'')+pts;document.body.appendChild(p);setTimeout(()=>p.remove(),1000);
}

/* 7. GRANIM */
let _gr=null;
const GS={
  idle:   {gradients:[['#e3f2fd','#f3e5f5'],['#e8f5e9','#e3f2fd'],['#fff8e1','#fce4ec']],transitionSpeed:4000},
  correct:{gradients:[['#c8e6c9','#a5d6a7'],['#e8f5e9','#c8e6c9']],transitionSpeed:600},
  wrong:  {gradients:[['#ffcdd2','#ef9a9a'],['#ffebee','#ffcdd2']],transitionSpeed:500},
  combo:  {gradients:[['#ffe0b2','#fff9c4'],['#f8bbd0','#e1bee7'],['#b3e5fc','#dcedc8']],transitionSpeed:800},
  victory:{gradients:[['#fff176','#ffd54f'],['#ffd54f','#ffcc02'],['#ffe082','#fff9c4']],transitionSpeed:400}
};
function initGranim(){
  if(typeof Granim==='undefined')return;
  let cv=document.getElementById('clis-gr-canvas');
  if(!cv){cv=document.createElement('canvas');cv.id='clis-gr-canvas';Object.assign(cv.style,{position:'fixed',top:0,left:0,width:'100%',height:'100%',pointerEvents:'none',zIndex:-1,opacity:'0.45'});document.body.insertBefore(cv,document.body.firstChild);}
  try{_gr=new Granim({element:'#clis-gr-canvas',direction:'diagonal',isPausedWhenNotInView:true,states:GS});}catch(e){}
}
window._clisInitGranim=initGranim;
function setGr(s){
  if(!_gr)return;
  try{_gr.changeState(s);}catch(e){}
  if(s!=='idle')setTimeout(()=>{if(_gr)try{_gr.changeState('idle');}catch(e){}},s==='victory'?4000:1500);
}

/* 8. ANIME HELPERS */
function anEl(el,t){
  if(typeof anime==='undefined'||!el)return;
  if(t==='correct')anime({targets:el,scale:[0.8,1.1,1],duration:400,easing:'easeOutElastic(1,.6)'});
  else if(t==='wrong')anime({targets:el,translateX:[-10,10,-8,8,-5,5,0],duration:450,easing:'easeInOutSine'});
}

/* 9. CORRECT / WRONG / VICTORY */
function onCorrect(el){
  _combo++;clearTimeout(_ct);_ct=setTimeout(()=>{_combo=0;},4000);
  const r=el?el.getBoundingClientRect():null,cx=r?r.left+r.width/2:window.innerWidth/2,cy=r?r.top+r.height/2:window.innerHeight/2;
  anEl(el,'correct');
  if(_combo>=10){S.victory();spawnExplosion(cx,cy);flash('rgba(255,215,0,0.35)',500);toast(rnd('combo10'),'#ff5722',2500);setM('victory');setGr('victory');addScore(100);}
  else if(_combo>=5){S.combo();spawnExplosion(cx,cy);flash('rgba(0,200,255,0.3)',400);toast(rnd('combo5'),'#9c27b0',2000);setM('correct');setGr('combo');addScore(50);}
  else if(_combo>=3){S.combo();spawnConfetti(cx,cy,80);flash('rgba(100,255,100,0.25)',350);toast(rnd('combo3'),'#2196f3',1800);setM('correct');setGr('combo');addScore(30);}
  else{S.correct();spawnConfetti(cx,cy,50);flash('rgba(100,255,100,0.2)',300);toast(rnd('correct'),'#4caf50',1500);setM('correct');setGr('correct');addScore(10);}
  setTimeout(()=>setM('idle'),1200);
}
function onWrong(el){_combo=0;S.wrong();flash('rgba(255,50,50,0.2)',350);toast(rnd('wrong'),'#f44336',1400);setM('wrong');setGr('wrong');addScore(-5);anEl(el,'wrong');setTimeout(()=>setM('idle'),1200);}
function onVictory(){setGr('victory');S.victory();setTimeout(()=>{spawnExplosion(window.innerWidth/2,window.innerHeight/3);spawnExplosion(window.innerWidth/4,window.innerHeight/2);spawnExplosion(3*window.innerWidth/4,window.innerHeight/2);},100);setTimeout(()=>spawnExplosion(window.innerWidth/2,window.innerHeight/2),400);flash('rgba(255,215,0,0.4)',600);toast(rnd('victory'),'#ff9800',3000);setM('victory');}

/* 10. MUTATION OBSERVER */
const _seen=new WeakSet();let _bm=false,_bp=false,_bt=null;
function checkNode(n){
  if(n.nodeType!==1||!n.classList)return;
  if(n.classList.contains('correct')&&!_seen.has(n)){_seen.add(n);if(!_bm)setTimeout(()=>onCorrect(n),50);else if(!_bp){_bp=true;S.generate();setTimeout(()=>{_bp=false;},500);}}
  if(n.classList.contains('incorrect')&&!_seen.has(n)){_seen.add(n);if(!_bm)setTimeout(()=>onWrong(n),50);}
}
new MutationObserver(ms=>{let c=0;ms.forEach(m=>{if(m.type==='attributes'&&m.attributeName==='class'){c++;checkNode(m.target);}if(m.type==='childList')m.addedNodes.forEach(n=>{if(n.nodeType===1){checkNode(n);n.querySelectorAll&&n.querySelectorAll('.correct,.incorrect').forEach(checkNode);}});});if(c>3){_bm=true;clearTimeout(_bt);_bt=setTimeout(()=>{_bm=false;},300);}}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});

/* 11. HOOKS CLICS & HOVER */
document.addEventListener('click',function(e){const b=e.target.closest('button,.btn,[role="button"]');if(!b)return;S.click();const t=(b.textContent||'').toLowerCase(),c=b.className||'';if(t.includes('génér')||t.includes('genere')||c.includes('generer'))setTimeout(()=>S.generate(),100);if(t.includes('victoire')||t.includes('gagn')||t.includes('terminé'))setTimeout(()=>onVictory(),200);},true);
document.addEventListener('dragstart',()=>S.click());
let _ht=null;
document.addEventListener('mouseover',e=>{const el=e.target.closest('.mot-tag,.etiq-btn,.carte,.card,.vf-btn,.choix-opt,.relier-item,.chip');if(!el)return;clearTimeout(_ht);_ht=setTimeout(()=>{el.style.transform='scale(1.05)';el.style.transition='transform 0.15s ease';setTimeout(()=>{el.style.transform='';el.style.transition='';},150);},30);});

/* 12. DÉTECTION VICTOIRE TEXTUELLE */
new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType!==1)return;const t=(n.textContent||'').toLowerCase(),c=(n.className||'').toLowerCase();if(t.includes('bravo')||t.includes('félicitations')||t.includes('gagné')||c.includes('victory')||c.includes('win'))onVictory();}))).observe(document.body,{childList:true,subtree:true});

/* 13. CSS */
const st=document.createElement('style');
st.textContent=`
@keyframes clisFlash    {0%{opacity:1}100%{opacity:0}}
@keyframes clisPoints   {0%{opacity:1;transform:translateY(0) scale(1)}60%{opacity:1;transform:translateY(-30px) scale(1.2)}100%{opacity:0;transform:translateY(-60px) scale(.8)}}
@keyframes clisFloat    {0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-8px) rotate(2deg)}}
@keyframes clisToast    {0%{opacity:0;transform:translateY(-20px) scale(.8)}100%{opacity:1;transform:translateY(0) scale(1)}}
@keyframes clisToastOut {0%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(.7) translateY(-10px)}}
.correct  {animation-name:bounceIn  !important;animation-duration:.5s !important;animation-fill-mode:both !important}
.incorrect{animation-name:headShake !important;animation-duration:.6s !important;animation-fill-mode:both !important}
#clis-mascotte{transition:font-size .2s ease}
`;
document.head.appendChild(st);

/* 14. INIT */
function init(){
  ensureMascotte();
  document.addEventListener('click',()=>{try{getCtx();}catch(e){}},{once:true});
  if(typeof Granim!=='undefined')initGranim();
  setTimeout(()=>{setM('idle');const r=_m.getBoundingClientRect();spawnConfetti(r.left+25,r.top+25,15);},800);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();

/* 15. API */
window.ClisArcade={correct:onCorrect,wrong:onWrong,victory:onVictory,confetti:spawnConfetti,explosion:spawnExplosion,toast:toast,sound:S,granim:setGr,score:()=>_score,combo:()=>_combo,mascotte:setM,flash:flash};

})();
