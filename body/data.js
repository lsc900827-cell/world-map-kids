// 우리 몸 그림과 설명. 좌표는 가로 1000, 가운데 x=500. 앞에서 본 모습이라 몸의 오른쪽이 화면 왼쪽이에요.
const BODY=(()=>{
const I='#2b3a55',SK='#ffd9b8',SKD='#f5b98d';
const mir=s=>s+`<g transform="matrix(-1 0 0 1 1000 0)">${s}</g>`; // 좌우 대칭
const st=(d,w,c,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const tube=(d,w,c,o=6)=>st(d,w+o,I)+st(d,w,c);
const sh=(d,c,w=4)=>`<path d="${d}" fill="${c}" stroke="${I}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const shine=(d,w=7)=>st(d,w,'#fff','opacity=".55"');
const face=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><circle cx="-13" cy="0" r="4.6" fill="${I}"/><circle cx="13" cy="0" r="4.6" fill="${I}"/><circle cx="-11.6" cy="-1.6" r="1.5" fill="#fff"/><circle cx="14.4" cy="-1.6" r="1.5" fill="#fff"/><path d="M-6 6q6 7 12 0" fill="none" stroke="${I}" stroke-width="3" stroke-linecap="round"/><ellipse cx="-21" cy="7" rx="5" ry="3.4" fill="#ff6f8d" opacity=".55"/><ellipse cx="21" cy="7" rx="5" ry="3.4" fill="#ff6f8d" opacity=".55"/></g>`;
const zone=(x,y,rx,ry,r=0)=>`<ellipse class="zone" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${r?`transform="rotate(${r} ${x} ${y})"`:''}/>`;
const zl=(d,w)=>`<path class="zoneL" d="${d}" stroke-width="${w}"/>`;

// ================= 겉모습 =================
const arm='M432 396L366 478L306 566',leg='M455 610L450 812',hand='M306 566L292 592';
const fing=['M296 588L268 572','M286 600L254 604','M284 606L262 632','M292 612L280 644','M304 608L304 640'];
const foot='M446 838L424 850';
const limbs=(o,c)=>mir(st(arm,46+o,c)+st(leg,64+o,c)+st(hand,44+o,c)+fing.map(d=>st(d,15+o,c)).join('')+st(foot,50+o,c)+[0,1,2,3,4].map(i=>`<circle cx="${396+i*14}" cy="${868+(i>2?2:i*1.5)}" r="${(i===4?10:8)+o/2}" fill="${c}"/>`).join(''))
 +`<path d="M434 362Q500 340 566 362L586 600Q500 625 414 600Z" fill="${c}" stroke="${c}" stroke-width="${o||.1}" stroke-linejoin="round"/>`+st('M500 310V365',50+o,c);
const outBase=limbs(8,I)+limbs(0,SK)
 +st('M478 344Q500 354 522 344',4,SKD)
 +sh('M436 366L462 358Q500 404 538 358L564 366Q562 420 578 440L580 520Q500 536 420 520L422 440Q438 420 436 366Z','#63cfc0')
 +`<path d="M500 432l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z" fill="#ffe15a" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>`
 +st('M494 551Q500 560 506 551',5,'#c9805a')
 +sh('M413 578Q500 596 587 578L592 672Q548 686 510 674L500 634L490 674Q452 686 408 672Z','#2f8fd8')+st('M414 594Q500 612 586 594',4,'#1f6fae')
 +mir(st('M440 736Q452 744 464 736',4,SKD)+st('M352 470Q362 484 376 484',4,SKD)+[1,2,3,4].map(i=>st(`M${389+i*14} 866V874`,2.5,SKD)).join(''))
 +mir(`<ellipse cx="362" cy="206" rx="24" ry="32" fill="${SK}" stroke="${I}" stroke-width="4"/>`+st('M356 192Q372 196 364 212Q360 218 366 224',4,SKD))
 +`<ellipse cx="500" cy="194" rx="138" ry="134" fill="${SK}" stroke="${I}" stroke-width="4"/>`
 +sh('M362 190C346 92 410 34 500 34C592 34 654 92 638 190C628 168 618 148 604 134C584 138 566 130 554 116C530 132 506 134 484 118C466 134 440 140 414 136C388 150 374 168 362 190Z','#6b4630')
 +sh('M486 38C480 16 500 8 516 14C504 20 508 30 514 38','#6b4630')
 +shine('M420 82Q450 56 490 54',8)
 +mir(`<ellipse cx="446" cy="212" rx="17" ry="20" fill="${I}"/><circle cx="452" cy="204" r="6.5" fill="#fff"/><circle cx="440" cy="220" r="3" fill="#fff"/><ellipse cx="412" cy="252" rx="22" ry="14" fill="#ff9fa5" opacity=".6"/>`+st('M426 176Q444 164 464 174',7,'#6b4630'))
 +st('M492 238Q500 248 508 238',5,'#d98e66')
 +sh('M466 264Q500 274 534 264Q528 296 500 296Q472 296 466 264Z','#b8323f')+`<path d="M476 269Q500 275 524 269L521 277Q500 282 479 277Z" fill="#fff"/><path d="M484 291Q500 278 516 291Q500 298 484 291Z" fill="#ff8fa0"/>`;
const outParts=[
 {id:'head',ko:'머리',en:'Head',at:[618,176],t:'생각하고, 보고, 듣고, 냄새 맡는 일이 모두 머리에서 일어나요.',svg:`<ellipse class="zone" cx="500" cy="194" rx="138" ry="134"/>`},
 {id:'hair',ko:'머리카락',en:'Hair',at:[436,84],t:'머리를 햇볕과 추위로부터 지켜 줘요. 한 달에 1센티미터쯤 자라요.',svg:`<path class="zone" d="M362 190C346 92 410 34 500 34C592 34 654 92 638 190C628 168 618 148 604 134C584 138 566 130 554 116C530 132 506 134 484 118C466 134 440 140 414 136C388 150 374 168 362 190Z"/>`},
 {id:'forehead',ko:'이마',en:'Forehead',at:[474,148],t:'눈썹 위 넓은 곳이에요. 열이 나는지 여기를 만져 봐요.',svg:zone(500,152,48,18)},
 {id:'eyebrow',ko:'눈썹',en:'Eyebrow',at:[434,172],t:'이마에서 흐른 땀이 눈에 들어가지 않게 막아 줘요.',svg:mir(zone(445,171,28,12))},
 {id:'eye',ko:'눈',en:'Eye',at:[560,212],t:'눈으로 세상을 봐요. 깜빡깜빡하면 눈이 촉촉해져요.',svg:mir(zone(446,212,23,26))},
 {id:'ear',ko:'귀',en:'Ear',at:[354,206],t:'소리를 모아서 들어요. 몸이 넘어지지 않게 균형도 잡아 줘요.',svg:mir(zone(360,206,28,36))},
 {id:'cheek',ko:'볼',en:'Cheek',at:[408,254],t:'얼굴 양옆의 말랑말랑한 곳이에요. 웃으면 볼록 올라가요.',svg:mir(zone(410,254,27,20))},
 {id:'nose',ko:'코',en:'Nose',at:[506,240],t:'코로 숨을 쉬고 냄새를 맡아요.',svg:zone(500,239,18,17)},
 {id:'mouth',ko:'입',en:'Mouth',at:[522,276],t:'입으로 먹고, 말하고, 노래해요.',svg:zone(500,279,42,20)},
 {id:'chin',ko:'턱',en:'Chin',at:[486,314],t:'입 아래에 있어요. 턱이 움직여야 음식을 씹을 수 있어요.',svg:zone(500,314,34,13)},
 {id:'neck',ko:'목',en:'Neck',at:[514,342],t:'머리를 받쳐 주고, 고개를 돌릴 수 있게 해 줘요.',svg:zone(500,343,30,14)},
 {id:'shoulder',ko:'어깨',en:'Shoulder',at:[574,384],t:'팔과 몸을 이어 줘요. 팔을 빙글빙글 돌릴 수 있어요.',svg:mir(zone(428,384,27,25))},
 {id:'chest',ko:'가슴',en:'Chest',at:[536,424],t:'가슴 안에는 심장과 폐가 들어 있어요. 손을 대면 콩콩 뛰어요.',svg:zone(500,440,62,46)},
 {id:'arm',ko:'팔',en:'Arm',at:[398,438],t:'팔을 뻗어서 물건을 잡고, 꼭 안아 줄 수도 있어요.',svg:mir(zl('M412 420L318 550',48))},
 {id:'elbow',one:1,ko:'팔꿈치',en:'Elbow',at:[634,480],t:'팔을 굽혔다 폈다 하는 곳이에요.',svg:mir(zone(365,480,29,27))},
 {id:'wrist',one:1,ko:'손목',en:'Wrist',at:[314,554],t:'손과 팔을 이어 줘요. 손을 흔들어 인사할 때 움직여요.',svg:mir(zone(314,554,28,16,34))},
 {id:'hand',one:1,ko:'손',en:'Hand',at:[700,588],t:'잡고, 그리고, 만들고, 박수 치는 멋진 손이에요.',svg:mir(zone(294,593,29,25))},
 {id:'finger',one:1,ko:'손가락',en:'Finger',at:[264,626],t:'한 손에 다섯 개, 두 손을 합치면 열 개예요.',svg:mir(fing.map(d=>zl(d.replace(/^M(\d+) (\d+)L(\d+) (\d+)$/,(m,a,b,c,e)=>`M${(+a+3*c)/4} ${(+b+3*e)/4}L${c} ${e}`),24)).join(''))},
 {id:'belly',ko:'배',en:'Belly',at:[438,532],t:'먹은 음식이 이 안에서 소화돼요. 배고프면 꼬르륵 소리가 나요.',svg:zone(500,540,80,32)},
 {id:'navel',ko:'배꼽',en:'Belly button',at:[506,555],t:'아기 때 엄마 배 속에서 영양분을 받던 탯줄 자리예요.',svg:zone(500,554,17,15)},
 {id:'leg',ko:'다리',en:'Leg',at:[434,776],t:'다리로 걷고, 뛰고, 점프해요.',svg:mir(zl('M452 690L450 800',66))},
 {id:'knee',ko:'무릎',en:'Knee',at:[566,732],t:'다리를 굽혔다 폈다 하는 곳이에요.',svg:mir(zone(452,732,35,28))},
 {id:'ankle',ko:'발목',en:'Ankle',at:[560,812],t:'발과 다리를 이어 줘요. 발을 까딱까딱 움직여요.',svg:mir(zone(450,812,35,15))},
 {id:'foot',ko:'발',en:'Foot',at:[414,844],t:'몸을 튼튼하게 받쳐 주고 앞으로 나아가게 해요.',svg:mir(zone(434,844,42,24))},
 {id:'toe',ko:'발가락',en:'Toe',at:[588,870],t:'발가락도 열 개예요. 넘어지지 않게 균형을 잡아 줘요.',svg:mir(zl('M397 870L450 872',24))}];

// ================= 몸속 =================
const inArm='M322 356Q262 430 256 620L250 1100';
const inBody=(o,c)=>mir(st(inArm,64+o,c))+`<path d="M462 200V262C450 296 340 296 312 340C330 420 338 500 336 600C334 700 326 800 326 1100H674C674 800 666 700 664 600C662 500 670 420 688 340C660 296 550 296 538 262V200Z" fill="${c}" stroke="${c}" stroke-width="${o||.1}" stroke-linejoin="round"/>`;
const inBase=inBody(8,I)+inBody(0,'#ffe3c9')
 +mir(`<ellipse cx="388" cy="142" rx="17" ry="24" fill="#ffe3c9" stroke="${I}" stroke-width="4"/>`)
 +`<ellipse cx="500" cy="122" rx="112" ry="114" fill="#ffe3c9" stroke="${I}" stroke-width="4"/>`
 +mir(`<circle cx="462" cy="160" r="9" fill="${I}"/><circle cx="465" cy="157" r="3" fill="#fff"/><ellipse cx="438" cy="180" rx="13" ry="8" fill="#ff9fa5" opacity=".6"/>`)
 +st('M484 192Q500 206 516 192',5,I)
 +`<path d="M340 330Q500 292 660 330Q646 460 646 600Q648 780 656 940Q500 975 344 940Q352 780 354 600Q354 460 340 330Z" fill="#fff6ea"/>`
 +`<path d="M326 962Q500 990 674 962V1200H326Z" fill="#2f8fd8" stroke="${I}" stroke-width="4"/>`;
const colonPts=(()=>{const seg=[[386,868],[384,764],[404,744],[500,756],[596,744],[616,764],[614,862],[590,890],[548,882],[514,904]];const o=[];
 for(let i=1;i<seg.length;i++){const[a,b]=seg[i-1],[c,d]=seg[i],n=Math.max(1,Math.round(Math.hypot(c-a,d-b)/21));for(let j=0;j<n;j++)o.push([a+(c-a)*j/n,b+(d-b)*j/n])}o.push(seg.at(-1));return o})();
const colon=colonPts.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="21" fill="${I}"/>`).join('')+colonPts.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="17.5" fill="#e8925a"/>`).join('')
 +colonPts.map(([x,y])=>`<circle cx="${x-5}" cy="${y-6}" r="4" fill="#fff" opacity=".4"/>`).join('');
const gut='M432 792H562a11.5 11.5 0 0 1 0 23H438a11.5 11.5 0 0 0 0 23H562a11.5 11.5 0 0 1 0 23H438a11.5 11.5 0 0 0 0 23H510';
const kid=(x,y)=>sh(`M${x-4} ${y-36}C${x-34} ${y-38} ${x-34} ${y+38} ${x-4} ${y+36}C${x+18} ${y+34} ${x+22} ${y+14} ${x+10} ${y}C${x+22} ${y-14} ${x+18} ${y-34} ${x-4} ${y-36}Z`,'#c65b7c');
const inParts=[
 {id:'brain',ko:'뇌',en:'Brain',at:[560,76],t:'생각하고 기억하고, 온몸에 "움직여!" 하고 명령을 보내요.',svg:sh('M500 34C478 16 446 22 438 38C414 38 400 58 408 76C394 92 404 118 428 120C444 136 474 134 500 122C526 134 556 136 572 120C596 118 606 92 592 76C600 58 586 38 562 38C554 22 522 16 500 34Z','#ffabc0')+st('M500 36V56M500 106V120M438 40Q446 54 460 50M410 78Q426 70 436 82M430 118Q428 104 442 102M470 32Q466 42 474 50M562 40Q554 54 540 50M590 78Q574 70 564 82M570 118Q572 104 558 102M530 32Q534 42 526 50',4,'#d9688a')+face(500,78,1.15)},
 {id:'esophagus',ko:'식도',en:'Esophagus',at:[524,284],t:'삼킨 음식이 위까지 내려가는 길이에요.',svg:tube('M524 238V470Q526 520 552 552',13,'#f58f7c')+shine('M521 250V300',3)+`<path class="hit" d="M530 238V330"/>`},
 {id:'windpipe',ko:'기관',en:'Windpipe',at:[492,262],t:'들이마신 공기가 폐로 들어가는 길이에요.',svg:tube('M496 238V346M496 346L452 378M496 346L548 378',20,'#8fd3ee')+st('M487 250H505M487 266H505M487 282H505M487 298H505M487 314H505M487 330H505',4,'#4fa4c8')},
 {id:'lungs',ko:'폐',en:'Lungs',at:[386,408],t:'숨을 쉬면 풍선처럼 커졌다 작아졌다 해요. 왼쪽과 오른쪽, 두 개예요.',svg:`<g class="air">`+sh('M470 330C430 306 376 356 360 436C350 486 350 514 358 530C396 508 440 506 472 520C484 460 486 366 470 330Z','#ff9fb0')+sh('M536 330C572 306 624 356 640 436C650 486 650 514 642 530C614 512 592 510 574 514C580 486 548 466 548 436C540 396 526 360 536 330Z','#ff9fb0')+st('M364 430Q420 430 476 400M362 470Q410 460 440 512M634 420Q600 470 578 490',4,'#e0708a')+shine('M392 392Q408 358 432 346')+shine('M608 392Q592 358 570 346')+face(420,452,.95)+face(610,440,.8)+`</g>`},
 {id:'heart',ko:'심장',en:'Heart',at:[548,462],t:'쿵쿵 뛰면서 온몸에 피를 보내요. 크기는 자기 주먹만 해요.',svg:`<g class="beat">`+tube('M514 424V396Q518 378 536 384Q546 390 544 416',11,'#ff8a7a')+tube('M492 426V398',11,'#6c8fe0')+sh('M518 426C500 400 460 412 464 452C468 490 510 510 544 528C572 500 584 462 568 432C554 408 530 410 518 426Z','#ee4b55')+shine('M480 450Q478 434 492 428')+face(522,460,1.05)+`</g>`},
 {id:'diaphragm',ko:'가로막',en:'Diaphragm',at:[362,544],t:'숨 쉬는 걸 도와주는 근육이에요. 여기가 갑자기 움찔하면 딸꾹질이 나요.',svg:tube('M352 550Q420 516 500 538Q580 516 648 550',10,'#ffcf6b')+`<path class="hit" d="M352 550Q420 516 500 538Q580 516 648 550"/>`},
 {id:'spleen',ko:'비장',en:'Spleen',at:[644,612],t:'피를 깨끗하게 걸러 주고 나쁜 세균과 싸워요.',svg:`<g transform="rotate(8 636 612)">`+sh('M632 574C660 576 662 648 634 652C618 640 616 590 632 574Z','#9a6bd0')+shine('M642 592Q648 606 646 620',4)+`</g>`},
 {id:'pancreas',ko:'췌장',en:'Pancreas',at:[586,682],t:'음식을 잘게 녹이는 즙을 만들어서 소장에 보내 줘요.',svg:sh('M452 676C456 654 490 658 510 668C550 684 590 672 630 656C642 664 634 678 620 684C584 702 540 706 504 698C480 706 450 700 452 676Z','#ffc94d')+shine('M476 674Q496 674 512 682',4)},
 {id:'kidneys',ko:'콩팥',en:'Kidneys',at:[380,692],t:'피를 깨끗하게 걸러서 오줌을 만들어요. 콩처럼 생겼고 두 개예요.',svg:mir(kid(392,690)+shine('M374 676Q372 690 376 704',5)+face(389,690,.5)),near:150},
 {id:'gallbladder',ko:'쓸개',en:'Gallbladder',at:[436,650],t:'간이 만든 초록빛 즙을 모아 두는 작은 주머니예요.',svg:sh('M440 620C424 632 420 662 436 666C454 666 454 636 446 620Z','#7cc45a')+shine('M434 642V652',4)+`<path class="hit" d="M440 630V660"/>`},
 {id:'liver',ko:'간',en:'Liver',at:[384,604],t:'몸속에서 가장 큰 장기예요. 나쁜 물질을 없애고 힘을 저장해요.',svg:sh('M354 572C376 538 470 544 562 570C556 598 512 606 470 626C424 652 368 664 356 640C350 618 350 592 354 572Z','#b5533f')+st('M494 560Q486 582 492 612',4,'#86382a')+shine('M372 586Q392 568 424 566')+face(428,602,1)},
 {id:'stomach',ko:'위',en:'Stomach',at:[596,606],t:'먹은 음식을 조물조물 주물러서 죽처럼 만들어요.',svg:sh('M544 548L562 546C566 560 574 558 588 554C626 552 632 606 610 640C586 676 536 682 500 666L502 642C530 648 550 636 552 612C554 588 548 568 544 548Z','#ff8f6b')+st('M572 640Q592 626 594 604',4,'#d9623f')+shine('M592 570Q608 576 608 594')+face(580,604,.75)},
 {id:'colon',ko:'대장',en:'Large intestine',at:[616,808],t:'남은 찌꺼기에서 물을 빨아들여 똥을 만들어요.',svg:colon},
 {id:'appendix',ko:'충수',en:'Appendix',at:[388,914],t:'대장 끝에 달린 꼬리예요. 여기가 아프면 "맹장염"이라고 해요.',svg:tube('M384 890Q378 910 392 922',9,'#ffb27a')+`<path class="hit" d="M384 896Q378 910 392 922"/>`},
 {id:'small',ko:'소장',en:'Small intestine',at:[446,826],t:'음식의 영양분을 쏙쏙 빨아들여요. 쭉 펴면 자동차보다 길어요!',svg:tube(gut,16,'#ffb3a7',5)+st(gut,4,'#fff','opacity=".5" transform="translate(0 -3)"')+face(500,836,1)},
 {id:'bladder',ko:'방광',en:'Bladder',at:[524,938],t:'오줌을 모아 두는 주머니예요. 가득 차면 쉬가 마려워요.',svg:sh('M462 928C462 902 538 902 538 928C538 946 516 954 508 960H492C484 954 462 946 462 928Z','#ffe15a')+face(500,930,.75)}];

// ================= 뼈 =================
const B='#fffbee',BD='#d8c9a4';
const bone=(x1,y1,x2,y2,w,e=w*.62)=>{const L=Math.hypot(x2-x1,y2-y1),nx=-(y2-y1)/L*e*.75,ny=(x2-x1)/L*e*.75,k=[[x1+nx,y1+ny],[x1-nx,y1-ny],[x2+nx,y2+ny],[x2-nx,y2-ny]];
 const f=(o,c)=>st(`M${x1} ${y1}L${x2} ${y2}`,w+o,c)+k.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="${e+o/2}" fill="${c}"/>`).join('');return f(6,I)+f(0,B)};
const vert=(y,w,h=13)=>`<rect x="${500-w/2}" y="${y}" width="${w}" height="${h}" rx="5" fill="${B}" stroke="${I}" stroke-width="3"/>`;
const sil=(c,o)=>mir(st('M400 262L352 424L314 566L300 610',62+o,c)+st('M300 610L290 650',44+o,c)+st('M446 540L450 750L454 930',92+o,c)+st('M446 950L420 962',52+o,c))+`<path d="M396 250Q500 200 604 250L590 420L598 560H402L410 420Z" fill="${c}" stroke="${c}" stroke-width="${40+o}" stroke-linejoin="round"/>`+st('M500 180V240',66+o,c)+`<ellipse cx="500" cy="108" rx="${104+o/2}" ry="${106+o/2}" fill="${c}"/>`;
const ribs=[[262,58,266],[280,74,284],[299,84,302],[318,90,322],[338,93,340],[358,93,352],[378,90,358]];
const vs=[...Array(6)].map((_,i)=>[196+i*13,24,11]).concat([...Array(9)].map((_,i)=>[274+i*16,28,13]),[...Array(5)].map((_,i)=>[420+i*20,38,16]));
const boneParts=[
 {id:'scapula',ko:'어깨뼈',en:'Shoulder blade',at:[394,312],t:'등 위쪽에 있는 세모난 뼈예요. 날개뼈라고도 불러요.',svg:mir(sh('M394 256C414 254 440 262 446 272L424 352C414 356 408 348 406 338Z',B)+st('M402 272L436 280',4,BD))},
 {id:'spine',ko:'등뼈',en:'Spine',at:[512,436],t:'작은 뼈들이 탑처럼 쌓여 있어요. 몸을 세우고 구부리게 해 줘요.',svg:vs.map(v=>vert(...v)).join('')},
 {id:'ribs',ko:'갈비뼈',en:'Ribs',at:[584,340],t:'심장과 폐를 지켜 주는 둥근 바구니예요. 양쪽에 12개씩 있어요.',svg:mir(ribs.map(([y,w,s])=>tube(`M486 ${y}C${500-w} ${y-8} ${500-w-14} ${y+30} ${500-w+20} ${y+34}Q${478} ${y+38} 489 ${s+18}`,7,B,5)).join('')+tube('M484 398Q430 398 420 420',7,B,5)+tube('M484 412Q452 414 444 432',7,B,5))},
 {id:'sternum',ko:'가슴뼈',en:'Breastbone',at:[504,312],t:'가슴 한가운데에 있어요. 갈비뼈들을 앞에서 붙잡아 줘요.',svg:sh('M484 254Q500 262 516 254L512 282L510 366Q500 384 490 366L488 282Z',B)+st('M490 284H510',3,BD)},
 {id:'collar',ko:'빗장뼈',en:'Collarbone',at:[552,247],t:'목 아래에 가로로 있는 뼈예요. 어깨를 받쳐 줘요.',svg:mir(tube('M484 254Q450 238 398 250',11,B))},
 {id:'skull',ko:'머리뼈',en:'Skull',at:[566,62],t:'단단한 헬멧처럼 뇌를 지켜 줘요.',svg:sh('M500 14C446 14 410 48 412 96C413 122 424 132 440 138L446 166H554L560 138C576 132 587 122 588 96C590 48 554 14 500 14Z',B)+mir(`<ellipse cx="464" cy="104" rx="21" ry="22" fill="${I}"/><circle cx="470" cy="97" r="5" fill="#fff"/>`)+`<path d="M500 124L491 141Q500 146 509 141Z" fill="${I}"/>`+shine('M436 62Q450 38 476 32',7)},
 {id:'jaw',ko:'턱뼈',en:'Jawbone',at:[448,186],t:'위아래로 움직여서 음식을 씹고 말을 하게 해 줘요.',svg:sh('M432 142L446 144L452 176H548L554 144L568 142C570 186 548 212 520 212H480C452 212 430 186 432 142Z',B)},
 {id:'teeth',ko:'이',en:'Teeth',at:[534,166],t:'음식을 잘게 씹어요. 어릴 때 난 이는 빠지고 새 이가 나요.',svg:[0,1].map(r=>[...Array(7)].map((_,i)=>`<rect x="${458+i*12}" y="${156+r*13}" width="12" height="13" rx="4" fill="#fff" stroke="${I}" stroke-width="2.5"/>`).join('')).join('')},
 {id:'humerus',one:1,ko:'위팔뼈',en:'Humerus',at:[372,348],t:'어깨부터 팔꿈치까지 이어지는 긴 뼈예요.',svg:mir(bone(390,270,356,412,15))},
 {id:'radius',one:1,ko:'노뼈',en:'Radius',at:[326,470],t:'엄지손가락 쪽에 있는 아래팔 뼈예요. 손을 뒤집을 때 돌아가요.',svg:mir(bone(341,436,304,558,9,7)+`<path class="hit" d="M339 440L302 558" stroke-width="18"/>`)},
 {id:'ulna',one:1,ko:'자뼈',en:'Ulna',at:[640,490],t:'새끼손가락 쪽에 있는 아래팔 뼈예요. 팔꿈치에서 톡 튀어나온 곳이에요.',svg:mir(bone(363,438,326,564,9,7)+`<path class="hit" d="M364 442L330 562" stroke-width="18"/>`)},
 {id:'handb',one:1,ko:'손뼈',en:'Hand bones',at:[702,622],t:'한 손에 작은 뼈가 27개나 있어서 손을 섬세하게 움직여요.',svg:mir([[302,580],[316,584],[298,592],[312,597]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7" fill="${B}" stroke="${I}" stroke-width="3"/>`).join('')+[[288,592,266,604,256,622],[292,606,276,634,268,660],[299,609,289,640,283,670],[307,610,303,641,300,669],[315,607,317,634,318,656]].map(([a,b,c,d,e,f])=>tube(`M${a} ${b}L${c} ${d}`,7,B,5)+tube(`M${c+(e-c)*.35} ${d+(f-d)*.4}L${e} ${f}`,6,B,5)).join(''))},
 {id:'pelvis',ko:'골반',en:'Pelvis',at:[572,528],t:'엉덩이에 있는 넓은 그릇 모양 뼈예요. 앉을 때 몸을 받쳐 줘요.',svg:sh('M484 520C462 486 418 484 408 506C402 534 424 552 440 560C444 590 474 604 492 590H508C526 604 556 590 560 560C576 552 598 534 592 506C582 484 538 486 516 520Z',B)+mir(`<ellipse cx="470" cy="572" rx="11" ry="9" fill="#ffd9b8" stroke="${I}" stroke-width="3"/>`)+sh('M482 516H518L506 560H494Z',B,3)+st('M490 530H510M492 543H508',3,BD)},
 {id:'femur',ko:'넓적다리뼈',en:'Femur',at:[562,664],t:'우리 몸에서 가장 길고 튼튼한 뼈예요.',svg:mir(st('M438 560L426 582',19,I)+bone(428,592,448,742,17)+st('M438 560L426 584',13,B))},
 {id:'tibia',ko:'정강뼈',en:'Tibia',at:[452,852],t:'종아리 앞쪽의 굵은 뼈예요. 정강이를 만지면 바로 느껴져요.',svg:mir(bone(456,784,458,916,14))},
 {id:'fibula',ko:'종아리뼈',en:'Fibula',at:[570,856],t:'정강뼈 옆에 있는 가늘고 긴 뼈예요. 발목을 도와줘요.',svg:mir(bone(430,796,432,920,7,5.5)+`<path class="hit" d="M426 796L428 920" stroke-width="18"/>`)},
 {id:'patella',ko:'무릎뼈',en:'Kneecap',at:[554,762],t:'무릎 앞을 덮은 동그란 뼈예요. 방패처럼 무릎을 지켜 줘요.',svg:mir(sh('M450 748C470 748 470 768 451 780C432 768 432 748 450 748Z',B))},
 {id:'footb',ko:'발뼈',en:'Foot bones',at:[420,962],t:'한 발에 뼈가 26개 있어요. 걷고 뛸 때 몸을 받쳐 줘요.',svg:mir(sh('M426 930Q448 922 468 932Q472 950 456 954H430Q418 948 426 930Z',B)+[0,1,2,3,4].map(i=>tube(`M${426+i*9} 956L${400+i*13} ${968+i}`,7,B,5)+tube(`M${396+i*13} ${976+i}L${393+i*13} ${981+i}`,7,B,5)).join(''))}];

return{
 out:{ko:'겉모습',en:'My Body',hint:'궁금한 곳을 눌러 보세요!',h:900,hello:'330 0 340 340',base:outBase,parts:outParts},
 in:{ko:'몸속',en:'Inside My Body',hint:'몸속 친구들을 눌러 보세요!',h:975,hello:'330 0 340 560',base:inBase,parts:inParts},
 bone:{ko:'뼈',en:'My Bones',hint:'뼈를 눌러 보세요!',h:1000,hello:'340 0 320 420',base:sil('#f3cfa6',8)+sil('#ffe3c9',0),parts:boneParts}};
})();
