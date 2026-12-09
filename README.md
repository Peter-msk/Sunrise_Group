# Sunrise Group — 공식 홈페이지 R42

운영 Worker: `sunrise-group` · Production branch: `main`

- 운영 주소: https://sunrise-group.ko-pg.workers.dev
- 소스 기준 버전: R42 (프로그램 상태 정합성·개발 언어·최신 운영 Worker 반영)
- Parent baseline: `e00a39e` (R39 URL 정리)
- 원본 기준본: R25 immutable source parts + 검증된 R27~R39 overlay
- 제품 소개 정책: PC 프로그램·QGIS 플러그인과 운영 중인 웹 서비스를 소개합니다. 웹 서비스는 공식 접속 링크를 제공하고, 설치파일·직접 배포 링크는 제공하지 않습니다.


## R42 프로그램 정보 정합성·개발 언어 (2026-12-09)

- 홈페이지 상세 현황을 최신 버전, 운영 상태, 개발 언어 중심으로 간결하게 정리했습니다. 제품 페이지에는 소스 저장소 주소를 표시하지 않습니다.
- EIA Data Hub 운영 Worker를 #328로 갱신하고, 2026.12.08 공식 오픈 날짜와 현재 운영 배포 번호를 따로 표시합니다.
- EIA Data Hub의 개발본 캡처와 운영 화면을 구분하는 설명을 추가했습니다. Sunrise Cleaner 화면은 v3.7.7, Drawing Editor 화면은 v1.1.0 기준임을 표시해 최신 제품 버전과 혼동하지 않도록 했습니다.
- Sunrise Image의 미표기 버전과 Windows 배포 확인 필요 상태, EIA Manager의 최근 확인 기준본 v1.0.0 R14를 표시합니다. Finder의 비공개 배포 상태와 Drawing Editor의 Windows 실기 검증 대기를 상세 정보와 일치시켰습니다.
- PC 프로그램·웹 서비스·QGIS 플러그인 상세에 확인 가능한 개발 언어를 추가했습니다. 미확인 항목은 언어를 추정하지 않습니다.
- 검증 기준: 37개 경로, PC 프로그램 19개, QGIS 플러그인 9개. CI에서 콘텐츠 일관성과 반응형 브라우저 검사를 실행합니다.

## R41 프로그램 버전 피드·웹 운영 주소 (2026-12-08)

- `latest.json` 기준 버전을 확인해 Sunrise Capture **v4.2.2**, Sunrise PDF Editor **v4.6.3**, Sunrise Cleaner **v3.8.1**, Sunrise PDF PRO **v2.7.1**, Sunrise Finder **v2.1.2**, Sunrise EIASS **v4.7.0**, Sunrise File Manager **v1.8.2**, Sunrise Drawing Editor **v1.7.0**를 반영합니다.
- Capture는 Windows 설치·실행·GUI 동적 검증 미완료, PDF PRO는 소스 개발 후보, Finder는 비공개 배포 전용·개발 중지, Drawing Editor는 Windows 실기 검증 대기로 표시해 피드의 배포 상태와 버전을 분리합니다.
- PDF Editor (WEB)의 `latest.json`은 `app_id=sunrise_drawing_editor`로 연결되어 웹 제품 버전 근거로 사용하지 않습니다. 확인된 Cloudflare 운영 배포 버전 **Worker #47**을 상세 현황에 표시합니다.
- PDF PRO (WEB)은 **DEV75 · 앱 0.41.0-dev1 · Worker #62**로 표시하고, [웹 서비스](https://sunrise-pdf-pro-web.ko-pg.workers.dev/local/)를 연결합니다.
- EIA Data Hub는 **2026.12.08 공식 오픈 · Worker #323**으로 표시하고, [운영 서비스](https://sunriseeiahub.com/)를 연결합니다. PDF Editor (WEB)의 상세에도 [실제 운영 주소](https://sunrise-pdf-editor.ko-pg.workers.dev/)를 연결합니다.
- 세 웹 서비스 주소는 각 제품 상세의 운영 버전·배포 주소 항목과 직접 열기 링크에서 확인할 수 있습니다. 웹 버전과 Windows 설치형 프로그램의 버전 표기를 분리합니다.

