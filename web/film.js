// Fairy • clock-driven scene geometry and character compositor
const {sin,cos,min,max,exp,pow,abs,sqrt,PI:pi}=Math,tau=2*pi;
const sat=x=>min(1,max(0,x)),frac=x=>x-Math.floor(x),mix=(a,b,u)=>a+(b-a)*u;
function sm(a,b,x){const z=sat((x-a)/(b-a));return z*z*(3-2*z)}
const ramp=(a,b)=>sm(a,b,timeS);
function rng(x){
 x^=x>>>16;x=Math.imul(x,0x7feb352d);x^=x>>>15;x=Math.imul(x,0x846ca68b);x^=x>>>16;
 return (x>>>0)/4294967296
}
let timeS=0,beat=0,cover=false;
const board=document.createElement('canvas'),c=board.getContext('2d',{willReadFrequently:true});
const output=document.querySelector('#art'),screen=output.getContext('2d',{alpha:false});
let W,H,S=2,dx,dy,image,buf,seed;
function prepare(isCover){
 if(buf&&isCover===cover)return;
 cover=isCover; W=cover?172:252; H=cover?122:240;
 dx=cover?6:6;dy=cover?8:8;
 board.width=W*S;board.height=H*S;
 c.setTransform(S/dx,0,0,S/dy,W*S/2,H*S/2);c.lineCap='round';
 output.width=W*6;output.height=H*8;
 image=screen.createImageData(output.width,output.height);
 buf=new Uint32Array(image.data.buffer);
 seed=Float32Array.from({length:W*H},(_,i)=>rng(i+246));
}
function push(x=0,y=0,s=1,r=0,sy=0){c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(s,sy||s)}
function pop(){c.restore()}
const M=(x,y)=>c.moveTo(x,y), L=(x,y)=>c.lineTo(x,y), B=(...p)=>c.bezierCurveTo(...p);
const closeP=()=>c.closePath();
const colors=Array.from({length:64*16},(_,i)=>'rgb('+((i>>4)*4)+' '+Math.round((i>>4)*4*(i%16)/15)+' 0)');
function ink(v,g){return colors[((sat(v)*63+.5|0)<<4)+(sat(g)*15+.5|0)]}
function stroke(w,v=1,g=0,a=1){c.strokeStyle=ink(v,g);c.globalAlpha=sat(a);c.lineWidth=w;c.stroke();c.beginPath()}
function fill(v=1,g=0,a=1){c.fillStyle=ink(v,g);c.globalAlpha=sat(a);c.fill();c.beginPath()}
function rim(v,w,b=1,g=0,base=0){c.fillStyle=ink(v,base);c.globalAlpha=1;c.fill();stroke(w,b,g)}
function line(x,y,u,v,w,b=1,g=0,a=1){M(x,y);L(u,v);stroke(w,b,g,a)}
function circle(x,y,r){c.beginPath();c.arc(x,y,max(0,r),0,tau)}
function dot(x,y,r,v=1,g=0,a=1){circle(x,y,r);fill(v,g,a)}
function ring(x,y,r,w,v=1,g=0,a=1){circle(x,y,r);stroke(w,v,g,a)}
function star(x,y,r,v=1,g=1,angle=0){
 if(r<4){dot(x,y,max(1,r),v,g);return}
 push(x,y,1,angle);
 M(0,-r);for(let j=0;j<4;j++){B(0,-r*.105,r*.11,0,r*(j%2?1:.69),0);c.rotate(pi/2)}
 fill(v,g);pop()
}
function glow(x,y,r,v,g=1){
 c.globalCompositeOperation='lighter';
 for(let j=1;j<=8;j++)dot(x,y,r*j/8,v*(9-j)/36,g);
 c.globalCompositeOperation='source-over';
}
function flare(x,y,s,a=1){
 glow(x,y,s*1.6,.46*a);star(x,y,s,a);star(x,y,s*.38,a*.9,1,.785);
 line(x-s*1.6,y,x+s*1.6,y,2,a,1);dot(x,y,s*.075,1,.25)
}
function title(str,family,y,size,track,v,italic=false){
 c.save();c.textAlign='center';c.font=italic?'italic '+size+'px Fairy,serif':size+'px sans-serif';
 c.letterSpacing=track+'px';c.fillStyle=ink(v,.44);c.globalAlpha=1;c.fillText(str,0,y);c.restore()
}
function clear(){
 c.globalAlpha=1;c.fillStyle='#000';c.fillRect(-900,-1100,1800,2200);c.beginPath();
}
function water(y,t,strength){
 const w=W*S,h=H*S,row=Math.floor((y+960)*S/8);
 if(row>=h||row<=0)return;
 const data=c.getImageData(0,0,w,h),px=data.data;
 for(let j=row;j<h;j++){
 const d=(j-row)*8/S,s=sin(.084*d-3.7*t)+.5*sin(.32*d-5*t)+.42*sin(d*.168+t)+.4*sin(d*.5-6*t);
 const f=(.58+.18*sin(.23*d-4*t))*(1-sm(260,1000,d))*strength;
 const k=max(0,min(row-1,row-1-Math.trunc(d*.47+s*min(9,.14*d))));
 const shift=Math.trunc((s+rng(Math.trunc(d/6)+32)*.6)*(1+sqrt(d)*.68));
 for(let i=0;i<w;i++){
 const src=(k*w+min(w-1,max(0,i+shift)))*4,dest=(j*w+i)*4;
 px[dest]=px[src]*f;px[dest+1]=px[src+1]*f;
 }}
 c.putImageData(data,0,0,0,row,w,h-row);
 line(-756,y,756,y,2,.52,0);
 for(let i=1;i<235;i++){
 let d=frac(rng(i)+t*.062),x=(rng(i*3)-.5)*1500+sin(i+t)*12,b=.5+.45*cos(t*3+i);
 line(x,y+d*d*1040,x+(6+75*d)*b,y+d*d*1040,1+d*4,b*strength*.6,i%5==0)}
}
const cues=[[0.15, 0.1174], [1.03, 0.1115], [1.9, 0.085], [2.72, 0.0861], [3.18, 0.0324], [3.5, 0.0328], [3.78, 0.0586], [4.11, 0.0344], [4.4, 0.0304], [4.73, 0.0622], [5.05, 0.0436], [5.35, 0.0496], [5.67, 0.0446], [5.97, 0.0469], [6.27, 0.0478], [6.63, 0.0603], [7.56, 0.0381], [7.89, 0.0315], [8.48, 0.0656], [8.81, 0.0511], [9.1, 0.0566], [9.4, 0.0623], [9.73, 0.0516], [10.04, 0.0595], [10.36, 0.0657], [11.13, 0.0348], [11.29, 0.0515], [11.59, 0.0432], [11.91, 0.0668], [12.21, 0.0658], [12.96, 0.0317], [13.11, 0.0624], [13.42, 0.0602], [13.71, 0.0498], [14.0, 0.0771], [14.34, 0.0372], [14.49, 0.0464], [14.93, 0.0611], [15.38, 0.0386], [15.55, 0.0478], [15.67, 0.0455], [15.82, 0.0689], [16.76, 0.0443], [17.07, 0.0604], [17.36, 0.0612], [17.69, 0.0607], [17.98, 0.0622], [18.29, 0.0823], [18.66, 0.0743], [19.31, 0.0324], [19.58, 0.0523], [20.48, 0.0442], [20.77, 0.0412], [21.1, 0.0342], [21.37, 0.0465], [21.67, 0.0478], [21.97, 0.0378], [22.27, 0.0817], [23.17, 0.0588], [23.49, 0.0326], [24.07, 0.0766], [24.38, 0.0378], [24.69, 0.0424], [24.98, 0.0631], [25.3, 0.0365], [25.59, 0.0359], [25.9, 0.0736], [26.83, 0.0499], [27.13, 0.0472], [27.43, 0.0424], [27.75, 0.0634], [28.09, 0.0334], [28.51, 0.0295], [28.65, 0.052], [28.95, 0.0528], [29.26, 0.0371], [29.57, 0.079], [29.89, 0.0302], [30.05, 0.036], [30.33, 0.037], [30.49, 0.0507], [30.94, 0.0407], [31.1, 0.0403], [31.23, 0.0432], [31.42, 0.08], [32.11, 0.0373], [32.43, 0.0355], [32.77, 0.042], [33.15, 0.0454], [33.65, 0.0566]];
const atlas=[[0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 4, 0], [0, 0, 0, 0, 0, 4, 8], [0, 4, 0, 0, 0, 4, 0], [4, 4, 0, 0, 0, 0, 0], [0, 0, 0, 14, 0, 0, 0], [1, 1, 2, 4, 8, 16, 16], [16, 16, 8, 4, 2, 1, 1], [0, 4, 4, 31, 4, 4, 0], [0, 17, 10, 4, 10, 17, 0], [0, 4, 14, 21, 14, 4, 0], [4, 4, 4, 4, 4, 4, 4], [0, 0, 14, 17, 17, 17, 14], [0, 14, 17, 21, 17, 14, 0], [17, 10, 4, 31, 4, 10, 17], [10, 10, 31, 10, 31, 10, 10], [17, 27, 21, 21, 17, 17, 17], [14, 17, 23, 21, 23, 16, 15], [17, 21, 31, 21, 31, 21, 17], [14, 27, 31, 21, 31, 27, 14]];
function heaven(t,speed,amount){
 for(let i=1;i<=640;i++){
 let z=rng(8181+i),x=(rng(i*91)-.5)*1512,y=(frac(rng(i*29)+speed*(.04+.18*z))-.5)*2080;
 let v=(.46+.38*cos(t*(1+z*3)+i)+.15*beat)*amount;
 if(i%29==1)star(x,y,8+21*z*(.6+.4*cos(i+t*3)),v,i%3==0);
 else dot(x,y,1+3*z,v*.78,i%7==0);
 }
}
function halo(x,y,r,phase,bright){
 push(x,y,1,phase);
 ring(0,0,r,2.3,.62*bright,1);
 ring(0,0,r*.92,1.6,.48*bright,1);
 for(let i=0;i<120;i++){
 let a=i*tau/120;let l=i%5?5:17;
 line((r-l)*cos(a),(r-l)*sin(a),r*cos(a),r*sin(a),i%5?2:3,.72*bright,1);
 if(i%15==0) star(r*cos(a),r*sin(a),26+(i%30==0?15:0),bright,1,a);
 }
 pop();
}
function moon(x,y,r,cres,alpha,rot){
 push(x,y,r/300.,rot);
 glow(0,0,440,.17*alpha,0);
 // phase mask runs between full and crescent
 circle(0,0,300);c.save();c.clip();c.beginPath();
 dot(0,0,300,.77*alpha,.06);
 for(let i=1;i<=460;i++){
 let x=rng(i*8)*600-300,y=rng(i*9)*600-300;
 dot(x,y,2+39*pow(rng(i*7),3),alpha*(.13+.8*rng(i*72)),0,.34);
 }
 for(let i=0;i<45;i++){let j=i*7;ring(0,0,300-j,2.5,.95*alpha,.35,.38);}
 dot(640-553*cres,-68,292,0);
 c.restore();
 ring(0,0,300,4.5,alpha,.28);
 pop();
}
function ripple(y,age,size=1){
 if(age<0||age>3.7)return;
 let r=size*(24+280*age);
 push(0,y,1,0,.17);
 ring(0,0,r,10,(1-sm(.1,3.7,age)),1);
 ring(0,0,r*.83,6,.73*(1-sm(.2,2.8,age)),.1);pop();
}
function wing(t,v){
 // Silkmoth hindwing, swallowtail streamers and inlaid eye spot
 M(0,0);B(102,-68,340,-123,343,30);B(350,105,268,120,285,215);
 B(290,269,338,342,296,357);B(267,356,278,263,224,227);
 B(175,249,138,214,111,192);B(83,195,44,156,0,0);closeP();
 rim(.09,6,.98,.38);
 for(let j=0;j<9;j++){
 let u=j/8.,x=85+u*199,y=159+56*sin(u*3.1)-u*u*65;
 M(8,2);B(68,46,x*.85,y*.6,x,y);B(x+7,y-28,x*.76,33,8,2);
 rim(.14+.20*pow(sin(j+t*2),2),2,.7,0);
 }
 M(201,140);B(300,184,268,310,297,344);stroke(7,.86,.8);
 M(167,153);B(270,169,232,306,263+28*sin(t*4),389);stroke(3,.72,1);
 push(229,87,1,-.71,.70);
 dot(0,0,68,.05);ring(0,0,60,5,1,.62);ring(0,0,48,3,.8);star(0,0,47,.95,1);pop();
 for(let j=0;j<7;j++)dot(101+25*j,170+37*sin(j*.69),5+j%3,.96,1);
 // forewing
 M(2,6);B(44,-125,111,-297,430,-366);B(451,-368,429,-312,427,-263);
 B(449,-233,408,-185,401,-161);B(412,-116,376,-90,363,-69);
 B(354,-29,313,-1,262,-6);B(187,28,67,37,2,6);closeP();
 rim(.077,7,1,.16);
 for(let j=0;j<11;j++){
 let u=j*.1,x=415-208*pow(u,4)-50*u,y=-331+334*u;
 let a=-149+u*208;
 M(10,0);B(62,a,x-126,y+14,x-26,y);
 B(x-112,y+42,80,a+31,10,0);
 rim(.22+.30*pow(cos(j*.48-t*1.8),4)+.14*v,2.8,.90,.12);
 dot(x-11,y+2,5+(j%3)*1.9,1,j%2);}
 M(10,0);B(94,-199,206,-225,328,-273);B(214,-121,167,-111,10,0);
 rim(.17,5,.94,.22);
 M(25,-12);B(126,-142,178,-165,272,-231);stroke(7,.82,.2);
 for(let j=0;j<29;j++){
 let u=j/29.;dot(34+u*320,-73-238*pow(u,.48),2+rng(j)*4,1,.88);}
 for(let i=1;i<=40;i++){
 let u=rng(i*84),x=48+u*296,y=-u*(250*rng(i*92)+7);
 dot(x,y,1+4*rng(i*5),.62+.37*sin(t*4+i),1);}
}
function wings(t,aperture,tilt){
 for(const s of [-1,1]){
 let a=aperture+.045*s*sin(t*3);
 push(0,0,s*max(.035,a),s*tilt,.88+.12*a);wing(t,beat);pop();}
}
function moth(x,y,size,angle,t,open){
 push(x,y,size,angle);
 wings(t,open,.065*sin(t*6));
 for(const s of [-1,1]){
 M(0,-46);B(35*s,-139,85*s,-141,73*s,-191);stroke(5,1,.6);
 star(73*s,-191,18);}
 push(0,0,.21,0,1);dot(0,0,90,.03);dot(0,0,66,.92,.5);pop();
 dot(0,-52,17,1,.75);star(0,0,46,1,.25);
 pop();
}
function flecks(x,y,t,spread,alpha,count){
 for(let j=1;j<=count;j++){
 let a=frac(rng(j)+t*(.28+.43*rng(j+27))),u=(rng(j*7)-.5);
 let xx=x+u*spread*pow(a,.68)+sin(t*3+8*a+j)*23,yy=y-640*a+89*sin(j);
 let v=alpha*sin(a*pi)*(.7+.3*sin(j+6*t));
 if(j%13==0)star(xx,yy,13+10*beat,v);else dot(xx,yy,1.6+3*rng(55+j),v,j%3!=0);
 }
}
function petal(t,size,width,angle,light){
 push(0,0,size,angle);
 M(0,0);B(-width,-79,-width,-214,0,-357);
 B(width,-214,width,-79,0,0);closeP();rim(.055,5.3,.94,.35);
 for(let j=-8;j<=8;j++){
 let a=width*j/9.;
 M(0,-5);B(a,-83,a,-211,0,-354);
 stroke(j%3==0?4:2,.31+.34*pow(sin(j*.4-t*2),2)+light*.29,j==0?.75:0);
 }
 for(let j=1;j<52;j++){
 let u=rng(9*j);
 dot((rng(7*j)-.5)*width*1.29*sin(pi*u),-u*335,2.5,.32+.5*light,.35);}
 star(0,-350,19+20*light,.93,1);pop();
}
function bloom(t,x,y,size,open){
 push(x,y,size,.028*sin(2*t));
 for(const s of [1,-1]){
 for(let j=0;j<13;j++){
 let u=j/13.,z=sin(t*1.5+j)*.04;
 push(0,0,1,s*(.1+open*(1.7+u*.51)+z));
 M(0,0);B(15,-138,129,-206,30,-433+u*90);stroke(2.8,.53,.4);
 dot(30,-433+u*90,5,.99,.9);pop();}
 }
 for(let j=0;j<3;j++){
 let o=sat(open*(1+j*.28));
 for(const s of [-1,1])
 for(let i=2;i>=0;i--){
 let p=.084*sin(t*1.7+j*4+i);
 petal(t+i,1.22-j*.15-(i==2?.08:0),125-j*6,
 s*(.13+i*.055+o*(i*.57+j*.226+p)),beat);
 }}
 for(let i=0;i<26;i++){
 let z=sin(i*53.),a=t+i;let len=(69+rng(i+6)*86)*open;
 M(0,0);B(z*7,-44,z*138*open,-len*.74,z*146*open,-len);
 stroke(3.8,.99,1);dot(z*146*open,-len,4+3*sin(a)*sin(a),1,.88);}
 petal(t,.54,145,0,.6);pop();
}
function figure(t,open,arms,wind){
 // Hair streams behind the shoulders
 for(const s of [-1,1])for(let j=0;j<13;j++){
 let f=j/12.,q=s*(52+94*f),z=wind*sin(3*t+j*.11);
 M(s*21,-100);B(s*68,-58,s*21,-33,q,-8+f*64);
 B(q+s*33,27+f*61,q+s*13+z,63+f*89,q+s*49+z,48+f*109);
 stroke(8,.025);
 M(s*21,-100);B(s*68,-58,s*21,-33,q,-8+f*64);
 B(q+s*33,27+f*61,q+s*13+z,63+f*89,q+s*49+z,48+f*109);
 stroke(2+(j%3),j%4?.24:.86,j%5==0);
 }
 // Floating, tapered feet
 for(const s of [-1,1]){
 push(0,128,1,s*.11+.075*sin(t*1.7+s));
 M(s*23,39);B(14*s,156,-3,152,8*s,219);L(18*s,252);L(5*s,264);
 B(-9*s,227,-5*s,186,-12*s,164);L(-18*s,53);closeP();rim(.035,4,.87,.2);pop();}
 // Fabric ribbons, animated continuously along their length
 for(const s of [-1,1])for(let j=0;j<8;j++){
 let q=j/7.;
 for(let k=0;k<=46;k++){
 let u=k/46.,x=s*(19+u*(97+220*q)+u*(36+57*q)*sin(6*u-t*2.1+q));
 let y=44+u*(389-118*q)+u*58*cos(7*u-t*2.5+q*3);
 if(k) L(x,y);else M(x,y);}
 stroke(j%3?2.7:5,j%3?.48:.92,j%3==0);
 }
 // Gown
 M(-22,44);B(-29,113,-112,190,-148,214);
 B(-80,212,-106,275,-63,256);L(-44,306);L(-21,276);L(3,334);
 L(39,277);L(66,289);L(79,251);B(127,266,81,218,154,228);
 B(94,171,40,118,23,44);closeP();rim(.014,5,1,.24);
 for(let j=-9;j<=9;j++){
 let x=j*14.,y=301-8*abs(j)+13*sin(j+t*2.6);
 M(j*1.5,45);B(j*4,124,x+22*sin(j*.06+t*2),y-95,x,y);
 stroke(j%3?3:4,j%3?.27:.75,j%3==0);}
 // Shoulders, bodice, head and outstretched hands
 for(const s of [-1,1]){
 let u=s*(162+37*arms),v=126-238*arms+17*sin(t*2+s*.37);
 let e=s*(105+6*arms),f=64-90*arms;
 M(33*s,-9);L(e,f);L(u,v);stroke(46,.0);
 M(36*s,-26);B(s*62,-21,78*s,f-31,e,f-13);
 B(e+s*23,f-5,u-s*25,v-4,u,v-8);L(u+s*25,v-15);L(u+s*12,v);
 L(u+s*34,v+3);L(u,v+7);B(u-s*25,v+8,e+14*s,f+18,e,f+8);
 B(s*77,f,s*53,12,s*25,6);closeP();rim(.91,5,1,.52,.8);
 dot(u,v,7,1,.95);glow(u+42*s,v-23,59,.39,1);star(u+42*s,v-23,35+16*beat,1,.94);
 }
 M(-10,-70);B(-7,-19,-45,-37,-46,-18);B(-50,7,-16,22,-25,60);
 L(0,86);L(25,60);B(16,22,50,7,46,-18);B(45,-37,7,-19,10,-70);closeP();
 rim(.01,7,.99,.88);
 M(-33,6);L(0,51);L(33,6);stroke(5,.97,.75);
 star(0,51,31,1,1);
 push(0,-85,1,.14*sin(t*1.6));
 M(0,-43);B(-52,-43,-47,21,-13,38);L(10,40);B(47,24,51,-42,0,-43);closeP();rim(.018,5,1,.23);
 for(let i=0;i<7;i++){M(i*7-22,-38);B(-51+i*9,-9,i*7-45,10,i*9-32,56);stroke(3,.29,.3);}
 M(-44,-27);L(-56,-65);L(-22,-46);L(0,-92);L(22,-46);L(56,-65);L(44,-27);
 L(0,-14);closeP();rim(.05,5,.99,1);
 star(0,-83,25,1,1);pop();
}
function fairy(t,x,y,size,open,arms){
 push(x,y,size,.028*sin(t*1.71));
 wings(t,open,.13*sin(t*3.8));
 push(0,-12,1.12);figure(t,open,arms,38);pop();
 pop();
}
function tunnel(t,u,v){
 for(let i=1;i<=590;i++){
 let a=i*2.4+u*1.35,r=frac(rng(21*i)+u*(.57+1.28*rng(i+819)));
 let z=pow(r,3)*1160,l=z*(.08+.26*rng(i+12))*(.24+v*.76);
 let x=cos(a),y=sin(a),b=v*(.21+.78*pow(r,.52));
 line(x*z,y*z,(z+l)*x,(z+l)*y,1+4*r,b,i%3!=1);
 if(i%19==0)star(x*z,y*z,19*r,b,1,a);
 }
}
function explosion(age,x,y,force){
 if(age<0||age>1.9)return;
 let z=1-exp(-age*2.3),a=sm(1.9,.05,age);
 for(let i=1;i<=225;i++){
 let k=rng(i*76)*tau,r=(135+rng(i)*940)*z*force;
 let xx=x+r*cos(k),yy=y+r*sin(k)+age*age*76;
 if(i%11==0)star(xx,yy,27*a,a);else line(xx,yy,xx-r*.15*a*cos(k),yy-r*.15*a*sin(k),1+4*rng(i*9),a,i%3!=0);
 }
 ring(x,y,4+z*780*force,4,a*.7,1);glow(x,y,330*force,.65*a*a);
}
function shot(t){
 timeS=t;beat=0;
 for(const [at,flux] of cues)if(t>=at&&t<at+1)beat=max(beat,min(1.,flux*15)*exp(-6*(t-at)));
 clear();
 heaven(t,t*.12+1.7*ramp(15.82,18.66)+.4*ramp(24,26),1);
 if(t<8.48){
 let u=ramp(2.72,5.2),z=ramp(6.35,8.68),a=ramp(.06,2.72),h=268+u*139;
 let cy=-243-304*u;
 halo(0,cy,383-u*143,t*.10,.91-.47*u);
 moon(0,cy,303-u*128,.96,.91,-.43-t*.063);
 // A falling star hangs in the crescent, then kisses the lake
 if(t<3.6){
 let y=mix(-323.,273.,a*a);
 if(y>-201 && y<135){
 let occlude=sm(-201,-94,y)*sm(135,25,y);
 for(let j=1;j<=12;j++)dot(0,y,j*10,.0,0,.24*occlude);
 dot(0,y,37,.0,0,.5*occlude);
 }
 for(let j=1;j<=53;j++){let f=j/53.;dot(39*sin(f*6+t)*f*2,y-f*(129+397*a),4*(1-f)+1,(1-f)*.8,1);}
 flare(0,y,94+beat*69);}
 flecks(0,h,t,720,.62,142);
 if(t>2.72){
 let k=ramp(2.72,4.74);
 let size=.055+.89*k+.08*sin(t*2)+.04*beat+3.2*pow(z,4);
 let x=sin((t-2.72)*2.7)*87*(1-z);
 let y=h-36-420*k+45*k*sin(t*3.7);
 moth(x,y,max(.035,size),.18*sin(t*3.1)-z*.49,t,.29+.70*pow(.5+.5*cos(t*6.7),.68));
 flecks(x,y+391,t,780,k,115);
 }
 if(t<7.8){water(h,t,.96);for(const at of [.15,1.03,1.90,2.72,3.78,4.73,5.35,6.63])ripple(h+39,t-at);}
 explosion(t-2.72,0,279,.75);
 if(t>7.7)glow(0,0,950,.6*ramp(7.76,8.48));
 }else if(t<15.82){
 let u=ramp(8.48,13.12),w=ramp(13.2,15.98);
 let k=.8+.2*u+2.9*pow(w,4),y=206+100*u+330*pow(w,4);
 halo(0,-96,360+131*u,t*.13,.82);
 halo(0,-96,258+129*u,-t*.18,.5);
 for(let i=0;i<26;i++){
 let a=i*tau/26-t*.29,r=351+127*u;
 star(r*cos(a),-96+r*sin(a),11+19*beat,.8,i%2==0);}
 flecks(0,69,t,1170,1,240);
 bloom(t,0,y,k,.04+.9*u+.034*beat);
 flare(0,y-194*k-220*w,44+beat*65+93*w);
 if(t<15.03){water(y+18,t,.94);for(const [a,f] of cues)if(f>.052)ripple(y+43,t-a);}
 explosion(t-8.48,0,0,.86);
 explosion(t-11.91,0,12,.66);
 }else if(t<18.29){
 let u=(t-15.82)/2.47;
 tunnel(t,u,1);
 halo(0,0,502-374*u,-u*2,.9);
 flare(0,0,85+u*71+beat*55);
 explosion(t-15.82,0,0,.83);
 for(let i=0;i<6;i++){
 let a=t*1.9+i*tau/6,r=804*(1-u)+32;
 moth(r*cos(a),r*sin(a),.08+.13*(1-u),a+1.5,t,.52+.45*cos(t*9+i));}
 }else if(t<31.42){
 let a=ramp(18.29,18.99),b=ramp(19.3,22.15),p=ramp(22.27,24.9),wide=ramp(24.95,26.68),end=ramp(30.28,31.46);
 let y=-71+34*sin(t*2.3)-wide*158+end*41;
 let k=(.49+.56*a+.11*b-.11*p-.48*wide)*(1-.96*end);
 let r=(331+83*b-36*p-96*wide)*(1-.94*end);
 halo(0,y-73,r*1.22,.23*t,.9);
 halo(0,y-73,r*1.43,-.12*t,.56);
 moon(0,y-73,r,.19*wide,.84,.3*t);
 for(let j=0;j<3;j++){
 let q=frac(t*.15+j/3.);
 ring(0,y-73,r*(1+q*.99),3,.43*(1-q),.65);}
 for(let i=1;i<=52;i++){
 let x=(rng(i*4)-.5)*1200,z=frac(rng(i)+t*.16);
 if(abs(x)>300)line(x,1090-2200*z,x,1090-2200*z+80+290*rng(i*7),1.3,.29,.68);}
 if(t>22.001){
 for(let j=0;j<12;j++){
 let a=t*(.49+.12*(j%2))+j*2.4,r=520+185*sin(t+j)-end*565;
 moth(r*cos(a),r*1.45*sin(a)-113,(.11+.07*sin(j+t))*ramp(22,23.9),a+1.25,t,.55+.42*sin(10*t+j));
 }}
 for(const side of [-1,1]){
 push(0,y+85,1,.51*side+.16*sin(t));
 let arc=4.6*t*side;
 for(let j=0;j<94;j++){
 let a=arc-j*.036*side;
 let x=652*k*cos(a),v=195*k*sin(a);
 dot(x,v,2+2*rng(j),.94*(1-j/94.),1);
 if(!j)star(x,v,47,.99,1);
 }
 pop();}
 let o=.13+.86*a-(.23+.22*wide)*pow(.5+.5*cos((t-18.98)*4.77+pi),2);
 fairy(t,0,y,k*(1+.027*beat),o,.11+.82*ramp(18.4,20.6)-.47*wide);
 flecks(0,y+574*k,t,1095,.87,306);
 if(t>=25.06){
 let h=1110-774*wide;
 for(const s of [-1,1]){
 bloom(t,s*448,h,.54,.92);
 bloom(t,s*248,h+29,.31,.97);
 }
 bloom(t,0,h+66,.42,.82);
 if(h+74<960)water(h+74,t,.94);
 for(const [at,f] of cues)if(f>.04)ripple(h+98,t-at);}
 explosion(t-18.29,0,-51,1.22);
 explosion(t-22.27,0,y,.92);
 explosion(t-25.90,0,y,.88);
 if(end>0){tunnel(t,-end*.86,end*.99);glow(0,y,382,.58*end);}
 }else{
 let a=ramp(31.42,32.08);
 explosion(t-31.42,0,-133,1);
 halo(0,-133,256+155*a,.06*t,.61);
 moth(0,-288,.31+.04*a,.02,t,.64+.31*sin(5*t));
 title("Fairy","Cormorant Garamond",73,356,4,a,true);
 star(0,253,29,a);
 line(-294,253,-52,253,3,a*.84,1);
 line(52,253,294,253,3,a*.84,1);
 title("VELTRIX","DejaVu Sans",382,62,24,ramp(31.89,32.51));
 }
 if(t>34.05){c.globalAlpha=ramp(34.05,35.0);c.fillStyle="#000";c.fillRect(-800,-970,1600,1940);}
}

