# 세계 나라 탐험

시작 화면에서 **세계 지도**, **미국 50개 주**, **캐나다 지도**, **러시아 지도**, **한국 지도**, **태양계**, **우리 몸**을 고를 수 있어요.

어린이용 그림 세계지도 웹앱이에요. 시작 화면에서 **세계 지도** 또는 **미국 50개 주**를 고르고, 나라나 주를 누르면 작은 창에 영어 이름, 한국 이름, 국기(미국 주는 주 모양)가 뜨고 영어로 이름을 읽어줘요. 두 손가락으로 확대·축소할 수 있어요.

## 태블릿에 설치하기 (안드로이드)

1. 크롬에서 GitHub Pages 주소를 열어요.
2. 오른쪽 위 ⋮ 메뉴 → **홈 화면에 추가**(또는 **앱 설치**)를 눌러요.
3. 홈 화면 아이콘으로 열면 전체 화면으로 실행되고, 한 번 연 뒤에는 인터넷 없이도 돼요.

## 파일

- `index.html` 앱 화면
- `data.js` 지도 모양, 나라 이름, 국기 데이터
- `manifest.json`, `sw.js`, `icon-*.png` 홈 화면 설치와 오프라인용
- `tools/build-data.js` 지도 데이터를 다시 만드는 스크립트 (Natural Earth / world-atlas, us-atlas, country-flag-icons, i18n-iso-countries)

## 캐나다 지도

10개 주와 3개 준주를 모두 보여줘요. 누르면 주 모양과 영어·한국어 이름이 뜨고 영어로 이름을 읽어줘요. 둘레의 미국과 그린란드는 연한 배경이라 눌리지 않아요.

- `canada.js` 지도 모양과 이름 (`tools/build-canada.js`로 다시 만들어요). 화면은 `index.html`을 같이 써요
- 지도 원자료: Natural Earth (퍼블릭 도메인)

## 러시아 지도

83개 지역(주, 지방, 공화국, 자치구, 연방시)을 모두 보여줘요. 누르면 지역 모양과 영어·한국어 이름이 뜨고 영어로 이름을 읽어줘요. 지역 구분은 유엔이 인정하는 국경 기준이라 크림반도 등 우크라이나 땅은 넣지 않았어요. 둘레의 나라들은 연한 배경이라 눌리지 않아요.

- `russia.js` 지도 모양과 이름 (`tools/build-russia.js`로 다시 만들어요). 화면은 `index.html`을 같이 써요
- 지도 원자료: Natural Earth (퍼블릭 도메인)

## 한국 지도

축소하면 도 9곳과 특별시·광역시 7곳, 확대하면 시 85곳, 군 82곳, 송도국제도시를 보여줘요. 도나 도시를 누르면 모양, 이름, 속한 도, 쉬운 설명이 뜨고 한국어로 이름을 읽어줘요.  행정구역은 2026년 7월 기준이에요.

- `korea.js` 지도 모양, 이름, 설명 (`tools/build-korea.js`로 다시 만들어요). 화면은 `index.html`을 같이 써요
- 지도 원자료: 통계청 통계지리정보서비스(SGIS), 공공누리 제1유형. [southkorea-maps](https://github.com/southkorea/southkorea-maps)에서 받았어요. 북한과 일본 모양은 Natural Earth

## 태양계 (solar/)

3D로 태양, 행성 8개, 왜행성 5개(세레스, 명왕성, 하우메아, 마케마케, 에리스), 주요 위성 13개를 보여줘요. 누르면 영어·한국어 이름, 한 줄 설명이 뜨고 영어로 이름을 읽어줘요. 크기와 거리는 보기 좋게 줄인 값이에요.

- `solar/index.html` 화면, `solar/app.js` 3D 코드(빌드 결과), `solar/tex/` 표면 그림
- `tools/solar/app.src.js` 원본 코드, `tools/solar/build.sh` 로 `solar/app.js`를 다시 만들어요 (three.js, esbuild)
- 표면 그림: [Wakusei Planets](https://github.com/johnmorrisdotca/wakusei-planets) 패키지(MIT)의 그림. 대부분 NASA/JPL/USGS 퍼블릭 도메인이고, 태양·수성·목성·토성·천왕성·해왕성은 Solar System Scope, Shady Tex, Nestaeric의 CC BY 4.0 그림이에요. 자세한 출처는 앱의 ⓘ 버튼에 있어요.

## 우리 몸 (body/)

겉모습, 몸속, 뼈를 바꿔 가며 볼 수 있어요. 그림이나 이름표를 누르면 영어·한국어 이름과 쉬운 설명이 뜨고 영어로 이름을 읽어줘요.

- `body/index.html` 화면, `body/data.js` 그림(직접 그린 SVG), 이름, 설명