## R40 프로그램 현황 추가 (2026-12-08)

- Sunrise EIA Data Hub를 **2026.12.08 공식 오픈** 상태로 표시하고, 제품 상세에 실제 운영 서비스 링크를 연결합니다: https://sunriseeiahub.com/
- PC 프로그램 카탈로그를 **19개**, QGIS 플러그인을 **9개**로 표시합니다. 기존 Sunrise EIASS Mobile은 기존 분류 확인 그룹에서 개발 중 프로젝트로 옮겨 한 번만 노출합니다.
- 개발 중 목록에는 EIASS Mobile v4.7.0, Sunrise Adobe Helper, Sunrise Shorts AI 2.0, Sunrise GIS Downloader MCP를 추가합니다. PC 프로그램 현황은 개발 중 5개·개발 중지 2개로 표시합니다.
- Adobe Helper는 PSD·AI 내보내기·레이어별 편집 호환성 검증 단계이며, Photoshop·Illustrator를 자동 실행하지 않고 결과 파일만 생성합니다.
- Shorts AI는 PC 빌드·영상 제작 자동화 개선 단계, GIS Downloader MCP는 로그인·검색·다운로드 자료원 연동 검증 단계로 안내합니다. 세 프로젝트 모두 공개 배포가 완료된 제품으로 표시하지 않습니다.
- 세 프로젝트의 상세 안내 경로를 추가합니다. 카탈로그 합계는 PC 19개 + QGIS 9개, 총 28개입니다.

## R39 URL 정리 (2026-11-27)

- 홈페이지 초기 로드 시 `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`, `utm_id`, `utm_source_platform`, `utm_creative_format`, `utm_marketing_tactic`만 제거합니다. 기존 URL hash, 다른 query 값 및 history state를 유지합니다.
- `source/r39/clean-url.js` 단일 원본을 빌드 시 head에 삽입합니다. R38 디자인/라우트/자산은 유지합니다.
- `npm run build` 후 `node scripts/qa-r39-url.cjs`로 변경 영향을 확인합니다.

## R38 운영 주소 변경 (2026-11-27)

- 기존 Worker를 동일 고유 ID에서 `sunrise-group`으로 변경했습니다. 기존 R38 배포 버전 `c29d1f99-2ec2-4b80-b57e-e325e7f22de4` 및 100% 트래픽을 유지합니다.
- 새 주소: https://sunrise-group.ko-pg.workers.dev. 이전 임시 주소는 운영 주소로 사용하지 않습니다.
- 별도 도메인 구매, 앱 코드 변경 또는 재배포 없이 이름과 배포 설정만 동기화합니다.
- `npm run build`는 R38 조립 스크립트를 사용합니다. 공개 HTTP 실접속 검증은 Cloudflare 설정 확인과 별도입니다.

## R35 실제 프로그램 화면 적용

- 2026-11-21 사용자가 제공한 7개의 프로그램 실제 실행 화면을 원본으로 하여 외곽 데스크톱 배경을 제거하고 WebP로 최적화합니다. AI 생성 이미지는 홈페이지에 사용하지 않습니다.
- 실제 화면 대상: Cleaner v3.7.7, EIASS v4.7.0, PDF Editor v4.6.3, Finder v2.1.2, Image, EIA Data Hub, Drawing Editor v1.1.0.
- 원본 화면과 동일한 구조를 유지하며, 로컬 저장 경로의 일부만 공개용으로 가려 개인정보 노출 위험을 줄입니다. 실제 제품 기능이나 버전은 추측해 추가하지 않습니다.
- 7개 WebP 실기화면은 **`source/r35/screenshots/`**에 Git 관리되는 자산으로 보존합니다. **`public/index.html`, `public/assets/r35`는 빌드 시 생성**되며 Git에 커밋하지 않습니다.
- 7개 제품 상세 페이지의 실제 화면과 PC 프로그램 목록의 7개 미리보기를 교체합니다. 이전에 개념 모션만 사용하던 Finder / Image / EIA Data Hub / Drawing Editor는 실제 실행 화면으로 바꿉니다.
- 제품별 개발·배포 상태, QGIS 분리, 3D 태양계, 34개 경로, 25개 상세 화면은 그대로 둡니다.
- R35 변경영향 QA: `scripts/qa-r35-source.cjs` 및 `scripts/qa-r35-screens.cjs` (실이미지 체크섬·7개 제품별 PC·모바일 이미지 로딩·캡처, 기존 34개 경로·25개 작업흐름 유지).

