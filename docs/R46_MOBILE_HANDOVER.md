# Sunrise Group R46 모바일 가독성·시인성 검수 및 작업 인수인계
## 적용 범위
- 그룹 공식 홈페이지: https://sunrise-group.ko-pg.workers.dev/
- GitHub: https://github.com/Peter-msk/Sunrise_Group (main)
- Cloudflare Worker: sunrise-group, 기존 GitHub main 연동 Workers Static Assets. R45 이전 검증 버전 #29: 3ac77cfe-213f-49f1-9b97-c4e828d362a1.
- Drive: 11. Sunrise Group(WEB) — https://drive.google.com/drive/folders/1FzlQqUfYKq4QuVgQZm2ct7hlOVMfcLuO
- PC·웹·모바일 17개, QGIS 9개, MCP 2개 총 28개 제품 및 38개 페이지 경로, River Rise 로고·정식 제품 상태 및 링크를 보존. 개별 웹서비스 및 공지사항/업데이트 내역은 변경하지 않음.

## R46 변경
- 화면 테마 선택기의 모바일 현재 모드를 아이콘만이 아닌 실제 선택값 텍스트로 표시. 시스템 연동 및 localStorage는 R45 로직 유지.
- 좁은 화면에서 6개 대표 제품 탭 및 하위 메뉴를 그리드로 배치하여 가로 스크롤 없이 선택 가능. 320px 폭에서는 필터 1열, 그 이상 적절한 2열을 유지.
- 라이트 모드 보조·상태 글자와 입력 필드/버튼 테두리를 필요한 곳만 강화. 다크 모드 기존 색상 토큰 재사용 및 UI 경계 강화. 13px 보조문구, 16px 모바일 검색·필터 입력과 주요 44px 터치 영역. 사진 출처에 고정 대비 배경.
- 모바일 메뉴 웹 서비스 바로가기와 현재 메뉴 선택 표시, 페이지 이동 후 스크롤 초기화, 키보드 탭 탐색 개선.
- R45 대표 이미지 4종, 기존 PC 실사용 화면 6종, 제품 내용은 모두 유지.

## 복구 및 개발
1. GitHub main의 최신 승인 커밋을 클론하거나 Drive R46 소스 보관본 ZIP을 압축 해제한다. GitHub 전체 저장소가 정본이며 Drive는 재개용 시점 스냅샷이다.
2. Node.js 20 이상, npm으로 `npm run build` 및 `npm test`. 생성 산출물은 public/ (public/_headers는 원본으로 보존); 생성 HTML, JS, CSS, assets는 GitHub에 중복 커밋하지 않는다.
3. Chromium 및 WebKit: `npm install --no-save playwright@1.51.1`, `npx playwright install chromium webkit`, `node scripts/qa-r46-mobile.cjs`. 기존 회귀 테스트 `node scripts/qa-r45-browser.cjs`.
4. R46 라이브 점검: `QA_TARGET=https://sunrise-group.ko-pg.workers.dev QA_RELEASE=R46 node scripts/qa-r46-mobile.cjs`. Windows에서는 PowerShell의 $env:QA_TARGET 및 $env:QA_RELEASE를 설정 후 실행한다.
5. 변경시 별도 브랜치/PR → 자동 검증 → main 병합 → 기존 Cloudflare 자동 배포 → 운영 URL에서 버전·테마·이미지·시인성 검증. 제품 데이터 및 개별 서비스 상태가 불명확하면 해당 저장소 확인 후 사용자 요청 범위 내에서만 수정.
6. 기존 Worker/CDN/도메인/DNS/보안 정책 유지. 롤백 필요시 Cloudflare에서 승인 직전 Worker 버전을 지정 후 100% 전환하며 GitHub main과 동기화한다. 민감정보/토큰/계정 비밀번호는 보관본에 포함하지 않는다.

## QA 증거
- GitHub Actions 'Portal candidate QA': R45 운영 비교(해당 PR 전용), 기존 6폭×2테마 회귀, R46 Chromium/WebKit × 7개 모바일/태블릿 프로필 × 2개 시스템 테마 × 38경로, 메뉴/검색/필터/FAQ/미리보기/선택 설정 유지·시스템 변경 검증.
- 정량 검사: 텍스트 대비 일반 4.5:1/큰 텍스트 3:1, 핵심 입력 필드 경계 3:1, 레이아웃 가로 넘침, 주요 터치 목표 44 CSS px, 이미지 디코딩, 브라우저/HTTP 오류. 스크린샷과 summary.json은 Actions QA artifact.
- 자동 테스트는 브라우저 에뮬레이션으로 실제 Android/iOS 물리 단말 검증과 구분. 사진 텍스트는 육안 확인을 병행. 전체 WCAG 인증을 의미하지 않음.
- GitHub 승인 main 커밋·트리 및 운영 QA 결과를 Drive 최종 패키지에 CHECKPOINT_COMMIT.txt, PRODUCTION_QA.json으로 보관하며, 배포 ID와 접근 링크는 별도의 완료 기록에 남긴다.
