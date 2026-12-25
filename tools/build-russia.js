// 러시아 지도 데이터(russia.js)를 만들어요.
// 준비: /tmp/mapdata 에 npm i topojson-client topojson-simplify topojson-server polylabel@1 d3-geo@3.1.2 world-atlas
// 실행: node tools/build-russia.js <ne_10m_admin_1_states_provinces_lakes.geojson>
// 원자료: Natural Earth (퍼블릭 도메인) https://github.com/nvkelso/natural-earth-vector
const M='/tmp/mapdata/node_modules/';
const fs=require('fs'),path=require('path');
const topo=require(M+'topojson-client'),simp=require(M+'topojson-simplify'),{topology}=require(M+'topojson-server');
const polylabel=require(M+'polylabel');
const {geoConicEqualArea,geoPath}=require(M+'d3-geo/dist/d3-geo.mjs');

// 종류: o=주(Oblast) k=지방(Krai) r=공화국 a=자치구 c=연방시
const RAW=`MOS o Moscow 모스크바|LEN o Leningrad 레닌그라드|PSK o Pskov 프스코프|MUR o Murmansk 무르만스크|KGD o Kaliningrad 칼리닌그라드|SMO o Smolensk 스몰렌스크|BRY o Bryansk 브랸스크|KRS o Kursk 쿠르스크|BEL o Belgorod 벨고로드|VOR o Voronezh 보로네시|ROS o Rostov 로스토프|AMU o Amur 아무르|TYU o Tyumen 튜멘|KGN o Kurgan 쿠르간|OMS o Omsk 옴스크|NVS o Novosibirsk 노보시비르스크|CHE o Chelyabinsk 첼랴빈스크|ORE o Orenburg 오렌부르크|SAR o Saratov 사라토프|AST o Astrakhan 아스트라한|VGG o Volgograd 볼고그라드|MAG o Magadan 마가단|SAK o Sakhalin 사할린|ARK o Arkhangelsk 아르한겔스크|SVE o Sverdlovsk 스베르들롭스크|LIP o Lipetsk 리페츠크|TAM o Tambov 탐보프|TOM o Tomsk 톰스크|ULY o Ulyanovsk 울리야놉스크|PNZ o Penza 펜자|KEM o Kemerovo 케메로보|ORL o Oryol 오룔|IRK o Irkutsk 이르쿠츠크|KLU o Kaluga 칼루가|KOS o Kostroma 코스트로마|YAR o Yaroslavl 야로슬라블|VLA o Vladimir 블라디미르|RYA o Ryazan 랴잔|IVA o Ivanovo 이바노보|NIZ o Nizhny_Novgorod 니즈니노브고로드|TUL o Tula 툴라|VLG o Vologda 볼로그다|NGR o Novgorod 노브고로드|TVE o Tver 트베리|KIR o Kirov 키로프|SAM o Samara 사마라|KDA k Krasnodar 크라스노다르|ZAB k Zabaykalsky 자바이칼|KHA k Khabarovsk 하바롭스크|ALT k Altai 알타이|KYA k Krasnoyarsk 크라스노야르스크|KAM k Kamchatka 캄차카|PER k Perm 페름|STA k Stavropol 스타브로폴|AL r Altai_Republic 알타이|KC r Karachay-Cherkessia 카라차이체르케시야|KB r Kabardino-Balkaria 카바르디노발카르|SE r North_Ossetia 북오세티야|IN r Ingushetia 인구셰티야|CE r Chechnya 체첸|DA r Dagestan 다게스탄|KR r Karelia 카렐리야|BU r Buryatia 부랴트|TY r Tuva 투바|SA r Sakha_Republic 사하|KL r Kalmykia 칼미크|BA r Bashkortostan 바시코르토스탄|TA r Tatarstan 타타르스탄|KK r Khakassia 하카스|MO r Mordovia 모르도바|CU r Chuvashia 추바시|ME r Mari_El 마리옐|UD r Udmurtia 우드무르트|KO r Komi_Republic 코미|AD r Adygea 아디게야|CHU a Chukotka 추코트카|YAN a Yamalo-Nenets 야말로네네츠|NEN a Nenets 네네츠|KHM a Khanty-Mansi 한티만시`;
const EN={o:' Oblast',k:' Krai',r:'',a:''},KO={o:'주',k:' 지방',r:' 공화국',a:' 자치구'};
const NAMES={MOW:['Moscow','모스크바'],SPE:['Saint Petersburg','상트페테르부르크'],PRI:['Primorsky Krai','연해주'],YEV:['Jewish Autonomous Oblast','유대인 자치주']};
for(const l of RAW.split('|')){const[a,t,en,ko]=l.split(' ');NAMES[a]=[en.replace(/_/g,' ')+EN[t],ko+KO[t]]}

const all=JSON.parse(fs.readFileSync(process.argv[2],'utf8')).features;
// 크림반도(UA-43, UA-40)는 유엔 기준 우크라이나 땅이라 러시아 지역에 넣지 않고 배경으로만 그려요
const src=all.filter(f=>f.properties.adm0_a3==='RUS'&&/^RU-/.test(f.properties.iso_3166_2));
const crimea=all.filter(f=>/^UA-4[03]$/.test(f.properties.iso_3166_2));
// 원자료에는 모스크바 시와 모스크바주의 코드가 서로 바뀌어 있고, 야말의 작은 섬 하나는 코드가 없어요
const FIX={'RU-MOW':'MOS','RU-MOS':'MOW','RU-X01~':'YAN'};
const id=f=>FIX[f.properties.iso_3166_2]||f.properties.iso_3166_2.slice(3);
const ids=[...new Set(src.map(id))];
if(ids.length!==83||Object.keys(NAMES).length!==83||ids.some(a=>!NAMES[a]))throw Error('지역 목록이 달라요: '+ids.filter(a=>!NAMES[a]));

