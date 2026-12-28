// 프랑스 지도 데이터(france.js)를 만들어요.
// 준비: /tmp/mapdata 에 npm i topojson-client topojson-simplify topojson-server polylabel@1 d3-geo@3.1.2 world-atlas
// 실행: node tools/build-france.js <ne_10m_admin_1_states_provinces_lakes.geojson>
// 원자료: Natural Earth (퍼블릭 도메인) https://github.com/nvkelso/natural-earth-vector
const M='/tmp/mapdata/node_modules/';
const fs=require('fs'),path=require('path');
const topo=require(M+'topojson-client'),simp=require(M+'topojson-simplify'),{topology}=require(M+'topojson-server');
const polylabel=require(M+'polylabel');
const {geoConicConformal,geoMercator,geoPath}=require(M+'d3-geo/dist/d3-geo.mjs');

// 원자료의 지역 이름: [코드, 영어, 한국어, 덧붙일 말, 영어 음성이 잘못 읽는 이름의 소리]
const NAMES={
 'Île-de-France':['IDF','Île-de-France','일드프랑스','수도 파리가 있어요','Eel de France'],
 'Hauts-de-France':['HDF','Hauts-de-France','오드프랑스','','Oh de France'],
 'Grand Est':['GES','Grand Est','그랑테스트'],
 'Normandie':['NOR','Normandy','노르망디'],
 'Bretagne':['BRE','Brittany','브르타뉴'],
 'Pays de la Loire':['PDL','Pays de la Loire','페이드라루아르','','Pay ee de la Lwahr'],
 'Centre-Val de Loire':['CVL','Centre-Val de Loire','상트르발드루아르','','Center Val de Lwahr'],
 'Bourgogne-Franche-Comté':['BFC','Bourgogne-Franche-Comté','부르고뉴프랑슈콩테','','Boor goan, Fronsh Cone tay'],
 'Nouvelle-Aquitaine':['NAQ','Nouvelle-Aquitaine','누벨아키텐','','Noo vell Ah kee ten'],
 'Occitanie':['OCC','Occitanie','옥시타니','','Ock see tah nee'],
 'Auvergne-Rhône-Alpes':['ARA','Auvergne-Rhône-Alpes','오베르뉴론알프','','Oh vairn, Rone, Alp'],
 "Provence-Alpes-Côte-d'Azur":['PAC',"Provence-Alpes-Côte d'Azur",'프로방스알프코트다쥐르','','Pro vonss, Alp, Coat dah zoor'],
 'Corse':['COR','Corsica','코르시카'],
};
// 바다 건너 먼 곳의 다섯 지역은 왼쪽 네모 칸에 따로 그려요
const FAR={
 'Guadeloupe':['GP','Guadeloupe','과들루프','카리브해에 있어요'],
 'Martinique':['MQ','Martinique','마르티니크','카리브해에 있어요'],
 'Guyane française':['GF','French Guiana','프랑스령 기아나','남아메리카에 있어요'],
 'Réunion':['RE','Réunion','레위니옹','아프리카 옆 인도양에 있어요','Ray oo nyon'],
 'Mayotte':['YT','Mayotte','마요트','아프리카 옆 인도양에 있어요','My ott'],
};
const src=JSON.parse(fs.readFileSync(process.argv[2],'utf8')).features.filter(f=>f.properties.adm0_a3==='FRA');
const reg=f=>f.properties.region.trim();
const found=[...new Set(src.map(reg))];
if(src.length!==101||found.length!==18||found.some(r=>!NAMES[r]&&!FAR[r]))throw Error('지역 목록이 달라요: '+found);

const ringsOf=f=>f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;
const min=a=>a.reduce((m,v)=>Math.min(m,v)),max=a=>a.reduce((m,v)=>Math.max(m,v));
// 도법을 네모 칸 [x,y,w,h] 안에 맞춰요 (h가 없으면 가로에만 맞춤)
function fitTo(pr,feats,[x,y,w,h]){
 pr.scale(1000).translate([0,0]);
 const pts=feats.flatMap(ringsOf).flat(2).map(q=>pr(q)),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
 const x0=min(xs),y0=min(ys),bw=max(xs)-x0,bh=max(ys)-y0,s=h?Math.min(w/bw,h/bh):w/bw;
 pr.scale(1000*s).translate([x-x0*s+(w-bw*s)/2,y-y0*s+(h?(h-bh*s)/2:0)]);
 return bh*s;
}
const home=src.filter(f=>NAMES[reg(f)]);
// 프랑스 공식 지도(람베르트 93)와 같은 도법, 가로 1000 크기
const pr=geoConicConformal().rotate([-3,0]).parallels([44,49]);
const H=fitTo(pr,home,[0,0,1000]);
const planar=(feats,p)=>feats.map(f=>({type:'Feature',properties:{r:reg(f)},geometry:{type:'MultiPolygon',coordinates:ringsOf(f).map(g=>g.map(r=>r.map(q=>p(q))))}}));