## R34 최종 소스 중심 운영

- **GitHub에는 HTML 배포 산출물 업로드 금지**: `public/index.html`은 `npm run build`가 **소스에서 생성**하며 `.gitignore`와 CI에서 Git 추적을 금지합니다. 웹 서버(Cloudflare)에는 이 생성 HTML만 업로드합니다.
- 홈페이지 보완 원본은 `source/r34/home-polish.cjs`(편집 가능한 JavaScript 소스)와 `source/r34/polish.css`로 관리합니다. `scripts/assemble-r34.cjs`가 R33까지 기존 검증된 빌드에 최종 소스 계층을 적용합니다.
- Git의 `source/r25/*.part`는 원형 보존된 이전 홈페이지 스냅샷(해시 검증되는 불변 빌드 입력)이고, 신규 개발은 JS/CSS 소스 파일만 수정합니다. 언어 분석에서 구형 스냅샷은 생성 원본으로 분리합니다.
- GitHub Actions에서 **추적된 HTML 0건, 생성 파일·파생 이미지 0건**을 검사합니다. `npm run build`는 `public/index.html`을 생성하지만 Git에는 커밋되지 않습니다.
- 최종 미세보완: 휴대전화의 캡션·상단 안내 가독성, 931~1180px 히어로 배치 균형, 키보드 제품 카드 포커스, 소셜 공유 설명 메타데이터. 기존 R33 기능·제품 수량·태양계는 유지합니다.
- `node scripts/qa-r34-source.cjs`에서 소스 관리 계약을 검증하고, 실제 브라우저(390·1024·1440px)에서 영향 범위만 최종 확인합니다.

## R33 메인 탐색 동선·모바일 가독성 보완

- 사용자의 제품 탐색 목적을 반영해 메인 Primary CTA `개발 제품 살펴보기`를 불필요한 중간 페이지 이동 대신 바로 아래 B/D 제품 선택 영역 `#/#solutions`으로 연결합니다.
- 메인 하단의 중복된 제품 이동 링크는 `개발 원칙 보기`로 역할을 분리하며 기존 `#purpose` 앵커를 재사용합니다.
- PC·QGIS 두 제품 소개 아래에 `전체 제품 목록 보기`를 새로 두어 기존 `#/programs` 전체 안내를 잃지 않습니다.
- 고정 헤더에 앵커 제목이 가려지지 않도록 scroll-margin을 지정하고, 모바일 제품 설명/개발 원칙 문구의 최소 표시 크기 및 링크 터치 영역을 개선합니다.
- 이전 A+B+D 디자인, 3D 태양계 4개 제어, 34개 라우트, 제품 상세 25개와 정적 이미지 23개는 변경하지 않습니다.
- 변경영향 집중 검증: `scripts/qa-r33-home.cjs`; 화면 증거 390/768/1440px; `docs/R33_HOME_WAYFINDING_AUDIT.md`.

## R32 메인 화면 정보구조 재구성

