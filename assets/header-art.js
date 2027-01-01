/* Page header drawings: add data-art="wafer", "chamber", "tft", "photo" or "comb" to .phead.
   Drawn on a canvas; still when the visitor prefers less motion, paused off screen. */
(()=>{
const still=matchMedia('(prefers-reduced-motion:reduce)');
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=v=>{v=clamp(v);return v*v*(3-2*v)};
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),rgb=(c,a=1)=>`rgba(${c.map(Math.round)},${a})`;
const rnd=n=>{const v=Math.sin(n*12.9898)*43758.5453;return v-Math.floor(v)};
const WHITE=[255,255,255],NIGHT=[8,16,30];

/* a tilted 3D view: x right, y towards the viewer, z up */
function view(g,turn,tilt,s,ox,oy){
 const c=Math.cos(turn),n=Math.sin(turn),st=Math.sin(tilt),ct=Math.cos(tilt);
 const p=(x,y,z=0)=>[ox+s*(x*c-y*n),oy+s*((x*n+y*c)*st-z*ct)];
 const face=(pts,fill,line)=>{g.beginPath();pts.forEach((q,i)=>{const[a,b]=p(...q);i?g.lineTo(a,b):g.moveTo(a,b)});g.closePath();
  if(fill){g.fillStyle=fill;g.fill()}if(line){g.strokeStyle=line;g.lineWidth=.7;g.stroke()}};
 /* prism standing on z0..z1 over an outline; only the faces we can see */
 const box=(x0,x1,y0,y1,z0,z1,col,k=.28)=>{
  face([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],rgb(mix(col,NIGHT,.42)));
  face([[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1]],rgb(mix(col,NIGHT,.62)));
  face([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],rgb(col),rgb(mix(col,WHITE,.55),k))};
 return{p,face,box};
}

/* ---- thin-film transistor: bottom gate, top contact ---- */
function tft(g,w,h,t){
 const wide=w>540,T=9,u=t%T;
 const vg=ease((u-.9)/2)*(1-ease((u-7.2)/1.1));            /* gate voltage 0..1 */
 const on=ease((vg-.3)/.6);                                 /* drain current 0..1 */
 const s=Math.min(h/222,(wide?w-165:w)/470),cx=wide?w-172-218*s:w/2+6*s;
 const v=view(g,.16,.52,s,cx,h/2+22*s),D=62;
 const prof=(top,bot,col,o={})=>{                           /* extrude a cross-section along y */
  const P=top.concat(bot.slice().reverse());
  const[rx,rz]=top[top.length-1],[,rb]=bot[bot.length-1];
  v.face([[rx,-D,rb],[rx,D,rb],[rx,D,rz],[rx,-D,rz]],rgb(mix(col,NIGHT,.5)));
  for(let i=0;i<top.length-1;i++){const[a,b]=top[i],[c,d]=top[i+1];
   v.face([[a,-D,b],[c,-D,d],[c,D,d],[a,D,b]],rgb(mix(col,d>b?WHITE:NIGHT,d===b?.1:d>b?.2:.3)),rgb(mix(col,WHITE,.4),.35))}
  v.face(P.map(([x,z])=>[x,D,z]),rgb(mix(col,NIGHT,o.front??.16)),rgb(mix(col,WHITE,.5),.45));
 };
 const SI=[139,152,174],DI=[196,219,235],PV=[138,107,177],RED=[214,74,62],GATE=[21,151,184];
 /* soft floor shadow */
 const[fx,fy]=v.p(0,10,-4);g.save();g.translate(fx,fy);g.scale(1,.3);const sh=g.createRadialGradient(0,0,20*s,0,0,260*s);sh.addColorStop(0,'rgba(2,6,14,.75)');sh.addColorStop(1,'rgba(2,6,14,0)');g.fillStyle=sh;g.fillRect(-260*s,-260*s,520*s,520*s);g.restore();
 const X=200;
 prof([[-X,26],[X,26]],[[-X,0],[X,0]],SI);
 const dTop=[[-X,46],[-66,46],[-58,58],[58,58],[66,46],[X,46]];
 prof(dTop,[[-X,26],[X,26]],DI,{front:.08});
 const pTop=[[-X,64],[-72,64],[-64,76],[64,76],[72,64],[X,64]];
 prof(pTop,dTop,PV);
 /* gate, seen in the cut face */
 const gl=mix(GATE,[120,240,255],vg);
 g.save();g.shadowColor=rgb([80,225,255],vg);g.shadowBlur=22*s*vg;
 v.face([[-52,D,27],[52,D,27],[52,D,41],[-52,D,41]],rgb(gl),rgb(mix(gl,WHITE,.4),.7));g.restore();
 /* field lines from gate to film */
 if(vg>.02)for(let x=-42;x<=42;x+=14){const[a,b]=v.p(x,D,43),[c,d]=v.p(x,D,56);g.strokeStyle=rgb([10,120,165],vg*.75);g.lineWidth=1.3*s;g.setLineDash([3*s,2.5*s]);g.lineDashOffset=-t*7*s;g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke();g.setLineDash([])}
 /* conducting channel at the film / dielectric interface */
 g.save();g.shadowColor=rgb([255,205,90],on);g.shadowBlur=14*s;
 v.face([[-60,D,58.5],[60,D,58.5],[60,D,63],[-60,D,63]],rgb([255,214,110],on*.9));g.restore();
 v.face([[-24,-D,76],[24,-D,76],[24,D,76],[-24,D,76]],rgb([255,205,100],on*.42));
 /* source and drain on top of the film */
 prof([[-150,80],[-80,80],[-70,92],[-24,92]],[[-150,64],[-72,64],[-64,76],[-24,76]],RED,{front:.1});
 prof([[24,92],[70,92],[80,80],[150,80]],[[24,76],[64,76],[72,64],[150,64]],RED,{front:.1});
 /* carriers: source, down through the film, along the channel, up to the drain */
 const path=[[-46,84],[-46,61],[46,61],[46,84]],len=[23,92,23],sum=138;
 for(let i=0;i<13;i++){let q=((i/13+t*.21)%1)*sum,k=0;const e=clamp(Math.min(q,sum-q)/12);while(k<2&&q>len[k])q-=len[k++];
  const a=path[k],b=path[k+1],f=q/len[k],[x,y]=v.p(a[0]+(b[0]-a[0])*f,D,a[1]+(b[1]-a[1])*f);
  g.save();g.globalAlpha=on*e;g.shadowColor='#ffd76a';g.shadowBlur=7*s;g.fillStyle='#fffbe8';g.beginPath();g.arc(x,y,2.5*s,0,7);g.fill();g.restore()}
 const text=(str,x,z,col)=>{const[a,b]=v.p(x,D,z),[c,d]=v.p(x+10,D,z);g.save();g.translate(a,b);g.rotate(Math.atan2(d-b,c-a));g.font=`600 ${Math.max(10.5,12.5*s)}px "IBM Plex Sans",system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;g.fillText(str,0,0);g.restore()};
 text('Source',-112,72,'#fff');text('Drain',112,72,'#fff');text('Gate',0,34,vg>.5?'#062736':'#fff');
 if(!wide)return;
 /* live transfer curve */
 const gx=w-128,gy=h/2+44,gw=112,gh=88,I=q=>{const a=ease((q-.3)/.6);return a*.9+.04};
 g.strokeStyle='rgba(201,212,227,.55)';g.lineWidth=1.3;g.beginPath();g.moveTo(gx,gy-gh);g.lineTo(gx,gy);g.lineTo(gx+gw,gy);g.stroke();
 const line=(to,c,l)=>{g.beginPath();for(let q=0;q<=to+1e-6;q+=.02){const a=gx+q*gw*.94,b=gy-I(q)*gh*.94;q?g.lineTo(a,b):g.moveTo(a,b)}g.strokeStyle=c;g.lineWidth=l;g.stroke()};
 line(1,'rgba(159,176,199,.35)',1.5);line(vg,'#ffce5c',2.4);
 const dx=gx+vg*gw*.94,dy=gy-I(vg)*gh*.94;g.save();g.shadowColor='#ffce5c';g.shadowBlur=12;g.fillStyle='#fff';g.beginPath();g.arc(dx,dy,4,0,7);g.fill();g.restore();
 g.fillStyle='#b9c6d8';g.font='500 12px "IBM Plex Sans",system-ui,sans-serif';g.textAlign='center';g.textBaseline='alphabetic';g.fillText('Gate voltage',gx+gw/2,gy+17);
 g.save();g.translate(gx-8,gy-gh/2);g.rotate(-Math.PI/2);g.fillText('Drain current',0,0);g.restore();
}

/* ---- MEMS comb drive: shuttle on four bending springs ---- */
function comb(g,w,h,t){
 const s=Math.min(h/236,w/590),v=view(g,.13,.72,s,w-290*s,h/2-2*s);
 const d=15*Math.sin(t*1.5),L=clamp(-d/15),R=clamp(d/15);          /* shuttle position, side being driven */
 const SI=[150,166,190],MV=[226,182,92],BL=[92,200,255],z0=9,z1=23,Y=66;
 const fixed=a=>mix(SI,BL,a*.75);
 /* chip */
 v.box(-272,272,-104,104,-16,0,[38,58,92],.25);
 for(let x=-240;x<=240;x+=40)v.face([[x,-104,0],[x,104,0]],0,'rgba(140,175,220,.10)');
 const shade=(a,b,c,e)=>v.face([[a+5,c+7,.1],[b+5,c+7,.1],[b+5,e+7,.1],[a+5,e+7,.1]],'rgba(4,9,20,.45)');
 const fing=[];for(let i=-5;i<=5;i++)fing.push([i*12,i%2===0]);           /* even = moving */
 for(const[y,m]of fing)for(const q of[-1,1]){const a=m?[q*78+d,q*152+d]:[q*96,q*178];shade(Math.min(...a),Math.max(...a),y-3,y+3)}
 shade(-226,-176,-Y,Y);shade(176,226,-Y,Y);shade(-78+d,-60+d,-Y,Y);shade(60+d,78+d,-Y,Y);shade(-60+d,60+d,-11,11);
 const glow=(a,f)=>{g.save();if(a>.02){g.shadowColor=rgb(BL,a*.9);g.shadowBlur=16*s*a}f();g.restore()};
 const side=(q,a)=>{for(const[y,m]of fing){
   if(m)v.box(Math.min(q*78,q*152)+d,Math.max(q*78,q*152)+d,y-3,y+3,z0,z1,MV);
   else v.box(Math.min(q*96,q*178),Math.max(q*96,q*178),y-3,y+3,z0,z1,fixed(a))}};
 const spring=(x,ya,yb)=>{                                            /* clamped-guided beam, S-shaped */
  const N=12,at=i=>{const q=i/N,y=ya+(yb-ya)*q,f=ya<yb&&ya<0||ya>yb?3*q*q-2*q*q*q:0;return[x+d*f,y]};
  const pt=[];for(let i=0;i<=N;i++)pt.push(at(i));if(ya>yb)pt.reverse();
  v.face(pt.map(([a,y])=>[a+6,y+6,.1]).concat(pt.map(([a,y])=>[a+10,y+6,.1]).reverse()),'rgba(4,9,20,.4)');
  for(let i=0;i<N;i++){const[a,y]=pt[i],[b,e]=pt[i+1];v.face([[a+2.2,y,z0],[b+2.2,e,z0],[b+2.2,e,z1],[a+2.2,y,z1]],rgb(mix(MV,NIGHT,.6)),rgb(mix(MV,NIGHT,.6)))}
  v.face(pt.map(([a,y])=>[a-2.2,y,z1]).concat(pt.map(([a,y])=>[a+2.2,y,z1]).reverse()),rgb(mix(MV,WHITE,.15)))};
 const anchor=(x,y)=>{shade(x-15,x+15,y-9,y+9);v.box(x-15,x+15,y-9,y+9,0,z1,SI)};
 glow(L,()=>v.box(-226,-178,-Y,Y,0,z1,fixed(L)));side(-1,L);
 v.box(-78+d,-60+d,-Y,Y,z0,z1,MV);
 for(const x of[-34,34]){anchor(x,-88);spring(x,-79,-11)}
 v.box(-60+d,60+d,-11,11,z0,z1,MV);
 for(let x=-45;x<=45;x+=18){const[a,b]=v.p(x+d,0,z1);g.fillStyle='rgba(20,26,40,.8)';g.beginPath();g.ellipse(a,b,3.4*s,2.3*s,.1,0,7);g.fill()}
 for(const x of[-34,34]){spring(x,79,11);anchor(x,88)}
 v.box(60+d,78+d,-Y,Y,z0,z1,MV);
 side(1,R);glow(R,()=>v.box(178,226,-Y,Y,0,z1,fixed(R)));
}

/* ---- turning wafer: each die catches the light in turn ---- */
const DIES=(()=>{const a=[],P=19,W=17;for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){const x=i*P,y=j*P;if(Math.hypot(Math.abs(x)+W/2,Math.abs(y)+W/2)<112)a.push([x,y,W/2])}return a})();
const disc=(g,x,y,r,k,fill,line)=>{g.beginPath();g.ellipse(x,y,r,r*k,0,0,7);if(fill){g.fillStyle=fill;g.fill()}if(line){g.strokeStyle=line;g.lineWidth=.8;g.stroke()}};
/* upright cylinder from yb (bottom) up to yt */
const can=(g,x,yb,yt,r,k,cols,top,line)=>{const m=g.createLinearGradient(x-r,0,x+r,0);cols.forEach((c,i)=>m.addColorStop(i/(cols.length-1),c));
 g.fillStyle=m;g.beginPath();g.moveTo(x-r,yt);g.lineTo(x-r,yb);g.ellipse(x,yb,r,r*k,0,Math.PI,0,true);g.lineTo(x+r,yt);g.closePath();g.fill();disc(g,x,yt,r,k,top,line)};
const STEEL=['#56627a','#c3ccd9','#8d99ae','#4a556b'];
function wafer(g,w,h,t){
 const tilt=.62,k=Math.sin(tilt),s=Math.min((h-34)/(240*k),w/270),cx=w>400?w-132*s-(w-400)/5:w/2,cy=h/2-5,a=t*.22;
 const sh=g.createRadialGradient(0,0,20,0,0,150*s);sh.addColorStop(0,'rgba(2,6,14,.8)');sh.addColorStop(1,'rgba(2,6,14,0)');g.save();g.translate(cx,cy+26*s);g.scale(1,k);g.fillStyle=sh;g.fillRect(-150*s,-150*s,300*s,300*s);g.restore();
 can(g,cx,cy+22*s,cy+8*s,62*s,k,STEEL,'#8d99ae');                     /* chuck */
 can(g,cx,cy+4*s,cy,120*s,k,['#39455c','#aab6c8','#6d7a92','#2f3a4f'],'#3a4a68','rgba(225,235,250,.75)');
 const ca=Math.cos(a),sa=Math.sin(a),P=(x,y)=>[cx+s*(x*ca-y*sa),cy+s*k*(x*sa+y*ca)];
 const q=t*.55;                                                       /* light sweeps across */
 for(const[x,y,r]of DIES){
  const X=(x*ca-y*sa)/112,Y=(x*sa+y*ca)/112;
  const ph=X*1.1+Y*.7+q,gl=Math.pow(.5+.5*Math.cos(X*2.4-Y*1.5-t*.9),5);
  g.fillStyle=`hsl(${200+75*Math.sin(ph*1.6)} ${48+22*gl}% ${34+36*gl}%)`;
  const c=[[x-r,y-r],[x+r,y-r],[x+r,y+r],[x-r,y+r]].map(v=>P(...v));
  g.beginPath();c.forEach((v,i)=>i?g.lineTo(...v):g.moveTo(...v));g.closePath();g.fill();
  g.strokeStyle=`rgba(235,245,255,${.16+.3*gl})`;g.lineWidth=.6;g.beginPath();      /* a hint of circuit blocks */
  for(const[u,v]of[[-.15,0],[.45,1]]){const m=v?P(x-r,y+r*u):P(x+r*u,y-r),n=v?P(x+r*(-.15),y+r*u):P(x+r*u,y+r);g.moveTo(...m);g.lineTo(...n)}g.stroke()}
 const[nx,ny]=P(0,118);g.fillStyle='#0b1628';g.beginPath();g.ellipse(nx,ny,4*s,4*s*k,0,0,7);g.fill();   /* notch */
 g.save();g.beginPath();g.ellipse(cx,cy,120*s,120*s*k,0,0,7);g.clip();g.globalCompositeOperation='screen';
 const lx=cx+Math.sin(t*.45)*95*s,m=g.createLinearGradient(lx-60*s,cy-30*s,lx+60*s,cy+30*s);m.addColorStop(0,'rgba(255,255,255,0)');m.addColorStop(.5,'rgba(215,235,255,.3)');m.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=m;g.fillRect(cx-130*s,cy-130*s,260*s,260*s);g.restore();
}

/* ---- sputter chamber: a film stack growing layer by layer ---- */
const FILM=[[76,201,192],[227,167,47],[138,107,177],[92,160,235]];
function chamber(g,w,h,t){
 const wide=w>540,T=16,u=t%T,grow=clamp(u/12.5,0,1)*4,fade=1-ease((u-14.6)/1.2),k=.24,on=ease(u/.5)*(1-ease((u-12.5)/.7));
 const s=h/208,cx=wide?w-330*s:w/2,top=26*s,bot=170*s,R=112*s;
 disc(g,cx,bot+12*s,R*1.3,.2,'rgba(2,6,14,.5)');
 can(g,cx,bot+13*s,bot,R+9*s,k,STEEL,'#3b475d','rgba(225,235,250,.5)');      /* base flange */
 g.fillStyle='rgba(12,20,38,.72)';g.beginPath();g.moveTo(cx-R,top);g.lineTo(cx-R,bot);g.ellipse(cx,bot,R,R*k,0,Math.PI,0,true);g.lineTo(cx+R,top);g.closePath();g.fill();
 /* wafer on its stage */
 const wy=146*s,wr=70*s,lh=5*s;
 can(g,cx,bot,wy+5*s,24*s,k,STEEL,'#8d99ae');can(g,cx,wy+7*s,wy,wr+5*s,k,STEEL,'#aab6c8','rgba(255,255,255,.4)');
 g.save();g.globalAlpha=fade;
 for(let i=0;i<4;i++){const f=clamp(grow-i);if(f<=0)break;const c=FILM[i],y=wy-i*lh;can(g,cx,y,y-lh*f,wr,k,[rgb(mix(c,NIGHT,.5)),rgb(mix(c,WHITE,.25)),rgb(c),rgb(mix(c,NIGHT,.55))],rgb(mix(c,WHITE,.12)),rgb(mix(c,WHITE,.5),.6))}
 g.restore();
 const fy=wy-lh*grow*(fade>0?1:0),li=Math.min(3,Math.floor(grow)),col=FILM[li],ty=52*s;
 /* plasma under the target */
 const pl=g.createRadialGradient(0,0,4*s,0,0,84*s);pl.addColorStop(0,`rgba(206,150,255,${.85*on})`);pl.addColorStop(.45,`rgba(140,84,246,${.42*on})`);pl.addColorStop(1,'rgba(122,92,240,0)');
 g.save();g.translate(cx,ty+17*s);g.scale(1,.38+.02*Math.sin(t*9));g.fillStyle=pl;g.fillRect(-90*s,-90*s,180*s,180*s);g.restore();
 /* target on its cathode */
 can(g,cx,ty-7*s,top-4*s,40*s,k,STEEL,'#8d99ae');can(g,cx,ty,ty-7*s,58*s,k,[rgb(mix(col,NIGHT,.55)),rgb(mix(col,WHITE,.3)),rgb(col),rgb(mix(col,NIGHT,.55))],rgb(col));
 /* atoms travelling from target to wafer */
 for(let i=0;i<46;i++){const r1=rnd(i+1),r2=rnd(i+101),f=(t*(.34+.12*r2)+r1)%1,x0=(r2-.5)*96,x1=(rnd(i+201)-.5)*124,z=Math.sin(i*2.4)*.8;
  const yy=ty+5*s+(fy-ty-5*s)*f+z*wr*k*f*.8;g.globalAlpha=on*Math.min(1,f*6,(1-f)*8);g.fillStyle=rgb(mix(col,WHITE,.4));g.beginPath();g.arc(cx+(x0+(x1-x0)*f)*s,yy,1.9*s,0,7);g.fill()}
 g.globalAlpha=1;
 /* glass wall */
 const gl=g.createLinearGradient(cx-R,0,cx+R,0);[[0,.34],[.07,.1],[.16,.2],[.24,.02],[.8,.02],[.93,.12],[1,.3]].forEach(([p,a])=>gl.addColorStop(p,`rgba(190,215,245,${a})`));
 g.fillStyle=gl;g.beginPath();g.moveTo(cx-R,top);g.lineTo(cx-R,bot);g.ellipse(cx,bot,R,R*k,0,Math.PI,0,true);g.lineTo(cx+R,top);g.closePath();g.fill();
 /* lid: ring seen from above, cathode through it */
 can(g,cx,top+9*s,top-2*s,R+9*s,k*.5,STEEL,'#7e8ba2','rgba(225,235,250,.5)');can(g,cx,top-3*s,top-16*s,30*s,k*.5,STEEL,'#aab6c8');
 if(!wide)return;
 /* magnified cross-section of the same film */
 const bw=124*s,bx=w-bw-4*s,by=158*s,bh=24*s,L=21*s;
 g.setLineDash([3,4]);g.strokeStyle='rgba(201,212,227,.45)';g.lineWidth=1;g.beginPath();g.moveTo(cx+wr+3*s,wy-lh*4);g.lineTo(bx-5*s,by-4*L);g.moveTo(cx+wr+5*s,wy+5*s);g.lineTo(bx-5*s,by+bh);g.stroke();g.setLineDash([]);
 const lab=(str,y,c)=>{g.fillStyle=c;g.font=`600 ${Math.max(11,12*s)}px "IBM Plex Sans",system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(str,bx+bw/2,y)};
 g.fillStyle='#8b98ae';g.fillRect(bx,by,bw,bh);lab('Wafer',by+bh/2+.5,'#0b1628');
 g.save();g.globalAlpha=fade;for(let i=0;i<4;i++){const f=clamp(grow-i);if(f<=0)break;const y=by-i*L;g.fillStyle=rgb(FILM[i]);
  if(f<1){const n=14,cw=bw/n;for(let j=0;j<n;j++){const q=clamp(f*1.25-.25*((j*.618)%1))*L;g.fillRect(bx+j*cw,y-q,cw+.5,q)}}else{g.fillRect(bx,y-L,bw,L)}
  g.globalAlpha=fade*ease((f-.85)/.15);lab('Layer '+(i+1),y-L/2+.5,i==2?'#fff':'#0b1628');g.globalAlpha=fade}
 g.restore();
}

/* ---- photoconductor under light, with its I–V line ---- */
function photo(g,w,h,t){
 const wide=w>540,T=8,u=t%T,li=ease((u-1)/1.6)*(1-ease((u-6)/1.2));
 const s=Math.min(h/215,(wide?w-175:w)/430),cx=wide?w-182-200*s:w/2,v=view(g,.14,.6,s,cx,h/2+36*s),D=70;
 const[fx,fy]=v.p(0,10,-6);g.save();g.translate(fx,fy);g.scale(1,.34);const sh=g.createRadialGradient(0,0,20*s,0,0,240*s);sh.addColorStop(0,'rgba(2,6,14,.75)');sh.addColorStop(1,'rgba(2,6,14,0)');g.fillStyle=sh;g.fillRect(-240*s,-240*s,480*s,480*s);g.restore();
 v.box(-180,180,-D,D,0,20,[150,184,208],.5);                                  /* glass */
 v.box(-164,164,-D+6,D-6,20,34,mix([112,82,150],[150,112,200],li),.4);          /* perovskite film */
 const AU=[226,178,78];
 /* lit gap */
 g.save();g.shadowColor=rgb([190,255,170],li);g.shadowBlur=22*s*li;v.face([[-42,-D+6,34.2],[42,-D+6,34.2],[42,D-6,34.2],[-42,D-6,34.2]],rgb([196,246,150],li*.6));g.restore();
 v.box(-150,-42,-D+14,D-14,34,42,AU,.5);
 /* free carriers drift to opposite contacts */
 for(let i=0;i<14;i++){const e=i%2?1:-1,f=(t*.33+(i*.618)%1)%1,y=-46+((i*37)%93),[x,yy]=v.p(e*(-36+72*f),y,38);
  g.globalAlpha=li*Math.min(1,f*6,(1-f)*6);g.fillStyle=e>0?'#ffffff':'#ff7a66';g.strokeStyle='rgba(8,16,30,.55)';g.lineWidth=.8;g.beginPath();g.arc(x,yy,3.1*s,0,7);g.fill();g.stroke()}g.globalAlpha=1;
 v.box(42,150,-D+14,D-14,34,42,AU,.5);
 const lab=(str,x,y,c,z=12.5)=>{const[a,b]=v.p(x,y,42),[c1,d]=v.p(x+10,y,42);g.save();g.translate(a,b);g.rotate(Math.atan2(d-b,c1-a));g.font=`700 ${Math.max(11,z*s)}px "IBM Plex Sans",system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(str,0,0);g.restore()};
 lab('−',-96,0,'#2b1d00',24);lab('+',96,0,'#2b1d00',24);
 /* light cone and photons */
 const A=v.p(-44,-4,35),B=v.p(44,4,35),tx=(A[0]+B[0])/2,lg=g.createLinearGradient(0,0,0,A[1]);lg.addColorStop(0,'rgba(190,255,150,0)');lg.addColorStop(.35,`rgba(190,255,150,${.5*li})`);lg.addColorStop(1,`rgba(190,255,150,${.14*li})`);
 g.save();g.globalCompositeOperation='screen';g.fillStyle=lg;g.beginPath();g.moveTo(tx-20*s,0);g.lineTo(tx+20*s,0);g.lineTo(B[0]+4*s,B[1]);g.ellipse(tx,(A[1]+B[1])/2,48*s,26*s,0,0,Math.PI);g.closePath();g.fill();g.restore();
 g.strokeStyle='#e6ffc9';g.lineWidth=1.7*s;g.lineCap='round';for(let i=0;i<5;i++){const f=(t*.55+i*.37)%1,o=(i-2)/2,x=tx+o*(14+20*f)*s,y=(A[1]-4*s)*f;g.globalAlpha=li*Math.min(1,f*5,(1-f)*5);
  g.beginPath();for(let q=0;q<=16;q++){const yy=y-16*s+q*1.4*s,xx=x+Math.sin(q*1.15+t*6)*2.4*s;q?g.lineTo(xx,yy):g.moveTo(xx,yy)}g.stroke()}g.globalAlpha=1;
 if(!wide)return;
 const gx=w-72,gy=h/2-4,a=58,b=52,F='500 12px "IBM Plex Sans",system-ui,sans-serif';
 g.strokeStyle='rgba(201,212,227,.55)';g.lineWidth=1.3;g.beginPath();g.moveTo(gx-a,gy);g.lineTo(gx+a,gy);g.moveTo(gx,gy-b);g.lineTo(gx,gy+b);g.stroke();
 const ln=(m,c,l)=>{g.strokeStyle=c;g.lineWidth=l;g.beginPath();g.moveTo(gx-a*.92,gy+m*b*.9);g.lineTo(gx+a*.92,gy-m*b*.9);g.stroke()};
 ln(.05,'rgba(159,176,199,.7)',1.5);const m=.05+.9*li;ln(m,'#c9f59a',2.4);
 g.save();g.shadowColor='#c9f59a';g.shadowBlur=12;g.fillStyle='#fff';g.beginPath();g.arc(gx+a*.92,gy-m*b*.9,4,0,7);g.fill();g.restore();
 g.fillStyle='#b9c6d8';g.font=F;g.textBaseline='alphabetic';g.textAlign='center';g.fillText('Voltage',gx,gy+b+17);g.save();g.translate(gx-a-9,gy);g.rotate(-Math.PI/2);g.fillText('Current',0,0);g.restore();
}

const art={tft:[tft,5.2],comb:[comb,.7],wafer:[wafer,2],chamber:[chamber,8.6],photo:[photo,4.5]};                            /* drawing, still moment in seconds */
document.querySelectorAll('.phead[data-art]').forEach(head=>{
 const[draw,rest]=art[head.dataset.art]||[];if(!draw)return;
 head.classList.add('art');
 const box=document.createElement('div'),cv=document.createElement('canvas'),b=document.createElement('button');
 box.className='hart';box.setAttribute('aria-hidden','true');box.append(cv);b.type='button';b.className='hpause';head.append(box,b);
 const g=cv.getContext('2d');let w=0,h=0,t=rest,last=0,seen=true,paused=still.matches,raf=0;
 const paint=()=>{if(!w)return;const r=Math.min(devicePixelRatio||1,2);g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,w,h);draw(g,w,h,t)};
 const tick=now=>{raf=0;if(paused||!seen)return;const e=now-last;if(e>30){t+=Math.min(e,100)/1000;last=now;paint()}raf=requestAnimationFrame(tick)};
 const go=()=>{if(!raf&&!paused&&seen){last=performance.now();raf=requestAnimationFrame(tick)}};
 const label=()=>{b.setAttribute('aria-label',paused?'Play animation':'Pause animation');b.innerHTML=`<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="${paused?'M8 5v14l11-7z':'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z'}"/></svg>`};
 b.addEventListener('click',()=>{paused=!paused;label();go()});
 still.addEventListener('change',()=>{paused=still.matches;label();go()});
 new ResizeObserver(()=>{w=box.clientWidth;h=box.clientHeight;const r=Math.min(devicePixelRatio||1,2);cv.width=w*r;cv.height=h*r;paint()}).observe(box);
 new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;go()}).observe(head);
 document.fonts?.ready.then(paint);label();go();
 head.artSeek=s=>{paused=true;t=s;paint()};                            /* for checking single moments */
});
})();
