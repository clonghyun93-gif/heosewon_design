# PNO PARTS OFFICE | Flask 디자인 시안
Swiss Editorial + Industrial Minimalism 스타일의 독립적인 HTML/CSS/JS 데모입니다.
아이보리/차콜/오렌지 레드, 큰 한글 헤드라인, 좌측 내비게이션, 검색창, 테이블을 그대로 살렸습니다.
우측 트럭은 공개용으로 새로 제작한 SVG 벡터 그래픽이며, 도로/배경은 CSS로 구현했습니다. 외부에서 전달받은 원본 사진, 실제 업무 데이터, 인증 정보는 포함하지 않습니다.

## 실행 (Windows / Linux / macOS)
1. ZIP 압축 해제 후 프로젝트 디렉터리에서 터미널을 엽니다.
2. Python 3.10 이상 및 Flask 설치 (사내 승인된 Python 패키지 저장소 사용).
   `python -m pip install -r requirements.txt`
3. `python app.py`
4. 브라우저에서 http://127.0.0.1:5000 열기.

## 트럭 연출
- 처음 페이지를 열면 트럭 SVG 로딩 후 약 2.1초간 화면 오른쪽에서 진입합니다.
- 속도감 있는 잔상과 대각 브랜드 스트라이프 등장, 자연스러운 감속 후 정지.
- 반복 재생하지 않으며 오른쪽 아래 버튼으로 다시 볼 수 있습니다.
- 히어로 오른쪽 안에서만 움직이고, 제목이나 요청 목록을 가리지 않습니다.
- 시스템의 동작 줄이기 설정을 존중합니다.
- static/css/style.css: @keyframes drive-in 및 .vehicle, .motion-streaks.
- static/js/app.js: playEntrance().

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
- static/js/app.js: 진입 모션과 데모 인터랙션
- static/img/truck.svg: 독립 제작한 트럭 벡터 그래픽
- tests/test_app.py: Flask 라우트/정적 자산 점검

## 검증
Flask test_client 응답 및 정적 파일, JS 구문 검사, Chromium 데스크톱(1672×941)·모바일(390×844) 실행으로 확인했습니다.
트럭 위치 변화 및 정지, 재생 버튼, 검색/필터/페이지 이동, 상세/요청 등록, 새로고침 초기화, 동작 줄이기 설정을 확인했습니다.
사내 운영환경 및 실제 DB·SSO는 이 시안의 검증 범위가 아닙니다.