- 원래의 A 시네마틱 + B 하이엔드 기술기업 + D 공간정보 전문기술기업 테마를 **A/B/D 세 개의 유사한 카드**로 나열하지 않고 역할에 맞게 분담합니다.
- **A / 메인:** 태양계는 실제 3D 코드·조작 버튼·PBR 모델을 보존한 채 정보 중심의 2단 히어로에 배치하고, 핵심 문장과 **개발 제품 살펴보기** Primary CTA를 한눈에 표시합니다.
- 태양계의 필수 제어를 제거하지 않고 Native `details` 하나 아래 정리해 모바일에서 4개 제어 버튼이 첫 화면을 장악하지 않도록 개선합니다.
- **B/D / 제품:** 16개 PC·웹 프로그램 및 9개 QGIS 제품을 2개의 실제 이미지 기반 영역으로 안내하며, 개념용 QGIS 이미지를 실제 QGIS 실행 화면으로 오인하지 않도록 출처·성격을 정확히 표시합니다.
- 중복된 그룹 소개·이념·미래 소개를 하나의 편집형 개발 철학 영역과 간결한 후속 방향 영역으로 재구성합니다. 기존 `#purpose` 및 브랜드 관련 외부/내부 안내 링크를 보존합니다.
- 기존 34개 라우트, 25개 제품 상세, 태양계 WebGL, 실제 QGIS 검증 표시 및 23개 SHA 이미지 자산을 변경하지 않습니다. 변경영향 집중 검증: `scripts/qa-r32-home.cjs`, 보고서 `docs/R32_HOME_REDESIGN_AUDIT.md`.

## R31 디자인 3차 보완

- 25개 제품 상세의 `작업 흐름` 콘텐츠를 페이지 상단 제품 안내 메뉴에서 바로 접근하도록 내부 링크·스크롤 대상 1:1로 연결합니다.
- 모바일에서는 `제품 안내 바로가기`를 줄바꿈 가능한 44px 이상의 명확한 탐색 항목으로 구성합니다.
- A+B+D 제품별 분야 색상 토큰과 제목·작업흐름·포커스 표시를 일관되게 연결합니다.
- 메인 태양계, R29 세 디자인 축, R30 제품 수량, 25개 기존 상세 설명·정적 이미지·제품 상태 정책은 변경하지 않습니다.
- 25개 전 제품의 PC(1440px)·모바일(390px) 실제 경로 및 스크롤 목표 도달을 검사하며 대표 8개 캡처를 확인합니다.
- 변경영향 QA와 안전 경계: `docs/R31_PRODUCT_DETAIL_QA.md`.

## R30 디자인 2차 보완

- 제품 선택 페이지(`/programs`)의 QGIS 오표기 `10개/개발 완료 7개`를 실제 소유 플러그인 `9개/개발 완료 6개/개발 중 3개`로 수정합니다.
- PC 전체 16개 제품과 상태 확인 중 3개를 구분해 오해의 소지가 있는 표기를 정리합니다.
- 홈 A+B+D 섹션과 다음 스토리의 간격을 정교하게 조정하고, 제품 선택 화면은 B 기술기업/D 공간정보 두 디자인을 일관되게 이어줍니다.
- PC·QGIS 제품 상세의 작업 흐름 강조선을 제품군별로 맞추되 실제 기능·이미지·문구·배포 정책은 유지합니다.
- 변경 영향만 검증하며 320~2560px 7개 폭·PC/모바일 실클릭·이미지 디코딩·상세 대표 페이지를 확인합니다. 문서: `docs/R30_DESIGN_SECOND_PASS.md`.

## R29 A+B+D 디자인 보완

- A 시네마틱 현대미술형, B 하이엔드 기술기업형, D 공간정보 전문기업형을 메인 페이지에서도 3개 분야 진입구성으로 결합합니다.
- 새 이미지/JS 없이 CSS로 궤도·기술 인터페이스·등고선 모티브를 구현하고 모바일 1열·태블릿 2열·PC 3열을 지원합니다.
- PC 카탈로그 QGIS 총계의 오래된 10개 표기를 9개로 수정합니다.
- R28 기능·이미지·3D 태양계 유지, targeted browser QA 및 시각 증빙을 추가합니다.
- 설계·검증 계약: `docs/R29_DESIGN_AUDIT.md`.

