// Fairy | Veltrix
#include <algorithm>
#include <array>
#include <vector>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstdint>
#include <cstring>
using namespace std;
using D=double;
using C=void*;
extern "C" {
 void cairo_surface_mark_dirty(C);
 C cairo_image_surface_create_for_data(unsigned char*,int,int,int,int);
 C cairo_create(C);
 void cairo_surface_flush(C);
 void cairo_move_to(C,D,D), cairo_line_to(C,D,D),cairo_curve_to(C,D,D,D,D,D,D);
 void cairo_arc(C,D,D,D,D,D),cairo_save(C),cairo_restore(C),cairo_translate(C,D,D),cairo_scale(C,D,D),cairo_rotate(C,D);
 void cairo_set_source_rgba(C,D,D,D,D),cairo_set_line_width(C,D),cairo_set_line_cap(C,int),cairo_set_operator(C,int);
 void cairo_stroke(C),cairo_fill(C),cairo_fill_preserve(C),cairo_paint(C),cairo_close_path(C),cairo_new_path(C),cairo_clip(C);
 void cairo_select_font_face(C,const char*,int,int),cairo_set_font_size(C,D),cairo_text_path(C,const char*),cairo_text_extents(C,const char*,D*);
}
const D pi=M_PI, tau=2*pi;
const int W=180,H=240,S=3,frames=1051;
struct Surface{
 uint32_t pixels[H*S][W*S]={};
 C surface=cairo_image_surface_create_for_data((unsigned char*)pixels,1,W*S,H*S,W*S*4);
 C ctx=cairo_create(surface);
 Surface(){cairo_scale(ctx,S/6.,S/8.);cairo_translate(ctx,540,960);cairo_set_line_cap(ctx,1);}
} scene;
C c=scene.ctx;
D timeS,beat,opacity=1;
vector<pair<D,D>> cues;
D sat(D x){return clamp(x,0.,1.);}
D sm(D a,D b,D x){D z=sat((x-a)/(b-a));return z*z*(3-2*z);}
D ramp(D a,D b){return sm(a,b,timeS);}
D mix(D x,D y,D u){return x+u*(y-x);}
D rng(uint32_t x){x ^= x>>16; x*=0x7feb352d;x^=x>>15;x*=0x846ca68b;x^=x>>16;return D(x)/4294967296.;}
D frac(D x){return x-floor(x);}
void push(D x=0,D y=0,D s=1,D r=0,D sy=0){cairo_save(c);cairo_translate(c,x,y);cairo_rotate(c,r);cairo_scale(c,s,sy==0?s:sy);}
void pop(){cairo_restore(c);}
void col(D v,D g=0,D a=1){cairo_set_source_rgba(c,v,v*g,0,sat(opacity*a));}
void M(D x,D y){cairo_move_to(c,x,y);}
void L(D x,D y){cairo_line_to(c,x,y);}
void B(D x,D y,D u,D v,D j,D k){cairo_curve_to(c,x,y,u,v,j,k);}
void closeP(){cairo_close_path(c);}
void stroke(D w,D v=1,D g=0,D a=1){col(v,g,a);cairo_set_line_width(c,w);cairo_stroke(c);}
void fill(D v=1,D g=0,D a=1){col(v,g,a);cairo_fill(c);}
void rim(D v,D w,D bright=1,D gold=0,D baseGold=0){col(v,baseGold);cairo_fill_preserve(c);stroke(w,bright,gold);}
void line(D x,D y,D u,D v,D w,D b=1,D g=0,D a=1){M(x,y);L(u,v);stroke(w,b,g,a);}
void circle(D x,D y,D r){cairo_new_path(c);cairo_arc(c,x,y,r,0,tau);}
void dot(D x,D y,D r,D v=1,D g=0,D a=1){circle(x,y,r);fill(v,g,a);}
void ring(D x,D y,D r,D w,D v=1,D g=0,D a=1){circle(x,y,r);stroke(w,v,g,a);}
void star(D x,D y,D r,D v=1,D g=1,D angle=0){
 if(r<4){dot(x,y,max(1.,r),v,g);return;}
 push(x,y,1,angle);
 for(int j=0;j<4;j++){D h=j%2?.69:1;
 if(!j){M(0,-r);} B(0,-r*.105*h,r*.11,0,r*(j%2?1:.69),0);cairo_rotate(c,pi/2);}
 fill(v,g);pop();
}
void glow(D x,D y,D r,D v,D g=1){
 cairo_set_operator(c,12);
 for(int j=1;j<=8;j++)dot(x,y,r*j/8.,v*(9-j)/36.,g);
 cairo_set_operator(c,2);
}
void flare(D x,D y,D sz,D a=1){
 glow(x,y,sz*1.6,.46*a);star(x,y,sz,a);star(x,y,sz*.38,a*.9,1,.785);
 line(x-sz*1.6,y,x+sz*1.6,y,2,a,1);dot(x,y,sz*.075,1,.25);
}
void title(const char* str,const char* family,D y,D size,D track,D v,bool italic=false){
 cairo_select_font_face(c,family,italic,0);cairo_set_font_size(c,size);
 D e[6],w=-track;char s[2]={};
 for(int i=0;str[i];i++){s[0]=str[i];cairo_text_extents(c,s,e);w+=e[4]+track;}
 D x=-w*.5;
 for(int i=0;str[i];i++){s[0]=str[i];cairo_text_extents(c,s,e);M(x,y);cairo_text_path(c,s);x+=e[4]+track;}
 fill(v,.44);
}
// Indexed 5x7 bitmap alphabet, ordered from pinprick to dense light.
const char* glyph[]={
 "00000000000000", // space
 "00000000000400", // .
 "00000000000408", // ,
 "00040000000400", // :
 "04040000000000", // '
 "0000000e000000", // -
 "01010204081010", // /
 "10100804020101", // backslash
 "0004041f040400", // +
 "00110a040a1100", // x
 "00040e150e0400", // *
 "04040404040404", // |
 "00000e1111110e", // o
 "000e1115110e00", // @
 "110a041f040a11", // X
 "0a0a1f0a1f0a0a", // #
 "111b1515111111", // M
 "0e11171517100f", // @
 "11151f151f1511", // W
 "0e1b1f151f1b0e"  // dense
};
unsigned char atlas[20][7];
unsigned char out[1920][1080][3];
struct Cell{float value,gold,l;};
Cell grid[H][W];
float lights[H][W],halos[H][W];
void raster(){
 cairo_surface_flush(scene.surface);
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){
 int b=0,g=0,mx=0;
 for(int j=0;j<S;j++)for(int i=0;i<S;i++){
 uint32_t z=scene.pixels[y*S+j][x*S+i];int l=z>>16&255;
 b+=l;g+=z>>8&255;mx=max(mx,l);}
 float v=.7*b/(255*S*S)+.3*mx/255.;
 grid[y][x]={v,float(g)/max(b,1),v*v};
 }
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){
 float l=0;
 for(int j=-4;j<=4;j++) l+=grid[y][clamp(x+j,0,W-1)].l*(5-abs(j));
 lights[y][x]=l/25;}
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){
 float l=0;
 for(int j=-3;j<=3;j++)l+=lights[clamp(y+j,0,H-1)][x]*(4-abs(j));
 halos[y][x]=l/16;}
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){
 auto [v,g,l]=grid[y][x];float h=halos[y][x];
 int id=y*W+x;float rnd=rng(id+246);
 int glyphIdx=0;
 if(v>.014){
 if(v<.09)glyphIdx=1+(rnd>.85);
 else if(v<.19)glyphIdx=1+int(rnd*5);
 else if(v<.35)glyphIdx=5+int(rnd*5);
 else if(v<.57)glyphIdx=8+int(rnd*7);
 else if(v<.79)glyphIdx=12+int(rnd*7);
 else glyphIdx=15+int(rnd*5);}
 float gain=min(1.f,.34f+v*1.19f)*min(1.f,v*16);
 float gold=g*(1-.59f*sm(.8,1,v));
 float base=3+h*99;
 int bg[3]={int(base*(.78+.55*g)),int(base*.98+1),int(base*(1.42-.70*g)+4)};
 int fg[3]={int((194+60*v+68*gold)*gain),int((215+40*v-28*gold)*gain),int((249+6*v-157*gold)*gain)};
 for(int j=0;j<8;j++){
 int mask=j<7?atlas[glyphIdx][j]:0;
 for(int i=0;i<6;i++){
 bool on=i<5&&(mask&(16>>i));
 for(int k=0;k<3;k++)out[y*8+j][x*6+i][k]=min(255,bg[k]+(on?fg[k]:0));}}
 }
}
void heaven(D t,D speed,D amount){
 for(int i=1;i<=640;i++){
 D z=rng(8181+i),x=(rng(i*91)-.5)*1140,y=(frac(rng(i*29)+speed*(.04+.18*z))-.5)*2080;
 D v=(.46+.38*cos(t*(1+z*3)+i)+.15*beat)*amount;
 if(i%29==1)star(x,y,8+21*z*(.6+.4*cos(i+t*3)),v,i%3==0);
 else dot(x,y,1+3*z,v*.78,i%7==0);
 }
}
void halo(D x,D y,D r,D phase,D bright){
 push(x,y,1,phase);
 ring(0,0,r,2.3,.62*bright,1);
 ring(0,0,r*.92,1.6,.48*bright,1);
 for(int i=0;i<120;i++){
 D a=i*tau/120;D l=i%5?5:17;
 line((r-l)*cos(a),(r-l)*sin(a),r*cos(a),r*sin(a),i%5?2:3,.72*bright,1);
 if(i%15==0) star(r*cos(a),r*sin(a),26+(i%30==0?15:0),bright,1,a);
 }
 pop();
}
void moon(D x,D y,D r,D cres,D alpha,D rot){
 push(x,y,r/300.,rot);
 glow(0,0,440,.17*alpha,0);
 // phase mask runs between full and crescent
 circle(0,0,300);cairo_save(c);cairo_clip(c);
 dot(0,0,300,.77*alpha,.06);
 for(int i=1;i<=460;i++){
 D x=rng(i*8)*600-300,y=rng(i*9)*600-300;
 dot(x,y,2+39*pow(rng(i*7),3),alpha*(.13+.8*rng(i*72)),0,.34);
 }
 for(int i=0;i<45;i++){D j=i*7;ring(0,0,300-j,2.5,.95*alpha,.35,.38);}
 dot(640-553*cres,-68,292,0);
 cairo_restore(c);
 ring(0,0,300,4.5,alpha,.28);
 pop();
}
void water(D y,D t,D strength){
 cairo_surface_flush(scene.surface);
 int row=int((y+960)*S/8.);
 for(int j=row;j<H*S;j++){
 D d=(j-row)*8./S;
 D w=sin(.084*d-3.7*t)+.5*sin(.32*d-5*t)+.42*sin(d*.168+t)+.4*sin(d*.5-6*t);
 D f=(.58+.18*sin(.23*d-4*t))*(1-sm(260,1000,d))*strength;
 int k=max(0,min(row-1,row-1-int(d*.47+w*min(9.,.14*d))));
 int dx=int((w+rng(int(d/6)+32)*.6)*(1+sqrt(d)*.68));
 for(int i=0;i<W*S;i++){
 auto p=scene.pixels[k][clamp(i+dx,0,W*S-1)];
 scene.pixels[j][i]=(int((p>>16&255)*f)<<16)+(int((p>>8&255)*f)<<8);
 }
 }
 cairo_surface_mark_dirty(scene.surface);
 line(-540,y,540,y,2,.52,0);
 for(int i=1;i<235;i++){
 D d=frac(rng(i)+t*.062),x=(rng(i*3)-.5)*1300+sin(i+t)*12;
 D b=.5+.45*cos(t*3+i);
 line(x,y+d*d*1040,x+(6+75*d)*b,y+d*d*1040,1+d*4,b*strength*.6,i%5==0);}
}
void ripple(D y,D age,D size=1){
 if(age<0||age>3.7)return;
 D r=size*(24+280*age);
 push(0,y,1,0,.17);
 ring(0,0,r,10,(1-sm(.1,3.7,age)),1);
 ring(0,0,r*.83,6,.73*(1-sm(.2,2.8,age)),.1);pop();
}
void wing(D t,D v){
 // Silkmoth hindwing, swallowtail streamers and inlaid eye spot
 M(0,0);B(102,-68,340,-123,343,30);B(350,105,268,120,285,215);
 B(290,269,338,342,296,357);B(267,356,278,263,224,227);
 B(175,249,138,214,111,192);B(83,195,44,156,0,0);closeP();
 rim(.09,6,.98,.38);
 for(int j=0;j<9;j++){
 D u=j/8.,x=85+u*199,y=159+56*sin(u*3.1)-u*u*65;
 M(8,2);B(68,46,x*.85,y*.6,x,y);B(x+7,y-28,x*.76,33,8,2);
 rim(.14+.20*pow(sin(j+t*2),2),2,.7,0);
 }
 M(201,140);B(300,184,268,310,297,344);stroke(7,.86,.8);
 M(167,153);B(270,169,232,306,263+28*sin(t*4),389);stroke(3,.72,1);
 push(229,87,1,-.71,.70);
 dot(0,0,68,.05);ring(0,0,60,5,1,.62);ring(0,0,48,3,.8);star(0,0,47,.95,1);pop();
 for(int j=0;j<7;j++)dot(101+25*j,170+37*sin(j*.69),5+j%3,.96,1);
 // forewing
 M(2,6);B(44,-125,111,-297,430,-366);B(451,-368,429,-312,427,-263);
 B(449,-233,408,-185,401,-161);B(412,-116,376,-90,363,-69);
 B(354,-29,313,-1,262,-6);B(187,28,67,37,2,6);closeP();
 rim(.077,7,1,.16);
 for(int j=0;j<11;j++){
 D u=j*.1,x=415-208*pow(u,4)-50*u,y=-331+334*u;
 D a=-149+u*208;
 M(10,0);B(62,a,x-126,y+14,x-26,y);
 B(x-112,y+42,80,a+31,10,0);
 rim(.22+.30*pow(cos(j*.48-t*1.8),4)+.14*v,2.8,.90,.12);
 dot(x-11,y+2,5+(j%3)*1.9,1,j%2);}
 M(10,0);B(94,-199,206,-225,328,-273);B(214,-121,167,-111,10,0);
 rim(.17,5,.94,.22);
 M(25,-12);B(126,-142,178,-165,272,-231);stroke(7,.82,.2);
 for(int j=0;j<29;j++){
 D u=j/29.;dot(34+u*320,-73-238*pow(u,.48),2+rng(j)*4,1,.88);}
 for(int i=1;i<=40;i++){
 D u=rng(i*84),x=48+u*296,y=-u*(250*rng(i*92)+7);
 dot(x,y,1+4*rng(i*5),.62+.37*sin(t*4+i),1);}
}
void wings(D t,D aperture,D tilt){
 for(int s:{-1,1}){
 D a=aperture+.045*s*sin(t*3);
 push(0,0,s*max(.035,a),s*tilt,.88+.12*a);wing(t,beat);pop();}
}
void moth(D x,D y,D size,D angle,D t,D open){
 push(x,y,size,angle);
 wings(t,open,.065*sin(t*6));
 for(int s:{-1,1}){
 M(0,-46);B(35*s,-139,85*s,-141,73*s,-191);stroke(5,1,.6);
 star(73*s,-191,18);}
 push(0,0,.21,0,1);dot(0,0,90,.03);dot(0,0,66,.92,.5);pop();
 dot(0,-52,17,1,.75);star(0,0,46,1,.25);
 pop();
}
void flecks(D x,D y,D t,D spread,D alpha,int count){
 for(int j=1;j<=count;j++){
 D a=frac(rng(j)+t*(.28+.43*rng(j+27))),u=(rng(j*7)-.5);
 D xx=x+u*spread*pow(a,.68)+sin(t*3+8*a+j)*23,yy=y-640*a+89*sin(j);
 D v=alpha*sin(a*pi)*(.7+.3*sin(j+6*t));
 if(j%13==0)star(xx,yy,13+10*beat,v);else dot(xx,yy,1.6+3*rng(55+j),v,j%3!=0);
 }
}
void petal(D t,D size,D width,D angle,D light){
 push(0,0,size,angle);
 M(0,0);B(-width,-79,-width,-214,0,-357);
 B(width,-214,width,-79,0,0);closeP();rim(.055,5.3,.94,.35);
 for(int j=-8;j<=8;j++){
 D a=width*j/9.;
 M(0,-5);B(a,-83,a,-211,0,-354);
 stroke(j%3==0?4:2,.31+.34*pow(sin(j*.4-t*2),2)+light*.29,j==0?.75:0);
 }
 for(int j=1;j<52;j++){
 D u=rng(9*j);
 dot((rng(7*j)-.5)*width*1.29*sin(pi*u),-u*335,2.5,.32+.5*light,.35);}
 star(0,-350,19+20*light,.93,1);pop();
}
void bloom(D t,D x,D y,D size,D open){
 push(x,y,size,.028*sin(2*t));
 for(int s:{1,-1}){
 for(int j=0;j<13;j++){
 D u=j/13.,z=sin(t*1.5+j)*.04;
 push(0,0,1,s*(.1+open*(1.7+u*.51)+z));
 M(0,0);B(15,-138,129,-206,30,-433+u*90);stroke(2.8,.53,.4);
 dot(30,-433+u*90,5,.99,.9);pop();}
 }
 for(int j=0;j<3;j++){
 D o=sat(open*(1+j*.28));
 for(int s:{-1,1})
 for(int i=2;i>=0;i--){
 D p=.084*sin(t*1.7+j*4+i);
 petal(t+i,1.22-j*.15-(i==2?.08:0),125-j*6,
 s*(.13+i*.055+o*(i*.57+j*.226+p)),beat);
 }}
 for(int i=0;i<26;i++){
 D z=sin(i*53.),a=t+i;D len=(69+rng(i+6)*86)*open;
 M(0,0);B(z*7,-44,z*138*open,-len*.74,z*146*open,-len);
 stroke(3.8,.99,1);dot(z*146*open,-len,4+3*sin(a)*sin(a),1,.88);}
 petal(t,.54,145,0,.6);pop();
}
void figure(D t,D open,D arms,D wind){
 // Hair streams behind the shoulders
 for(int s:{-1,1})for(int j=0;j<13;j++){
 D f=j/12.,q=s*(52+94*f),z=wind*sin(3*t+j*.11);
 M(s*21,-100);B(s*68,-58,s*21,-33,q,-8+f*64);
 B(q+s*33,27+f*61,q+s*13+z,63+f*89,q+s*49+z,48+f*109);
 stroke(8,.025);
 M(s*21,-100);B(s*68,-58,s*21,-33,q,-8+f*64);
 B(q+s*33,27+f*61,q+s*13+z,63+f*89,q+s*49+z,48+f*109);
 stroke(2+(j%3),j%4?.24:.86,j%5==0);
 }
 // Floating, tapered feet
 for(int s:{-1,1}){
 push(0,128,1,s*.11+.075*sin(t*1.7+s));
 M(s*23,39);B(14*s,156,-3,152,8*s,219);L(18*s,252);L(5*s,264);
 B(-9*s,227,-5*s,186,-12*s,164);L(-18*s,53);closeP();rim(.035,4,.87,.2);pop();}
 // Fabric ribbons, animated continuously along their length
 for(int s:{-1,1})for(int j=0;j<8;j++){
 D q=j/7.;
 for(int k=0;k<=46;k++){
 D u=k/46.,x=s*(19+u*(97+220*q)+u*(36+57*q)*sin(6*u-t*2.1+q));
 D y=44+u*(389-118*q)+u*58*cos(7*u-t*2.5+q*3);
 if(k) L(x,y);else M(x,y);}
 stroke(j%3?2.7:5,j%3?.48:.92,j%3==0);
 }
 // Gown
 M(-22,44);B(-29,113,-112,190,-148,214);
 B(-80,212,-106,275,-63,256);L(-44,306);L(-21,276);L(3,334);
 L(39,277);L(66,289);L(79,251);B(127,266,81,218,154,228);
 B(94,171,40,118,23,44);closeP();rim(.014,5,1,.24);
 for(int j=-9;j<=9;j++){
 D x=j*14.,y=301-8*abs(j)+13*sin(j+t*2.6);
 M(j*1.5,45);B(j*4,124,x+22*sin(j*.06+t*2),y-95,x,y);
 stroke(j%3?3:4,j%3?.27:.75,j%3==0);}
 // Shoulders, bodice, head and outstretched hands
 for(int s:{-1,1}){
 D u=s*(162+37*arms),v=126-238*arms+17*sin(t*2+s*.37);
 D e=s*(105+6*arms),f=64-90*arms;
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
 for(int i=0;i<7;i++){M(i*7-22,-38);B(-51+i*9,-9,i*7-45,10,i*9-32,56);stroke(3,.29,.3);}
 M(-44,-27);L(-56,-65);L(-22,-46);L(0,-92);L(22,-46);L(56,-65);L(44,-27);
 L(0,-14);closeP();rim(.05,5,.99,1);
 star(0,-83,25,1,1);pop();
}
void fairy(D t,D x,D y,D size,D open,D arms){
 push(x,y,size,.028*sin(t*1.71));
 wings(t,open,.13*sin(t*3.8));
 push(0,-12,1.12);figure(t,open,arms,38);pop();
 pop();
}
void tunnel(D t,D u,D v){
 for(int i=1;i<=590;i++){
 D a=i*2.4+u*1.35,r=frac(rng(21*i)+u*(.57+1.28*rng(i+819)));
 D z=pow(r,3)*1160,l=z*(.08+.26*rng(i+12))*(.24+v*.76);
 D x=cos(a),y=sin(a),b=v*(.21+.78*pow(r,.52));
 line(x*z,y*z,(z+l)*x,(z+l)*y,1+4*r,b,i%3!=1);
 if(i%19==0)star(x*z,y*z,19*r,b,1,a);
 }
}
void explosion(D age,D x,D y,D force){
 if(age<0||age>1.9)return;
 D z=1-exp(-age*2.3),a=sm(1.9,.05,age);
 for(int i=1;i<=225;i++){
 D k=rng(i*76)*tau,r=(135+rng(i)*940)*z*force;
 D xx=x+r*cos(k),yy=y+r*sin(k)+age*age*76;
 if(i%11==0)star(xx,yy,27*a,a);else line(xx,yy,xx-r*.15*a*cos(k),yy-r*.15*a*sin(k),1+4*rng(i*9),a,i%3!=0);
 }
 ring(x,y,4+z*780*force,4,a*.7,1);glow(x,y,330*force,.65*a*a);
}
void shot(D t){
 timeS=t;beat=0;
 for(auto [at,flux]:cues)if(t>=at&&t<at+1)beat=max(beat,min(1.,flux*15)*exp(-6*(t-at)));
 col(0);cairo_paint(c);
 heaven(t,t*.12+1.7*ramp(15.82,18.66)+.4*ramp(24,26),1);
 if(t<8.48){
 D u=ramp(2.72,5.2),z=ramp(6.35,8.68),a=ramp(.06,2.72),h=268+u*139;
 D cy=-243-304*u;
 halo(0,cy,383-u*143,t*.10,.91-.47*u);
 moon(0,cy,303-u*128,.96,.91,-.43-t*.063);
 // A falling star hangs in the crescent, then kisses the lake
 if(t<3.6){
 D y=mix(-323.,273.,a*a);
 if(y>-201 && y<135){
 D occlude=sm(-201,-94,y)*sm(135,25,y);
 for(int j=1;j<=12;j++)dot(0,y,j*10,.0,0,.24*occlude);
 dot(0,y,37,.0,0,.5*occlude);
 }
 for(int j=1;j<=53;j++){D f=j/53.;dot(39*sin(f*6+t)*f*2,y-f*(129+397*a),4*(1-f)+1,(1-f)*.8,1);}
 flare(0,y,94+beat*69);}
 flecks(0,h,t,720,.62,142);
 if(t>2.72){
 D k=ramp(2.72,4.74);
 D size=.055+.89*k+.08*sin(t*2)+.04*beat+3.2*pow(z,4);
 D x=sin((t-2.72)*2.7)*87*(1-z);
 D y=h-36-420*k+45*k*sin(t*3.7);
 moth(x,y,max(.035,size),.18*sin(t*3.1)-z*.49,t,.29+.70*pow(.5+.5*cos(t*6.7),.68));
 flecks(x,y+391,t,780,k,115);
 }
 if(t<7.8){water(h,t,.96);for(D at:{.15,1.03,1.90,2.72,3.78,4.73,5.35,6.63})ripple(h+39,t-at);}
 explosion(t-2.72,0,279,.75);
 if(t>7.7)glow(0,0,950,.6*ramp(7.76,8.48));
 }else if(t<15.82){
 D u=ramp(8.48,13.12),w=ramp(13.2,15.98);
 D k=.8+.2*u+2.9*pow(w,4),y=206+100*u+330*pow(w,4);
 halo(0,-96,360+131*u,t*.13,.82);
 halo(0,-96,258+129*u,-t*.18,.5);
 for(int i=0;i<26;i++){
 D a=i*tau/26-t*.29,r=351+127*u;
 star(r*cos(a),-96+r*sin(a),11+19*beat,.8,i%2==0);}
 flecks(0,69,t,1170,1,240);
 bloom(t,0,y,k,.04+.9*u+.034*beat);
 flare(0,y-194*k-220*w,44+beat*65+93*w);
 if(t<15.03){water(y+18,t,.94);for(auto [a,f]:cues)if(f>.052)ripple(y+43,t-a);}
 explosion(t-8.48,0,0,.86);
 explosion(t-11.91,0,12,.66);
 }else if(t<18.29){
 D u=(t-15.82)/2.47;
 tunnel(t,u,1);
 halo(0,0,502-374*u,-u*2,.9);
 flare(0,0,85+u*71+beat*55);
 explosion(t-15.82,0,0,.83);
 for(int i=0;i<6;i++){
 D a=t*1.9+i*tau/6,r=804*(1-u)+32;
 moth(r*cos(a),r*sin(a),.08+.13*(1-u),a+1.5,t,.52+.45*cos(t*9+i));}
 }else if(t<31.42){
 D a=ramp(18.29,18.99),b=ramp(19.3,22.15),p=ramp(22.27,24.9),wide=ramp(24.95,26.68),end=ramp(30.28,31.46);
 D y=-71+34*sin(t*2.3)-wide*158+end*41;
 D k=(.49+.56*a+.11*b-.11*p-.48*wide)*(1-.96*end);
 D r=(331+83*b-36*p-96*wide)*(1-.94*end);
 halo(0,y-73,r*1.22,.23*t,.9);
 halo(0,y-73,r*1.43,-.12*t,.56);
 moon(0,y-73,r,.19*wide,.84,.3*t);
 for(int j=0;j<3;j++){
 D q=frac(t*.15+j/3.);
 ring(0,y-73,r*(1+q*.99),3,.43*(1-q),.65);}
 for(int i=1;i<=52;i++){
 D x=(rng(i*4)-.5)*1200,z=frac(rng(i)+t*.16);
 if(abs(x)>300)line(x,1090-2200*z,x,1090-2200*z+80+290*rng(i*7),1.3,.29,.68);}
 if(t>22){
 for(int j=0;j<12;j++){
 D a=t*(.49+.12*(j%2))+j*2.4,r=520+185*sin(t+j)-end*565;
 moth(r*cos(a),r*1.45*sin(a)-113,(.11+.07*sin(j+t))*ramp(22,23.9),a+1.25,t,.55+.42*sin(10*t+j));
 }}
 for(int side:{-1,1}){
 push(0,y+85,1,.51*side+.16*sin(t));
 D arc=4.6*t*side;
 for(int j=0;j<94;j++){
 D a=arc-j*.036*side;
 D x=652*k*cos(a),v=195*k*sin(a);
 dot(x,v,2+2*rng(j),.94*(1-j/94.),1);
 if(!j)star(x,v,47,.99,1);
 }
 pop();}
 D o=.13+.86*a-(.23+.22*wide)*pow(.5+.5*cos((t-18.98)*4.77+pi),2);
 fairy(t,0,y,k*(1+.027*beat),o,.11+.82*ramp(18.4,20.6)-.47*wide);
 flecks(0,y+574*k,t,1095,.87,306);
 if(t>=25.06){
 D h=1110-774*wide;
 for(int s:{-1,1}){
 bloom(t,s*448,h,.54,.92);
 bloom(t,s*248,h+29,.31,.97);
 }
 bloom(t,0,h+66,.42,.82);
 if(h+74<960)water(h+74,t,.94);
 for(auto [at,f]:cues)if(f>.04)ripple(h+98,t-at);}
 explosion(t-18.29,0,-51,1.22);
 explosion(t-22.27,0,y,.92);
 explosion(t-25.90,0,y,.88);
 if(end>0){tunnel(t,-end*.86,end*.99);glow(0,y,382,.58*end);}
 }else{
 D a=ramp(31.42,32.08);
 explosion(t-31.42,0,-133,1);
 halo(0,-133,256+155*a,.06*t,.61);
 moth(0,-288,.31+.04*a,.02,t,.64+.31*sin(5*t));
 title("Fairy","Cormorant Garamond",73,356,4,a,true);
 star(0,253,29,a);
 line(-294,253,-52,253,3,a*.84,1);
 line(52,253,294,253,3,a*.84,1);
 title("VELTRIX","DejaVu Sans",382,62,24,ramp(31.89,32.51));
 }
 if(t>34.05){col(0,0,ramp(34.05,35.0));cairo_paint(c);}
}
int main(int argc,char** argv){
 FILE* f=fopen("cues.txt","r");if(!f)return 2;
 D at,v;while(fscanf(f,"%lf%lf",&at,&v)==2)cues.emplace_back(at,v);fclose(f);
 for(int i=0;i<20;i++)for(int j=0;j<7;j++){unsigned x;sscanf(glyph[i]+2*j,"%2x",&x);atlas[i][j]=x;}
 for(int i=0;i<(argc==1?frames:argc-1);i++){
 shot(argc==1?i/30.:atof(argv[i+1]));raster();
 if(fwrite(out,1,sizeof out,stdout)!=sizeof out)return 3;
 }
}
