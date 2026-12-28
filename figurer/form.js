/* Egna former på ett rutnät: hörn, sidor (raka eller bågar), cirklar, hål och hjälplinjer.
   Reglerna kommer från Sammansatta figurer i PPTools (ritafigurer/sammansatta2d).
   En form är { N: hörn, E: sidor, K: hjälplinjer, A: vinklar, CIR: cirklar, texter, flytt, lista, egna, unit, per, names, len, rv, dots, snap }.
   Rutnätet är 22 × 16 rutor och en ruta är 40 enheter i bilden. per är hur lång en ruta är i verkligheten.
     Form.start(namn), Form.av(punkter, per, enhet)   en ny form
     Form.rita(d, o)                                   svg-kod: b = figuren, l = texterna
     Form.fast(d, i, sort, val)                        lägger till eller drar bort en del på sida i, lämnar en felmening om det inte går
     Form.sida, flytta, mitt, hornNytt, hornBort       ändrar formen
   Texternas nycklar: e = sida, c = hjälplinje, k = cirkel, a = vinkel, n = hörn */
const Form = (() => {
/* eslint-disable */
let GW=22,GH=16,SNAP=1,FEL='';const C=40,OX=40,OY=40,W=OX*2+GW*C,H=OY*2+GH*C,ABC='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const fmt=n=>String(+n.toFixed(2)).replace('.',',').replace('-','−'),num=s=>parseFloat(String(s).replace(',','.')),msg=t=>{FEL=t};
const PS={'Rektangel':[[5,3],[11,3],[11,7],[5,7]],'Kvadrat':[[6,3],[10,3],[10,7],[6,7]],'L-form':[[1,1],[4,1],[4,4],[8,4],[8,7],[1,7]],'T-form':[[1,1],[9,1],[9,3],[6,3],[6,8],[4,8],[4,3],[1,3]],'Hus':[[1,4],[5,1],[9,4],[9,8],[1,8]],'Trapets':[[1,7],[10,7],[8,2],[3,2]],'Triangel':[[1,7],[9,7],[4,2]],'Port':[[2,7],[2,3],[8,3],[8,7]],'Stadion':[[3,2],[9,2],[9,6],[3,6]],'Cirkel':[[6,5],[10,5]]};
const PB={'Port':{1:1},'Stadion':{1:1,3:1},'Cirkel':{0:1,1:1}};
let N=[],E=[],K=[],A={},O={},TX=[],CIR=[],LS={},HK={};
function asg(Ns){return Ns.reduce((t,a,k)=>{const c=Ns[(k+1)%Ns.length];return t+a.x*c.y-c.x*a.y},0)>=0?1:-1}
function arcPts(a,c,bu,sg,k){k=k||10;const L=Math.hypot(c.x-a.x,c.y-a.y);if(!L)return[];const q=Math.abs(bu)==2,r=q?L/Math.SQRT2:L/2,m={x:(a.x+c.x)/2,y:(a.y+c.y)/2},u=[(c.x-a.x)/L,(c.y-a.y)/L],sb=Math.sign(bu),bd=[sg*u[1]*sb,-sg*u[0]*sb],h=q?L/2:0,cen={x:m.x-bd[0]*h,y:m.y-bd[1]*h},th=q?Math.PI/2:Math.PI,a0=Math.atan2(a.y-cen.y,a.x-cen.x);
const pmx=cen.x+r*Math.cos(a0+th/2),pmy=cen.y+r*Math.sin(a0+th/2),sgn=((pmx-m.x)*bd[0]+(pmy-m.y)*bd[1])>0?1:-1,out=[];
for(let t=1;t<k;t++){const an=a0+sgn*th*t/k;out.push({x:cen.x+r*Math.cos(an),y:cen.y+r*Math.sin(an)})}return out}
const px=n=>[OX+n.x*C,OY+n.y*C],un=(a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return[dx/l,dy/l]};
const ar=P=>P.reduce((s,p,i)=>{const q=P[(i+1)%P.length];return s+p[0]*q[1]-q[0]*p[1]},0);
function figure(o){const P=N.map(px),n=P.length,sg=ar(P)>=0?1:-1;let l='';const egen=(k,t,ff)=>{const f0=l;ff();if(t==='-')l=f0+(l.length>f0.length?`<g class="dold">${l.slice(f0.length)}</g>`:'')};
const add=(key,x,y,t,an)=>{if(t!==''&&t!=null)l+=Text.rita(key,x,y,t,{fs:o.fs,s:o.s,a:an})};
const sw=`stroke="${o.s}" stroke-width="${o.w}" stroke-linecap="round"`,ds=' stroke-dasharray="7 6"',ln=(a,c,st)=>`<line x1="${a[0]}" y1="${a[1]}" x2="${c[0]}" y2="${c[1]}" ${sw}${st?ds:''}/>`;
const pa=i=>{const a=P[i],c=P[(i+1)%n];if(!E[i].bu)return`L${c[0]} ${c[1]}`;const r=Math.hypot(c[0]-a[0],c[1]-a[1])/(Math.abs(E[i].bu)==2?Math.SQRT2:2);return`A${r} ${r} 0 0 ${(E[i].bu>0)==(sg>0)?1:0} ${c[0]} ${c[1]}`};
const pdp=`M${P[0][0]} ${P[0][1]}${P.map((_,i)=>pa(i)).join('')}Z`,cs=CIR.map(c=>({x:OX+c.x*C,y:OY+c.y*C,r:c.r*C,m:c.m})),adds=cs.filter(c=>!c.m),subs=cs.filter(c=>c.m);
const mk=(id,inner,bg)=>`<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="${bg||'#fff'}"/>${inner}</mask>`,cc=(c,f)=>`<circle cx="${c.x}" cy="${c.y}" r="${c.r}" fill="${f}"/>`,pf=f=>`<path d="${pdp}" fill="${f}"/>`;
let defs='';
if(subs.length)defs+=mk('mS'+o.id,subs.map(c=>cc(c,'#000')).join(''));
if(cs.length)defs+=mk('m1'+o.id,cs.map(c=>cc(c,'#000')).join(''));
adds.forEach((c,k)=>{defs+=mk('mA'+k+o.id,pf('#000')+adds.filter(x=>x!=c).map(x=>cc(x,'#000')).join('')+subs.map(x=>cc(x,'#000')).join(''))});
subs.forEach((c,k)=>{defs+=mk('mB'+k+o.id,pf('#fff')+adds.map(x=>cc(x,'#fff')).join('')+subs.filter(x=>x!=c).map(x=>cc(x,'#000')).join(''),'#000')});
let b=(defs?`<defs>${defs}</defs>`:'')+`<g${subs.length?` mask="url(#mS${o.id})"`:''}><path d="${pdp}" fill="${o.fill}"/>${adds.map(c=>cc(c,o.fill)).join('')}</g>`;
let eg='';E.forEach((e,i)=>{if(e.st!=2)eg+=`<path d="M${P[i][0]} ${P[i][1]}${pa(i)}" fill="none" ${sw}${e.st==1?ds:''}/>`});
b+=`<g${cs.length?` mask="url(#m1${o.id})"`:''}>${eg}</g>`;
adds.forEach((c,k)=>b+=`<circle cx="${c.x}" cy="${c.y}" r="${c.r}" fill="none" ${sw} mask="url(#mA${k}${o.id})"/>`);
subs.forEach((c,k)=>b+=`<circle cx="${c.x}" cy="${c.y}" r="${c.r}" fill="none" ${sw} mask="url(#mB${k}${o.id})"/>`);
K.forEach(k=>b+=ln(P[k.a],P[k.b],k.st));
const G=P.map((p,i)=>{let a=un(p,P[(i+1)%n]),c=un(p,P[(i+n-1)%n]);if(sg<0){const t=a;a=c;c=t}let th=Math.atan2(a[0]*c[1]-a[1]*c[0],a[0]*c[0]+a[1]*c[1]);if(th<0)th+=2*Math.PI;const h=th/2;return{a,c,th,bi:[a[0]*Math.cos(h)-a[1]*Math.sin(h),a[0]*Math.sin(h)+a[1]*Math.cos(h)]}});
const UF={mm:.001,cm:.01,dm:.1,m:1,km:1000},cvu=(v,a,b)=>{const x=UF[String(a).trim().toLowerCase()],y=UF[String(b).trim().toLowerCase()];return x&&y?v*x/y:v},lab=(v,own)=>{own=(own||'').trim();return own?fmt(cvu(v,o.unit,own))+' '+own:fmt(v)+(o.um==0&&o.unit?' '+o.unit:'')},lt=(l,own)=>o.len?lab(l/C*o.per,own):'';
E.forEach((e,i)=>{const a=P[i],c=P[(i+1)%n],dx=c[0]-a[0],dy=c[1]-a[1],l=Math.hypot(dx,dy)||1,z=0;const t=e.t==='-'?(o.red?lt(l,e.un):''):e.t||lt(l,e.un),nx=Math.abs(dy/l),d2=(e.bu==1?l/2:e.bu==2?l*.207:0)+9+o.fs*.5*(1-nx)+(nx*Text.langd(t,o.fs)/2);egen('e'+i,e.t,()=>add('e'+i,(a[0]+c[0])/2+sg*dy/l*d2,(a[1]+c[1])/2-sg*dx/l*d2,t))});
K.forEach((k,j)=>{const a=P[k.a],c=P[k.b],dx=c[0]-a[0],dy=c[1]-a[1],l=Math.hypot(dx,dy)||1;const t=k.t==='-'?(o.red?lt(l,k.un):''):k.t||lt(l,k.un),d2=8+o.fs*.5*Math.abs(dx/l)+Text.langd(t,o.fs)/2*Math.abs(dy/l);egen('c'+j,k.t,()=>add('c'+j,(a[0]+c[0])/2+dy/l*d2,(a[1]+c[1])/2-dx/l*d2,t))});
P.forEach((p,i)=>{const g=G[i],an=A[i]||(o.rv&&Math.abs(g.th*180/Math.PI-90)<.05?{on:1}:null);if(!an||!an.on)return;const deg=g.th*180/Math.PI,s=o.ms;
if(Math.abs(deg-90)<.05){b+=`<path d="M${p[0]+g.a[0]*s} ${p[1]+g.a[1]*s} L${p[0]+(g.a[0]+g.c[0])*s} ${p[1]+(g.a[1]+g.c[1])*s} L${p[0]+g.c[0]*s} ${p[1]+g.c[1]*s}" fill="none" ${sw}/>`;const d=s*1.5+o.fs*.5;add('a'+i,p[0]+g.bi[0]*d,p[1]+g.bi[1]*d,an.t||'')}
else{const k=s*1.3,tx=an.t||fmt(Math.round(deg*10)/10)+'°',ex=Math.abs(g.bi[0]),ey=Math.abs(g.bi[1]),tb=Text.langd(tx,o.fs)/2,hv=Math.min(g.th,Math.PI*.98)/2,d=Math.max(k+o.fs*.8+4,Math.min(k+o.fs*5,(ey*tb+ex*o.fs*.5+4)/Math.tan(hv)+ex*tb*.6));b+=`<path d="M${p[0]+g.a[0]*k} ${p[1]+g.a[1]*k} A${k} ${k} 0 ${g.th>Math.PI?1:0} 1 ${p[0]+g.c[0]*k} ${p[1]+g.c[1]*k}" fill="none" ${sw}/>`;add('a'+i,p[0]+g.bi[0]*d,p[1]+g.bi[1]*d,tx)}});
if(o.names)P.forEach((p,i)=>{const d=16+o.fs*.5;add('n'+i,p[0]-G[i].bi[0]*d,p[1]-G[i].bi[1]*d,N[i].n||ABC[i%26])});
if(o.dots)P.forEach(p=>b+=`<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="${o.s}"/>`);
CIR.forEach((c,j)=>{const cx=OX+c.x*C,cy=OY+c.y*C,r=c.r*C,mt=+c.mt,tx=(p,v)=>c.t==='-'?(o.red?p+lab(v*o.per,c.un):''):c.t||p+lab(v*o.per,c.un);
if(mt==1){b+=ln([cx,cy],[cx+r,cy],0)+`<circle cx="${cx}" cy="${cy}" r="3" fill="${o.s}"/>`;egen('k'+j,c.t,()=>add('k'+j,cx+r/2,cy-14,tx('r = ',c.r)))}
else if(mt==2){b+=ln([cx-r,cy],[cx+r,cy],0)+`<circle cx="${cx}" cy="${cy}" r="3" fill="${o.s}"/>`;egen('k'+j,c.t,()=>add('k'+j,cx,cy-14,tx('d = ',2*c.r)))}
else if(c.t&&c.t!=='-')add('k'+j,cx,cy,c.t)});
return{b,l}}

function selfX(Ns,Es){const n=Ns.length,sg=asg(Ns),S=[];
for(let k=0;k<n;k++){const a=Ns[k],c=Ns[(k+1)%n],bu=Es[k].bu;if(!bu){S.push([a,c,k]);continue}let pr=a;[...arcPts(a,c,bu,sg),c].forEach(p=>{S.push([pr,p,k]);pr=p})}
const o=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x),X=(p,q,r,s)=>o(p,q,r)*o(p,q,s)<-1e-9&&o(r,s,p)*o(r,s,q)<-1e-9;
for(let i=0;i<S.length;i++)for(let j=i+1;j<S.length;j++)if(S[i][2]!=S[j][2]&&X(S[i][0],S[i][1],S[j][0],S[j][1]))return true;return false}
const inB=p=>p.x>=-1e-6&&p.x<=GW+1e-6&&p.y>=-1e-6&&p.y<=GH+1e-6;
function attach(i,type,v){const PM=v.bort,PW=v.bredd,PH=v.hojd,PP=v.plats,PD=v.streck;const n=N.length,a=N[i],c=N[(i+1)%n];if(E[i].bu){msg('Gör sidan rak först.');return}
const dx=c.x-a.x,dy=c.y-a.y,L=Math.hypot(dx,dy);if(!L)return;const u=[dx/L,dy/L],sg=ar(N.map(px))>=0?1:-1,no=[sg*u[1],-sg*u[0]],d=PM?[-no[0],-no[1]]:no,rd=x=>Math.round(x*1000)/1000,pt=t=>({x:rd(a.x+u[0]*t),y:rd(a.y+u[1]*t)}),q=(p,k)=>({x:rd(p.x+d[0]*k),y:rd(p.y+d[1]*k)});
let w=PW===''?L:num(PW);if(!(w>0))w=L;w=Math.min(w,L);
if(type=='circ'){const r=w/2,cs=PP==2?L-r:PP==1?r:L/2,ce=q(pt(cs),r);if(!inB({x:ce.x-r,y:ce.y-r})||!inB({x:ce.x+r,y:ce.y+r})){msg('Cirkeln får inte plats där. Prova en mindre bredd.');return}
CIR.push({x:ce.x,y:ce.y,r:rd(r),m:PM?1:0,mt:1,t:''});return}
const h=type=='semi'?w/2:num(PH);if(type!='quart'&&!(h>0)){msg('Skriv en höjd större än 0.');return}
const oEnd=PP==2,s=oEnd?L-w:PP==1?0:(L-w)/2,pre=s>1e-6,post=s+w<L-1e-6,p0=pt(s),p1=pt(s+w),rem=()=>({st:E[i].st,t:'',bu:0,un:E[i].un}),ps=()=>({st:0,t:'',bu:0}),ns=[],es=[];
if(pre){ns.push({...p0});es.push(rem())}
if(type=='rect'){ns.push(q(p0,h),q(p1,h));es.push(ps(),ps(),ps())}
else if(type=='tri'){ns.push(q(pt(s+w/2),h));es.push(ps(),ps())}
else if(type=='semi')es.push({st:0,t:'',bu:PM?-1:1});
else{const sgn=PM?-2:2;if(oEnd){ns.push(q(p1,w));es.push({st:0,t:'',bu:sgn},ps())}else{ns.push(q(p0,w));es.push(ps(),{st:0,t:'',bu:sgn})}}
if(post){ns.push({...p1});es.push(rem())}
const N2=[...N.slice(0,i+1),...ns,...N.slice(i+1)],E2=[...E.slice(0,i),...es,...E.slice(i+1)],sg2=asg(N2),pts=N2.slice();E2.forEach((e,k)=>{if(e.bu)pts.push(...arcPts(N2[k],N2[(k+1)%N2.length],e.bu,sg2,8))});
if(!pts.every(inB)||selfX(N2,E2)){msg('Figuren får inte plats där: den skulle gå utanför rutnätet eller korsa sig själv. Prova en lägre höjd eller smalare bredd.');return}
N=N2;E=E2;remap(x=>x>i?x+ns.length:x);
if(PD)K.push({a:pre?i+1:i,b:post?i+ns.length:(i+1+ns.length)%N.length,st:1,t:''});
}

function moveEdge(dr,gx,gy){const{i,N0}=dr,n=N0.length,a=N0[i],c=N0[(i+1)%n],L=Math.hypot(c.x-a.x,c.y-a.y)||1,u=[(c.x-a.x)/L,(c.y-a.y)/L],nr=[-u[1],u[0]],st=SNAP,dl=Math.round(((gx-dr.s[0])*nr[0]+(gy-dr.s[1])*nr[1])/st)*st;
const hit=(p,pn)=>{const d1=[p.x-pn.x,p.y-pn.y],cr=d1[0]*u[1]-d1[1]*u[0],tp={x:p.x+nr[0]*dl,y:p.y+nr[1]*dl};if(Math.abs(cr)<1e-6)return tp;const t=((tp.x-pn.x)*u[1]-(tp.y-pn.y)*u[0])/cr;return{x:pn.x+d1[0]*t,y:pn.y+d1[1]*t}};
const rd=x=>Math.round(x*1000)/1000,na=hit(a,N0[(i+n-1)%n]),nc=hit(c,N0[(i+2)%n]),N2=N0.map((p,k)=>{const r=k==i?na:k==(i+1)%n?nc:p;return{...p,x:rd(r.x),y:rd(r.y)}});
if(N2.every(inB)&&!selfX(N2,E))N=N2}

function remap(f){K=K.filter(k=>f(k.a)>=0&&f(k.b)>=0).map(k=>({...k,a:f(k.a),b:f(k.b)}));const B={};for(const k in A){const m=f(+k);if(m>=0)B[m]=A[k]}A=B;[O,LS,HK].forEach(m=>{for(const k in m)if('enac'.includes(k[0]))delete m[k]})}

function insNode(i){const a=N[i],c=N[(i+1)%N.length];N.splice(i+1,0,{x:(a.x+c.x)/2,y:(a.y+c.y)/2});E[i].t='';E.splice(i+1,0,{st:E[i].st,t:'',bu:0,un:E[i].un});remap(x=>x>i?x+1:x)}
function delNode(i){N.splice(i,1);E.splice(i,1);remap(x=>x==i?-1:x>i?x-1:x)}

function shiftAll(dx,dy,B,dry){const N2=B.N.map(p=>({...p,x:p.x+dx,y:p.y+dy})),C2=B.CIR.map(c=>({...c,x:c.x+dx,y:c.y+dy}));
if(!N2.every(inB)||!C2.every(c=>inB({x:c.x-c.r,y:c.y-c.r})&&inB({x:c.x+c.r,y:c.y+c.r})))return false;if(dry)return true;N=N2;CIR=C2;TX.forEach((t,i)=>{t.x=B.TX[i].x+dx*C;t.y=B.TX[i].y+dy*C});return true}

const base0=()=>({N:N.map(p=>({...p})),CIR:CIR.map(c=>({...c})),TX:TX.map(t=>({...t}))});

function center(){if(!N.length)return;const sg=asg(N),pts=N.slice();E.forEach((e,i)=>{if(e.bu)pts.push(...arcPts(N[i],N[(i+1)%N.length],e.bu,sg,8))});CIR.forEach(c=>pts.push({x:c.x-c.r,y:c.y-c.r},{x:c.x+c.r,y:c.y+c.r}));
const xs=pts.map(p=>p.x),ys=pts.map(p=>p.y),r2=v=>Math.round(v*2)/2,dx=r2(GW/2-(Math.min(...xs)+Math.max(...xs))/2),dy=r2(GH/2-(Math.min(...ys)+Math.max(...ys))/2),B=base0();
if(dx||dy)shiftAll(dx,dy,B)}
/* eslint-enable */
  /* Lägger formen d på bordet, gör något med den och lägger tillbaka den */
  function med(d, f) {
    N = d.N; E = d.E; K = d.K; A = d.A; O = d.flytt; TX = d.texter; CIR = d.CIR; LS = d.lista; HK = d.egna; SNAP = d.snap; FEL = '';
    const r = f(); Object.assign(d, { N, E, K, A, CIR }); return r;
  }
  const tom = o => ({ sort: 'form', namn: 'Egen form', N: [], E: [], K: [], A: {}, CIR: [], texter: [], flytt: {}, lista: {}, egna: {}, not: '', unit: 'cm', per: 1, names: true, len: true, rv: true, dots: false, snap: 1, ...o });
  const sidor = (p, bagar) => p.map((_, i) => ({ st: 0, t: '', bu: (bagar || {})[i] || 0 }));
  return {
    W, H, C, OX, OY, SORTER: Object.keys(PS), bokstav: (d, i) => d.N[i % d.N.length].n || ABC[i % d.N.length % 26], tom,
    start(namn) { const p = PS[namn], d = tom({ namn, N: p.map(([x, y]) => ({ x, y })), E: sidor(p, PB[namn]) }); if (namn === 'Cirkel') { d.E[1].t = '-'; d.names = false; } med(d, center); return d; },
    av(p, per, unit, namn) { const d = tom({ namn, per, unit, N: p.map(([x, y]) => ({ x, y })), E: sidor(p) }); med(d, center); return d; },
    rita: (d, o) => med(d, () => figure({ ...o, len: d.len, names: d.names, rv: d.rv, dots: d.dots, unit: d.unit, per: num(d.per) || 1 })),
    fast: (d, i, sort, val) => med(d, () => { attach(i, sort, val); return FEL; }),
    sida: (d, i, start, N0, x, y) => med(d, () => moveEdge({ i, s: start, N0 }, x, y)),
    bas: d => med(d, () => ({ N: N.map(p => ({ ...p })), CIR: CIR.map(c => ({ ...c })), TX: TX.map(t => ({ ...t })) })),
    flytta: (d, dx, dy, bas) => med(d, () => shiftAll(dx, dy, bas)),
    mitt: d => med(d, center), hornNytt: (d, i) => med(d, () => insNode(i)), hornBort: (d, i) => med(d, () => delNode(i)),
    plats: d => med(d, () => { const s = asg(N), p = N.slice(); E.forEach((e, i) => { if (e.bu) p.push(...arcPts(N[i], N[(i + 1) % N.length], e.bu, s, 8)); }); CIR.forEach(c => p.push({ x: c.x - c.r, y: c.y - c.r }, { x: c.x + c.r, y: c.y + c.r })); return p; })
  };
})();
if (typeof module !== 'undefined') module.exports = Form;