const BW=200,GAP=12,BH=(H-GAP*4)/5,BX=-250,boxes=[];
const farPlanar=Object.keys(FAR).flatMap((r,i)=>{
 const b=[BX,i*(BH+GAP),BW,BH],p=geoMercator(),f=src.filter(f=>reg(f)===r);
 boxes.push(b.map(v=>Math.round(v)));fitTo(p,f,[b[0]+18,b[1]+12,BW-36,BH-66]);return planar(f,p)});

let t=topology({p:{type:'FeatureCollection',features:[...planar(home,pr),...farPlanar]}},1e5);
// 데파르트망(작은 행정구역)을 합쳐 지역으로
t.objects.p.geometries=[...Object.keys(NAMES),...Object.keys(FAR)].map(r=>({...topo.mergeArcs(t,t.objects.p.geometries.filter(g=>g.properties.r===r)),properties:{r}}));
t=simp.simplify(simp.presimplify(t),.3);
const area=r=>{let a=0;for(let i=0;i<r.length-1;i++)a+=r[i][0]*r[i+1][1]-r[i+1][0]*r[i][1];return Math.abs(a/2)};
function rp(r){let px=Math.round(r[0][0]*10),py=Math.round(r[0][1]*10),s='M'+px/10+','+py/10;
 for(let i=1;i<r.length-1;i++){const x=Math.round(r[i][0]*10),y=Math.round(r[i][1]*10),dx=x-px,dy=y-py;if(!dx&&!dy)continue;s+='l'+dx/10+(dy<0?'':',')+dy/10;px=x;py=y}return s+'z'}
const geoms=t.objects.p.geometries,nb=topo.neighbors(geoms);
const list=geoms.map(g=>{const polys=topo.feature(t,g).geometry.coordinates.filter(p=>area(p[0])>.8);
 const best=polys.reduce((a,b)=>area(b[0])>area(a[0])?b:a),lp=polylabel(best,.3),[a2,en,ko,info,say]=NAMES[g.properties.r]||FAR[g.properties.r];
 return{a2,en,ko,...(info&&{in:info}),...(say&&{say}),d:polys.map(p=>p.filter((r,i)=>!i||area(r)>1).map(rp).join('')).join(''),x:+lp[0].toFixed(1),y:+lp[1].toFixed(1),ar:Math.round(area(best[0]))}});
// 이웃한 지역끼리 다른 색
const col={};geoms.map((g,i)=>i).sort((a,b)=>nb[b].length-nb[a].length).forEach(i=>{const used=new Set(nb[i].map(j=>col[j]));for(let n=0;n<6;n++){const c=(i*5+n)%6;if(!used.has(c)){col[i]=c;break}}if(col[i]===undefined)throw Error('색이 모자라요')});
list.forEach((c,i)=>c.c=col[i]);
// lw: 이름표가 쓸 수 있는 폭. 네모 칸 지역은 그림 아래에 이름을 써요
Object.values(FAR).forEach(([a],i)=>{const c=list.find(c=>c.a2===a),[x,y,w,h]=boxes[i];Object.assign(c,{lx:x+w/2,ly:y+h-30,lw:150})});
list.find(c=>c.a2==='PAC').lw=178;

// 둘레의 나라들은 연한 색 배경으로만
const w=require(M+'world-atlas/countries-50m.json');
const pick='826 372 056 528 442 276 756 040 438 380 724 020 620 203 831 832 492'.split(' ');
pr.clipExtent([[-900,-500],[1900,H+500]]);
const near=geoPath(pr);
const nearD=w.objects.countries.geometries.filter(g=>pick.includes(g.id)).map(g=>near(topo.feature(w,g))).filter(Boolean).join('').replace(/-?\d+\.\d+/g,n=>+(+n).toFixed(1));
const out=path.join(__dirname,'..','france.js');
fs.writeFileSync(out,'DATA.fr='+JSON.stringify({box:[0,0,1000,Math.ceil(H)],list,boxes,near:nearD})+';\n');
console.log(fs.statSync(out).size,'near',nearD.length,'box',H,boxes.join(' / '),list.map(c=>[c.a2,c.x,c.y,c.ar,c.c].join()).join(' '));
for(const [n,q] of [['대서양',[-4,46]],['영국 해협',[-1.5,50]],['지중해',[5,42.5]],['영국',[-1,51.3]],['스페인',[-2,42]],['이탈리아',[9,45]],['스위스',[8,46.9]],['독일',[8.5,49.8]],['벨기에',[4.7,50.6]]])console.log(n,pr(q));
