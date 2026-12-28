/* Ritar kroppar som står på varandra. Ritkoden kommer från Sammansatta kroppar i PPTools (ritafigurer/sammansatta3d).
     Kropp.TY, DEF, IC, PS   namn, förvalda mått, ikoner och färdiga exempel
     Kropp.ny(t, o)          en ny del av sorten t
     Kropp.rita(delar, o)    ritar delarna nedifrån och upp
   Texternas nycklar: h0 = höjden på del 0, m0 = måtten, n0 = namnet, g0 = hålet, H = totala höjden */
const Kropp = (() => {
/* eslint-disable */
let W=640,H=480;const KC=.5*Math.cos(.7),KS=.5*Math.sin(.7),U=[-KC,1,-KS],RY=.3;
const num=s=>parseFloat(String(s).replace(',','.')),fmt=n=>String(+(+n).toFixed(2)).replace('.',',');
const sub=(a,b)=>a.map((z,i)=>z-b[i]),dot=(a,b)=>a.reduce((s,z,i)=>s+z*b[i],0),cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const gr=c=>{if(!c||c=='none')return c;const n=parseInt(c.slice(1),16),y=.3*(n>>16)+.59*(n>>8&255)+.11*(n&255),v=Math.round(255-(255-y)*.55);return'#'+(v*65793).toString(16).padStart(6,'0')};
const mix=(c,k)=>{const n=parseInt(c.slice(1),16),f=v=>Math.round(v+(255-v)*k);return'#'+((1<<24)+(f(n>>16)<<16)+(f(n>>8&255)<<8)+f(n&255)).toString(16).slice(1)};
const TY={box:'Rätblock',prism:'Prisma',pyr:'Pyramid',cyl:'Cylinder',cone:'Kon',icone:'Kon upp och ned',hemi:'Halvklot',sph:'Klot'},POLY=['box','prism','pyr'],FLAT={box:1,cyl:1,icone:1};
const DEF={box:{w:5,d:4,h:3},prism:{w:5,d:4,h:3},pyr:{w:4,d:4,h:4},cyl:{r:2,h:4},cone:{r:2,h:3},icone:{r:2,h:3},hemi:{r:2},sph:{r:2}};
const PAL=['#66C7C2','#F4A261','#EC6095','#306BF0','#bfbfbf','#ffffff'];
const IC={box:'<path d="M5 12h16v16H5ZM5 12l6-6h16l-6 6M21 12l6-6v16l-6 6"/>',prism:'<path d="M4 26h14l-7-14ZM11 12l10-6M18 26l10-6M21 6l7 14"/>',pyr:'<path d="M4 24h16l8-6H12ZM16 5L4 24M16 5l4 19M16 5l12 13"/>',cyl:'<ellipse cx="16" cy="8" rx="10" ry="4"/><path d="M6 8v16a10 4 0 0 0 20 0V8"/>',cone:'<path d="M6 24a10 4 0 0 0 20 0M16 4L6 24M16 4l10 20"/>',icone:'<ellipse cx="16" cy="8" rx="10" ry="4"/><path d="M6 8L16 28L26 8"/>',hemi:'<path d="M4 22a12 12 0 0 1 24 0Z"/><path d="M4 22a12 4 0 0 0 24 0" stroke-dasharray="3 3"/>',sph:'<circle cx="16" cy="16" r="12"/><path d="M4 16a12 4 0 0 0 24 0"/>'};
let S=[],NK=null;
const esc2=q=>String(q).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const UF={mm:.001,cm:.01,dm:.1,m:1,km:1000},cvu=(v,a,b)=>{const x=UF[String(a).trim().toLowerCase()],y=UF[String(b).trim().toLowerCase()];return x&&y?v*x/y:v},labU=(o,v,own,nu)=>{own=(own||'').trim();const x=own?cvu(v,o.unit,own):v,un=own||(o.um==0?o.unit:'');return fmt(x)+(un&&!nu?' '+un:'')};
const mk=(t,c,o)=>({t,...DEF[t],c:c||PAL[S.length%4],lab:'',lh:'',hole:{t:0,r:1,dp:''},...o});
const ht=p=>p.t=='hemi'?p.r:p.t=='sph'?2*p.r:p.h;
const PS={'Cylinder på rätblock':()=>[mk('box',PAL[0],{w:6,d:4,h:3}),mk('cyl',PAL[1],{r:1.5,h:3})],'Halvklot på cylinder':()=>[mk('cyl',PAL[0],{r:2,h:4}),mk('hemi',PAL[1],{r:2})],'Kon på cylinder':()=>[mk('cyl',PAL[0],{r:2,h:3}),mk('cone',PAL[1],{r:2,h:3})],'Glasstrut':()=>[mk('icone',PAL[1],{r:2,h:4}),mk('hemi',PAL[2],{r:2})],'Pyramid på kub':()=>[mk('box',PAL[0],{w:4,d:4,h:4}),mk('pyr',PAL[1],{w:4,d:4,h:3})],'Kub med hål':()=>[mk('box',PAL[0],{w:5,d:5,h:5,hole:{t:1,r:1.2,dp:'3'}})],'Rätblock':()=>[mk('box',PAL[0])]};
let SK=0;
function fig(o){const Z=[];let z=0;S.forEach(p=>{Z.push(z);z+=ht(p)});const pts=[];
S.forEach((p,i)=>{const a=Z[i],b=a+ht(p);
if(POLY.includes(p.t)){const w=p.w/2,d=p.d/2;[[-w,-d],[w,-d],[w,d],[-w,d]].forEach(([x,y])=>{pts.push([x+y*KC,a+y*KS]);if(p.t!='pyr')pts.push([x+y*KC,b+y*KS])});if(p.t=='pyr')pts.push([0,b])}
else if(p.t=='sph')pts.push([-p.r,a+p.r],[p.r,a+p.r],[0,a],[0,b]);
else if(p.t=='icone')pts.push([-p.r,b],[p.r,b],[0,b+RY*p.r],[0,a]);
else{pts.push([-p.r,a],[p.r,a],[0,a-RY*p.r]);if(p.t=='cyl')pts.push([-p.r,b],[p.r,b],[0,b+RY*p.r]);else pts.push([0,b])}});
const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]),minx=Math.min(...xs),maxx=Math.max(...xs),minz=Math.min(...zs),maxz=Math.max(...zs),
s=SK=Math.min((W-230)/((maxx-minx)||1),(H-110)/((maxz-minz)||1)),ox=W/2-s*(minx+maxx)/2,oy=H/2+s*(minz+maxz)/2,P3=(x,y,zz)=>[ox+s*(x+y*KC),oy-s*(zz+y*KS)];
const sw=`stroke="${o.s}" stroke-width="${o.w}"`,dsh=' stroke-dasharray="6 5"',u=o.unit?' '+o.unit:'',fc=p=>{const c=mix(p.c,o.lj);return o.bw?gr(c):c};
const lab=(v,own,nu)=>labU(o,v,own,nu);
const T=(x,y,t,a)=>Text.rita(NK,x,y,t,{fs:o.fs,s:o.s,a});
const L=(a,b,c,d,x)=>`<line x1="${a.toFixed(1)}" y1="${b.toFixed(1)}" x2="${c.toFixed(1)}" y2="${d.toFixed(1)}" ${sw} ${x||''}/>`;
const ah=(x,y,dy)=>`<path d="M${x} ${y} L${x-3.5} ${y-dy*9} L${x+3.5} ${y-dy*9}Z" fill="${o.s}"/>`;
const poly=(V,F,col)=>{const Pp=V.map(v=>P3(...v)),c=V.reduce((a,v)=>a.map((q,k)=>q+v[k]/V.length),[0,0,0]);let r='';
F.forEach(ix=>{const[a,b,d]=ix.map(k=>V[k]);let n=cr(sub(b,a),sub(d,a));const m=ix.reduce((t,k)=>t.map((q,j)=>q+V[k][j]/ix.length),[0,0,0]);if(dot(n,sub(m,c))<0)n=n.map(q=>-q);const l=Math.hypot(...n);n=n.map(q=>q/l);if(dot(n,U)>=-1e-9)return;
const pp=ix.map(k=>Pp[k].map(q=>q.toFixed(1)).join(',')).join(' ');r+=`<polygon points="${pp}" fill="${n[2]>.5?mix(col,.25):col}" ${sw} stroke-linejoin="round"/>`;if(n[0]>.25&&n[2]<=.5)r+=`<polygon points="${pp}" fill="#000" fill-opacity=".1"/>`});return r};
let out='';
S.forEach((p,i)=>{const a=Z[i],b=a+ht(p),col=fc(p),dash=o.sep&&i>0;let g='';
if(p.t=='box'||p.t=='prism'||p.t=='pyr'){const w=p.w/2,d=p.d/2;
if(p.t=='box')g=poly([[-w,-d,a],[w,-d,a],[w,d,a],[-w,d,a],[-w,-d,b],[w,-d,b],[w,d,b],[-w,d,b]],[[0,1,2,3],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],col);
else if(p.t=='prism')g=poly([[-w,-d,a],[w,-d,a],[0,d,a],[-w,-d,b],[w,-d,b],[0,d,b]],[[0,1,2],[3,4,5],[0,1,4,3],[1,2,5,4],[2,0,3,5]],col);
else g=poly([[-w,-d,a],[w,-d,a],[w,d,a],[-w,d,a],[0,0,b]],[[0,1,2,3],[0,1,4],[1,2,4],[2,3,4],[3,0,4]],col)}
else{const[cx,yb]=P3(0,0,a),yt=P3(0,0,b)[1],R=p.r*s,ry=R*RY,front=`<path d="M${cx-R} ${yb} A${R} ${ry} 0 0 0 ${cx+R} ${yb}" fill="none" ${sw}${dash?dsh:''}/>`;
if(p.t=='cyl')g=`<path d="M${cx-R} ${yt} V${yb} A${R} ${ry} 0 0 0 ${cx+R} ${yb} V${yt} Z" fill="${col}"/>`+L(cx-R,yt,cx-R,yb)+L(cx+R,yt,cx+R,yb)+front+`<ellipse cx="${cx}" cy="${yt}" rx="${R}" ry="${ry}" fill="${mix(col,.25)}" ${sw}/>`;
else if(p.t=='icone')g=`<path d="M${cx-R} ${yt} L${cx} ${yb} L${cx+R} ${yt}Z" fill="${col}"/>`+L(cx-R,yt,cx,yb)+L(cx+R,yt,cx,yb)+`<ellipse cx="${cx}" cy="${yt}" rx="${R}" ry="${ry}" fill="${mix(col,.25)}" ${sw}/>`;
else if(p.t=='cone')g=`<path d="M${cx-R} ${yb} A${R} ${ry} 0 0 0 ${cx+R} ${yb} L${cx} ${yt} Z" fill="${col}"/>`+L(cx-R,yb,cx,yt)+L(cx+R,yb,cx,yt)+front;
else if(p.t=='hemi'){g=`<path d="M${cx-R} ${yb} A${R} ${R} 0 0 1 ${cx+R} ${yb} A${R} ${ry} 0 0 1 ${cx-R} ${yb}Z" fill="${col}"/><path d="M${cx-R} ${yb} A${R} ${R} 0 0 1 ${cx+R} ${yb}" fill="none" ${sw}/>`+front;
if(o.rest)g+=`<path d="M${cx-R} ${yb} A${R} ${R} 0 0 0 ${cx+R} ${yb}" fill="none" ${sw}${dsh} opacity=".7"/>`}
else{const cy=P3(0,0,a+p.r)[1];g=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="${col}" ${sw}/><path d="M${cx-R} ${cy} A${R} ${ry} 0 0 0 ${cx+R} ${cy}" fill="none" ${sw}/><path d="M${cx-R} ${cy} A${R} ${ry} 0 0 1 ${cx+R} ${cy}" fill="none" ${sw}${dsh} opacity=".7"/>`}}
if(i==S.length-1&&p.hole.t&&FLAT[p.t]){const T0=P3(0,0,b),mr=p.t=='cyl'||p.t=='icone'?p.r:Math.min(p.w,p.d)/2,rr=Math.min(p.hole.r,mr*.95)*s,r2=rr*RY,hh=ht(p),dp=Math.min(num(p.hole.dp)>0?num(p.hole.dp):hh,hh),dd=(p.hole.t==3?Math.min(p.hole.r,mr*.95):dp)*s;
g+=`<ellipse cx="${T0[0]}" cy="${T0[1]}" rx="${rr}" ry="${r2}" fill="${o.bw?'#e8e8e8':'#d9d9d9'}" ${sw}/>`;
if(o.hid){if(p.hole.t==1)g+=L(T0[0]-rr,T0[1],T0[0]-rr,T0[1]+dd,dsh)+L(T0[0]+rr,T0[1],T0[0]+rr,T0[1]+dd,dsh)+`<path d="M${T0[0]-rr} ${T0[1]+dd} A${rr} ${r2} 0 0 0 ${T0[0]+rr} ${T0[1]+dd}" fill="none" ${sw}${dsh}/>`;
else if(p.hole.t==2)g+=L(T0[0]-rr,T0[1],T0[0],T0[1]+dd,dsh)+L(T0[0]+rr,T0[1],T0[0],T0[1]+dd,dsh);
else g+=`<path d="M${T0[0]-rr} ${T0[1]} A${rr} ${rr} 0 0 0 ${T0[0]+rr} ${T0[1]}" fill="none" ${sw}${dsh}/>`}}
out+=`<g data-del="${i}">${g}</g>`});
const xl=ox+s*minx-46,xr=ox+s*maxx+18,dimv=(y2,y1,t,x)=>L(x,y2,x,y1)+ah(x,y2,-1)+ah(x,y1,1)+T(x-8,(y1+y2)/2,t,'end');
if(o.hm==1)S.forEach((p,i)=>{if(p.t=='hemi'||p.t=='sph'||(p.lh=='-'&&!o.red))return;NK='h'+i;const q=dimv(oy-s*(Z[i]+p.h),oy-s*Z[i],p.lh&&p.lh!='-'?p.lh:lab(p.h,p.uh),xl);out+=p.lh=='-'?`<g class="dold">${q}</g>`:q});
else if(o.hm==2){const zt=S.reduce((q,p)=>q+ht(p),0);NK='H';out+=dimv(oy-s*zt,oy,lab(zt,''),xl)}
S.forEach((p,i)=>{const ln=[];if(o.nm)ln.push([TY[p.t],'n']);
if(o.md){let d=p.lab;if(!d||(d=='-'&&o.red))d=POLY.includes(p.t)?lab(p.w,p.un,1)+' × '+lab(p.d,p.un):'r = '+lab(p.r,p.un);if(d!=='-')ln.push([d,'m']);
if(i==S.length-1&&p.hole.t&&FLAT[p.t])ln.push(['Hål: r = '+lab(p.hole.r,p.un)+(p.hole.t==3?'':', '+(num(p.hole.dp)>0&&num(p.hole.dp)<ht(p)?'djup '+lab(num(p.hole.dp),p.un):'genomgående')),'g'])}
const ym=oy-s*(Z[i]+ht(p)/2);ln.forEach((t,k)=>{NK=t[1]+i;const q=T(xr,ym+(k-(ln.length-1)/2)*o.fs*1.3,t[0],'start');out+=t[1]=='m'&&p.lab=='-'?`<g class="dold">${q}</g>`:q})});
return out}
/* eslint-enable */
  return { TY, POLY, FLAT, DEF, IC, PS, mix, gra: gr, ny(t, o) { S = []; return mk(t, null, o); }, start(n) { S = []; return PS[n](); },
    rita(delar, o) { S = delar; return { kod: fig(o), skala: SK }; } };
})();
if (typeof module !== 'undefined') module.exports = Kropp;
