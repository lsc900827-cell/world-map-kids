const M='/tmp/mapdata/node_modules/';
const fs=require('fs');
const topo=require(M+'topojson-client');const simp=require(M+'topojson-simplify');
const iso=require(M+'i18n-iso-countries');iso.registerLocale(require(M+'i18n-iso-countries/langs/ko.json'));iso.registerLocale(require(M+'i18n-iso-countries/langs/en.json'));
const polylabel=require(M+'polylabel');
const KO={KI:'키리바시',SM:'산마리노',RU:'러시아',GL:'그린란드',PL:'폴란드',PT:'포르투갈',TR:'튀르키예',GE:'조지아',KG:'키르기스스탄',TM:'투르크메니스탄',ET:'에티오피아',CY:'키프로스',MK:'북마케도니아',ZA:'남아프리카 공화국',CF:'중앙아프리카 공화국',GW:'기니비사우',SL:'시에라리온',SZ:'에스와티니',ZW:'짐바브웨',TN:'튀니지',AE:'아랍에미리트',SB:'솔로몬 제도',CZ:'체코',TW:'대만',PG:'파푸아뉴기니',FK:'포클랜드 제도',KR:'대한민국',KP:'북한',US:'미국',GB:'영국',CD:'콩고 민주 공화국',CG:'콩고 공화국',XK:'코소보',TF:'프랑스령 남방 영토',DO:'도미니카 공화국',CI:'코트디부아르',BA:'보스니아 헤르체고비나',VA:'바티칸',MH:'마셜 제도',FM:'미크로네시아',TV:'투발루',CV:'카보베르데',ST:'상투메 프린시페',KN:'세인트키츠 네비스',VC:'세인트빈센트 그레나딘',LC:'세인트루시아',AG:'앤티가 바부다',TT:'트리니다드 토바고',CK:'쿡 제도',SA:'사우디아라비아',LA:'라오스',VN:'베트남',IR:'이란',SY:'시리아',BN:'브루나이',MD:'몰도바',VE:'베네수엘라',BO:'볼리비아',TZ:'탄자니아',LY:'리비아',NL:'네덜란드',KM:'코모로',BS:'바하마',PS:'팔레스타인',EH:'서사하라',HK:'홍콩',MO:'마카오',FO:'페로 제도',AX:'올란드 제도',SH:'세인트헬레나',PN:'핏케언 제도',HM:'허드 맥도널드 제도',GS:'사우스조지아 사우스샌드위치 제도',IO:'영국령 인도양 지역',MP:'북마리아나 제도',VI:'미국령 버진아일랜드',VG:'영국령 버진아일랜드',TC:'터크스 케이커스 제도',KY:'케이맨 제도',AS:'아메리칸사모아',WF:'월리스 푸투나',PF:'프랑스령 폴리네시아',NC:'누벨칼레도니',SX:'신트마르턴',MF:'생마르탱',BL:'생바르텔레미',CW:'퀴라소',AW:'아루바',IM:'맨섬',JE:'저지섬',GG:'건지섬',PM:'생피에르 미클롱',BM:'버뮤다',AI:'앵귈라',MS:'몬트세랫',NU:'니우에',NF:'노퍽섬',GU:'괌',PR:'푸에르토리코'};
const EN={NL:'Netherlands',SX:'Sint Maarten',MF:'Saint Martin',AX:'Åland Islands',US:'United States',GB:'United Kingdom',RU:'Russia',KR:'South Korea',KP:'North Korea',CD:'DR Congo',CG:'Republic of the Congo',IR:'Iran',SY:'Syria',LA:'Laos',VN:'Vietnam',BO:'Bolivia',VE:'Venezuela',TZ:'Tanzania',MD:'Moldova',TW:'Taiwan',CZ:'Czechia',XK:'Kosovo',BN:'Brunei',FM:'Micronesia',CI:"Côte d'Ivoire",PS:'Palestine',MK:'North Macedonia',TR:'Türkiye',VA:'Vatican City',KR:'South Korea',SZ:'Eswatini',FK:'Falkland Islands',TF:'French Southern Lands',HM:'Heard and McDonald Islands',GS:'South Georgia',BA:'Bosnia and Herzegovina',CV:'Cape Verde',VI:'U.S. Virgin Islands',VG:'British Virgin Islands',MP:'Northern Mariana Islands',IO:'British Indian Ocean Territory'};
// ---------- WORLD
let w=require(M+'world-atlas/countries-50m.json');
const geoms=w.objects.countries.geometries;
for(const g of geoms){ if(g.properties.name==='Somaliland')g.id='706'; if(g.properties.name==='N. Cyprus')g.id='196'; if(g.properties.name==='Kosovo')g.id='XK';}
w.objects.countries.geometries=geoms.filter(g=>g.id&&g.id!=='010'&&!['Indian Ocean Ter.','Siachen Glacier'].includes(g.properties.name));
w=simp.presimplify(w);
w=simp.simplify(w,simp.quantile(w,0.72));
// merge same ids
const byId={};for(const g of w.objects.countries.geometries)(byId[g.id]??=[]).push(g);
const C=155, R=Math.PI/180, S=330;
function raw(l,p){const p2=p*p,p4=p2*p2;return[l*(0.8707-0.131979*p2+p4*(-0.013791+p4*(0.003971*p2-0.001529*p4))),p*(1.007226+p2*(0.015085+p4*(-0.044475+0.028874*p2-0.005916*p4)))]}
const norm=x=>((x%360)+540)%360-180;
function prj(l,p){const [x,y]=raw(l*R,p*R);return[x*S,-y*S]}
function rp(r){let s='M'+r[0][0].toFixed(1)+','+r[0][1].toFixed(1);let px=Math.round(r[0][0]*10),py=Math.round(r[0][1]*10);for(let i=1;i<r.length-1;i++){const x=Math.round(r[i][0]*10),y=Math.round(r[i][1]*10);const dx=x-px,dy=y-py;if(!dx&&!dy)continue;s+='l'+(dx/10)+(dy<0?'':',')+(dy/10);px=x;py=y}return s+'z'}
const out=[];
function ringsOf(ft){const g=ft.geometry;if(!g)return[];return g.type==='Polygon'?[g.coordinates]:g.coordinates}
const ids=Object.keys(byId);
let minY=1e9,maxY=-1e9,minX=1e9,maxX=-1e9;
let w10=require(M+'world-atlas/countries-10m.json');
for(const g of w10.objects.countries.geometries){ if(g.properties.name==='Somaliland')g.id='706'; if(g.properties.name==='N. Cyprus')g.id='196'; if(g.properties.name==='Kosovo')g.id='XK';}
w10=simp.presimplify(w10);w10=simp.simplify(w10,simp.quantile(w10,0.93));
const by10={};for(const g of w10.objects.countries.geometries)if(g.id)(by10[g.id]??=[]).push(g);
function shape(T,gs,dropMin){
  const geom=topo.merge(T,gs);const polys=geom.type==='Polygon'?[geom.coordinates]:geom.coordinates;
  if(!polys.length)return null;
  // unwrap
  const ul=polys.map(poly=>poly.map(ring=>{let prev=null;return ring.map(([l,p])=>{let x=norm(l-C);if(prev!==null){while(x-prev>180)x-=360;while(x-prev<-180)x+=360}prev=x;return[x,p]})}));
  const mean=r=>r.reduce((a,b)=>a+b[0],0)/r.length;
  const sz=poly=>poly[0].length;
  let main=ul.reduce((a,b)=>sz(b)>sz(a)?b:a);let mm=mean(main[0]);if(mm>180)mm-=360;if(mm<-180)mm+=360;
  const shifted=ul.map(poly=>{let m=mean(poly[0]);let s=0;while(m+s-mm>180)s-=360;while(m+s-mm<-180)s+=360;return poly.map(r=>r.map(([x,p])=>[x+s,p]))});
  let d='',area=0,best=null,bestA=-1;
  const ppl=shifted.map(poly=>poly.map(r=>r.map(([x,p])=>prj(x,Math.max(-89,Math.min(89,p)))))).map(pp=>{let a=0;const r=pp[0];for(let i=0;i<r.length-1;i++)a+=r[i][0]*r[i+1][1]-r[i+1][0]*r[i][1];return[pp,Math.abs(a/2)]});
  const big=Math.max(...ppl.map(q=>q[1]));
  for(const [pp,a] of ppl){
    if(a<big&&a<dropMin)continue;
    const r=pp[0];
    for(const r of pp){if(r.length>=4)d+=rp(r)}
    area+=a;
    if(a>bestA){bestA=a;best=pp}
    for(const q of r){minX=Math.min(minX,q[0]);maxX=Math.max(maxX,q[0]);minY=Math.min(minY,q[1]);maxY=Math.max(maxY,q[1])}
  }
  return{d,area,best,ring:ppl};
}
for(const id of ids){
  let sh=shape(w,byId[id],0.6);if(!sh)continue;
  if(sh.area<120&&by10[id]){const s2=shape(w10,by10[id],0.004);if(s2)sh=s2}
  const{d,area,best}=sh;
  const lp=polylabel(best,0.5);
  const a2=id==='XK'?'XK':iso.numericToAlpha2(id);
  out.push({a2,en:EN[a2]||iso.getName(a2,'en',{select:'alias'})||iso.getName(a2,'en'),ko:KO[a2]||iso.getName(a2,'ko'),d,x:+lp[0].toFixed(1),y:+lp[1].toFixed(1),ar:Math.round(area)});
}
// Tuvalu dot
{const sh=shape(w10,by10['798'],0);const lp=polylabel(sh.best,0.05);out.push({a2:'TV',en:'Tuvalu',ko:'투발루',d:sh.d,x:+lp[0].toFixed(1),y:+lp[1].toFixed(1),ar:Math.max(1,Math.round(sh.area))})}
// neighbor coloring by projected bbox touching via topojson neighbors
const mergedGeoms=ids.map(id=>({type:'GeometryCollection',geometries:byId[id]}));
const nbr=topo.neighbors(ids.map(id=>{const arcs=[];for(const g of byId[id]){if(g.type==='Polygon')arcs.push(g.arcs);else if(g.type==='MultiPolygon')arcs.push(...g.arcs)}return{type:'MultiPolygon',arcs}}));
const col={};const order=ids.map((id,i)=>i).sort((a,b)=>nbr[b].length-nbr[a].length);
for(const i of order){const used=new Set(nbr[i].map(j=>col[j]));let c=0;const pref=(i*7)%6;for(let k=0;k<6;k++){const cc=(pref+k)%6;if(!used.has(cc)){c=cc;break}}col[i]=c}
ids.forEach((id,i)=>{const o=out.find(o=>o.a2===(id==='XK'?'XK':iso.numericToAlpha2(id)));if(o)o.c=col[i]});
out.find(o=>o.a2==='TV').c=3;
// flags
const FD=M+'country-flag-icons/3x2/';const flags={};
for(const o of out){const f=FD+o.a2+'.svg';if(fs.existsSync(f))flags[o.a2]=fs.readFileSync(f,'utf8').replace(/<\?xml[^>]*>/,'').trim();else console.error('noflag',o.a2)}
// ---------- US
let u=require(M+'us-atlas/states-albers-10m.json');
u.objects.states.geometries=u.objects.states.geometries.filter(g=>g.id!=='11');
u=simp.presimplify(u);u=simp.simplify(u,simp.quantile(u,0.5));
const ST={AL:['Alabama','앨라배마'],AK:['Alaska','알래스카'],AZ:['Arizona','애리조나'],AR:['Arkansas','아칸소'],CA:['California','캘리포니아'],CO:['Colorado','콜로라도'],CT:['Connecticut','코네티컷'],DE:['Delaware','델라웨어'],FL:['Florida','플로리다'],GA:['Georgia','조지아'],HI:['Hawaii','하와이'],ID:['Idaho','아이다호'],IL:['Illinois','일리노이'],IN:['Indiana','인디애나'],IA:['Iowa','아이오와'],KS:['Kansas','캔자스'],KY:['Kentucky','켄터키'],LA:['Louisiana','루이지애나'],ME:['Maine','메인'],MD:['Maryland','메릴랜드'],MA:['Massachusetts','매사추세츠'],MI:['Michigan','미시간'],MN:['Minnesota','미네소타'],MS:['Mississippi','미시시피'],MO:['Missouri','미주리'],MT:['Montana','몬태나'],NE:['Nebraska','네브래스카'],NV:['Nevada','네바다'],NH:['New Hampshire','뉴햄프셔'],NJ:['New Jersey','뉴저지'],NM:['New Mexico','뉴멕시코'],NY:['New York','뉴욕'],NC:['North Carolina','노스캐롤라이나'],ND:['North Dakota','노스다코타'],OH:['Ohio','오하이오'],OK:['Oklahoma','오클라호마'],OR:['Oregon','오리건'],PA:['Pennsylvania','펜실베이니아'],RI:['Rhode Island','로드아일랜드'],SC:['South Carolina','사우스캐롤라이나'],SD:['South Dakota','사우스다코타'],TN:['Tennessee','테네시'],TX:['Texas','텍사스'],UT:['Utah','유타'],VT:['Vermont','버몬트'],VA:['Virginia','버지니아'],WA:['Washington','워싱턴'],WV:['West Virginia','웨스트버지니아'],WI:['Wisconsin','위스콘신'],WY:['Wyoming','와이오밍']};
const byName={};for(const k in ST)byName[ST[k][0]]=k;
const sgeo=u.objects.states.geometries;
const snb=topo.neighbors(sgeo);
const states=sgeo.map((g,i)=>{const f=topo.feature(u,g);const polys=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;let d='',best=null,ba=-1;
 for(const poly of polys){for(const r of poly)d+=rp(r);let a=0;const r=poly[0];for(let j=0;j<r.length-1;j++)a+=r[j][0]*r[j+1][1]-r[j+1][0]*r[j][1];a=Math.abs(a/2);if(a>ba){ba=a;best=poly}}
 const lp=polylabel(best,0.3);const ab=byName[g.properties.name];return{a2:ab,en:ST[ab][0],ko:ST[ab][1],d,x:+lp[0].toFixed(1),y:+lp[1].toFixed(1),ar:Math.round(ba)}});
const sc={};sgeo.map((g,i)=>i).sort((a,b)=>snb[b].length-snb[a].length).forEach(i=>{const used=new Set(snb[i].map(j=>sc[j]));for(let k=0;k<6;k++){const cc=(i*5+k)%6;if(!used.has(cc)){sc[i]=cc;break}}});
states.forEach((s,i)=>s.c=sc[i]);
const data={world:{box:[minX,minY,maxX-minX,maxY-minY].map(v=>+v.toFixed(1)),list:out},us:{list:states},flags};
fs.writeFileSync('/tmp/build/data.js','const DATA='+JSON.stringify(data)+';');
console.log('size',fs.statSync('/tmp/build/data.js').size,'world',out.length,'box',data.world.box);
console.log(out.map(o=>o.a2+':'+o.ko+'/'+o.en).join(' '));
