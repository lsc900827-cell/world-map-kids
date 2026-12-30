// 브라질 지도 데이터(brazil.js)를 만들어요.
// 준비: /tmp/mapdata 에 npm i topojson-client topojson-simplify topojson-server polylabel@1 d3-geo@3.1.2 world-atlas
// 실행: node tools/build-brazil.js <ne_10m_admin_1_states_provinces_lakes.geojson>
// 원자료: Natural Earth (퍼블릭 도메인) https://github.com/nvkelso/natural-earth-vector
const M='/tmp/mapdata/node_modules/';
const fs=require('fs'),path=require('path');
const topo=require(M+'topojson-client'),simp=require(M+'topojson-simplify'),{topology}=require(M+'topojson-server');
const polylabel=require(M+'polylabel');
const {geoMercator,geoPath}=require(M+'d3-geo/dist/d3-geo.mjs');

// 코드: [영어, 한국어, 덧붙일 말, 영어 음성이 잘못 읽을 수 있는 이름의 소리]
const N='북쪽에 있어요',NE='북동쪽에 있어요',CW='가운데 서쪽에 있어요';
const NAMES={
 AC:['Acre','아크리','서쪽 끝에 있어요','Ah cray'],
 AL:['Alagoas','알라고아스',NE,'Ah lah go us'],
 AP:['Amapá','아마파','적도가 지나가요','Ah mah pah'],
 AM:['Amazonas','아마조나스','가장 큰 주, 아마존 숲이 있어요'],
 BA:['Bahia','바이아',NE,'Bah ee ah'],
 CE:['Ceará','세아라',NE,'Say ah rah'],
 DF:['Federal District','연방구','수도 브라질리아가 있어요'],
 ES:['Espírito Santo','이스피리투산투','남동쪽 바닷가에 있어요','Es pee ree too San too'],
 GO:['Goiás','고이아스',CW,'Goy ahs'],
 MA:['Maranhão','마라냥','하얀 모래 언덕이 있어요','Mah rah nyow'],
 MT:['Mato Grosso','마투그로수','커다란 판타나우 습지가 있어요','Mah too Groh soo'],
 MS:['Mato Grosso do Sul','마투그로수두술','커다란 판타나우 습지가 있어요','Mah too Groh soo doo Sool'],
 MG:['Minas Gerais','미나스제라이스','남동쪽에 있어요','Mee nas Zheh rice'],
 PA:['Pará','파라','아마존강이 바다와 만나요','Pah rah'],
 PB:['Paraíba','파라이바','동쪽 끝에 있어요','Pah rah ee bah'],
 PR:['Paraná','파라나','커다란 이구아수 폭포가 있어요','Pah rah nah'],
 PE:['Pernambuco','페르남부쿠',NE,'Pair nam boo koo'],
 PI:['Piauí','피아우이',NE,'Pee ow ee'],
 RJ:['Rio de Janeiro','리우데자네이루','커다란 예수상이 있어요'],
 RN:['Rio Grande do Norte','히우그란지두노르치',NE,'Ree oh Grand doo Nor tay'],
 RS:['Rio Grande do Sul','히우그란지두술','남쪽 끝에 있어요','Ree oh Grand doo Sool'],
 RO:['Rondônia','혼도니아',N,'Ron doh nee ah'],
 RR:['Roraima','호라이마','북쪽 끝에 있어요','Roh rye mah'],
 SC:['Santa Catarina','산타카타리나','남쪽에 있어요'],
 SP:['São Paulo','상파울루','사람이 가장 많이 살아요'],
 SE:['Sergipe','세르지피','가장 작은 주예요','Sair zhee pee'],
 TO:['Tocantins','토칸칭스',N,'Toe kan teens'],
};
const src=JSON.parse(fs.readFileSync(process.argv[2],'utf8')).features.filter(f=>f.properties.adm0_a3==='BRA');
const code=f=>f.properties.iso_3166_2.slice(3);
if(src.length!==27||new Set(src.map(code)).size!==27||src.some(f=>!NAMES[code(f)]))throw Error('지역 목록이 달라요');

