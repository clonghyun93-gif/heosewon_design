# PNO PARTS OFFICE | Flask 디자인 시안
Swiss Editorial + Industrial Minimalism 스타일의 독립적인 HTML/CSS/JS 데모입니다.
아이보리/차콜/오렌지 레드, 큰 한글 헤드라인, 좌측 내비게이션, 검색창, 테이블을 그대로 살렸습니다.
트럭은 사용자 제공 사진을 바탕으로 인물과 배경을 제거하고 가려진 부분을 생성해 보완했습니다. 도로는 기존 로컬 이미지입니다.

## 실행 (Windows / Linux / macOS)
1. ZIP 압축 해제 후 프로젝트 디렉터리에서 터미널을 엽니다.
2. Python 3.10 이상 및 Flask 설치 (사내 승인된 Python 패키지 저장소 사용).
   `python -m pip install -r requirements.txt`
3. `python app.py`
4. 브라우저에서 http://127.0.0.1:5000 열기.

## 트럭과 피노
- 도로가 먼저 움직이고 0.24초에 배송 트럭이 진입합니다. 차체의 가로 방향 블러와 두 빨간 사선 잔상이 감속 중 사라집니다. 1.75초에 바퀴가 멈추고 2.05초에 차체가 안정됩니다.
- 타이어 유효 반지름과 차량 이동 거리로 계산한 2개 바퀴의 회전각이 차량 이동과 동일한 시간 곡선을 사용합니다.
- 미세한 차체 서스펜션 움직임, 접지 그림자, 실사 도로 패럴랙스와 노면 속도감 효과를 적용했습니다.
- 첫 화면에서만 자동 재생되며, 우측 아래 버튼으로 다시 볼 수 있습니다.
- 동작 줄이기 설정에서는 정지한 상태로 표시합니다.
- Web Animations API의 transform/opacity를 사용하여 레이아웃 재계산 최소화. 피노는 양손으로 상자를 받치고 눈을 깜빡이며 가끔 상자를 고쳐 듭니다. 귀 LED가 은은하게 빛나며 피노를 클릭하거나 탭하면 고개를 기울이고 웃습니다. 화면 밖과 숨긴 탭에서는 대기 동작을 멈춥니다.
- static/css/hero-motion.css: 히어로 구성 및 바퀴 캡처 영역.
- static/js/hero-motion.js: 동기화된 이동, 바퀴 회전, 감속 및 다시 재생.
- 1.90초부터 피노가 트럭 뒤에서 여섯 걸음으로 돌아 나와 3.72초에 인사를 마칩니다. 운전석의 투명도에 따라 피노를 가리므로 차량 이미지 교체 시 가림 영역과 바퀴 위치를 다시 확인합니다. courier 폴더에서 Chrome 설치 후 npm ci와 npm run build로 등장 80프레임과 대기 동작 96프레임 WebP 및 정면 PNG를 생성합니다.

## 미리보기 기능
검색, 상태/기간 필터, 목록 페이지 이동, 상세 팝업, 임시 요청 추가.
예시 데이터만 사용하며 브라우저 새로고침 시 초기화됩니다.
좌측 메뉴는 화면 확인용 예시이며, 실제 배송 추적/재고 관리 기능이 아닙니다.
기존 사내 Flask의 DB, SSO, API, 업무 로직은 변경하지 않았습니다.
실제 적용 때는 기존 라우트 및 데이터 연결을 유지하고 templates/index.html과 static/css, static/js, 이미지 자산을 필요한 부분만 이식하세요.
외부 CDN, 외부 폰트, 외부 API, 이미지 서버 없음. 기본 내장/시스템 한글 폰트 사용.

## 파일 구조
- app.py: Flask 실행 진입점
- templates/index.html: 웹페이지
- static/css/style.css: 디자인 및 모션
- static/js/app.js: 데모 인터랙션
- static/js/hero-motion.js, static/css/hero-motion.css: 차량 연출
- static/img/delivery.png, road.webp, courier.webp, idle.webp, pino.png에 차량, 도로와 피노 이미지가 있습니다.
- tests/test_app.py: Flask 라우트/정적 자산 점검

## 검증
Flask test_client 응답 및 정적 파일, JS 구문 검사, Chromium 데스크톱(1672×941)·모바일(390×844) 실행으로 확인했습니다.
트럭 위치 변화 및 정지, 재생 버튼, 검색/필터/페이지 이동, 상세/요청 등록, 새로고침 초기화, 동작 줄이기 설정을 확인했습니다.
사내 운영환경 및 실제 DB·SSO는 이 시안의 검증 범위가 아닙니다.

### 자동 검증 재현
- 기본: `python -m unittest discover -s tests -p test_app.py -v`
- 선택적 브라우저 테스트: 승인된 환경에서 Playwright 및 Chromium 설치 후 `python -m unittest discover -s tests -p test_motion_browser.py -v`
- Chromium 경로를 지정해야 하는 경우 `CHROMIUM_EXECUTABLE` 환경 변수로 지정.
