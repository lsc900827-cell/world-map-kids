// 한국 지도 데이터(korea.js)를 만드는 스크립트.
// 쓰는 법: node tools/build-korea.js <skorea-submunicipalities-2018-topo.json> <skorea-municipalities-2018-topo.json> > korea.js
//   지도 원자료: https://github.com/southkorea/southkorea-maps 의 kostat/2018/json (통계청 SGIS, 공공누리 제1유형)
//   행정구역 이름은 2026년 7월 기준으로 맞췄어요 (전남광주통합특별시, 대구에 들어간 군위군 등).
// 필요한 패키지: topojson-client topojson-simplify polylabel@1 world-atlas (/tmp/mapdata 에 설치)
const M='/tmp/mapdata/node_modules/',fs=require('fs');
const topo=require(M+'topojson-client'),simp=require(M+'topojson-simplify'),polylabel=require(M+'polylabel');

// 도: 코드 앞 두 자리 → [지도 이름, 정식 이름, 진한 색(시), 연한 색(군 지역), 설명]
const PROV={
 31:['경기도','경기도','#8fd35c','#dcf2c6','서울을 빙 둘러싸고 있어요. 우리나라에서 사람이 가장 많이 사는 도예요.'],
 32:['강원도','강원특별자치도','#5ccfc0','#cdf1ec','높은 산이 많고 동쪽에는 푸른 바다가 있어요. 정식 이름은 강원특별자치도예요.'],
 33:['충청북도','충청북도','#ffd84a','#fff3bd','우리나라에서 하나뿐인 바다가 없는 도예요.'],
 34:['충청남도','충청남도','#ffad5c','#ffe3c4','서쪽 바다에 넓은 갯벌이 있고, 옛날 백제의 보물이 많아요.'],
 35:['전북','전북특별자치도','#ff9fbd','#ffdfe9','넓은 들판에서 쌀이 많이 나요. 예전에는 전라북도라고 불렀어요.'],
 36:['전남광주','전남광주통합특별시','#8fd35c','#dcf2c6','2026년에 광주와 전라남도가 하나로 합쳐졌어요. 섬이 아주 많아요.'],
 37:['경상북도','경상북도','#c3a0ee','#e9dcfa','동쪽 바다 끝에 있는 울릉도와 독도도 경상북도예요.'],
 38:['경상남도','경상남도','#79bdf0','#d3e9fb','남쪽 바다에 예쁜 섬이 많아요.'],
 39:['제주도','제주특별자치도','#ffad5c','#ffe3c4','']
};
const METRO='#ff8f80';
// 특별시·광역시·특별자치시: 구와 군을 모두 합쳐 하나로
const METROS={
 11:['서울','서울특별시','우리나라의 수도예요. 한강이 흐르고 경복궁과 남산타워가 있어요.'],
 21:['부산','부산광역시','바다가 있는 큰 도시예요. 해운대 바닷가와 커다란 항구가 있어요.'],
 22:['대구','대구광역시','여름에 아주 더운 도시로 유명해요. 팔공산이 있어요.'],
 23:['인천','인천광역시','비행기를 타러 가는 인천국제공항이 있어요.'],
 25:['대전','대전광역시','과학 도시예요. 국립중앙과학관이 있어요.'],
 26:['울산','울산광역시','자동차와 큰 배를 만드는 도시예요.'],
 29:['세종','세종특별자치시','나라의 일을 하는 정부 건물이 많이 모여 있어요. 세종대왕의 이름을 땄어요.']
};
const DESC={
수원시:'정조 임금님이 지은 성, 수원 화성이 있어요.',성남시:'남한산성 아래에 있고, 컴퓨터 회사가 많은 판교가 있어요.',의정부시:'부대찌개가 유명한 도시예요.',안양시:'안양천이 흐르고, 숲속에서 미술 작품을 보는 안양예술공원이 있어요.',부천시:'만화 도시예요. 한국만화박물관이 있어요.',광명시:'동굴 속을 탐험하는 광명동굴이 있어요.',평택시:'큰 배가 드나드는 평택항이 있어요.',동두천시:'소요산이 있어요. 가을이면 단풍이 예뻐요.',안산시:'시화호와 대부도가 있어서 갯벌과 바다를 볼 수 있어요.',고양시:'일산호수공원에서 큰 꽃 축제가 열려요.',과천시:'동물원이 있는 서울대공원과 국립과천과학관이 있어요.',구리시:'강가에 꽃이 가득 피는 구리한강시민공원이 있어요.',남양주시:'정약용 선생님이 살던 집이 있어요.',오산시:'나무와 꽃을 볼 수 있는 물향기수목원이 있어요.',시흥시:'갯벌과 소금밭을 볼 수 있는 갯골생태공원이 있어요.',군포시:'봄이면 철쭉꽃이 가득 피는 철쭉동산이 있어요.',의왕시:'기차를 볼 수 있는 철도박물관이 있어요.',하남시:'한강 옆에 있고, 미사경정공원이 있어요.',용인시:'놀이공원 에버랜드와 옛날 마을 한국민속촌이 있어요.',파주시:'북한과 가까워요. 임진각과 책마을 출판도시가 있어요.',이천시:'맛있는 쌀과 예쁜 도자기가 유명해요.',안성시:'줄타기를 하는 남사당놀이가 유명해요.',김포시:'비행기 공항과 이름이 같아요. 한강이 바다와 만나는 곳에 있어요.',화성시:'공룡알 화석이 발견된 곳이에요. 별 화성과 이름이 같아요.',광주시:'산 위에 쌓은 성, 남한산성이 있어요.',양주시:'탈을 쓰고 춤추는 양주별산대놀이가 유명해요.',포천시:'산정호수와 국립수목원이 있어요.',여주시:'세종대왕의 무덤인 영릉이 있어요.',
춘천시:'닭갈비와 막국수가 유명하고, 호수가 많아요.',원주시:'치악산과 출렁다리가 있어요.',강릉시:'경포대 바닷가와 오죽헌이 있어요.',동해시:'해 뜨는 모습이 멋진 추암 촛대바위가 있어요.',태백시:'높은 산속 도시예요. 한강이 시작되는 검룡소가 있어요.',속초시:'설악산과 바다를 함께 볼 수 있어요.',삼척시:'아주 큰 석회동굴인 환선굴이 있어요.',
충주시:'넓은 충주호가 있고 사과가 맛있어요.',제천시:'아주 오래된 저수지 의림지가 있어요.',청주시:'아주 오래된 금속활자 책 직지를 만든 곳이에요.',
천안시:'호두과자와 독립기념관이 유명해요.',공주시:'백제의 옛 수도예요. 무령왕릉이 있어요.',보령시:'대천 바닷가에서 진흙 놀이를 하는 머드축제가 열려요.',아산시:'이순신 장군을 모신 현충사와 온천이 있어요.',서산시:'갯벌이 넓고, 겨울이면 철새가 많이 찾아와요.',논산시:'딸기가 많이 나고 맛있어요.',계룡시:'육군, 해군, 공군 본부가 모여 있는 계룡대가 있어요.',당진시:'해가 뜨고 지는 것을 모두 볼 수 있는 왜목마을이 있어요.',
전주시:'비빔밥과 한옥마을이 유명해요.',군산시:'옛날 건물이 많고, 바다에 선유도가 있어요.',익산시:'백제 때 만든 큰 돌탑이 미륵사지에 있어요.',정읍시:'가을 단풍이 예쁜 내장산이 있어요.',남원시:'춘향이와 몽룡이 이야기에 나오는 광한루가 있어요.',김제시:'하늘과 땅이 맞닿아 보이는 아주 넓은 들판이 있어요.',
광주:'옛날 이름은 광주광역시예요. 무등산이 있어요.',목포시:'유달산과 바다 위를 지나는 케이블카가 있어요.',여수시:'밤바다가 아름답고, 오동도에 동백꽃이 피어요.',순천시:'넓은 갈대밭과 갯벌이 있는 순천만이 있어요.',나주시:'달고 시원한 배가 유명해요.',광양시:'봄이면 매화꽃이 가득 피는 매화마을이 있어요.',
포항시:'쇠를 만드는 큰 공장과 해맞이로 유명한 호미곶이 있어요.',경주시:'신라의 옛 수도예요. 불국사와 첨성대가 있어요.',김천시:'직지사라는 오래된 절이 있어요.',안동시:'옛날 집이 모인 하회마을과 하회탈이 유명해요.',구미시:'전자 제품을 만드는 공장이 많아요.',영주시:'오래된 절 부석사가 있고 인삼이 유명해요.',영천시:'큰 망원경으로 별을 보는 보현산천문대가 있어요.',상주시:'곶감이 유명하고, 자전거박물관이 있어요.',문경시:'옛날 사람들이 걸어서 넘던 고갯길 문경새재가 있어요.',경산시:'대추가 많이 나고 대학교가 많아요.',
진주시:'남강에 등불을 띄우는 유등축제가 열려요.',통영시:'바다에 섬이 많고, 케이블카를 탈 수 있어요.',사천시:'비행기를 만드는 곳이에요. 항공우주박물관이 있어요.',김해시:'옛날 가야 나라 김수로왕의 무덤이 있어요.',밀양시:'여름에도 얼음이 어는 얼음골이 있어요.',거제시:'아주 큰 배를 만드는 섬이에요.',양산시:'통도사라는 큰 절이 있어요.',창원시:'봄이면 벚꽃이 가득 피는 진해가 있어요.',
제주시:'한라산 북쪽에 있어요. 제주국제공항이 있어요.',서귀포시:'한라산 남쪽에 있어요. 폭포와 성산일출봉이 있어요.',
송도국제도시:'바다를 메워 만든 도시예요. 바닷물이 흐르는 센트럴파크가 있어요.'
};

