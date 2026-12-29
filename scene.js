'use strict';
// World units are metres. The camera looks along +Z, with Y measured above the rails.
let W,H,cx,hy,fy,sx,sy,eye,ratio,skyFill,floorFill,air,edgeShade;
const depth=z=>7.25/(7.25+z), px=(x,z)=>cx+(x-eye)*sx*depth(z),py=(y,z)=>hy+(fy-hy-y*sy)*depth(z);
const mod=(x,n)=>((x%n)+n)%n;
let c;
function grad(x,y,u,v,...colors){let a=c.createLinearGradient(x,y,u,v);for(let i=0;i<colors.length;i++)a.addColorStop(i/(colors.length-1),colors[i]);return a}
function rect(x,y,w,h,f,r=0){
 c.fillStyle=f;if(!r)c.fillRect(x,y,w,h);else{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
}
function oval(x,y,w,h,f){c.fillStyle=f;c.beginPath();c.ellipse(x,y,Math.abs(w),Math.abs(h),0,0,TAU);c.fill()}
function ring(x,y,r,col,w){c.beginPath();c.arc(x,y,r,0,TAU);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
function poly(color,...pts){c.beginPath();c.moveTo(pts[0],pts[1]);for(let j=2;j<pts.length;j+=2)c.lineTo(pts[j],pts[j+1]);c.closePath();c.fillStyle=color;c.fill()}
function line2(x,y,u,v,color,w=1){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
function plane(x1,x2,y1,y2,z1,z2,f){
 poly(f,px(x1,z1),py(y1,z1),px(x2,z1),py(y2,z1),px(x2,z2),py(y2,z2),px(x1,z2),py(y1,z2))
}
function face(x,w,y,h,z,f){rect(px(x,z),py(y+h,z),w*sx*depth(z),h*sy*depth(z),f)}
function rail(x,w,y,z,end,f){plane(x,x+w,y,y,z,end,f)}
function wall(x,y,h,z,end,f){plane(x,x,y,y+h,z,end,f)}
function textAt(str,x,y,font,color){c.textAlign='center';c.font=font;c.fillStyle=color;c.fillText(str,x,y)}
function resize(){
 W=window.innerWidth;H=window.innerHeight;ratio=Math.min(devicePixelRatio||1,2,Math.sqrt(2800000/(W*H)));
 canvas.width=W*ratio;canvas.height=H*ratio;cx=W/2;hy=H*.335;fy=H*.858;
 sx=Math.min(H*.139,W*.112);sy=Math.min(H*.139,sx*1.50);c=ctx;
 skyFill=grad(0,0,0,hy,'#259eea','#a4edff','#fff4d7');
 floorFill=grad(0,hy,0,H,'#dfb999','#b69181','#876e6b','#625766');
 air=grad(0,hy*.76,0,H*.51,'#ffe8b300','#ffe6bd66','#fff1d000');
 edgeShade=grad(0,0,0,H,'#0029502b','#171c4400','#10163a00','#10163a00','#130e2d38')
}
function paintSky(g){
 let sky=$('sky'),w=Math.max(W*1.04,H*1.26),h=H*.426;
 if(sky.naturalWidth)c.drawImage(sky,cx-w/2-g.cam*.014*W,0,w,h);
 else rect(0,0,W,hy+3,skyFill);
 for(let i=0;i<6;i++){
  const x=mod(.34*W+i*27+g.t*9,W+24)-12,y=H*(.155+.037*Math.sin(i*1.7+g.t*.8)),f=Math.sin(g.t*5+i)*4;
  poly('#234668b0',x-7,y-f,x-3,y-2-f*.5,x,y,x+4,y-3-f*.5,x+8,y-f,x+2,y,x,y+2)
 }
}
const near=-2.55,far=116;
function ground(g){
 const top=py(0,far);
 rect(0,top,W,H-top+1,floorFill);
 for(let n=-1;n<=1;n++){
  const x=n*lane;
  rail(x-1.21,2.42,.004,near,far,'#312e4f40');
  for(let s of [-1,1])rail(x+s*1.17,.06,.005,near,far,'#b69b84aa');
 }
 const period=1.16;
 let start=mod(-g.d-near,period)+near;
 for(let j=0;j<3;j++){
  const x=(j-1)*lane;
  for(let z=start,i=0;z<67;z+=period,i++){
   const k=depth(z),y=py(0,z),l=px(x,z),w=k*sx;
   if(l+w*1.5<0||l-w*1.5>W)continue;
   if(z<28){
    const id=Math.round((z+g.d)/period)%5;
    for(let h=0;h<11;h++){
     const a=Math.sin(id*56.52+h*32.72+j*3.85);
     const f=l+w*(h*.26-1.29+.09*a),b=py(0,z+.59+.24*a),ww=w*(.034+.026*a),hh=ww*k*.43;
     poly(h%2?'#493b515c':'#ecd4b858',f-ww,b,f-.3*ww,b-hh,f+ww,b-.7*hh,f+ww*.6,b+hh*.4,f-ww*.5,b+hh)
    }
   }
   const sw=w*1.097,dh=Math.max(.6,y-py(.044,z+.31));
   rect(l-sw,y-dh,sw*2,dh+Math.max(.4,w*.022),'#332e46');
   rect(l-sw,y-dh,sw*2,dh,'#7d6870');
   rect(l-sw,y-dh,sw*2,dh*.69,'#b09a92');
   rect(l-sw,y-dh,sw*2,Math.max(.3,dh*.145),'#dfc2a1');
   if(z<33)for(let s of [-1,1]){
    rect(l+w*(s*.737-.163),y-dh*.98,w*.326,dh*.78,'#55434a');
    rect(l+w*s*.894-w*.035,y-dh*1.13,w*.07,dh*.7,'#342f43')
   }
  }
  for(let s of [-1,1]){
   const a=x+s*.739;
   rail(a-.14,.296,.015,near,far,'#453749');
   plane(a-.045,a-.125,.154,.021,near,far,'#1f2442');
   plane(a+.045,a+.125,.154,.021,near,far,'#5c3935');
   rail(a-.075,.15,.159,near,far,'#39334c');
   rail(a-.073,.146,.189,near,far,'#9999aa');
   rail(a-.036,.099,.19,near,far,'#e4e4f2');
   rail(a+.043,.03,.19,near,far,'#fff4bf')
  }
 }
}
function platform(g,s){
 const edge=4.57;
 wall(edge*s,-.1,.69,near,far,'#4f465c');wall(edge*s,.46,.18,near,far,'#f6ddbb');
 rail(s*edge,s*15,.65,near,far,s>0?'#ecbc8f':'#e4b88d');
 rail(s*edge,s*.32,.66,near,far,'#ffe7b6');
 rail(s*5.09,s*.18,.675,near,far,'#ffc404');
 rail(s*5.27,s*.03,.675,near,far,'#aa6246');
 for(let z=near+mod(-g.d-near,2.4);z<69;z+=2.4){
  wall(s*edge,.35,.3,z,z+1.2,'#cb3d32');
  wall(s*edge,.35,.12,z+1.2,z+2.4,'#efd7bd');
  rail(s*edge,s*.32,.68,z,z+1.2,'#fc5a3e');rail(s*5.3,s*9,.66,z,z+.024,'#965547');
  wall(s*edge,.01,.053,z,z+2.4,'#302d48')
 }
 if(s<0){
  // Arches on the brick station frontage.
  wall(-10,.4,7,near,far,'#b6533c');
  for(let h of [1,4.22,4.48,7.05,7.42])wall(-9.97,h,.15,near,far,'#ffd8a5');
  for(let z=near+mod(-g.d-near,4.8)-4.8;z<80;z+=4.8){
   if(z<near)continue;
   wall(-9.96,.7,6.51,z,z+.46,'#de7650');
   wall(-9.94,4.75,1.82,z+1.12,z+3.93,'#ffdfad');
   wall(-9.93,4.8,1.56,z+1.36,z+3.68,'#413854');
   wall(-9.92,4.8,1.56,z+2.44,z+2.61,'#f0aa6e');
   wall(-9.93,.76,2.61,z+.91,z+4.17,'#693844');wall(-9.92,.76,2.36,z+1.23,z+3.85,'#293451')
  }
 }else{
  wall(10,.56,1.38,near,far,'#d19171');wall(10,1.93,.15,near,far,'#ffe6b8');
  for(let z=mod(-g.d,5.65);z<86;z+=5.65){
   let k=depth(z)*sx,tx=px(11,z),ty=py(2.09,z);
   if(tx-k*2.4>W)continue;
   const n=Math.round((z+g.d)/5.65);
   c.save();c.translate(tx,ty);c.scale(k,-k);
   rect(-.13,-.1,.26,2.06,'#6b423e');
   for(let j=0;j<8;j++){
    let xx=Math.sin(n*1.45+j*6.87)*.86,yy=2.44+.48*Math.cos(n+j*4.51)+.34*Math.sin(n*9);
    oval(xx,yy,1.06,.94,'#2e6754');oval(xx+.18,yy+.4,1,.66,'#609540');oval(xx+.43,yy+.68,.63,.41,'#a0c642')
   }
   c.restore()
  }
  wall(10,.56,1.38,near,far,'#d19171');wall(10,1.93,.15,near,far,'#ffe6b8');
  for(let z=mod(-g.d,4.3);z<75;z+=4.3){
   wall(10,1.1,.67,z,z+3.95,'#b86853');wall(10,1.21,.46,z+.1,z+3.85,'#cc8165')
  }
 }
 for(let z=mod(-g.d+8+(s>0?36:0),70)+70;z>=-70;z-=70){
  let a=Math.max(near,z),b=z+37;
  if(b<near)continue;
  rail(s*5.48,s*7,.68,a,b,'#56516c65');
  rail(s*4.71,s*6,4.47,a,b,'#613445');
  plane(s*4.71,s*8,4.47,5.32,a,b,'#da4c36');
  wall(s*4.71,4.14,.33,a,b,'#a12528');
  wall(s*4.7,4.28,.23,a,b,'#f14b32');wall(s*4.7,4.5,.04,a,b,'#ffbd67');
  for(let t=z+.24;t<b;t+=4.5){
   if(t<near)continue;
   rail(s*5.3,s*.08,4.32,t,t+2.2,'#fffabb');
   const x=px(s*6.95,t),y=py(.65,t),bw=sx*depth(t),bh=sy*depth(t);
   rect(x-.11*bw,y-3.7*bh,.22*bw,bh*3.7,'#1f2d49');
   rect(x-.16*bw,y-bh*.8,bw*.32,bh*.8,'#ac3c30');
   rect(x-.15*bw,y-3.6*bh,bw*.073,bh*2.77,'#627087');
   line2(x,y-2.78*bh,px(5.35*s,t),py(4.38,t),'#28324b',.093*bw);
   line2(x,y-3.6*bh,px(4.77*s,t),py(4.39,t),'#28324b',.096*bw)
  }
  if(z>=near){
   poly('#7b3541',px(s*4.7,z),py(4.15,z),px(s*4.7,z),py(4.52,z),px(s*9.8,z),py(5.7,z),px(s*9.8,z),py(5.33,z))
   line2(px(s*4.7,z),py(4.51,z),px(s*9.8,z),py(5.69,z),'#f18152',.06*depth(z)*sx)
  }
 }
}
function prop(s,z,which){
 const v=depth(z),x=px(s*6.27,z),y=py(.66,z),w=v*sx,h=v*sy;
 if(x+w*2<0||x-w*2>W)return;
 c.save();c.translate(x,y);c.scale(w/100,h/100);
 switch(which){
 case 0:
  for(let n of [-148,138]){
   rect(n,-270,11,271,'#23314a');rect(n,-68,11,34,'#f7e2bb');rect(n,-144,11,34,'#f7e2bb')
  }
  rect(-155,-274,310,145,'#3d2b26',6);rect(-150,-270,300,136,'#ffd227',4);rect(-144,-265,288,126,'#211b2d',3);rect(-140,-261,280,118,'#ffc71a',2);
  textAt('হাওড়া',0,-212,'49px Bengali, sans-serif','#221627');
  textAt('HOWRAH',0,-157,'900 52px Arial','#21151d');break;
 case 1:
  rect(-8,-330,16,330,'#27324d');rect(-13,-321,26,20,'#ffac27');
  rect(-54,-275,108,122,'#152e59',7);rect(-48,-269,96,110,'#346299',4);
  textAt(s>0?'2':'1',0,-183,'bold 91px Arial','#fff7dc');
  rect(-42,-353,84,23,'#17233c',8);rect(-36,-339,72,11,'#fff9ce',5);break;
 case 2:
  for(let u of [-97,89]){rect(u,-100,9,100,'#323249');rect(u-5,-6,18,6,'#555568')}
  for(let i=0;i<3;i++){rect(-117,-102+i*19,234,16,'#a04426',2);rect(-117,-102+i*19,234,4,'#ffa95c')}
  rect(-123,-50,246,14,'#813327');rect(-123,-54,246,6,'#ef9341');break;
 case 3:
  rect(-4,-260,8,260,'#433149');
  oval(0,-269,53,53,'#432940');oval(0,-269,48,48,'#743849');oval(0,-269,43,43,'#fff5cd');
  for(let j=0;j<12;j++)oval(Math.sin(j*Math.PI/6)*36,-269+Math.cos(j*Math.PI/6)*36,2.4,2.4,'#1e1934');
  line2(0,-269,20,-281,'#252335',5);line2(0,-269,-21,-293,'#252335',4);oval(0,-269,5,5,'#c6212f');break;
 case 4:
  rect(-25,-56,50,57,'#a74529',5);rect(-30,-60,60,12,'#e98040',4);rect(-4,-123,8,65,'#4d3937');
  oval(0,-127,53,49,'#2a6842');oval(-24,-119,40,33,'#3b863d');oval(12,-149,44,38,'#6ca532');oval(-15,-162,39,27,'#9ac640');break;
 case 5:
  rect(-6,-289,12,289,'#27354d');
  for(let a=0;a<3;a++)rect(-6,-32-a*53,12,22,'#fff9e1');
  rect(-29,-345,58,135,'#1b2133',22);for(let a=0;a<3;a++)oval(0,-320+a*42,16,16,'#050d22');
  oval(0,-320,14,14,'#f63220');oval(-3,-324,8,8,'#ffb085');break;
 }
 c.restore()
}
function stations(g){
 platform(g,-1);platform(g,1);
 for(let side of [-1,1]){
  const offset=side===-1?12:22;
  for(let k=Math.floor((far+g.d-offset)/9);k>=0;k--){
   const z=k*9+offset-g.d;if(z<near)break;
   prop(side,z,[0,4,2,1,5,4,3,2][k%8])
  }
 }
 for(let s=-1;s<=1;s++){
  rail(s*lane-.011,.022,5.59,near,far,'#32365e');
  rail(s*lane-.009,.018,6.12,near,far,'#455777')
 }
 for(let z=mod(31-g.d,40)+80;z>=near;z-=40){
  if(z>far)continue;
  let k=depth(z)*sx;
  for(let s of [-1,1]){
   face(s*4.74-.07,.14,.67,6.44,z,'#223451');face(s*4.74-.06,.046,.67,6.44,z,'#8595a9');
   line2(px(s*4.74,z),py(5.25,z),px(s*3.68,z),py(6.51,z),'#23334f',k*.069)
  }
  for(let h of [6.42,6.88])face(-4.84,9.68,h,.105,z,'#23334f');
  for(let n=-8;n<8;n++)line2(px(n*.59,z),py(6.47+(n%2?.43:0),z),px((n+1)*.59,z),py(6.47+(n%2?0:.43),z),'#495671',k*.045);
  for(let i=-1;i<=1;i++){face(i*lane-.028,.056,5.6,.89,z,'#222c43');face(i*lane-.084,.168,6.01,.3,z,'#4f3b49')}
 }
}
const sprites={},skins=[['#ffbd0b','#ffeb49','#913075','#fcf0cd'],['#e73629','#ff6545','#f7e4b1','#ec351a'],['#3887de','#7dc8ff','#183f95','#bfdbea']];
function cached(name,w,h,draw){
 if(sprites[name])return sprites[name];
 const old=c,el=document.createElement('canvas');el.width=w;el.height=h;c=el.getContext('2d');draw();c=old;return sprites[name]=el
}
function locomotive(idx){
 const [base,light,stripe,side]=skins[idx];
 return cached('cab'+idx,360,460,()=>{
  rect(25,92,310,341,'#171831',16);rect(42,399,276,57,'#202842',15);
  rect(32,424,296,12,'#11132a',3);
  for(let i=48;i<323;i+=16)rect(i,424,7,25,'#5e5561',2);
  rect(5,58,350,337,'#27243a',36);rect(12,39,336,145,grad(0,39,0,119,'#e8dcba','#aa9f9b','#58627e'),49);
  rect(42,34,276,25,'#b5a89c',9);
  rect(8,68,344,325,grad(8,0,352,0,'#bd6a34',base,light,base,base,'#983e2a'),28);
  rect(8,278,344,82,stripe);rect(8,359,344,20,side);
  rect(9,278,342,4,'#fff1bf88');
  for(let i of [14,331])rect(i,101,15,272,'#36184628');
  rect(41,95,278,34,'#4a2c35',6);
  rect(62,99,236,26,'#171e32',3);textAt(idx===0?'HOWRAH':idx===1?'EXPRESS':'HWH  LOCAL',180,119,'bold 21px Arial','#ffd54c');
  for(let u of [29,190]){
   rect(u-4,135,149,116,'#ffc769',14);rect(u,138,141,111,'#252134',13);
   rect(u+5,143,131,101,'#74829e',10);rect(u+8,146,125,94,grad(0,145,0,241,'#1b315c','#345881','#6bb9de'),9);
   poly('#d5f7ff36',u+32,146,u+75,146,u+32,240,u+9,240,u+9,201);
   poly('#d5f7ff29',u+90,146,u+107,146,u+62,240,u+45,240);
   poly('#131e3a77',u+8,221,u+48,202,u+73,226,u+94,216,u+132,228,u+132,240,u+8,240);
   line2(u+24,240,u+75,198,'#1c2436',4);line2(u+48,201,u+115,196,'#151e33',3);
   rect(u+9,254,124,5,'#76422e',2)
  }
  rect(118,42,124,51,'#4b3944',26);rect(124,46,112,43,'#201c33',24);
  rect(116,300,128,45,'#1d2438',5);
  for(let i=0;i<5;i++)rect(122,305+8*i,116,3,'#615865');
  rect(143,265,74,27,'#352537',3);textAt(String(13014+idx*33),180,285,'bold 20px Arial','#fff0bd');
  for(let s of [-1,1]){
   let x=180+s*110;
   rect(x-31,295,62,52,'#592335',9);oval(x,321,22,22,'#251e2f');
   oval(x,321,18,18,'#ff8125');oval(x,321,14,14,'#fffabd');
   oval(180+s*23,67,16,16,'#ffcc49');oval(180+s*23,67,12,12,'#fffde0');
   rect(x-11,361,22,55,'#392936');oval(x,395,31,26,'#13162a');oval(x,390,25,22,'#504758');oval(x,394,22,18,'#282234')
  }
  rect(147,374,66,59,'#64525b',12);rect(151,382,58,48,'#20192c',9);rect(161,392,38,22,'#070e21',5);
  for(let [x,y] of [[70,321],[290,321],[157,67],[203,67]]){
   let glow=c.createRadialGradient(x,y,0,x,y,55);glow.addColorStop(0,'#fff');glow.addColorStop(.21,'#ffea7aee');glow.addColorStop(.51,'#ffa52455');glow.addColorStop(1,'#ff922000');rect(x-55,y-55,110,110,glow)
  }
 })
}
function train(a,z){
 const x=a.l*lane,[base,light,stripe,side]=skins[a.skin],sideX=x+Math.sign(eye-x)*1.31,e=z+a.len,u=Math.max(z,near);
 if(e<near)return;
 rail(x-1.49,2.95,.09,u,e,'#110b2577');
 wall(sideX,.3,2.86,u,e,'#202139');wall(sideX,.85,2.72,u,e,side);
 wall(sideX,.97,.66,u,e,stripe);wall(sideX,3.22,.32,u,e,'#897d86');
 rail(x-1.3,2.6,3.57,u,e,'#c0b3a9');
 for(let j=0;j<7;j++){
  const b=z+.32+j*1.36;
  if(b+1.1<near)continue;
  if(j===1||j===5){
   wall(sideX,.74,2.35,Math.max(near,b),b+1.06,stripe);
   wall(sideX,.8,2.27,Math.max(near,b+.09),b+.97,'#30273d')
  }else{
   wall(sideX,1.77,1.12,Math.max(near,b),b+1.07,'#2b2138');
   wall(sideX,1.85,.96,Math.max(near,b+.06),b+1,'#355684');
   for(let n=0;n<3;n++)wall(sideX,1.93+n*.24,.036,Math.max(near,b),b+1.07,'#d4dbd8')
  }
 }
 wall(sideX,.5,3.04,u,e,'#21173c33');
 if(z<near)return;
 const w=sx*depth(z),h=sy*depth(z);
 if(z>-.7){
  for(let s of [-1,1]){
   line2(px(x+s*.79,z+1.1),py(3.52,z+1.1),px(x-s*.15,z+1.1),py(4.13,z+1.1),'#2c2237',Math.max(1,w*.047))
  }
  face(x-.76,1.52,4.08,.075,z+1.1,'#2c2237')
 }
 c.drawImage(locomotive(a.skin),px(x-1.37,z),py(3.91,z),w*2.74,h*3.87)
}
function barricade(a,z){
 const high=a.kind==='slide',w=sx*depth(z),h=sy*depth(z);
 if(z<near)return;
 const art=cached(a.kind,300,385,()=>{
  let top=high?56:279,base=high?210:365;
  for(let x of [20,260]){
   rect(x,top-8,20,378-top,'#1f2541',8);rect(x+5,top-5,9,376-top,'#626578');
   rect(x-17,367,54,17,'#1f2236',4);rect(x-15,365,50,6,'#a39a92',3);
   if(high)for(let y=239;y<356;y+=44)rect(x,y,20,21,'#feb91a');
   rect(x-7,top-25,34,23,'#402543',5);oval(x+10,top-24,13,14,'#f63216');oval(x+10,top-28,8,9,'#ffb143')
  }
  rect(0,top,300,base-top,'#161933',10);
  rect(5,top+6,290,base-top-13,high?'#1662bf':'#ed3919',5);
  c.save();c.beginPath();c.rect(6,top+13,288,base-top-26);c.clip();
  for(let i=-80;i<330;i+=73)poly(high?'#a2f0ff':'#fff6d7',i,base-13,i+33,base-13,i+85,top+13,i+52,top+13);
  c.restore();
  rect(6,top+4,288,5,'#ffffff78');
  const mid=(base+top)/2;
  rect(92,mid-50,116,100,'#151d37',13);rect(99,mid-43,102,86,high?'#1282ed':'#ffad05',9);
  c.save();c.translate(150,mid);if(high)c.rotate(Math.PI);
  poly(high?'#fff':'#191d38',-41,3,0,-30,41,3,41,28,0,-3,-41,28);
  c.restore();
 });
 oval(px(a.l*lane,z),py(.12,z),w*1.41,.102*h,'#17112777');
 c.drawImage(art,px(a.l*lane-1.31,z),py(3.42,z),2.62*w,3.36*h)
}
function coin(a,z,t){
 if(z<near)return;
 let x=px(a.l*lane,z),y=py(a.h+.054*Math.sin(t*5+a.z*.33),z),r=.322*Math.min(sy,sx*1.35)*depth(z),
     w=Math.abs(Math.cos(3.85*t+a.z*.26))*.6+.4;
 const art=cached('gold',156,156,()=>{
  const glow=c.createRadialGradient(78,78,32,78,78,78);glow.addColorStop(0,'#ffec00ad');glow.addColorStop(1,'#ffe70000');
  rect(0,0,156,156,glow);oval(78,78,52,52,'#ff9d05');oval(78,78,48,48,grad(46,30,105,124,'#fffed0','#ffd700','#fff8ab'));
  oval(78,78,40,40,'#fa8801');oval(78,81,37,36,grad(54,58,83,101,'#ffc505','#ff9000'));
  poly('#ffe651',78,48,88,68,111,71,94,87,98,109,78,98,58,109,62,87,45,71,68,68);
  poly('white',48,24,51,42,69,46,52,49,48,67,44,49,26,46,44,42)
 });
 oval(x+r*.13,y+r*.02,w*r,r,'#d45a00');c.drawImage(art,x-1.51*w*r,y-1.51*r,w*r*3.02,r*3.02)
}
function drawScene(g){
 c=ctx;c.setTransform(ratio,0,0,ratio,0,0);eye=g.cam*lane*clamp(W/H*.33,.11,.42);
 paintSky(g);ground(g);stations(g);rect(0,hy*.76,W,H*.51-hy*.76,air);
 let at=g.items.filter(a=>!a.done&&a.z-g.d<far).sort((a,b)=>b.z-a.z);
 let player=false;
 for(let a of at){
  let z=a.z-g.d;
  if(z<-.72&&!player){drawRunner(g);player=true}
  if(a.kind==='train')train(a,z);
  else if(a.kind==='coin')coin(a,z,g.t);
  else barricade(a,z)
 }
 if(!player)drawRunner(g);
 for(let p of g.particles){
  let x=px(p.x,p.z),y=py(p.y,p.z),r=sy*.095*Math.min(1,p.t/.25);
  poly(p.c,x-r,y,x-r*.25,y-r*.25,x,y-r*1.4,x+r*.25,y-r*.25,x+r,y,x+r*.25,y+r*.25,x,y+r*1.4,x-r*.25,y+r*.25)
 }
 if(g.flash>0)rect(0,0,W,H,'rgba(104,254,255,'+g.flash+')');
 rect(0,0,W,H,edgeShade)
}
