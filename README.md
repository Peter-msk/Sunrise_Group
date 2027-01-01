# Sunrise Group — 공식 홈페이지 R46

- 운영 Worker: sunrise-group · Production branch: main
- 운영 주소: https://sunrise-group.ko-pg.workers.dev/
- 개편 기준: 2027-01-01 사용자 승인 기업형 홈페이지 및 River Rise 공식 CI.
- 28개 제품: PC·웹·모바일 17, QGIS 9, MCP 2; 38개 페이지 경로.
- 사용자 확정 개발·배포 상태 및 4개 운영 웹 서비스 주소는 source/r45/catalog.js가 단일 원장.
- 제품 상세에서는 기존 홈페이지 또는 저장소·직접 설치 파일 링크를 제공하지 않는다. 웹 서비스는 주요 기능을 표현한 대표 이미지를 표시하고, PC 제품의 기존 실제 화면 촬영본과 현재 제품 버전을 구분한다.
- Sunrise OnMap Web을 공식 웹 서비스 목록에 추가. 환경영향평가 보고서 자동화 MCP는 v2.3 개발 기준, 실제 MCP 연결 및 한컴 실기 검증은 별도로 확인한다.
- 2027-01-01 기준 정식 배포·최종 검증·개발 중지·개발 보류를 구분한다.
- 실제 QGIS 런타임 미실행은 기존 검증 범위를 유지한다.
- 이전 R43까지의 코드와 기록은 Git 역사 및 source/r25~r43에 보존한다. 운영 배포는 R46 표준 소스와 R45 테마·카탈로그·미리보기, R44 기본 스타일과 자산을 사용한다.

## 빌드 및 QA
```bash
npm run build
npm test
node scripts/qa-r45-browser.cjs   # 기존 회귀 QA
node scripts/qa-r46-mobile.cjs    # Chromium + WebKit 설치 후 전체 모바일 감사
# QA_TARGET=https://sunrise-group.ko-pg.workers.dev QA_RELEASE=R46 node scripts/qa-r46-mobile.cjs
```

source/r46/index.template, app.js, mobile.css가 현재 모바일 UI 원본이다. source/r45/catalog.js, theme.js, dark.css, assets는 R45 버전을 그대로 재사용한다. R44 style.css 및 기존 CI·제품 자산은 그대로 재사용한다. 시스템 설정(기본), 라이트, 다크를 지원하고 선택을 브라우저에 저장한다. 기존 R39 UTM 정리 소스를 재사용한다. public/index.html과 public/assets 및 생성 JS/CSS는 빌드 산출물이므로 커밋하지 않는다. 기존 static-assets Worker의 noindex/no-referrer/nosniff 계약을 유지한다. 새 앱 자산에 immutable cache를 사용하지 않는다.

## 배포
기존 Cloudflare Worker의 정적 자산을 새 버전으로 등록하고 검증 후 트래픽을 전환한다. 다른 Worker, DNS, 비밀값 및 제품 저장소에는 영향을 주지 않는다. 직전 R45 Worker #29을 롤백 기준으로 보존한다.

## 세션 독립 복구
작업 재개 기준은 GitHub main의 최신 검증 완료 커밋이다. scripts/assemble-r46.cjs로 public을 다시 빌드하고 npm test 및 모바일 검증을 실행한다. docs/R46_MOBILE_HANDOVER.md와 Drive 보관본의 CHECKPOINT_COMMIT.txt 및 PRODUCTION_QA.json을 참조한다.