const min=a=>a.reduce((m,v)=>Math.min(m,v)),max=a=>a.reduce((m,v)=>Math.max(m,v));
// 대서양 멀리 있는 아주 작은 섬(페르난두지노로냐, 트린다지 등)은 빼서 나머지를 크게 보여줘요
const parts=src.map(f=>({r:code(f),polys:(f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates).filter(g=>min(g[0].map(q=>q[0]))<-34.5)}));
// 가로 1000 크기로 맞춰요
const pr=geoMercator().scale(1000).translate([0,0]);
const pts=parts.flatMap(p=>p.polys).flat(2).map(q=>pr(q)),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
const s=1000/(max(xs)-min(xs)),H=(max(ys)-min(ys))*s;
pr.scale(1000*s).translate([-min(xs)*s,-min(ys)*s]);
let t=topology({p:{type:'FeatureCollection',features:parts.map(p=>({type:'Feature',properties:{r:p.r},geometry:{type:'MultiPolygon',coordinates:p.polys.map(g=>g.map(r=>r.map(q=>pr(q))))}}))}},1e5);
t=simp.simplify(simp.presimplify(t),.2);
const area=r=>{let a=0;for(let i=0;i<r.length-1;i++)a+=r[i][0]*r[i+1][1]-r[i+1][0]*r[i][1];return Math.abs(a/2)};
function rp(r){let px=Math.round(r[0][0]*10),py=Math.round(r[0][1]*10),s='M'+px/10+','+py/10;
 for(let i=1;i<r.length-1;i++){const x=Math.round(r[i][0]*10),y=Math.round(r[i][1]*10),dx=x-px,dy=y-py;if(!dx&&!dy)continue;s+='l'+dx/10+(dy<0?'':',')+dy/10;px=x;py=y}return s+'z'}
const geoms=t.objects.p.geometries,nb=topo.neighbors(geoms);
const list=geoms.map(g=>{const polys=topo.feature(t,g).geometry.coordinates.filter(p=>area(p[0])>.8);
 const best=polys.reduce((a,b)=>area(b[0])>area(a[0])?b:a),lp=polylabel(best,.3),r=g.properties.r,[en,ko,info,say]=NAMES[r];
 return{a2:'BR'+r,en,ko,in:info,...(say&&{say}),d:polys.map(p=>p.filter((r,i)=>!i||area(r)>1).map(rp).join('')).join(''),x:+lp[0].toFixed(1),y:+lp[1].toFixed(1),ar:Math.round(area(best[0]))}});
// 이웃한 지역끼리 다른 색
const col={};geoms.map((g,i)=>i).sort((a,b)=>nb[b].length-nb[a].length).forEach(i=>{const used=new Set(nb[i].map(j=>col[j]));for(let n=0;n<6;n++){const c=(i*5+n)%6;if(!used.has(c)){col[i]=c;break}}if(col[i]===undefined)throw Error('색이 모자라요')});
list.forEach((c,i)=>c.c=col[i]);
// 작은 연방구는 눈에 띄는 색으로, 가로로 긴 산타카타리나는 이름표 폭을 넓게
list.find(c=>c.a2==='BRDF').c=4;list.find(c=>c.a2==='BRSC').lw=128;

// 둘레의 나라들은 연한 색 배경으로만 (250은 프랑스령 기아나)
const w=require(M+'world-atlas/countries-50m.json');
const pick='032 068 604 170 862 328 740 250 600 858 152 218 591 188 558 780'.split(' ');
pr.clipExtent([[-1500,-900],[2600,H+1100]]);
const near=geoPath(pr);
const nearD=w.objects.countries.geometries.filter(g=>pick.includes(g.id)).map(g=>near(topo.feature(w,g))).filter(Boolean).join('').replace(/-?\d+\.\d+/g,n=>+(+n).toFixed(1));
const out=path.join(__dirname,'..','brazil.js');
fs.writeFileSync(out,'DATA.br='+JSON.stringify({box:[0,0,1000,Math.ceil(H)],list,near:nearD})+';\n');
console.log(fs.statSync(out).size,'near',nearD.length,'box',H,list.map(c=>[c.a2,c.ko,c.x,c.y,c.ar,c.c].join()).join(' '));
for(const [n,q] of [['대서양',[-36,-22]],['아르헨티나',[-62,-31]],['볼리비아',[-65,-17]],['페루',[-75,-11]],['콜롬비아',[-72,3.5]],['베네수엘라',[-65.5,6.5]],['가이아나',[-59,5]],['수리남',[-56,4]],['기아나',[-53,4]],['파라과이',[-59,-22.5]],['우루과이',[-56,-33]],['칠레',[-70,-25]],['태평양',[-80,-20]]])console.log(n,pr(q).map(Math.round));