// Bitmap characters are drawn into one reusable RGBA buffer.
function composite(){
 const pixels=c.getImageData(0,0,W*2,H*2).data,stride=W*8,ow=W*6;
 buf.fill(0xff000000);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
 const i=y*stride*2+x*8,a=pixels[i],b=pixels[i+4],d=pixels[i+stride],e=pixels[i+stride+4],total=a+b+d+e;
 if(total<6)continue;
 const v=min(1,(.175*total+.30*max(a,b,d,e))/252),r=seed[y*W+x];
 const g=(pixels[i+1]+pixels[i+5]+pixels[i+stride+1]+pixels[i+stride+5])/total;
 let ix=v<.09?1+(r>.85):v<.19?1+(r*5|0):v<.35?5+(r*5|0):v<.57?8+(r*7|0):v<.79?12+(r*7|0):15+(r*5|0);
 let gain=min(1,.38+v*1.48)*min(1,v*14);
 const warm=cover?.44+.56*g:g*.9;
 const red=min(255,(207+51*v+78*warm)*gain)|0;
 const green=min(255,(221+34*v-34*warm)*gain)|0;
 const blue=min(255,(255-138*warm)*gain)|0;
 const rgb=0xff000000|(blue<<16)|(green<<8)|red;
 const mask=atlas[ix];
 for(let k=0,pos=(y*8)*ow+x*6;k<7;k++,pos+=ow){
 const m=mask[k];if(m&16)buf[pos]=rgb;if(m&8)buf[pos+1]=rgb;if(m&4)buf[pos+2]=rgb;if(m&2)buf[pos+3]=rgb;if(m&1)buf[pos+4]=rgb;
 }
 }
 screen.putImageData(image,0,0)
}
export function draw(t,isCover,rx=0,ry=0){
 prepare(isCover);
 if(isCover){
 clear();beat=.6;
 push(0,7*sin(t*1.3),1,.022*rx,.87);
 for(const side of [-1,1]){
 push(0,0,side*(1.016+.036*sin(1.7*t)+.022*rx*side),side*(.018*sin(t*1.7)-.02+.04*ry),1);
 wing(.55*t,.76);
 for(let i=1;i<210;i++){
 const u=rng(i*23),x=440*u,y=-(310*rng(459*i)+49)*u;
 dot(x,y,2+2*rng(i*45),.64+.32*sin(i+t*2.5),1)}
 pop();
 M(0,-46);B(35*side,-139,85*side,-141,73*side,-191);stroke(5,1,.7);
 star(73*side,-191,19);
 }
 push(0,0,.18,0,1);dot(0,0,132,0);dot(0,5,92,.98,.62);pop();
 dot(0,-70,17,1,.65);flare(0,0,49);
 pop()
 }else shot(t);
 composite()
}