## R28 변경 범위 (기존 운영 기준)

- PC 프로그램 16개와 QGIS 플러그인 9개의 카드 설명 및 상세 소개를 실제 확인된 기능 기준으로 정리한다.
- 제품별 상세 페이지에 기능 설명과 3단계 작업 흐름을 추가한다.
- Drawing Editor 상세에는 DXF·DWG 입력과 DWG 외부 변환기 필요 조건을 명시한다.
- Sunrise Finder의 마지막 공개 버전 v2.1.2와 개발 중지 상태를 분리하고, Sunrise EIASS가 운영기관의 공식 소프트웨어가 아님을 명시한다.
- 개발 상태, 공개 배포 여부, 실제 QGIS Runtime 검증을 분리해 표시한다.
- 외부 개발 제품 목록과 상세 경로를 제거하고 QGIS 카탈로그 집계·그룹 수를 9개 기준으로 갱신한다.
- QGIS 플러그인 관리 그룹의 불필요한 빈 2열 공간을 전체 폭 1열로 재배치한다.
- 36개 이미지 참조를 23개 content-addressed 정적 파일로 외부화하고 중복 payload를 제거한다.
- 각 경로의 첫 이미지 12개는 `loading=eager` + `fetchpriority=high`, 나머지 5개는 `loading=lazy`로 처리한다. 모든 이미지에 `decoding=async`와 intrinsic width/height를 지정한다.
- 3D 태양계의 9개 행성 텍스처는 홈 태양계 장면이 실제 viewport에 들어올 때만 요청한다. 다른 제품 페이지에서는 불필요한 텍스처 다운로드를 하지 않는다.
- 이미지 확대는 동일 출처의 정적 자산만 열도록 제한한다.
- R28 전용 CSS·이미지 프리뷰·제품 설명 데이터는 `source/r28/`에 격리한다. R25 원본 조각과 R27 overlay는 변경하지 않는다.

## 빌드 및 QA

```bash
npm run build
node scripts/qa-r39-url.cjs
# 변경영향 브라우저 검사는 GitHub Actions에서 실행
```

- `scripts/assemble-r31.cjs`는 R30까지 빌드한 뒤 상세 탐색만 보완합니다. R30→R29→R28→R27 순서로 기준본을 보존합니다. `scripts/assemble-r29.cjs`는 R28을 호출하고 R29 디자인만 추가합니다. 기존 `scripts/assemble-r28.cjs`는 R27 검증 빌드를 호출한 뒤 R28의 제품 설명·레이아웃·이미지 최적화를 적용한다.
- `source/r28/products.json`은 제품 카드·상세 소개·기능·작업 흐름·검증 주의사항의 단일 콘텐츠 원장이다.
- `public/assets/r28/`는 빌드 산출물이며 Git에 별도 저장하지 않는다. 파일명은 SHA-256 기반이다.
- 현재 기준 QA는 37개 라우트, PC 19개, QGIS 9개 카탈로그 카드, 기존 25개 상세 작업흐름, 이미지 자산 및 URL 정리 계약을 확인한다. R40의 신규 세 페이지는 공개 배포 전 상태와 개발 범위를 표시한다.
- QGIS Runtime이 실제로 실행되지 않은 제품은 NOT RUN으로 표시한다. 정적/모의 테스트를 실제 QGIS 실행 PASS로 바꾸어 표현하지 않는다.

## 배포

Cloudflare Workers Static Assets를 사용한다. `npm run deploy`는 `predeploy`에서 R41 최종 소스 빌드를 실행하여 생성된 `public/index.html`과 정적 이미지를 기존 Worker에 배포한다. GitHub에는 생성 HTML과 파생 이미지를 저장하지 않는다. Cloudflare 인증 및 운영 배포 권한이 필요하다.

소스 변경은 CI 성공 후 GitHub main 병합, Cloudflare Workers Static Assets 배포, 운영 URL 확인 순으로 확정합니다. 다른 Sunrise 제품 저장소와 Worker는 변경하지 않습니다.
