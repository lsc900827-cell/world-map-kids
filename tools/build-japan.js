// 일본 지도 데이터(japan.js)를 만들어요.
// 준비: /tmp/mapdata 에 npm i topojson-client topojson-simplify topojson-server polylabel@1 d3-geo@3.1.2 world-atlas
// 실행: node tools/build-japan.js <ne_10m_admin_1_states_provinces_lakes.geojson>
// 원자료: Natural Earth (퍼블릭 도메인) https://github.com/nvkelso/natural-earth-vector
const M='/tmp/mapdata/node_modules/';
const fs=require('fs'),path=require('path');
const topo=require(M+'topojson-client'),simp=require(M+'topojson-simplify'),{topology}=require(M+'topojson-server');
const polylabel=require(M+'polylabel');
const {geoConicConformal,geoMercator,geoPath}=require(M+'d3-geo/dist/d3-geo.mjs');

// 코드: [영어, 한국어, 지도에 쓰는 짧은 이름, 덧붙일 말, 영어 음성이 잘못 읽을 수 있는 이름의 소리]
const H='혼슈 섬에 있어요',S='시코쿠 섬에 있어요',Q='규슈 섬에 있어요';
const NAMES={
 1:['Hokkaido','홋카이도','홋카이도','가장 북쪽에 있는 큰 섬이에요'],
 2:['Aomori','아오모리현','아오모리',H,'Ah oh moh ree'],3:['Iwate','이와테현','이와테',H,'Ee wah teh'],
 4:['Miyagi','미야기현','미야기',H],5:['Akita','아키타현','아키타',H],6:['Yamagata','야마가타현','야마가타',H],
 7:['Fukushima','후쿠시마현','후쿠시마',H],8:['Ibaraki','이바라키현','이바라키',H],9:['Tochigi','도치기현','도치기',H],
 10:['Gunma','군마현','군마',H],11:['Saitama','사이타마현','사이타마',H],12:['Chiba','지바현','지바',H],
 13:['Tokyo','도쿄도','도쿄','일본의 수도예요'],14:['Kanagawa','가나가와현','가나가와',H],
 15:['Niigata','니가타현','니가타',H,'Nee gah tah'],16:['Toyama','도야마현','도야마',H],17:['Ishikawa','이시카와현','이시카와',H],
 18:['Fukui','후쿠이현','후쿠이',H],19:['Yamanashi','야마나시현','야마나시',H],20:['Nagano','나가노현','나가노',H],
 21:['Gifu','기후현','기후',H,'Ghee foo'],22:['Shizuoka','시즈오카현','시즈오카',H],23:['Aichi','아이치현','아이치',H,'Eye chee'],
 24:['Mie','미에현','미에',H,'Mee eh'],25:['Shiga','시가현','시가','커다란 비와호가 있어요','Shee gah'],
 26:['Kyoto','교토부','교토',H],27:['Osaka','오사카부','오사카',H],28:['Hyogo','효고현','효고',H,'Hyoh go'],
 29:['Nara','나라현','나라',H],30:['Wakayama','와카야마현','와카야마',H],31:['Tottori','돗토리현','돗토리',H],
 32:['Shimane','시마네현','시마네',H,'Shee mah neh'],33:['Okayama','오카야마현','오카야마',H],34:['Hiroshima','히로시마현','히로시마',H],
 35:['Yamaguchi','야마구치현','야마구치',H],36:['Tokushima','도쿠시마현','도쿠시마',S],37:['Kagawa','가가와현','가가와',S],
 38:['Ehime','에히메현','에히메',S,'Eh hee meh'],39:['Kochi','고치현','고치',S,'Koh chee'],40:['Fukuoka','후쿠오카현','후쿠오카',Q],
 41:['Saga','사가현','사가',Q,'Sah gah'],42:['Nagasaki','나가사키현','나가사키',Q],43:['Kumamoto','구마모토현','구마모토',Q],
 44:['Oita','오이타현','오이타',Q,'Oh ee tah'],45:['Miyazaki','미야자키현','미야자키',Q],46:['Kagoshima','가고시마현','가고시마',Q],
 47:['Okinawa','오키나와현','오키나와','가장 남쪽에 있는 섬들이에요'],
 // 가고시마현이지만 오키나와 가까이에 있어서 네모 칸에 따로 그리는 섬들
 '46b':['Kagoshima','가고시마현','가고시마','아마미 섬들이에요'],
};
const src=JSON.parse(fs.readFileSync(process.argv[2],'utf8')).features.filter(f=>f.properties.adm0_a3==='JPN');
const code=f=>+f.properties.iso_3166_2.slice(3);
if(src.length!==47||new Set(src.map(code)).size!==47||src.some(f=>!NAMES[code(f)]))throw Error('지역 목록이 달라요');

