// Paint the distant dust once per resize. Animate only the nearby stars.
const sky=document.querySelector('#sky'),dust=document.querySelector('#dust');
const field=sky.getContext('2d'),ctx=dust.getContext('2d');
const tau=Math.PI*2;
let w,h,stars=[],trail=[],x=0,y=0,rx=0,ry=0,seed;
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const gauss=()=>Math.sqrt(-2*Math.log(1-rand()))*Math.sin(tau*rand());
const gold='#ffda92',white='#fff7ea';
function burst(c,x,y,r,fill,a){
 c.globalAlpha=a;c.fillStyle=fill;c.beginPath();c.moveTo(x,y-r);
 for(const [i,j] of [[.13,-.13],[.74,0],[.13,.13],[0,1],[-.13,.13],[-.74,0],[-.13,-.13]])c.lineTo(x+i*r,y+j*r);
 c.fill();
}
function fog(c,x,y,r,col){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
export function resize(){
 const rect=sky.getBoundingClientRect();w=rect.width;h=rect.height;
 const scale=Math.min(devicePixelRatio,2);
 for(const c of [ctx,field]){
 c.canvas.width=Math.round(w*scale);c.canvas.height=Math.round(h*scale);c.setTransform(scale,0,0,scale,0,0)
 }
 seed=733;stars=[];trail=[];
 const cx=w*.5,cy=h*(h<=550?.34:.37),s=Math.min(h*.71,w*.94);
 field.globalAlpha=1;
 fog(field,cx,cy,s*.74,'#97612730');
 // Windblown arcs of granular gold on either side of the title.
 for(const side of [-1,1]){
 for(let j=0;j<12;j++){
 const lift=rand()*.12,phase=rand()*.34;
 for(let i=0;i<Math.min(1600,w*.95);i++){
 const u=rand(),xx=cx+side*w*.58*u;
 const center=(side===1?.69:.80)-(side===1?.51:.37)*u+.071*Math.sin(6*u+phase)+lift;
 const yy=h*(center+gauss()*(j<4?.011:.068));
 const b=rand();
 field.fillStyle=b>.85?white:gold;
 field.globalAlpha=(.035+.54*b**6)*Math.min(1,u*2.7);
 field.fillRect(xx,yy,b+.18,b+.18)
 }}}
 for(let i=0;i<w*h/385;i++){
 const a=rand(),r=.25+1.4*a**5;
 field.globalAlpha=rand()*.72+.11;field.fillStyle=rand()>.7?gold:white;
 field.fillRect(rand()*w,rand()*h,r,r)}
 for(let i=0;i<Math.min(250,w*h/3300);i++){
 stars.push({x:rand()*w,y:rand()*h,r:.6+rand()**4*6.9,z:rand(),j:i})
 }
 // The title card's concentric astrolabe.
 field.save();field.translate(cx,cy);field.strokeStyle=gold;field.lineWidth=.75;
 for(const [r,a,dashes] of [[.377,.27,[]],[.393,.58,[.8,5]],[.301,.22,[]]]){
 field.globalAlpha=a;field.setLineDash(dashes);field.beginPath();field.arc(0,0,s*r,0,tau);field.stroke()
 }
 field.setLineDash([]);
 for(const side of [-1,1]){
 field.globalAlpha=.38;field.beginPath();field.ellipse(0,0,s*.653,s*.149,.23*side,0,tau);field.stroke();
 for(let j=0;j<3;j++){
 const xx=side*(.49+j*.069)*s,yy=(.095+j*.01)*s*(j%2?-1:1);
 burst(field,xx,yy,s*(j===0?.021:.009),gold,.92);
 }
 }
 field.globalAlpha=.52;field.beginPath();field.moveTo(0,-s*.46);field.lineTo(0,-s*.171);field.stroke();
 burst(field,0,-.377*s,s*.041,gold,1);
 burst(field,0,-.301*s,s*.013,white,.95);
 for(const side of [-1,1])burst(field,side*s*.377,0,s*.015,gold,1);
 field.restore();
}
export function point(e,amount){
 x=e.clientX/w*2-1;y=e.clientY/h*2-1;
 for(let i=0;i<amount;i++){
 const a=Math.random()*tau,v=10+Math.random()*(amount>3?170:42);
 trail.push({x:e.clientX,y:e.clientY,vx:v*Math.cos(a),vy:v*Math.sin(a),r:1+Math.random()*5,born:performance.now()})
 }
 if(trail.length>125)trail.splice(0,trail.length-125)
}
export function skyFrame(now,cover,reduced){
 rx+=(x-rx)*.1;ry+=(y-ry)*.1;
 const t=now/1000;ctx.clearRect(0,0,w,h);
 for(const p of stars){
 const a=.61+.39*Math.sin(p.j+t*(.61+p.z*1.75)),xx=p.x+rx*p.z*10,yy=p.y+ry*p.z*10+Math.sin(p.j+t*.6)*3;
 if(p.r>5){ctx.globalAlpha=a;fog(ctx,xx,yy,p.r*3.2,'#e6b8734d')}
 burst(ctx,xx,yy,p.r*(.6+a*.6),p.j%3?gold:white,a)
 }
 if(!reduced){
 trail=trail.filter(p=>now-p.born<940);
 for(const p of trail){const q=(now-p.born)/940;
 burst(ctx,p.x+p.vx*q,p.y+p.vy*q-27*q*q,p.r*(1-q),gold,1-q)}
 }
 return [rx,ry]
}