// 러시아 전체 지도에 흔히 쓰는 알베르스 정적 도법, 가로 1600 크기
const WD=1600,pr=geoConicEqualArea().rotate([-100,0]).parallels([50,70]).scale(1000).translate([0,0]);
const ringsOf=f=>f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;
const pts=src.flatMap(ringsOf).flat(2).map(pr),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
const min=a=>a.reduce((m,v)=>Math.min(m,v)),max=a=>a.reduce((m,v)=>Math.max(m,v));
const s=WD/(max(xs)-min(xs));
pr.scale(1000*s).translate([-min(xs)*s,-min(ys)*s]);
const H=(max(ys)-min(ys))*s;

const planar=src.map(f=>({type:'Feature',properties:{a:id(f)},geometry:{type:'MultiPolygon',coordinates:ringsOf(f).map(p=>p.map(r=>r.map(q=>pr(q))))}}));
let t=topology({p:{type:'FeatureCollection',features:planar}},1e5);
// 추코트카는 원자료에서 경도 180도로 잘려 있어 한 덩어리로 합쳐요
t.objects.p.geometries=ids.map(a=>({...topo.mergeArcs(t,t.objects.p.geometries.filter(g=>g.properties.a===a)),properties:{a}}));
t=simp.simplify(simp.presimplify(t),.2);
const area=r=>{let a=0;for(let i=0;i<r.length-1;i++)a+=r[i][0]*r[i+1][1]-r[i+1][0]*r[i][1];return Math.abs(a/2)};
function rp(r){let px=Math.round(r[0][0]*10),py=Math.round(r[0][1]*10),s='M'+px/10+','+py/10;
 for(let i=1;i<r.length-1;i++){const x=Math.round(r[i][0]*10),y=Math.round(r[i][1]*10),dx=x-px,dy=y-py;if(!dx&&!dy)continue;s+='l'+dx/10+(dy<0?'':',')+dy/10;px=x;py=y}return s+'z'}
const geoms=t.objects.p.geometries,nb=topo.neighbors(geoms);
const list=geoms.map(g=>{const polys=topo.feature(t,g).geometry.coordinates.filter(p=>area(p[0])>.8);
 const best=polys.reduce((a,b)=>area(b[0])>area(a[0])?b:a),lp=polylabel(best,.3),a=g.properties.a;
 return{a2:a,en:NAMES[a][0],ko:NAMES[a][1],d:polys.map(p=>p.filter((r,i)=>!i||area(r)>1).map(rp).join('')).join(''),x:+lp[0].toFixed(1),y:+lp[1].toFixed(1),ar:Math.round(area(best[0]))}});
// 이웃한 지역끼리 다른 색
const col={};geoms.map((g,i)=>i).sort((a,b)=>nb[b].length-nb[a].length).forEach(i=>{const used=new Set(nb[i].map(j=>col[j]));for(let n=0;n<6;n++){const c=(i*5+n)%6;if(!used.has(c)){col[i]=c;break}}if(col[i]===undefined)throw Error('색이 모자라요')});
list.forEach((c,i)=>c.c=col[i]);

// 둘레의 나라들은 연한 색 배경으로만
const w=require(M+'world-atlas/countries-50m.json');
const pick='578 752 246 208 276 616 203 703 348 642 498 804 112 440 428 233 100 792 268 051 031 364 368 760 398 860 795 417 762 004 586 156 496 408 410 392 840'.split(' ');
pr.clipExtent([[-450,-350],[WD+450,H+450]]);
const near=geoPath(pr),geo=w.objects.countries.geometries.filter(g=>pick.includes(g.id));
const nearD=[...geo.map(g=>near(topo.feature(w,g))),crimea.map(f=>near(topo.feature(t2(f),t2(f).objects.p))).join('')].filter(Boolean).join('').replace(/-?\d+\.\d+/g,n=>+(+n).toFixed(1));
function t2(f){return simp.simplify(simp.presimplify(topology({p:f},1e5)),.0005)}
const out=path.join(__dirname,'..','russia.js');
fs.writeFileSync(out,'DATA.ru='+JSON.stringify({box:[0,0,WD,Math.ceil(H)],list,near:nearD})+';\n');
console.log(fs.statSync(out).size,'near',nearD.length,'box',H,list.map(c=>[c.a2,c.x,c.y,c.ar,c.c].join()).join(' '));
for(const [n,q] of [['태평양',[172,50]],['베링해',[178,59]],['오호츠크해',[148,54]],['북극해',[120,79]],['바렌츠해',[40,73]],['흑해',[34,43.5]],['카스피해',[50.5,42]],['바이칼',[108,53.5]],['카자흐스탄',[67,48]],['몽골',[104,46.5]],['중국',[110,41]],['우크라이나',[31,49]],['핀란드',[26,63]],['한국',[127.8,36.5]],['일본',[142,43]],['알래스카',[-155,65]],['동해',[135,40]]])console.log(n,pr(q));