let t=JSON.parse(fs.readFileSync(process.argv[2]));
const key=Object.keys(t.objects)[0];
t=simp.presimplify(t);t=simp.simplify(t,simp.quantile(t,0.08));
const all=t.objects[key].geometries;
const S=80,CX=128.2,CY=36,cos=Math.cos(CY*Math.PI/180);
const P=([lo,la])=>[(lo-CX)*cos*S,-(la-CY)*S];
const r2=v=>Math.round(v*100)/100;
function rp(r){let px=Math.round(r[0][0]*100),py=Math.round(r[0][1]*100),s='M'+px/100+','+py/100;
 for(let i=1;i<r.length-1;i++){const x=Math.round(r[i][0]*100),y=Math.round(r[i][1]*100),dx=x-px,dy=y-py;if(!dx&&!dy)continue;s+='l'+dx/100+(dy<0?'':',')+dy/100;px=x;py=y}return s+'z'}
const areaOf=r=>{let a=0;for(let i=0;i<r.length-1;i++)a+=r[i][0]*r[i+1][1]-r[i+1][0]*r[i][1];return Math.abs(a/2)};
function polys(geom,min){const ps=geom.type==='Polygon'?[geom.coordinates]:geom.coordinates;
 return ps.map(p=>p.map(r=>r.map(P))).map(p=>[p,areaOf(p[0])]).filter(q=>q[1]>min).sort((a,b)=>b[1]-a[1])}
