'use strict';
// Project a jointed runner in local coordinates. Limb rotations are in the sagittal plane.
const stride=[[28,-6],[8,-19],[-19,-38],[-30,-67],[-9,-117],[34,-109],[62,-66],[52,-12]];
function gait(phase){
 let q=mod(phase,TAU)*8/TAU,i=Math.floor(q),f=q-i;
 return stride[i].map((a,j)=>{let b=stride[(i+1)%8][j],m=.5*(b-stride[(i+7)%8][j]),n=.5*(stride[(i+2)%8][j]-a);
 return (a+f*(m+f*(3*(b-a)-2*m-n+f*(2*(a-b)+m+n))))*Math.PI/180})
}
function contour(d,f,col,w=1.4){
 const p=new Path2D(d);c.fillStyle=f;c.fill(p);
 if(col){c.strokeStyle=col;c.lineWidth=w;c.stroke(p)}
}
function tube(a,b,r1,r2,palette){
 c.save();c.translate(a.x,a.y);let len=Math.hypot(b.x-a.x,b.y-a.y);
 c.rotate(Math.atan2(a.x-b.x,b.y-a.y));
 let r=Math.max(r1,r2),v=grad(-r,0,r,0,...palette);
 c.beginPath();c.arc(0,0,r1,Math.PI,TAU);c.lineTo(r2,len);c.arc(0,len,r2,0,Math.PI);c.closePath();
 c.lineWidth=1.6;c.strokeStyle=palette[palette.length-1];c.stroke();c.fillStyle=v;c.fill();c.restore()
}
const pants=['#ffac55','#535478','#383858','#21213c','#16172e','#111129'],shirt=['#ffac59','#434977','#2b2e56','#151633','#101128'],skin=['#ffe097','#e88c55','#bf5333','#793338','#4e2330'];
function trainer(p,side,bend){
 c.save();c.translate(p.x,p.y);c.rotate(side*(.07+.19*bend));c.scale(side,1);
 contour('M-10 -3 Q-3 -9 9 -4 L11 3 Q17 6 14 14 Q11 19 -9 17 Q-15 15 -11 6Z','#f97514','#42203a',2);
 contour('M-10 -4 Q0 0 10 -4 L10 -9 Q0 -6 -9 -10Z','#faf1d7','#312539');
 rect(-6,2,12,3,'#fffde6',1);rect(-4,6,8,2,'#fff6d8',1);
 c.translate(1,11);c.scale(1,.2+.82*bend);
 oval(0,2,14,22,'#391b2d');oval(0,1,13,21,'#fff3d4');oval(0,1,10,18,'#fe6a0a');
 oval(0,-6,8,9,'#a83920');rect(-8,5,16,8,'#b5371a',4);
 for(let i=0;i<4;i++)line2(-6,-10+i*6,6,-10+i*6,'#ff963c',2);
 c.restore()
}
function head(x,y,turn,bob){
 c.save();c.translate(x,y);c.rotate(turn*.13+bob*.028);
 for(let s of [-1,1]){
  oval(s*24,3,5.8,8,'#471a26');oval(s*24,3,5.3,7.3,'#e68251');oval(s*24,3,3.5,4.7,'#b24f3c')
 }
 oval(0,0,25,27,grad(-26,-13,25,12,'#ffbb67','#b9512f','#692938'));
 contour('M-24 6 Q-31 0 -29 -13 L-33 -11 Q-33 -20 -25 -25 Q-26 -29 -22 -33 L-22 -29 Q-13 -40 2 -35 Q8 -39 18 -35 L14 -34 Q27 -32 29 -22 Q34 -18 30 -8 L34 -11 Q33 -2 26 1 L24 10 L21 6 Q21 15 12 20 L12 17 L6 22 L3 19 L-4 23 L-5 19 Q-12 21 -16 16 L-17 19 L-22 7Z',grad(-18,-36,7,16,'#444262','#292443','#171426','#0c0c1c'),'#1b1124',1.7);
 contour('M-30 -11 Q-24 -30 -5 -33 Q-17 -34 -23 -26 L-25 -29 L-24 -24 L-31 -16Z M-32 -13 Q-30 -7 -25 -6 L-26 1Z','#ffbe62');
 contour('M-24 -15 Q-8 -34 10 -27 Q-3 -34 -16 -27Z M-9 -17 Q6 -24 21 -17 Q11 -29 -9 -17 M10 -31 Q21 -28 25 -21 Q22 -33 10 -31','#535175');
 contour('M-24 -7 Q-20 -16 -7 -18 Q-15 -14 -16 -7 Q-13 -12 -4 -14 Q-17 -2 -13 6 Q-23 0 -19 -8Z M0 -12 Q13 -18 25 -7 L19 -10 Q25 -2 18 5 Q19 -9 0 -12','#232139');
 c.restore()
}
function drawRunner(g){
 const x=px(g.x*lane,0),k=Math.min(H*.139,sx*1.78)/100,y=fy-g.y*sy,phase=g.phase,airborne=g.jump>0,
       crouch=g.crouch,ext=Math.min(1,g.y*1.9),bob=airborne?0:Math.sin(phase*2-.6),tilt=g.tilt,
       h=102+4*bob*(1-crouch)-crouch*78,rock=Math.sin(phase)*3.2*(1-crouch),bend=tilt*25;
 oval(x,fy+sy*.02,sy*(.47-.05*g.y),sy*.119,'#25183045');
 oval(x,fy+sy*.02,sy*(.36-.058*g.y),sy*.075,'#1d15358c');
 c.save();c.translate(x,y);c.scale(k,k);
 if(g.power===charge){
  let a=c.createRadialGradient(0,-110,37,0,-110,129);a.addColorStop(0,'#35cdff00');a.addColorStop(.73,'#46f6ff10');a.addColorStop(.98,'#91ffff77');a.addColorStop(1,'#caffff');
  oval(0,-110,129,129,a);ring(0,-110,128.5,'#9efbff',2.2)
 }
 if(g.inv>0)c.globalAlpha=.72+.21*Math.cos(35*g.t);
 const limbs=[];
 for(let s of [-1,1]){
  let ang=phase+(s===1?Math.PI:0),[tib,shin]=gait(ang);
  tib=mix(mix(tib,s===1?1.2:-.37,ext),s===1?.93:1.62,crouch);
  shin=mix(mix(shin,s===1?-.55:-1.86,ext),s===1?-.12:1.47,crouch);
  const hip={x:s*12+rock,y:-h,z:s*5*Math.cos(phase)};
  let kz=hip.z+Math.sin(tib)*48,ky=hip.y+Math.cos(tib)*48;
  let knee={x:s*(13+ext*7+12*crouch)+rock*.5-tilt*6,y:ky-kz*.24};
  const az=kz+Math.sin(shin)*46,ay=ky+Math.cos(shin)*46;
  let foot={x:s*(14+9*ext+12*crouch)-tilt*15,y:Math.min(-13,ay-az*.23)};
  foot.y=mix(foot.y,s===1?-10:-14,crouch);
  const sh={x:s*27+rock+bend*.79,y:-h-58+crouch*41-s*tilt*7-s*Math.cos(phase)*2};
  const upper=-Math.cos(ang-.41)*.94;
  const elbow={x:sh.x+s*(10+9*ext+12*crouch),y:sh.y+(Math.cos(upper)*35-Math.sin(upper)*12)*(1-crouch)+crouch*9};
  const fore={x:elbow.x+s*(-1+Math.sin(upper)*9+21*ext+15*crouch),y:elbow.y+Math.cos(upper+1.34)*26-Math.sin(upper+1.34)*12-crouch*4};
  limbs.push({s,hip,knee,foot,az,sh,elbow,fore,up:upper,roll:clamp((-shin-.38)/1.5,0,1)*(1-crouch)})
 }
 function arm(a){
  const {sh,elbow,fore,s}=a;
  tube(elbow,fore,7.9,5.2,skin);
  if(s===1)tube({x:mix(fore.x,elbow.x,.2),y:mix(fore.y,elbow.y,.2)},{x:mix(fore.x,elbow.x,.3),y:mix(fore.y,elbow.y,.3)},7,7,['#ffffff','#bcc4dc','#424369']);
  oval(fore.x,fore.y,8,9,grad(fore.x-9,0,fore.x+8,0,...skin));
  oval(fore.x-s*6,fore.y-2,3.2,5,'#d1754d');
  tube(sh,elbow,12,9.5,shirt);
  tube({x:elbow.x*.75+sh.x*.25,y:elbow.y*.75+sh.y*.25},elbow,10.7,10.7,['#f0a255','#57597d','#303453','#14132f'])
 }
 for(let a of limbs)if(a.up>0)arm(a);
 limbs.sort((a,b)=>b.az-a.az);
 for(let a of limbs){tube(a.hip,a.knee,14,10.6,pants);tube(a.knee,a.foot,10.8,8.1,pants);trainer(a.foot,a.s,a.roll)}
 c.save();c.translate(rock,-h);c.transform(1,-tilt*.075,-tilt*.33,1-crouch*.67,0,0);
 contour('M-24 7 L-26 -4 L-23 -16 L-27 -22 L-25 -28 L-34 -57 Q-30 -68 -13 -69 L14 -69 Q31 -67 33 -57 L25 -29 L27 -18 L23 -14 L27 -4 L23 7 Q0 10 -24 7',grad(-33,-35,30,-40,'#ca7442','#494c76','#30325b','#212443','#11122a'),'#111229',2);
 contour('M-34 -56 Q-26 -68 -10 -67 L-16 -65 L-27 -60 L-29 -40Z','#ffac50');
 contour('M-27 -58 Q-8 -47 25 -55 Q0 -42 -27 -58 M-24 -25 Q-13 -11 7 -14 L-23 -17 M25 -35 Q10 -12 -14 -3 Q13 -10 23 -18 M-24 4 Q2 -4 21 -4 L22 3Z','#0a102858');
 rect(-10,-82,20,20,'#803736',5);
 contour('M-19 -66 L-16 -75 Q-2 -72 16 -75 L20 -65 Q-1 -59 -19 -66Z','#20213b','#090e24');
 line2(-15,-73,12,-73,'#686388',1.3);
 c.restore();
 for(let a of limbs)if(a.up<=0)arm(a);
 head(rock+bend+Math.sin(phase)*1.2,-h-90+crouch*66,tilt,Math.sin(phase));
 c.restore()
}
