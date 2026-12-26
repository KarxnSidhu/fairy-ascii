import {draw} from './film.js';
import {resize,point,skyFrame} from './sky.js';
const $=id=>document.getElementById(id);
const stage=$('stage'),audio=$('piano'),start=$('start'),transport=$('transport'),seek=$('seek');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let cover=true,last=-1000,dirty=true,hideTimer,started=false;
function frame(now){
 requestAnimationFrame(frame);
 if(document.hidden||(!dirty&&now-last<31))return;
 if(!dirty&&motion.matches&&(cover||audio.paused))return;
 last=now;
 const [x,y]=skyFrame(motion.matches?0:now,cover,motion.matches);
 if(dirty||(!cover&&!audio.paused)||(cover&&!motion.matches)){
 draw(cover?(motion.matches?0:now*.001):audio.currentTime,cover,x,y);
 dirty=false
 }
 if(!cover)progress()
}
function progress(){
 const t=audio.currentTime;
 seek.value=t;seek.style.setProperty('--pos',100*t/seek.max+'%');
 $('now').textContent='0:'+String(Math.floor(t)).padStart(2,'0');
 seek.setAttribute('aria-valuetext',Math.floor(t)+' seconds of 35');
}
function wake(){
 stage.classList.remove('away');clearTimeout(hideTimer);
 if(!cover&&!audio.paused)hideTimer=setTimeout(()=>{
 if(!document.activeElement?.matches(':focus-visible')&&!seek.matches(':active')){
 document.activeElement?.blur();stage.classList.add('away')
 }
 },2400)
}
function setCover(next){
 cover=next;dirty=true;stage.classList.toggle('film',!cover);
 $('cover').hidden=!cover;transport.hidden=cover;
 $('action').textContent=started?'Replay film':'Play film';
 $('art').setAttribute('aria-label',cover?'A silkmoth made from silver and gold characters':'A falling star, silkmoth, lotus and winged fairy animating in time with the piano');
 wake()
}
function play(){
 $('status').textContent='';
 if(cover){audio.currentTime=0;setCover(false)}
 const playing=audio.play();
 playing?.catch(err=>{
 if(err.name==='AbortError')return;
 setCover(true);$('status').textContent='Audio unavailable. Tap play to retry.';audio.load()
 })
}
function toggle(){if(audio.paused||cover)play();else audio.pause()}
function update(){
 const playing=!audio.paused;
 stage.classList.toggle('playing',playing);
 $('toggle').setAttribute('aria-label',playing?'Pause':'Resume');
 $('toggle').querySelector('path').setAttribute('d',playing?'M5 4v12M15 4v12':'M5 3L16 10L5 17Z');
 dirty=true;wake()
}
function mute(){
 audio.muted=!audio.muted;
 $('sound').classList.toggle('muted',audio.muted);
 $('soundText').textContent=audio.muted?'Sound off':'Sound on';
 $('sound').setAttribute('aria-label',audio.muted?'Enable sound':'Mute sound');wake()
}
async function fullscreen(){
 if(stage.classList.contains('focus-mode')){
 stage.classList.remove('focus-mode');refreshExpand();return
 }
 try{if(document.fullscreenElement)await document.exitFullscreen();else await stage.requestFullscreen()}
 catch{
 stage.classList.add('focus-mode');refreshExpand();
 $('status').textContent='Fullscreen unavailable. Focus mode on.';
 setTimeout(()=>$('status').textContent='',2100)
 }
}
if(!document.fullscreenEnabled){$('expand').setAttribute('aria-label','Enter focus mode');$('expand').title='Focus mode'}
document.addEventListener('fullscreenchange',refreshExpand);
function refreshExpand(){
 const focus=stage.classList.contains('focus-mode');
 const full=!!document.fullscreenElement||focus;
 $('expand').title=(full?'Exit ':'Enter ')+(focus||!document.fullscreenEnabled?'focus mode':'fullscreen');
 $('expand').setAttribute('aria-label',$('expand').title);
 $('expand').querySelector('path').setAttribute('d',full?'M9 4v5H4m11-5v5h5M9 20v-5H4m11 5v-5h5':'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5');
 wake()
}
audio.addEventListener('loadedmetadata',()=>{if(isFinite(audio.duration))seek.max=audio.duration});
audio.addEventListener('play',update);audio.addEventListener('pause',update);
audio.addEventListener('ended',()=>{started=true;setCover(true)});
audio.addEventListener('seeked',()=>{dirty=true});
seek.addEventListener('input',()=>{audio.currentTime=+seek.value;dirty=true;progress();wake()});
$('start').onclick=play;$('toggle').onclick=toggle;$('restart').onclick=()=>{audio.currentTime=0;play()};
$('sound').onclick=mute;$('expand').onclick=fullscreen;
stage.addEventListener('click',e=>{
 if(e.target.closest('button,header,#transport'))return;
 if(cover){play();return}
 if(e.pointerType==='touch'&&stage.classList.contains('away'))wake();else toggle()
});
stage.addEventListener('pointermove',e=>{if(!motion.matches)point(e,2);if(e.pointerType!=='touch')wake()});
stage.addEventListener('pointerdown',e=>{if(!motion.matches)point(e,24)});
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 wake();
 if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();toggle()}
 if(e.code==='KeyM')mute();
 if(e.code==='KeyF'&&!$('expand').hidden)fullscreen();
 if(e.code==='Escape'&&stage.classList.contains('focus-mode')){fullscreen();return}
 if(e.code==='Escape'&&!cover&&!document.fullscreenElement){audio.pause();setCover(true)}
 if(!cover&&e.target!==seek&&['ArrowLeft','ArrowRight'].includes(e.code)){
 audio.currentTime=Math.max(0,Math.min(+seek.max,audio.currentTime+(e.code==='ArrowRight'?3:-3)));dirty=true}
});
window.addEventListener('resize',()=>{resize();dirty=true});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!audio.paused)audio.pause();dirty=true});
motion.addEventListener('change',()=>{dirty=true});
resize();requestAnimationFrame(frame);
