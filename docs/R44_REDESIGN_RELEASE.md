# R44 홈페이지 전면 개편 — 2027-01-01

검수본에서 승인한 기업형 CI·UI를 기존 운영 홈페이지에 적용. R43 main 70e400be608a1305e66ab28ada70371a64f11904 기준으로 소스와 기존 제품 상세 정보, 7개 실화면과 화면 촬영 시점, 외부 운영 서비스의 공식 URL을 보존했다.

- 정식 배포: Capture, PDF Editor, Cleaner, EIASS, File Manager, Drawing Editor, Image.
- 최종 검증: PDF PRO v3.0.0 R153.
- 개발 중지: Finder, EIA Manager.
- 개발 보류: GIS, Aermod, EIASS Mobile.
- 3개 삭제: 웹 제품 목록, 상세 경로, 검색 및 개발 현황에서 제거. 기존 소스 이력은 보존.
- 새 제품: OnMap Web (Worker #18, 운영), 환경영향평가 보고서 자동화 MCP (v2.3 플랫폼 자료 확인; MCP 연결과 실기 검증 확인 중).
- 기존 Group 제품 상세로 이동하는 fallback 링크 제거. 7개 실제 화면이 없는 제품은 해당 섹션 자체를 생략.
- 기존 URL hash, UTM 제거 정책, 보안·캐시 헤더 유지. 외부 웹 서비스는 실제 운영 URL만 허용.
- Cloudflare 직전 운영: Worker #24, 00e45909-2059-46a2-bc66-e214b718c1e5, 100%.
- 소스 배포 원칙: public 생성물 추적 금지; 기존 CI 변경하여 신규 경로, 제품 상태 및 반응형 QA를 검증.
- 홈페이지 디자인 개편이며 각 제품 자체 바이너리, 운영 도구, DB, 사용자 권한/계정 변경 없음.
