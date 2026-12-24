// 캐나다 지도 데이터(canada.js)를 만들어요.
// 준비: /tmp/mapdata 에 npm i topojson-client topojson-simplify topojson-server polylabel@1 d3-geo@3.1.2 world-atlas
// 실행: node tools/build-canada.js <ne_10m_admin_1_states_provinces_lakes.geojson>
// 원자료: Natural Earth (퍼블릭 도메인) https://github.com/nvkelso/natural-earth-vector
const M='/tmp/mapdata/node_modules/';
const fs=require('fs'),path=require('path');
const topo=require(M+'topojson-client'),simp=require(M+'topojson-simplify'),{topology}=require(M+'topojson-server');
const polylabel=require(M+'polylabel');
const NAMES={BC:['British Columbia','브리티시컬럼비아'],AB:['Alberta','앨버타'],SK:['Saskatchewan','서스캐처원'],MB:['Manitoba','매니토바'],ON:['Ontario','온타리오'],QC:['Quebec','퀘벡'],NB:['New Brunswick','뉴브런즈윅'],NS:['Nova Scotia','노바스코샤'],PE:['Prince Edward Island','프린스에드워드아일랜드'],NL:['Newfoundland and Labrador','뉴펀들랜드 래브라도'],YT:['Yukon','유콘 준주'],NT:['Northwest Territories','노스웨스트 준주'],NU:['Nunavut','누나부트 준주']};

{
const {geoConicConformal,geoPath}=require(M+'d3-geo/dist/d3-geo.mjs');
const src=JSON.parse(fs.readFileSync(process.argv[2],'utf8')).features.filter(f=>f.properties.adm0_a3==='CAN');
const id=f=>f.properties.iso_3166_2.slice(3);
if(src.length!==13||src.some(f=>!NAMES[id(f)]))throw Error('주 목록이 달라요: '+src.map(id));

// 캐나다 통계청 지도와 같은 람베르트 도법, 가로 1000 크기
const pr=geoConicConformal().rotate([96,0]).parallels([49,77]).scale(1000).translate([0,0]);
const ringsOf=f=>f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;
const pts=src.flatMap(ringsOf).flat(2).map(pr),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
const min=a=>a.reduce((m,v)=>Math.min(m,v)),max=a=>a.reduce((m,v)=>Math.max(m,v));
const s=1000/(max(xs)-min(xs));
pr.scale(1000*s).translate([-min(xs)*s,-min(ys)*s]);
const H=(max(ys)-min(ys))*s;

const planar=src.map(f=>({type:'Feature',properties:{a:id(f)},geometry:{type:'MultiPolygon',coordinates:ringsOf(f).map(p=>p.map(r=>r.map(pr)))}}));
let t=topology({p:{type:'FeatureCollection',features:planar}},1e5);
t=simp.simplify(simp.presimplify(t),.35);
const area=r=>{let a=0;for(let i=0;i<r.length-1;i++)a+=r[i][0]*r[i+1][1]-r[i+1][0]*r[i][1];return Math.abs(a/2)};
function rp(r){let px=Math.round(r[0][0]*10),py=Math.round(r[0][1]*10),s='M'+px/10+','+py/10;
 for(let i=1;i<r.length-1;i++){const x=Math.round(r[i][0]*10),y=Math.round(r[i][1]*10),dx=x-px,dy=y-py;if(!dx&&!dy)continue;s+='l'+dx/10+(dy<0?'':',')+dy/10;px=x;py=y}return s+'z'}
const geoms=t.objects.p.geometries,nb=topo.neighbors(geoms);
const list=geoms.map(g=>{const polys=topo.feature(t,g).geometry.coordinates.filter(p=>area(p[0])>.8);
 const best=polys.reduce((a,b)=>area(b[0])>area(a[0])?b:a),lp=polylabel(best,.3),a=g.properties.a;
 return{a2:a,en:NAMES[a][0],ko:NAMES[a][1],d:polys.map(p=>p.filter((r,i)=>!i||area(r)>1).map(rp).join('')).join(''),x:+lp[0].toFixed(1),y:+lp[1].toFixed(1),ar:Math.round(area(best[0]))}});
// 이웃한 주끼리 다른 색
const col={};geoms.map((g,i)=>i).sort((a,b)=>nb[b].length-nb[a].length).forEach(i=>{const used=new Set(nb[i].map(j=>col[j]));for(let n=0;n<6;n++){const c=(i*5+n)%6;if(!used.has(c)){col[i]=c;break}}});
list.forEach((c,i)=>c.c=col[i]);

// 둘레의 미국, 그린란드는 연한 색 배경으로만
const w=require(M+'world-atlas/countries-50m.json'),pick=['840','304','352'];
pr.clipExtent([[-1500,-600],[2500,H+900]]);
const near=geoPath(pr);
const nearD=pick.map(n=>near(topo.feature(w,w.objects.countries.geometries.find(g=>g.id===n)))).join('').replace(/-?\d+\.\d+/g,n=>+(+n).toFixed(1));
const out=path.join(__dirname,'..','canada.js');
fs.writeFileSync(out,'DATA.ca='+JSON.stringify({box:[0,0,1000,Math.ceil(H)],list,near:nearD})+';\n');
console.log(fs.statSync(out).size,'box',H,list.map(c=>[c.a2,c.x,c.y,c.ar,c.c,c.d.length].join()).join(' '));
for(const [n,q] of [['앵커리지',[-152,65]],['미국',[-98,43]],['그린란드',[-45,72]],['허드슨만',[-86,60]],['태평양',[-140,50]],['대서양',[-50,45]],['북극해',[-140,75]]])console.log(n,pr(q));
}