const min=a=>a.reduce((m,v)=>Math.min(m,v)),max=a=>a.reduce((m,v)=>Math.max(m,v));
const parts=[]; // {r:코드, polys, far:네모 칸에 그릴지}
const put=(r,g,far)=>{let p=parts.find(p=>p.r===r);if(!p)parts.push(p={r,polys:[],far});p.polys.push(g)};
for(const f of src)for(const g of f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates){
 const r=code(f),lat=max(g[0].map(q=>q[1])),lon=min(g[0].map(q=>q[0]));
 // 원자료는 아마미 제도를 오키나와로 잘못 넣어 두어서 가고시마로 바로잡아요 (요론섬 27.0도부터 북쪽, 이헤야섬은 동경 128도 서쪽이라 오키나와)
 if(r===47&&lon>131)continue; // 동쪽으로 멀리 떨어진 다이토 섬들은 빼서 나머지를 크게 보여줘요
 else if(r===47)put(lat>27&&lon>128.3?'46b':47,g,true);
 else if(lat<(r===13?33.5:30))continue; // 아주 먼 바다의 작은 섬(오가사와라, 하치조, 도카라)은 뺐어요
 else put(r,g,false);
}
// 도법을 네모 칸 [x,y,w,h] 안에 맞춰요 (h가 없으면 가로에만 맞춤)
function fitTo(pr,ps,[x,y,w,h]){
 pr.scale(1000).translate([0,0]);
 const pts=ps.flatMap(p=>p.polys).flat(2).map(q=>pr(q)),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
 const x0=min(xs),y0=min(ys),bw=max(xs)-x0,bh=max(ys)-y0,s=h?Math.min(w/bw,h/bh):w/bw;
 pr.scale(1000*s).translate([x-x0*s+(w-bw*s)/2,y-y0*s+(h?(h-bh*s)/2:0)]);
 return bh*s;
}
const pr=geoConicConformal().rotate([-137,0]).parallels([33,43]),far=geoMercator();
const BH=fitTo(pr,parts.filter(p=>!p.far),[0,0,1000]);
const box=[435,Math.round(BH)-222,600,300];
fitTo(far,parts.filter(p=>p.far),[box[0]+18,box[1]+14,box[2]-36,box[3]-28]);
let t=topology({p:{type:'FeatureCollection',features:parts.map(p=>({type:'Feature',properties:{r:p.r},geometry:{type:'MultiPolygon',coordinates:p.polys.map(g=>g.map(r=>r.map(q=>(p.far?far:pr)(q))))}}))}},1e5);
t=simp.simplify(simp.presimplify(t),.2);
const area=r=>{let a=0;for(let i=0;i<r.length-1;i++)a+=r[i][0]*r[i+1][1]-r[i+1][0]*r[i][1];return Math.abs(a/2)};
function rp(r){let px=Math.round(r[0][0]*10),py=Math.round(r[0][1]*10),s='M'+px/10+','+py/10;
 for(let i=1;i<r.length-1;i++){const x=Math.round(r[i][0]*10),y=Math.round(r[i][1]*10),dx=x-px,dy=y-py;if(!dx&&!dy)continue;s+='l'+dx/10+(dy<0?'':',')+dy/10;px=x;py=y}return s+'z'}
const geoms=t.objects.p.geometries,nb=topo.neighbors(geoms);
const list=geoms.map(g=>{const polys=topo.feature(t,g).geometry.coordinates.filter(p=>area(p[0])>.8);
 const best=polys.reduce((a,b)=>area(b[0])>area(a[0])?b:a),lp=polylabel(best,.3),r=g.properties.r,[en,ko,lb,info,say]=NAMES[r];
 return{a2:'JP'+r,en,ko,lb,in:info,...(say&&{say}),d:polys.map(p=>p.filter((r,i)=>!i||area(r)>1).map(rp).join('')).join(''),x:+lp[0].toFixed(1),y:+lp[1].toFixed(1),ar:Math.round(area(best[0]))}});
// 이웃한 지역끼리 다른 색
const col={};geoms.map((g,i)=>i).sort((a,b)=>nb[b].length-nb[a].length).forEach(i=>{const used=new Set(nb[i].map(j=>col[j]));for(let n=0;n<6;n++){const c=(i*5+n)%6;if(!used.has(c)){col[i]=c;break}}if(col[i]===undefined)throw Error('색이 모자라요')});
list.forEach((c,i)=>c.c=col[i]);
const by=a=>list.find(c=>c.a2===a);
by('JP46b').c=by('JP46').c;if(by('JP47').c===by('JP46').c)by('JP47').c=(by('JP46').c+2)%6;

// 네모 칸 섬들의 이름표 자리 (lw: 이름표가 쓸 수 있는 폭)
Object.assign(by('JP47'),{lx:box[0]+300,ly:box[1]+165,lw:130});Object.assign(by('JP46b'),{lx:box[0]+405,ly:box[1]+50,lw:110});

// 둘레의 나라들은 연한 색 배경으로만
const w=require(M+'world-atlas/countries-50m.json');
pr.clipExtent([[-1500,-1800],[2500,BH+1500]]);
const near=geoPath(pr),dot=(q,r)=>{const[x,y]=pr(q);return`M${x-r},${y}a${r},${r},0,1,0,${2*r},0a${r},${r},0,1,0,${-2*r},0z`};
const nearD=(w.objects.countries.geometries.filter(g=>['410','408','643','156'].includes(g.id)).map(g=>near(topo.feature(w,g))).filter(Boolean).join('')
 +dot([131.867,37.241],2)).replace(/-?\d+\.\d+/g,n=>+(+n).toFixed(1)); // 독도는 원자료에 없어서 점으로
const out=path.join(__dirname,'..','japan.js');
fs.writeFileSync(out,'DATA.jp='+JSON.stringify({box:[0,0,1000,Math.ceil(BH)],list,boxes:[box],near:nearD})+';\n');
console.log(fs.statSync(out).size,'near',nearD.length,'box',BH,box.join(),list.map(c=>[c.a2,c.ko,c.x,c.y,c.ar,c.c].join()).join(' '));
for(const [n,q] of [['동해',[135,39.5]],['태평양',[143,36]],['오호츠크해',[144.5,45.3]],['대한민국',[127.8,36.5]],['북한',[127,40]],['러시아',[135,45.5]],['독도',[131.867,37.241]],['울릉도',[130.87,37.5]],['동중국해',[127.5,31]],['중국',[127,44.5]]])console.log(n,pr(q));