const path=ps=>ps.map(q=>q[0].filter((r,i)=>r.length>=4&&(!i||areaOf(r)>.05)).map(rp).join('')).join('');
function item(gs,o,min=.12){const ps=polys(topo.merge(t,gs),min);const[x,y]=polylabel(ps[0][0],.05);
 return{...o,d:path(ps),x:r2(x),y:r2(y),ar:Math.max(1,Math.round(ps.reduce((a,q)=>a+q[1],0)))}}

const groups=new Map(),add=(k,g)=>groups.has(k)?groups.get(k).push(g):groups.set(k,[g]);
const muni={}; // 시군구 코드 → 이름
const mt=JSON.parse(fs.readFileSync(process.argv[3]));for(const g of mt.objects[Object.keys(mt.objects)[0]].geometries)muni[g.properties.code]=g.properties.name;
const provAll={};
for(const g of all){
 const c=g.properties.code,mc=c.slice(0,5),name=muni[mc];let p=c.slice(0,2);
 if(!name)throw Error('no muni '+c);
 if(mc==='37310')p='22';                                   // 군위군은 2023년부터 대구
 if(mc==='23040'&&/^송도\d동$/.test(g.properties.name)){add('songdo',g);continue}
 if(METROS[p]){add('m'+p,g);continue}
 if(p==='24'){add('gwangju',g);(provAll[36]??=[]).push(g);continue} // 2026년 7월 전남과 통합
 (provAll[p]??=[]).push(g);
 if(name.endsWith('군'))add('p'+p,g);else add('c'+p+name.match(/^.+?시/)[0],g);
}
const lands=[],cities=[];
for(const[k,gs]of groups){
 if(k[0]==='p'){const p=k.slice(1),[ko,full,,light,t1]=PROV[p];
  const whole=polys(topo.merge(t,provAll[p]),.02);
  lands.push(item(gs,{ko:full==='강원특별자치도'?'강원도':full,lb:ko,f:light,t:t1,land:1,all:path(whole)},.02))}
 else if(k[0]==='m'){const p=k.slice(1),[lb,ko,t1]=METROS[p];cities.push(item(gs,{ko,lb,f:METRO,t:t1,big:1}))}
 else if(k==='gwangju')cities.push(item(gs,{ko:'광주',in:'전남광주통합특별시',f:METRO,t:DESC['광주'],big:1}));
 else if(k==='songdo')cities.push(item(gs,{ko:'송도국제도시',lb:'송도',in:'인천광역시',f:'#ffc04d',t:DESC['송도국제도시']}));
 else{const p=k.slice(1,3),ko=k.slice(3),[lb,full,strong]=PROV[p];cities.push(item(gs,{ko,lb:ko.slice(0,-1),in:p==='36'?full:lb==='전북'?full:lb,f:strong,t:DESC[ko]}))}
}
for(const c of cities)if(!c.t)throw Error('설명 없음: '+c.ko);
const used=new Set(cities.map(c=>c.ko));for(const n in DESC)if(!used.has(n))throw Error('쓰이지 않은 설명: '+n);
// 도 경계선
const provOf=new Map();for(const[k,gs]of groups)for(const g of gs)provOf.set(g,k[0]==='c'||k[0]==='p'?k.slice(1,3):k==='gwangju'?'36':k==='songdo'?'23':k.slice(1));
const mesh=topo.mesh(t,t.objects[key],(a,b)=>a!==b&&provOf.get(a)!==provOf.get(b));
const border=mesh.coordinates.map(l=>l.map(P).map(([x,y],i)=>(i?'L':'M')+r2(x)+','+r2(y)).join('')).join('');
// 이웃 나라 땅 (누를 수 없는 배경)
const w=require(M+'world-atlas/countries-10m.json');
const near=w.objects.countries.geometries.filter(g=>['408','392'].includes(g.id)).map(g=>{
 const ps=polys(topo.feature(w,g).geometry,.3).filter(([p])=>p[0].some(([x,y])=>x>-900&&x<900&&y>-900&&y<900));return path(ps.map(([p,a])=>[[p[0]],a]))}).join('');
const at=(lo,la)=>P([lo,la]).map(r2);
process.stdout.write('// tools/build-korea.js 로 만든 파일이에요. 지도 원자료: 통계청 SGIS (공공누리 제1유형), Natural Earth\nDATA.kr='+JSON.stringify({list:[...lands,...cities],border,near,dokdo:at(131.867,37.241),
 marks:[['제주도',...at(126.55,33.68)],['울릉도',...at(130.87,37.66)],['독도',...at(131.87,37.36)],['북한',...at(127.0,38.85),1],['일본',...at(131.2,33.6),1]]})+';\n');
console.error('도',lands.length,'도시',cities.length,cities.map(c=>c.ko+c.ar).join(' '));
let m=[1e9,1e9,-1e9,-1e9];for(const g of all)for(const[p]of polys(topo.feature(t,g).geometry,0))for(const[x,y]of p[0]){m=[Math.min(m[0],x),Math.min(m[1],y),Math.max(m[2],x),Math.max(m[3],y)]}console.error(m);
