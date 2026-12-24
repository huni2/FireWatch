# FireWatch — Index

이 프로젝트의 진입 지도. 전체를 읽지 말고 여기서 필요한 곳으로 이동한다.

## Core
- [[Context]] — 지금 무엇을 만드는가 (Claude Code 우선 읽기)
- [[design]] — 디자인 컨셉 정본 (감사로그 색상·UI 프레임워크·애니메이션 원칙)
- [[Next-Tasks]] — 다음 과제 (BE/WEB/APP 3분할 — 열린 과제 / 종료 기록)
- [[OpenQuestions]] — 미결정·미검증 질문 (사용자 인증 모델 등)

## Summaries (요약층)
- [[Summaries/codebase-structure]] — 비개발자용 코드베이스 구조 설명(폴더별 역할, 핵심 파일)

## Decisions (ADR)
- [[Decisions/0001-tech-stack-baseline]] — 기술 스택은 원본 명세서를 그대로 채택(bkit Enterprise 기본 템플릿 미사용)
- [[Decisions/0002-ui-framework-selection]] — Web은 Ant Design v5, Mobile은 NativeWind (제안서 조합 A)
- [[Decisions/0003-mvp-scope-and-user-model]] — MVP는 backend+web 우선(mobile은 Phase 2), 계정 없는 1인 모델
- [[Decisions/0004-write-api-protection]] — 쓰기 API는 정적 API 키로 최소 보호(진짜 인증 아님)
- [[Decisions/0005-spring-boot-4]] — 명세서의 "3.2+"를 만족하는 Spring Boot 4.1.0 채택(Initializr가 3.x 미제공)
- [[Decisions/0006-fallback-scope]] — FALLBACK은 "Gemini 실패" 전용, 금융 API 단독 실패는 NORMAL+null 필드
- [[Decisions/0007-web-stack-and-cors]] — Web은 React 18+antd v5 고정, CORS 설정 추가(Design 누락분)
- [[Decisions/0008-deployment-render-github-actions]] — 백엔드는 Oracle Cloud 대신 Render, GitHub Actions가 매일 외부에서 깨움
- [[Decisions/0009-persistent-db-supabase]] — H2 파일 DB가 Render 슬립 사이클마다 초기화되는 걸 겪은 뒤 Supabase Postgres로 전환
- [[Decisions/0010-rss-news-instead-of-gemini-grounding]] — Gemini Search Grounding 대신 RSS 피드로 실제 기사 링크 제공
- [[Decisions/0011-gemini-no-grounding]] — Search Grounding을 빼고 이미 가진 데이터를 요약·해설시키는 방식으로 전환
- [[Decisions/0012-public-distribution-device-identity]] — 공개 배포 전환: 기기별 익명 저장 기본, Google 계정 연동은 선택
- [[Decisions/0013-portfolio-product-identity]] — 홈을 개인 포트폴리오 중심(목표·기간·성향·계좌 기반)으로 전환
- [[Decisions/0014-game-price-consistency-and-orange-theme]] — 게임을 별개의 랜덤 턴제 가상투자 게임으로 분리, 짙은 바탕+오렌지 테마
- [[Decisions/0015-bounded-collection-and-operator-alerts]] — 영속 수집 상태·제한 재시도·운영자 장애 푸시(무료 Render 통신 한도 고려)
- [[Decisions/0016-sector-discovery-and-recommendation-evidence]] — 티커 노출 제거, 분야·기업 탐색과 근거(이유/위험/기사) 있는 개별 종목 추천 연결
- [[Decisions/0017-game-pick-order-and-asset-history]] — 가상 픽 클릭을 매수 주문 선택에 반영, 자산별 턴 기록·평가손익 계산
- [[Decisions/0018-game-pick-reasons-and-replay-art]] — 가상 픽 선정 이유·가격 드라이버 공개, 턴 복기 연출과 전용 마스코트 그래픽
- [[Decisions/0019-immutable-recommendation-reports]] — 추천 분석을 날짜별 독립·불변 기록으로 보관, 과거 근거 소급 보충 금지
- [[Decisions/0020-account-session-and-device-revocation]] — 연동 계정에 만료·폐기 가능한 세션(해시 저장, 30일 만료) 도입
- [[Decisions/0021-operator-audit-access]] — 감사로그는 Google 이메일 인증된 지정 운영자만 접근 가능

## 상세 (Reference 정본)
- [[Reference/README]] — 요구사항 정본은 `docs/specs/`의 원본 명세서 3종

## bkit (사용 중단, 2026-12-24)
- `docs/01-plan/`·`docs/02-design/`의 Plan/Design 문서는 2026-08 스캐폴딩 당시 작성된 초기 스냅숏으로 더 이상 갱신되지 않는다 — 참고용으로만 남아 있다.
- PDCA 진행 상태 추적은 실제로 기능하지 못해 이 프로젝트에서만 플러그인을 껐다. 상세 경위는 [[log]] 2026-12-24, `CLAUDE.md`의 "bkit 사용 중단" 절 참고.
- 지금은 [[Next-Tasks]]가 과제 진행 상태의 유일한 정본이다.

최근 변화: [[log]]
