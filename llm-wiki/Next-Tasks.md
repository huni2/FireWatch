# FireWatch — 다음 과제

최신 점검: **2026-10-13**. 코드·배포·CI·사용자 확인을 대조해 완료된 개발 과제를 종료 기록으로 옮겼다. **구현 완료와 실기기 확인은 구분**하며 남은 실제 확인은 아래 APP-21/WEB-38 및 BE 운영 기준에 남긴다. 과제 번호는 재사용하지 않는다.

**APP-21 현재 기준(2026-10-13)** — APK1.0.10/versionCode15·소스2af69d9·PR #113 자산 점검/기업 탐색/게임 구역 정리를 설치본에 포함했다. 기존1.0.9 동일 서명·파일/공개 다운로드·README·빌드 소스 CI 확인 완료, Expo 클라우드0. 이전 버튼 정렬/차트 선택 해제/모달 개선도 포함한다. 실제 Android 로그인·푸시·키보드·뒤로 가기·완주와 Play 제출은 미확인이다. [파일 검증](../docs/product/android-preview-20261009/android-110-build.json) 기준으로 기존 과제를 계속한다. 새 과제/자동 빌드/스토어 제출0.

> **형식 계약**: 열린 과제만 `### BE-N. 제목` / `### WEB-N. 제목` / `### APP-N. 제목`을 쓴다. 완료·이관 기록에는 이 접두사 제목을 쓰지 않는다.

## 상태 요약

**진행 방식 정정(2026-10-09)** — 열린 과제를 먼저 마무리한다. 기존 과제 안의 구현·검증 단계를 새 BE/WEB/APP 번호로 계속 분리하지 않는다. GitHub Issue/PR은 기존 과제 번호를 제목에 포함하고 해당 과제의 남은 완료 기준을 처리하는 기록으로 사용한다. 단계 PR을 머지한 사실과 상위 과제의 최종 완료를 구분한다. 새 기능·범위 추가는 사용자가 요청한 경우에만 새 과제로 등록한다.

**WEB-19 완료, 현재 작업은 WEB-38 실제 첫 이용자·접근성 확인이며 BE-21은 남은 운영 기준 확인** — BE-30은 실제 수집/감사·운영자 실수신·일반 계정 차단 사용자 확인으로 완료됐다. BE-22도 사용자 첫 출시 범위와 운영 확인까지 완료했으며 전체 해외/ETF 및 전체 시세 확보를 의미하지 않는다. 새 과제를 만들지 않는다. BE-28 첫 지연은 제한사항으로 기록했다. BE-17은 출시 전 이전 불필요 결정으로 완료했고 WEB-38은 사용자 확인, APP-21은 APK 보류 결정에 따른다.

| 상태 | 범위 |
|---|---|
| 개발·배포 완료 | 기본 포트폴리오/계정/기업 탐색/뉴스/수집 제어/운영 권한/가상게임/웹 공지·문의. 기존 종료 기록 참조 |
| 이번 목록 정리로 종료 | BE-12/18/19/20/23/24/25/27, WEB-17/26. BE-23/25/27의 운영 확인 후속은 BE-30에 분리 |
| 구현 완료·설치 확인 이관 | APP-2/3/4/6/11/12/20/22/23/24/25 → APP-21. 설치 성공으로 표시한 것이 아님 |
| 계속 개발/점검 | BE-21 출시 범위/운영 정책 |
| 운영/사용자 확인 | WEB-38 첫 이용자·접근성 실사용, APP-21 Android 설치·제출 |
| 소스 구현 완료·설치 확인 대기 | 모바일 선택형 다크 모드·네이티브 Google 로그인·통합 로딩·브랜드 상단/마스코트. 최신1.0.3에 포함·실기기 확인 대기 |

최신 게임 상세 클라이언트 소스 `5f77550`·PR#18 main313696e의 CI37888258358/37888266815/main37888674589 전체 성공·Cloudflare83abd689 공개4폭 검증을 확인했다. WEB-40/APP-32는 종료했다. CI는 실제 제공처 수집 성공·휴대폰 알림 수신·운영 게임 지연 측정을 대체하지 않는다.

## 열린 과제 — 백엔드(BE)

### BE-48. 브리핑 스케줄러 폴링이 429/503으로 반복 실패하는 근본 원인 조사

12/19부터 `Briefing Scheduler Poll`(GitHub Actions)과 cron-job.org 킵얼라이브가 반복 실패(`llm-wiki/log` 2026-12-22/23 참고). 2026-12-23 새벽 확인 — cron-job.org 킵얼라이브가 12/22 저녁~자정 사이 **26회 연속 503으로 또 자동 비활성화**(12/14와 같은 패턴). Render 이벤트 로그엔 그 시간대에 "Instance failed"가 전혀 없어 대시보드 기준으론 정상으로 보였다 — Render가 "떠 있지만 응답 없는 상태"를 장애로 기록 안 하는 것으로 보인다. 직접 curl로 찔러보니 복귀돼 있었고(원인·시점 불명) 킵얼라이브 재활성화 + GH Actions 수동 트리거 성공까지 확인했다.
**남은 것** — User-Agent·재시도 추가 둘 다 이 패턴을 막는다는 확증 없음. **다음 세션에서 확인할 것**: 킵얼라이브가 또 26연속 실패로 비활성화되는지(그렇다면 재시도/UA로는 못 막는 구조적 문제), 됐다면 Render 유료 플랜 전환(무료 티어 절전 전환 자체의 불안정 회피) 검토. cron-job.org Notifications 탭에 "disabled because of too many failures" 알림이 이미 켜져 있으니, 다음에 꺼지면 이메일로 먼저 알 수 있을 것.

### BE-47. 한국투자증권 Open API로 국내 종목 실시간 시세 전환

경쟁력 리뷰(2026-10-29)에서 발견 — 현재 국내 종목 시세가 Yahoo Finance를 30분 간격(`MarketCollectionService` cron `0 0,30 * * * *`)으로 배치 수집해, 앱이 스스로 "실시간 시세가 아닙니다"라고 고지하는 상태. 사용자 결정으로 두 범위 중 시세 쪽만 먼저 진행하기로 함 — 계좌 자동연동(사용자별 App Key/Secret을 FireWatch가 보관해야 하는, 보안 부담이 훨씬 큰 기능)은 보류, 범위 밖.
**사용자가 먼저 해야 하는 일(AI가 대신할 수 없음 — 본인인증 필요)** — [KIS Developers](https://apiportal.koreainvestment.com)에서 본인인증 후 **모의투자 환경**으로 앱키(App Key)·앱시크릿(App Secret) 발급. 모의투자 계좌로도 시세 조회는 가능해 실제 자금이 들어간 계좌가 필요 없음. 발급받은 키는 채팅이 아니라 Render 환경변수에 직접 등록 권장(기존 EXIM/ECOS API 키와 동일한 방식).
**착수 대기 중** — 위 키 발급 전까지 구현 시작 불가.
**구현 범위(키 발급 후)** — 기존 `FinancialApiClient`/`StockApiClient`/`client/` 패키지 패턴을 따르는 `KisQuoteClient` 신설, `MarketCollectionService`의 국내 종목 수집 경로를 KIS REST/WebSocket으로 교체(미국 종목은 Yahoo 유지 검토). 리뷰에서 함께 보기로 한 "실시간성 체감" UI(최신 갱신 시각 표시 등, 사용자 확인 2026-10-29 — KIS 작업과 같이 본다)도 이때 포함해 설계한다.

### BE-46. 월 추가 투자금 정기 반영 — 납입일 지정 시 보유현금 자동 증가

사용자 요청(2026-10-29) — "월 추가 투자금이면 다른데는 며칠마다 추가되는지도 쓰라하고 그러면 자동으로 보유현금액이 늘어나게까지 해주는데"(경쟁 앱 비교). 매월 지정한 날짜에 `monthlyContribution`만큼 `cash`를 자동으로 늘려주는 기능.
**설계 확정(사용자 확인, 2026-10-29)** — 소급은 최근 12개월까지만, 넘는 달은 버림. 알림은 푸시 없이 화면 표시만. 납입일은 1~28일 또는 "매월 말일" 중 선택.
**구현 완료(2026-10-29)** — 별도 배치 작업 없이 `PortfolioService.get()`(조회 시점)마다 `PortfolioContribution.due()`로 계산해 반영 — 매번 최신이고 스케줄러를 새로 안 띄워도 됨. 스키마는 기존 관례대로 `portfolio-{h2,postgresql}.sql`에 멱등 `ALTER TABLE ADD COLUMN`으로 추가(Flyway 등 마이그레이션 도구 없음). 납입일을 새로 설정/변경하면 그 달은 건너뛰어 설정 직후 소급 반영되는 걸 방지. `PortfolioContributionTest`(7개 케이스: 소급 상한·말일 처리·0원 등) 전체 통과, `./gradlew test` 전체 통과.
**운영 배포·실사용 검증(2026-10-29)** — Render 백엔드 배포 확인(push 후 자동 배포, 약 10초 cold-start 지연 관찰). 실제 운영 계정으로 브라우저 자동화 테스트 — 납입일 "매월 15일" 저장 → 새로고침 후 재조회해도 유지(실제 DB 왕복 확인) → "사용 안 함"으로 복원해 테스트 계정 상태 원복. **아직 미확인** — 실제 납입일이 지나서 현금이 자동으로 늘어나는 순간 자체는 달력상 그 날짜가 와야 확인 가능(관찰 대기), 소급 12개월 상한 케이스의 실제 DB 동작.
**완료 기준** — 실제 납입일이 지났을 때 현금이 정말 자동으로 느는지 다음 번 납입일 경과 후 확인한다.

### BE-21. 출시 전 투자 정보 범위·데이터 운영 정책 정리
**현재 상태(2026-10-11)** — Issue#56 OPEN. 첫 로컬 및 클라우드 백업/별도 복원과 가운영 백업 기준 결정은 완료. 나머지 운영 정책·출시 전 자동화 확인을 기존 과제 안에서 진행한다.
**완료** — 공개 처리/삭제 안내·Data Safety 초안, 감사 원문 정리(운영 확인121행/원문0/마스킹56), 삭제 실패 전체 롤백/재시도와 복구 안전성 회귀. PR#64/#65 머지·main CI38026137517/38027248332 success. 첫 백업890563bytes·별도 로컬 복원31테이블·복원본 세션/푸시0·다른 기록 보존·원본 파일 불변·서버 종료 확인. 첫 백업의 OperatorAccess 감사128행에서 Bearer 패턴0/마스킹63도 확인했다. 세션 집계는 폐기 후 복원본 기준이다.
**가운영 결정** — 주1회+DB 구조/대량 변경 전·최근 주간4개 및 마지막 변경 전 백업 보관. 시장 자료는 누적 보존. 비공개 Actions 매주 토요일19:43 KST 예약·BACKUP_ENABLED=true·암호화 artifact28일 만료. 변경 전 마지막 백업은 별도 보관하며 원본 로컬 파일 삭제는 미실행.
**자동화 검증 완료** — 사용자 Actions 예산$0/Stop usage Yes 확인·secret4개·age 공개키 등록. 첫 cloud run38065999710 성공, 실제 복호화/별도 PostgreSQL17.11 복원31테이블·복원본 세션/푸시0·다른 기록 보존·원본 불변·서버 종료. 검증 실패38066740922는 DB 연결 전 CONFIG_MISSING을 의도적으로 발생시켰으며 실패 보고 성공. 이후 정상38066973888 성공·해당 성공 감사1행·미해결 백업 장애0 확인. FireWatch main CI38062992522 success. 실제 알림 수신과 주간 반복 이행은 아직 미확인이다.
**다음 운영 작업** — 실패 푸시 실수신·개인키/EFS 복구수단의 PC 밖 별도 보관 확인(사용자 별도 장소 없음. [휴대폰 보관·복귀 확인 절차](../docs/deployment/backup-key-recovery.md)와 공개 검증 파일 준비 완료, 실제 실행 미완료), 출시 전 최종 백업/복원과 매일 예약 전환. 국외 처리 계약/공개 안내와 삭제·보관 정책도 남아 있으며 실제 cloud 자료 처리 시작을 문서에 반영했다. 공개 개인정보 안내에도 GitHub 백업 처리/28일 만료 범위 보완 완료(PR#71 maina3a520a·Cloudflarede464859·운영1366/390px 확인).
**남은 확인** — 투자 정보 범위 검토, 기기/익명 자료 소유와 실제 삭제 이행·처리기간, 감사/출시 후 백업 보관기간·삭제 요청 재적용, 국외 국가/계약, 최종 설치본 SDK와 Data Safety 대조. 실제 운영 DB와 백업 행서명 직접 비교·복구 전환은 미실행이다.
**근거** — [완료 체크리스트](../docs/product/release-submission-review/checklist.md), [처리 목록](../docs/product/privacy-deletion-review/data-processing.md), [Data Safety 초안](../docs/product/release-submission-review/data-safety-draft.md), [삭제 절차](../docs/product/release-submission-review/deletion-operations.md), [감사 확인](../docs/product/release-audit-review/operations.md), [백업 절차](../docs/deployment/data-preservation.md), [첫 백업 감사 집계](../docs/product/release-submission-review/first-backup-authorization-summary-20261010.json).
**완료 기준** — 실제 운영/공개 안내/제출 범위를 대조하고 위 남은 결과를 기록한다. 기간·계약·스토어 제출을 임의 확정하지 않는다. Android 설치는 APP-21 보류 결정을 따른다. 새 과제 번호를 만들지 않는다.
**성능 제한** — BE-28 첫 요청 지연6.83초는 미해결 제한으로 유지하고 APP-21 첫 진입 사용성에서 대조한다.
**로컬 암호화 추가 확인(2026-10-11)** — 첫890563bytes 덤프의 새 age 사본890971bytes 생성·복호화 스트림 SHA256 원본 일치·원본/개인키/암호화 파일 불변 확인. DB 연결/업로드/평문 출력 파일0. 기존 원본 EFS false 보존 상태와 PC 밖 복구키는 미완료 유지. 예약 실행 기록은 아직 수동 실행만 확인돼 주간 반복 성공으로 표시하지 않는다.

**BE-30 종료(2026-10-10)** — 실제 수집 감사·운영자 푸시 실수신·일반 계정 차단 사용자 확인 완료. 종료 표와 docs/product/collection-recovery/results.md에 기록한다. WEB-19 실제 계정 확인·기록 보존도 완료했으며 종료 표에 기록한다.

## 열린 과제 — 웹(WEB)

### WEB-41. 월 추가 투자금 정기 반영 UI — 납입일 설정·자동 반영 내역 표시

**구현·배포 완료(2026-10-29)** — 현금·투자 계획 드로어에 납입일 Select(사용 안 함/1~28일/매월 말일) 추가, 드로어와 보유현금 행 양쪽에 "최근 자동 반영" 텍스트 표시. `npm run build`·`lint` 통과, Cloudflare 배포 완료, 운영 계정으로 실제 저장·새로고침 후 유지 확인(테스트 후 "사용 안 함"으로 복원).
**완료 기준** — BE-46과 동일, 실제 날짜 경과로 자동 반영되는 순간 관찰.

### WEB-38. 실제 첫 이용자 관찰과 접근성 실사용 확인

**전체 UX 리뷰 반영(2026-10-12)** — 검색 통합·탭/입력 유지와 계정 경계 보호·사전 선택 등록/저장 후 발견·뉴스 제목/본문 언급 분리·차트/게임 주문 시트·상단/계정 밀도 소스 완료. 모바일45/계약5·타입/lint·웹 build·Android export 및 격리 PC/390px 흐름 검증. 실제 Android·사람 관찰은 미완료. APK/EAS/OTA0·새과제0. 상세: docs/product/web30-support-design/ux-review-followup-20261012.md.
**진행(2026-10-10)** — Issue#62에서 검색 실패/빈 결과 구분·수동 재시도·로딩 초기화·키보드 초점 복귀 구현. 1366/390px 검색 회귀·첫 등록 흐름·텍스트 확대 보조 검사 및 웹 build/lint 통과. PR#63 main795181c·소스/PR CI success·Cloudflare d8d1f5d5 배포 후 동일 회귀 성공. main CI38025144604 최종 success. 실제 관찰/스크린리더는 아직 미확인. [첫 이용자 관찰 절차·기록표](../docs/product/web30-support-design/first-user-observation.md) 준비. PC/모바일 웹과 실제 확대·키보드·스크린리더를 구분한다. 실제 관찰 결과와 발견 문제 재확인은 아직 미확인이다.
**추가 점검(2026-10-11)** — 사용자 실제 첫 이용자 관찰 아직 없음. 기업 탐색/자산 등록의 검색 label 연결 보완·1366/390px 클릭 초점/검색 오류 복구/키보드 선택 및 build/lint 성공. PR#69 source943dab5·소스38068336411/PR38068339731 attempt2 전체CI success. 최초 계정 세션20초 timeout 뒤 실패 작업1회 재검증 성공·원인은 미확정. main4e05f2c 머지·Cloudflare8c39fab3 배포·운영 주소1366/390px 동일 회귀 성공/운영 쓰기0. 실제 관찰·스크린리더 완료를 의미하지 않는다.
**운영 확인** — WEB-30에서 이관. 처음 등록→집중/중복 발견→회사/근거 뉴스 확인을 처음 쓰는 사람에게 수행하게 하고 막힌 단계와 발견까지 걸린 시간을 기록한다. 실제 브라우저 확대 설정·스크린리더의 읽기 순서/폼/키보드를 확인한다.
**실제 확대 자동 검사(2026-10-11)** — Chromium151 native zoom=2/CSS viewport1366→683으로 주요5화면 점검. 취소 확인 뒤 BODY로 초점이 빠지는 문제를 수정하고 로컬 회귀 통과. 실제 사람 관찰·스크린리더는 계속 미확인이며 Issue#62 유지. PR#72 main0e023cb·소스/PR CI 전체 성공·Cloudflarecaa2dcd9 배포 후 같은 회귀 통과. main CI38105633192는 조회 당시 진행 중.
**완료 기준** — 관찰 기록과 발견한 문제의 수정/재확인. 자동 fixture·CSS 텍스트 확대 성공을 실제 사용자 만족도나 스크린리더 검증으로 대체하지 않는다.
**실제 첫 이용자 관찰 담당(2026-10-11)** — 사용자가 직접 수행하기로 함(AI 자동화로 대체하지 않음). 결과는 [관찰 기록표](../docs/product/web30-support-design/first-user-observation.md)의 "관찰 기록"·"실제 확대·키보드·스크린리더" 표에 채운다.
**사용자 요청 게임 종료 보완(2026-10-11)** — 결과 우선/선택적 공개·중복 모달 제거·결과 다시 보기 웹/Android 구현. PR#74 maind20e182·소스/PR 전체CI success·Cloudflare59f1e17a 배포 회귀 통과. Android 설치는 APP-21 보류 유지. main CI38107661790는 조회 당시 진행 중.
**직전 main CI 확인(2026-10-11)** — WEB-38 PR#72 머지 후38105633192 `Validate code` 전체 success 확인. 앞선 진행 중 기록을 확정한다.
**실제 첫 이용자 관찰(2026-10-11, Claude 브라우저 자동화)** — firewatch-eqp.pages.dev에서 설명 없이 기업 찾기→자산 등록→투자 집중도 확인 완주, 막힌 지점 없음. 발견: "기업 탐색" 상세의 "내 보유와 비교"가 보유 자산 0개 상태에서도 "현재 등록한 개별주식과 다른 기업이에요"로 표시돼 오해 소지(수정 후보) — **같은 날 커밋 `ab982a5`(fix(discovery): distinguish empty and ETF-only portfolios)로 이미 수정 완료, 2026-10-29 `shared/discovery.ts` 재확인**. 빈 포트폴리오·ETF만 보유·개별주식 보유를 `portfolioContext()`에서 각각 다른 문구로 구분한다. 가상투자 게임 24턴 전체 완주(매수·주문초기화·매도·주간 이동·자동 종료 전부 실제 서버에서 정상). 순위 등록은 Google 로그인+이번 주 신규 게임 조건이 있어 자동화로는 미확인(계정 로그인은 자동화 범위 밖) — 실제 사람 확인 필요. 부가 관찰(철회) — 모달/드로어를 닫은 직후 간헐적 스크롤 위치 깨짐을 의심했으나, DOM/CDP 직접 조사 결과 AntD 모달 스크롤 잠금은 열고 닫을 때 정상 동작했고 재현 실패. 증상이 보였던 시점은 전부 `Page.captureScreenshot timed out` 직후였어서 자동화 도구의 렌더링-캡처 타이밍 문제로 판단, 코드 수정 없이 종료(사용자도 실제 사용 중 겪은 적 없음 확인, 2026-10-11). 이 관찰은 AI 브라우저 자동화이며 실제 사람(특히 접근성 보조기술 사용자)의 관찰·스크린리더 확인을 대체하지 않는다.
**근거** — docs/product/web30-support-design/context-notes.md. Android 실기기 접근성은 APP-21이다.

## 열린 과제 — 모바일(APP)

### APP-34. 월 추가 투자금 정기 반영 UI

**구현 완료(2026-10-29)** — RN엔 웹 AutoComplete 같은 긴 드롭다운 위젯이 없어, 기존 재점검 날짜 선택과 같은 "현재 값 Pressable → AppSheet 목록" 패턴 재사용. `npx tsc --noEmit`·`expo lint` 통과. 1.0.18 AAB에 포함해 재빌드(버전 번호는 아직 안 올라간 상태라 새로 안 올림). **Play Console 제출 전** — 사용자가 직접 올려야 한다.

### APP-33. 인앱 업데이트 즉시 모드 — 실기기 동작 확인

`useInAppUpdate.ts`(2026-10-28, 즉시 모드, `sp-react-native-in-app-updates`)를 추가했지만 **1.0.16엔 못 들어감** — 이 코드가 포함된 버전을 테스터가 한 번은 수동으로 설치해야 그 다음부터 인앱 프롬프트가 뜬다. 다음 버전(1.0.17+) 제출·설치 후, 그보다 더 다음 버전을 올렸을 때 실제로 전체화면 업데이트 프롬프트가 뜨는지 실기기로 확인 필요. tsc/lint만 통과했고 실제 Play Core 네이티브 동작은 미검증.
**1.0.17(versionCode 22) 제출·출시 완료(2026-10-29, 사용자 확인)** — 보유현금 수정 버튼·콤마 포맷·수량 입력(10-28), 증감 버튼→자동 포커스+전체선택·종목검색 자동 포커스·게임 거래 수량 콤마 포맷·기기관리 로딩(10-29)과 인앱 업데이트 기능 포함. 사용자가 Play Console에 직접 제출·게시 완료.
**1.0.18(versionCode 23) AAB 빌드 완료, 월 추가 투자금 자동 반영까지 포함해 재빌드(2026-10-29)** — 1.0.17 제출 직후 사용자가 "투자 계획도 드롭다운+직접입력으로" 재요청해 투자 목표·기간·보유현금·월투자금 자동완성/빠른선택 추가(웹 AutoComplete, 모바일 QuickPicks 칩) — 1차 빌드. 이어서 "월 추가 투자금 며칠마다 자동으로 현금 늘어나게"(BE-46/WEB-41/APP-34) 요청까지 받아 같은 1.0.18 버전 번호로 재빌드(아직 제출 전이라 버전은 안 올림). `jarsigner -verify` 서명 확인, 출시 노트 `docs/deployment/android-118-release-notes.txt`(3줄로 갱신). **Play Console 업로드·검토 제출은 아직 안 함** — 사용자가 직접 올려야 한다. 1.0.17이 이미 설치된 테스터 기기에서 1.0.18 업데이트 시 인앱 업데이트 프롬프트가 뜨는지 이번이 첫 실기기 확인 기회다(위 본문 기준).

### APP-21. 최신 Android 설치·실수신·출시 제출 검증

**현재 실제 상태(2026-12-22) — 아래 2026-10-29 이전 기록(versionCode8~23)은 모두 지나간 이력이다.** 1.0.21(versionCode28)이 11/25 Play 프로덕션 심사 통과·게시 완료(확인됨). 그 뒤 1.0.22/23은 실기기 확인용 빌드였을 뿐 제출된 적 없었고, **1.0.24(versionCode31)를 오늘 프로덕션 트랙에 제출해 Google 검토 대기 중**(제출 활동 화면에서 "검토 중인 변경사항"으로 확인). 승인 여부·실제 배포는 다음 세션에서 Play Console로 확인 필요. `docs/deployment/android-aab-release.md`에 이번에 겪은 release 서명 재구성·PKCS12 키 비밀번호 문제와 해결 절차를 기록했다 — `mobile/android/`가 gitignored라 다음 빌드 때도 그 문서의 절차를 다시 따라야 한다. 아래 표의 APP-2~25 "실제 설치 확인" 항목들은 여전히 미확인이다 — 코드 배포 완료와 항목별 실사용 확인은 구분해서 유지한다.

**UX 정리·통합 APK(2026-10-12)** — PR#99의 단일 테마·공통 버튼/제목/여백·저장 상태·고정 주문 총액과 PR#98 차트/규칙/알림을 APK1.0.5/versionCode10, sourcec8c2fad에 함께 반영·GitHub/README 갱신. 기존1.0.4 동일서명·파일검증, EAS0. Render1fc1a3e 사용자 배포 완료 확인. 아래 ‘1.0.4 미포함’은 이전 시점 기록이다. 실제 기기 확인·Play 제출은 남아 있다. 새 과제0.

**1.0.4 제보 후속(2026-10-12)** — PR#98에서 게임 규칙 문단/난이도·공매도 설명·시작 배치, 원터치 관심 해제/차트 가격, 뉴스 외부 이동/중앙 메시지, KST 1~3시간 브리핑+관심 키워드 새 소식/기기별 해제 구현. 모바일48회귀·타입/lint·웹build 및 백엔드/알림정책검증. Render 최신 배포 필요, 실제 Android/실수신 대기. 공개APK1.0.4에 미포함·APK/EAS0, 새 과제0.

**최신 APK 반영(2026-10-12)** — 사용자 요청으로 1.0.4/versionCode9, source44a2855를 로컬 빌드·기존1.0.3 서명 유지·GitHub Release/README 갱신. PR#93~96 로딩/상단테마/순위닫기/직접마무리/기업검색·자산등록/주문시트 포함. 모바일45회귀·타입/lint·APK검사 통과, EAS클라우드0. 아래1.0.3 미포함 기록은 이전 시점 이력이다. 실제 기기 확인·Play 제출은 남아 있으며 이후 자동 빌드 보류.

**상단 UI 후속(2026-10-12)** — Android 상단 좌우 라이트/다크 스위치·기기 저장, 설정 선택 제거, 순위 고정 헤더/닫기 구현. 타입/lint·테마/로딩9검사·Android JS export·360/390px 격리 화면 통과. 실제 Android/TalkBack은 대기. 공개1.0.3에는 이전 로딩 수정/이번 변경이 미포함, APK/EAS/OTA0. 기존 Issue62 유지·새 과제0.
**현재 상태(2026-10-12)** — 사용자 최신화 요청으로 APK1.0.3/versionCode8을 로컬 빌드·GitHub Release/README에 반영했다. sourcea6aaa0c·약54MB·기존서명 유지·EAS클라우드 요청0. 이후 자동/추가 APK/EAS/OTA는 별도 요청 전까지 보류한다. 빌드 완료와 실제 휴대폰 실행 확인은 구분한다.
**구현 완료** — Android OAuth/운영 API/Firebase/EAS 설정·사용자 FCM V1 등록, 출시 검사·타입/lint·Android export·CI. 실제 설치·로그인/푸시/TalkBack 결과는 미확인이다.
**빌드 기록** — 최신 sourcea6aaa0c / APK1.0.3 / versionCode8. 로컬 Expo prebuild+Gradle16분50초/901작업·기존1.0.2 동일 release 인증서·패키지/버전/ZIP/16KB 정렬·Google/차트 네이티브 모듈·마스코트 이미지 포함 검증 완료. 크기54,303,976bytes(약52% 감소)·SHA256/업로드digest 대조. sourceCI38196432552 전체 성공. 이전1.0.2의 Google 브라우저 오류는 네이티브 계정 선택으로 수정했으며 새 실제 기기 로그인은 아직 미확인이다.
**1.0.3 포함 소스** — PR#86 네이티브 로그인·브랜드/게임 상단·마스코트, #87 통합 준비/로딩, #88 기본 라이트+선택 다크/기기 테마 저장, #89 동의 여백, #90 정보와 무관한 장식선 제거·상단 메뉴 개편, #91 만료 세션 복구/용량 설정. 소스·APK 포함 검증과 실제 휴대폰 동작을 구분한다.
**이번 후속** — APK ARM32/64 유지·x86 제외와 R8/리소스 축소 실제 빌드 완료. development/production AAB는 전체 ABI 유지. 만료 세션+새 Google 증명으로 기존 기기 연결만 갱신하며 로그아웃/연결 해제/다른 계정은 자동 복구하지 않는다. 네트워크 실패 시 익명 쓰기로 전환하지 않는다. 실제 R8 이후 기기 실행과 Render 갱신 API 배포 확인은 남아 있다. [최신 설치 기록](../docs/deployment/android-release-check.md)·[릴리스](https://github.com/huni2/FireWatch/releases/tag/v1.0.3-android-preview).

**1.0.3 이후 소스 후속(2026-10-12)** — 로딩 선 정지(RN loop stop 후 reset 누락) 재현/수정 및 최초 테마 고정 선·조회/검색/순위/주문/계정 표시 공통화. 실제 RN 회귀 포함40검사·타입/lint·Android JS export·360/390px 시간별 이동 검증 성공. 현재 공개APK에 미포함이며 추가 APK/EAS/OTA는 사용자 요청 전 보류한다. 기존 과제 안의 수정이며 새 과제번호 없음.
**남은 일** — 보류 해제 후 필요한 소스/서명·SHA-1 확인, 설치 Google 로그인·푸시·아래 전체 흐름 검증, production AAB/테스트 트랙·실제 target SDK·Data Safety 대조.
**근거** — [설치 체크리스트·과거 접수 기록](../docs/product/android-preview-20261009/checklist.md), [설치 검증 절차](../docs/deployment/android-release-check.md), [Play 제출 가이드](../mobile/PLAY_STORE.md). 과거 EAS 사용량은 해당 조회일의 기록이며 현재 잔여량을 의미하지 않는다.
**완료 기준** — 설치 기기에서 아래 항목을 확인·기록하고 AAB/테스트 트랙 검증. JS 번들·설정 검사 성공만으로 종료하지 않는다.

| 이전 과제 | 코드 상태 | 남은 실제 설치 확인 |
|---|---|---|
| APP-2 | 푸시 등록/수신 구현 완료, EAS/Firebase 연결 완료 | 실제 수신·알림 탭 이동·기기 해제 |
| APP-3 | 브리핑 화면·캐시/오프라인 처리 구현 완료 | 알림 → 상세·오프라인 화면 |
| APP-4 | 관심/수신 설정 저장 구현 완료 | 저장 후 재실행 복원·KST 표시 |
| APP-6 | Google 계정 연결·세션 구현 완료 | 로그인 성공/취소/실패·계정 기록 |
| APP-11 | 동의 화면·동의 전 등록 차단 구현 완료 | 첫 실행·재실행·정책 링크·삭제 |
| APP-12 | 저장 실패 시 목록/선택 롤백·Toast 구현 완료 | 실제 실패 시 복원/안내 |
| APP-14 | 기본 라이트·주요 화면 개편 구현 완료 | 키보드·폰트 확대·시트·라이트 대비 |
| APP-20 | 문의/공지·초기 모달·오늘 숨김 구현 완료 | 접수·본인 조회·재진입/KST 숨김 |
| APP-22 | 선택 등록/순위/우승자/철회 구현 완료 | 로그인·동의·등록/거절·철회 |
| APP-23 | 관심 기업/내 보유/뉴스 연결 구현 완료 | 탭 이동·새로고침·추천 근거 상태 |
| APP-24 | 주문 초기화·보조 버튼 정리 구현 완료 | 입력만 초기화·체결 장부 보존 |
| 게임·공통 메뉴 | 장식 마스코트·개별 순위/규칙·짧은 버튼·4개 주요 탭/보조 탭 구현 완료 | 새 설치본 터치·폰트 확대·거래/종료·관련 종목/뉴스 및 푸시 탭 이동. versionCode3 이전 소스에는 이번 분리가 없음 |
| APP-25 | 수집 진단 직접 펼침 구현 완료 | 초기 비노출·직접 펼침/접기 |

**스토어 게시 후** — Play 평가 링크 연결은 실제 게시 뒤 수행한다. 앱 내 별점 팝업 추가만으로 출시 준비 완료 처리하지 않는다.
**근거** — mobile/PLAY_STORE.md, docs/deployment/android-release-check.md. 위 기능의 구현 과제는 종료 기록으로 이관하되 실기기 완료는 주장하지 않는다.

## 비필수 보류

- 모바일 선택형 다크 모드는 PR#88에서 구현 완료. 설치본 반영·실기기 확인은 APP-21에 포함하며 별도 과제를 만들지 않는다.

## 종료 기록

| # | 과제 | 결과 | 정본·근거 |
|---|---|---|---|
| BE-17 | 기존 소유자 기록의 선택형 이전 확인 | 완료. 사용자 출시 전 이전 불필요 결정. 기존 기록·선택형 이전 기능은 유지한다. 출시 후 계정/기기 이전 시 소유 확인·사용자 선택·충돌 시 덮어쓰기 방지·전후 기록 보존을 확인한다 | 2026-10-10 사용자 결정·기존 신원 이전 구현 |
| WEB-19 | 실제 로그인 세션·운영 권한·로그아웃 기록 보존 | 완료. 일반 계정 차단·일반 브라우저 로딩 종료·같은 Google 계정 재로그인 시 기존 관심 기업/포트폴리오 유지·운영자 감사로그 접근 사용자 확인. HTTP 회귀 포함 로컬214검사 실패0/skip1·PR#61 소스/PR CI success 및 main c21e7d1 머지 | Issue#59·PR#60/#61·2026-10-10 사용자 확인 |
| BE-30 | 금융 수집 실제 복구와 운영자 장애 푸시 확인 | 완료. 실제 수집·정상 감사·미해결 장애0·운영자 웹 푸시 실수신 및 일반 계정 차단 사용자 확인. WEB-19 계정 확인 상태와 기록보존도 완료 | Issue#53·PR#54/#55·docs/product/collection-recovery/results.md·2026-10-10 사용자 확인 |

**BE-22 — 카탈로그 확대·PG검색·운영 확인 완료(2026-10-10)**. 사용자 국내전체+해외/ETF선별 첫출시 결정·전체해외/ETF 이후보류. 공개10GET PASS·실제Supabase집계2669/기준2638/초성누락0·시세11/해외·ETF0·DB20.28MiB 확인. 수집 정상/전체시세 확보는 뜻하지 않으며 기존BE-30 유지. [완료와 이전 이력](../docs/product/catalog-real-scale/be22-completion.md)·[Issue#43](https://github.com/huni2/FireWatch/issues/43)·PR#52.


**BE-28 — 실제 기업 게임 확대·필요한 조회·성능 점검 완료(2026-10-10)**. 사용자 판단 요청에 따라 기능/측정 완료 기준으로 종료.26기업/픽 주문/24턴/원장·그래프·이전 세션 보존·전체/H2/PG·복원·웹/앱 CI·Render 검증 완료. 최신 비교129요청 PASS. 첫Render6.83초의 해결이나 무료CPU 원인 확정은 아님. 후속 시작2.77초/턴 중앙값1.39초·첫 초기화/운영 환경 차이는 알려진 제한사항으로 기록. 새 과제/APK/유료 전환 없이 개발 종료. [완료 판단과 이전 이력](../docs/product/game-http-phase-observations/be28-completion.md)·[Issue#45](https://github.com/huni2/FireWatch/issues/45).


| # | 과제 | 결과 | 정본·근거 |
|---|---|---|---|
| BE-45 | 전체 목록의 깊은 페이지 정렬 최적화 | 완료. 좁은 키 페이지 선택 후 최대50행 상세/시세 연결·name/symbol B-tree·기존 검색/필터/순서/시세/원본 보존. 로컬201검사 실패0/제외1·두 CI/실제 PG 전후 개선·복원 성공. Render22:48 KST 공개 GET7건 PASS·첫/다음/마지막/범위 밖·필터/초성 확인 | b291446·PR#42 mainaaa704d·Issue#41 종료·CI37937510477/37937515767·docs/product/catalog-page-order/results.md |

| # | 과제 | 결과 | 정본·근거 |
|---|---|---|---|
| BE-44 | 실제 카탈로그 PostgreSQL 검색과 인덱스 비용 검증 | 완료. 실제2669상품·10검색 조건·7회 서비스/COUNT·목록 SQL 계획·후보 공간 비교, 행/결과 보존. 로컬199검사 실패0/제외1·전체 CI 성공. 운영 pg_trgm 보류·깊은 페이지 후속은 BE-22 | 6aa71fa·PR#40 mainb603168·Issue#39 종료·CI37933247478/37933255577·docs/product/catalog-real-scale/results.md |

| # | 과제 | 결과 | 정본·근거 |
|---|---|---|---|
| BE-43 | 공식 회사 정보의 안전한 갱신과 편집 보존 | 개발 완료. 공식 기준·전체 필드 조건부 갱신·다음 날짜만 반영·편집/큐레이션/누락 보존. 로컬198검사 실패0/제외1·생성/비교11·전체 CI/PostgreSQL/복원 성공. Render 확인은 BE-22 | f3f4fc7·PR#38 maina3e3d27·Issue#37 종료·CI37929145953/37929152949·docs/product/catalog-safe-refresh/usage.md |

| # | 과제 | 결과 | 정본·근거 |
|---|---|---|---|
| BE-42 | 한국어 초성 기업 검색과 기존 DB 검색 값 보완 | 개발 완료. 순수 초성·기존 검색/필터/페이지 유지, 기존 스키마 반복 적용·편집 이름/설명·시세 보존. 로컬196검사 실패0/제외1·전체 CI/PostgreSQL/복원 성공. Render21:07 KST 공개 GET10건 PASS·초성/기존 검색/필터/페이지·2669상품/ETF5 확인 | 4e72a90·PR#36 main5b01b7f·Issue#35 종료·CI37926207131/37926471978·docs/product/catalog-korean-initials/usage.md |

| # | 과제 | 결과 | 정본·근거 |
|---|---|---|---|
| BE-41 | 공식 기업 목록 갱신 비교·날짜 역행 차단 | 완료. 추가/이름·업종 변경/원본 누락 보고서·읽기 전용 CLI·과거 입력 저장 전 거절.11검사·격리 생성 CLI 파일 보존/정상 재확인·실제 리소스 차이0·전체 CI 성공. DB 정보 갱신 정책은 BE-22 | c8febda·PR#34 maine6c7b31·Issue#33 종료·CI37919947395/37919955846·docs/product/catalog-refresh-diff/usage.md |

| # | 과제 | 결과 | 정본·근거 |
|---|---|---|---|
| WEB-41 | 확대 기업·ETF 목록 페이지 탐색 | 완료. 이전/다음·표시 범위·검색/종류/국가 첫 페이지 복귀·지우기·실패 복구·이전 응답 차단. 공개4폭 fixture13GET씩 PASS·실제 상품 GET3건으로2669개 첫50/다음50 확인. CI 성공·웹 배포, 서버/APK0 | cfd6c35·PR#32 maina5c5c1b·Issue#31 종료·Cloudflare220fad63·CI37917526373/37917534500·docs/product/catalog-pagination |

| # | 과제 | 결과 | 정본·근거 |
|---|---|---|---|
| BE-40 | KRX 공식 상장법인 검색 목록 확대 | 개발 완료. 2651법인·영숫자 코드·동일 반복만 합침·없는 코드만 배치 저장·기존 편집/시세/외부 행 보존. 로컬193검사 실패0/제외1·생성기6·전체 CI/PostgreSQL/복원 성공. 운영 반영은 BE-22 | ae95286·PR#30 main94796cd·Issue#29 종료·CI37908581227/37908629341·docs/product/krx-company-directory/data-source.md |

| 과제 | 작업 | 완료 근거 |
|---|---|---|
| BE-39 | 게임 HTTP 관측 경계 보완 | 소스50f1cb4·PR#28 main075c7a7·Issue#27 종료·CI37905207583/37905212865 전체/H2·PostgreSQL·복원·웹/앱 성공. mock8검사·운영43요청 PASS·application39개/누락4개·헤더/본문 시간·비식별 보관. backend/배포/APK0, 앞선 첫15.9초 원인은 BE-28. |
| BE-38 | 게임 시작·주문 원장 조회 축소 | 소스022675d·PR#26 main2aa0c2f·Issue#25 종료·CI37900937768/37900942844 전체/H2·실제 PostgreSQL·복원·웹/앱 성공. 로컬192검사 실패0/기존 제외1, SQL 새 시작4→3/주문5→4·재전송3, 미래 중복 범위·현재 평가 필터·원장/현금/보유/충돌409 보존. Render 적용/실제 속도는 BE-28에 유지. APK0. |
| BE-37 | 게임 HISTORY 내부 단계 계측 | 소스4f2d1a6·PR#24 mainbb3f940·Issue#23 종료·CI37898163048/37898191931 전체 성공. 로컬190검사 실패0/기존 제외1, 실제 HISTORY 단계·미래 턴 실패·후속 정리 검증. Render 배포 완료 사용자 확인, 운영 상세 로그/원인 최적화는 BE-28에 유지. APK0. |
| WEB-40 | 게임 compact 응답·선택 그래프 | PR#18 main313696e·Issue#17 종료·CI37888258358/37888266815 전체 성공·Cloudflare83abd689. 공개4폭 실패/재시도·캐시·이전 응답 차단·새 턴/응답 식별·주문 보존, 기업/픽/직접 매수 회귀 성공. 운영 쓰기0. |
| APP-32 | 게임 compact·별도 상세 조회 | 타입/lint·오프라인 Android 로컬export·CI 성공. 로딩/재시도·32개 캐시·닫힘/턴/종목 변경의 이전 응답 차단·공유 응답 식별. 실제 설치APP-21·APK0. |
| BE-36 | 옵션형 게임 서버·JDBC 계측 | 소스7cb6865·PR#22 maind980cc7·Issue#21 종료·CI37892862048/37892900448/main37893278103(재실행2) 전체 성공. 로컬190검사 실패0·기존 제외1, 실제 H2/전용 PostgreSQL 이벤트·비활성/예외/스레드 격리·비식별 로그. 기본false, 운영 배포/플래그/로그 대조·원인 기반 최적화는 BE-28에 유지. APK0. |
| BE-35 | 선택형 compact 턴과 상세 그래프 API | 소스ae38501·PR#16 maina954514·Issue#15 종료·CI37881821700/37881830823 전체 성공. 로컬185검사 실패0·기존 제외1, 고정 출력·H2 HTTP/소유/턴/자산/종료/이전 규칙 보존. Render 확인·웹/앱 연결/운영 측정은 BE-28, APK0. |
| WEB-39 | 웹 계정 삭제와 공개 요청 경로 | Issue#13 종료·PR#14 main4fe4d6e·전체 CI 성공·Cloudflaredeb8ae64. 공개4폭 취소/실패/재시도/성공과 계정6시나리오·웹 build/lint 검증. H2 API 삭제/타계정 보존 검사, 운영 삭제0. |
| APP-31 | 계정 삭제 안내의 실제 범위 | FireWatch/Google 계정 구분·공유 자료 삭제와 별도 기기 게임/로그/백업 처리 안내. 타입/lint·CI 성공, 실제 설치는 APP-21·APK 빌드0. |
| WEB-30 | 첫 이용 흐름·접근성 및 보조 화면 마무리 | Issue#11 종료·PR#12 main5b17f9d·CI37875515100/37875544652 전체 성공·Cloudflare24b19ca7. 계정/설정/공지 밀도·공개24화면/선택 텍스트 확대6화면·설정 실패4폭·계정6시나리오·로컬 첫 등록→발견→기업/뉴스 재검증 성공. 실제 이용자/실제 확대/스크린리더는 WEB-38로 이관. 운영 쓰기0·EAS0. |
| BE-34 | 출시 전 단일 게임의 실제 기업 시작 목록 | 구현 종료. PR#10 main1ebb59a·전체/H2·PostgreSQL·복원 CI 성공, 웹 배포·4폭 fixture 성공. 실제 Render 반영은 확인하지 않았으며 BE-28에 이관. Issue#9 종료. |
| WEB-37 | 게임 기업 검색·분야·간결한 목록 | PR#10 main1ebb59a·전체 CI 성공·Cloudflare941ff8a5 배포. 공개1366/1024/390/360px의 검색/별칭/분야/페이지/상세 출처·직접 매수/픽 주문·버튼 표시/넘침0 검증. API fixture이며 운영 쓰기0, 서버 반영 확인은 BE-34. |
| APP-30 | 게임 기업 검색·분야·선택 흐름 | 구현 완료. 서버26기업 메타데이터·별칭/분야·6개씩 탐색·픽/주문/보유/복기·공식 자료 링크 연결. 타입/lint·로컬 Android export 성공. 실제 설치는 APP-21, EAS 추가 빌드0. |
| BE-33 | 게임 확대 전 저장 규칙 버전 고정 | Issue#7 종료·PR#8 main d8331b7 머지. CI37810110339/37810148762 전체 성공. 5시드24턴 고정 결과·H2/PostgreSQL 비파괴 이전/반복 실행·API 저장 버전·미지원 무변경·백업 복원 검증. Render 운영 반영은 확인 전이며 실제 기업 확대는 BE-28에 유지. |
| BE-32 | 공식 자료 기반 시작 기업 목록 확대 | Issue#5 종료·PR#6 main6f0f8da 머지·전체 CI 성공·Cloudflare f00592b2 공개4폭·Render 신규4기업 검색/확인일 및 ETF5 유지 확인. 운영 쓰기0·EAS0. |

2026-10-07 게임 UX 보완을 웹·백엔드에 배포했다. 웹·앱 가상 픽에 시나리오 이유/위험/뉴스와 직접 생성한 불꽃 마스코트를 적용했고, 다음 턴 요청과 병행하는 직전 거래 복기·응답 후 지표/가격 영향/넘긴 포지션 손익/지난 픽 비교·건너뛰기/메모리 다시보기를 제공한다. 실제 가격 규칙/픽 정합성 및 롱·숏·매도 후 관찰 계산, 360/1280px 브라우저, 웹 빌드·앱 타입/린트/Android 번들 검증을 완료했다. 운영 배포 후 실제 픽 매수·다음 턴·복기·모바일 체결 그래프를 확인했다. 네이티브 실기기 확인과 운영자 수신자 등록·기존 운영자 신원 이전은 남아 있다. ADR 0018 참조.

| 과제 | 제목 | 결과 | 근거 |
|---|---|---|---|
| WEB-36 | 설정 입력 보존·공지 상태 | Issue#3·PR#4, CI37804420353 전체 성공·main fccfd85 머지·Cloudflare06781638 배포. 공개1366/390px 가상 API 회귀 성공·운영 쓰기0·EAS0. 실제 이용자/스크린리더는 WEB-30 | docs/product/settings-followup/checklist.md |
| APP-29 | APK 별도 수동 실행 | CI EAS 호출 없음 확인, build:apk 명령·웹/서버 배포와 분리 기준 기록. 일반 배포는 APK 요청을 포함하지 않음. 이번 작업 EAS 빌드0회 | docs/product/android-build-separation/plan.md |
| WEB-35 | 첫 등록·발견·근거 확인과 키보드 동선 | b9b9a3c·Cloudflare fb6c6a7e, CI37796805618 전체 성공. 공개 첫 흐름2폭/키보드/초점/장애·별도200% 텍스트8화면·첫 안내2폭·실제 시장 GET6화면 성공. 운영 시험 기록0, 실제 관찰/스크린리더는 WEB-30 | docs/reviews/2026-10-09-first-use-accessibility.md |
| WEB-34 | 탐색 바·드롭다운과 필터 정렬 | ab795ae·Cloudflare cd53c728 공개 배포. Select 외곽/내부44px, PC 탭 기준선·팝업 폭/간격, 모바일 필터 줄바꿈, 차트 선택 메뉴·게임 label 범위 수정. 공개4폭/다크 탐색·등록5조건·게임5노트북과 모바일·실제 GET6화면 성공. CI37781276263 전체 성공 | docs/product/control-alignment/plan.md |
| WEB-33 | 자산 등록 분리와 홈 점검 연결 | b0a4a7a 구현·서버 v3 확인 후 ab795ae 웹과 함께 cd53c728 공개 배포. 공개5조건 선택 매입가/충돌 보존/수정/현금·계획/중복/부분 평가 fixture 성공, 운영 데이터 쓰기0. 설치 앱은 APP-21 | docs/product/portfolio-registration/plan.md |
| BE-31 | 선택 매입가·평가 기준 비중 서버 | b0a4a7a 및 CI37774653610 전체 성공. 공개 capabilities200, optionalAverageCost=true, MARKET_VALUE, portfolio-rules-v3 확인. 기존 사용자 기록 보존 | docs/product/portfolio-registration/plan.md |
| WEB-32 | 게임 행동·결과 전용 아이콘 | 6ada301·Cloudflare f4bb3275 공개 배포. 게임9종 추가/총29종 공유 SVG. 공개4조건 커스텀 버튼·선택·대비·실패 안내, 게임5노트북/3모바일 거래·초기화·턴·복기 성공. CI37770230386 웹·앱 성공 확인 | docs/product/game-icons-checklist.md |
| APP-28 | Android 자산 등록·홈 점검 분리 | b0a4a7a. 전체 화면 회사/수량·선택 매입가, 키보드 위 저장과 뒤로가기 취소, 홈·현금/계획 분리. 타입/lint·최종 Android export·출시 검사8개·CI37774653610 앱 성공. 새 APK/실기기는 APP-21 | docs/product/portfolio-registration/plan.md |
| APP-27 | 게임 행동 전용 벡터 | 시작/턴/픽 매수/주문/초기화/선택/결과·사건 적용. 타입/lint·Android export·CI 모바일 성공. 기존APK 미포함, 새 빌드·실기기 확인은 APP-21 | docs/product/game-icons-checklist.md |
| WEB-31 | FireWatch 전용 메뉴 아이콘 | 6df743f·Cloudflare3685ce90 운영 배포. 전용 SVG20종 공유 원본·주요 메뉴/도구 적용, 공개5폭/다크·장식 접근성/권한/넘침0·전체36라이트/4다크·게임5노트북/3모바일 성공. main CI37767735481 전체 성공 | docs/product/firewatch-icons.md |
| APP-26 | 전용 벡터 메뉴 적용 | 웹과 같은 원본·기존 react-native-svg로 홈4탭/상단 설정·도움말/게임 도구 구현. 타입/lint·Android export·main CI37767735481 모바일 성공. 기존versionCode4에는 미포함, 새 빌드/설치/TalkBack은 APP-21로 이관 | docs/product/firewatch-icons.md |
| WEB-29 | 전체 화면 정보 우선순위·기준 날짜 | 1196e47/671cd60·Cloudflare0c0aa9e9 운영 배포. 지표 날짜·홈 발견·회사 차트/후보 행동·뉴스/브리핑·게임/도움말 정리. 공개 fixture36라이트/4다크·후보 상세/도움말 검색·게임5노트북/3모바일·브리핑 후속4폭/다크·실제 공개 GET6화면 성공, 운영 쓰기0. 최종 main CI37764107701 전체 성공. 실제 이용자/접근성은 WEB-30, Android 설치는 APP-21 | docs/reviews/2026-10-08-whole-ui-design-review.md |
| WEB-28 | 게임 개별 도구·공통 메뉴 | 3e1b581·Cloudflare709d812c 공개 배포. 분리된 순위/규칙·키보드·계정/설정/도움말·익명 운영 숨김4폭/다크 및 거래5노트북/3모바일 fixture 성공. 전체 main CI37709655483 성공. 앱 설치는 APP-21 | docs/product/game-scout-menu.md |
| WEB-27 | 게임 마스코트 로비·짧은 버튼 | 3a1d35b·Cloudflare4b4d0f5e 공개 배포. 로비4폭/다크·hover/터치·키보드·시작 실패, 주문5노트북/3모바일·초기화/체결/턴/복기 공개 번들 fixture 성공. main CI37707081625 전체 성공. 앱 설치는 APP-21 | docs/product/game-scout-menu.md |
| BE-12 | Google OAuth 클라이언트 ID/서버 허용 목록 | 설정 완료. Android·웹 ID Render 등록/배포, 사용자 실제 웹 로그인 성공. Android 실왕복은 APP-21 | Google 로그인 문서·사용자 설정/로그인 확인 |
| BE-18 | 감사로그 인증 방향 결정·구현 | 완료. 운영자 검증 세션/서버 전용 키 적용·배포. 익명/공개키401·일반403 통합 검사, 운영 익명 차단 확인 | OperatorAccess·AuditLogController·ADR0021·계정 통합 검사 |
| BE-19 | 브리핑 푸시 전체 실패 재시도 | 완료. 전부 실패하면 당일 완료 표시하지 않음, 다음 due 조회 가능. 무수신자/성공 처리 회귀 통과·배포 | PushService·PushServiceTest·9667eb1 CI |
| BE-20 | 게임 미래 가격 사용 차단 | 완료. 과거 가격이 없으면 거래 불가, 미래 가격 사용 금지 회귀 통과·배포. 새 게임은 가상 자료 | GameService·GameServiceTest·9667eb1 CI |
| BE-23 | 실제 뉴스·추천 기록 보관/조회 | 핵심 구현·배포 완료. 독립 기록·날짜/키워드·근거 검사·제한 수집, 자료 보존과 실제 분석 확인. 운영 복구/푸시는 BE-30, 보관 정책은 BE-21 | ADR0015/0019·추천/수집 통합 검사·운영 보존 로그 |
| BE-24 | 첫 방문 기기 생성 경쟁 제거 | 완료. 원자적 생성·기존 행 보존, H2/PostgreSQL 동시 회귀 성공·서버 배포 | SettingsCreationConcurrencyTest·CI37599970959·33bcd37 |
| BE-25 | 운영 API와 공개 설정 키 분리 | 개발·배포 완료. 운영자 세션/서버 키로 통일, 사용자 키 등록·예약 폴링 성공. 실제 운영 수신은 BE-30 | OperatorAccess·예약37602746664·33bcd37 |
| BE-27 | 수집 진단 운영자 권한 적용 | 개발·배포 완료. 역할 통합 검사·운영 익명401. 실세션 일반403 후속은 BE-30 | CollectionAlertAccessIntegrationTest·29ce9cb·운영 확인 |
| WEB-17 | 404 재시도 제외 | 완료. 4xx는 즉시 오류, 5xx/429/네트워크 제한 재시도. 코드·build/CI·배포 반영 | useApi.ts·9667eb1 CI |
| WEB-26 | 출시 전 기능·UI/UX·디자인 정밀 점검 | 완료. 자산/로그인 우선·추천 후보의 내 보유 맥락·뉴스 조건/응답 일치·미저장 편집 보존. 4개 너비·라이트20/다크4화면과 핵심 실패 회귀, 공개 웹 배포 및 전체 CI 성공. 실기기/수집 후속은 유지 | 79cd12f·Cloudflare37f8979d·CI37658863371·docs/reviews/2026-10-08-release-ui-ux-review.md |
| APP-2/3/4/6/11 | 푸시·브리핑·설정·계정·동의 구현 | 구현 종료. 실기기 검증 미완료이며 APP-21 통합 체크리스트로 이관 | 모바일 코드·타입/lint·Android export·CI |
| APP-12 | 관심종목 실패 롤백/안내 | 구현 완료. 이전 목록/선택 복원·Toast·타입/lint. 설치 실패 재현은 APP-21 | StocksScreen.handleChange·CI |
| APP-14 | 모바일 기본 라이트·주요 화면 | 요구된 라이트 구현 완료. 설치 시각/키보드 확인은 APP-21, 선택형 다크는 비필수 보류 | shared/design-tokens.json·모바일 화면·CI |
| APP-20/22/23/24/25 | 문의·공지·순위·기업 점검·주문 초기화·진단 접기 | 구현 종료. 각 설치 검증 기준을 삭제하지 않고 APP-21로 이관 | 해당 기능 문서·모바일 코드·CI |
| WEB-25 | 수집 장애 배너 자동 노출 제거 | 9667eb1 main/GitHub 반영, Cloudflare f45b672d. 공개 번들 운영자/일반의 계정·설정 자동 진단 요청0·배너0, 직접 펼침·복구·조회 실패·접기 검증, 일반 진단 비노출. 수집/기록/푸시 정책 유지. | 2026-10-08 log |
| WEB-24 | 게임 작업 바 정리와 주문 초기화 | 1983474 게임 UI 공개 배포·fixture 검증 후 GitHub 오류 복구로9667eb1에 포함해 main 반영. 전체 branch CI37643646960 성공. | docs/product/game-order-controls.md |
| WEB-23 | 관심 기업·근거 뉴스·내 보유 연결 | 48bbe19, Cloudflare f7663128 공개 배포. 배포 번들 1366/1920/390/360px fixture 근거/누락 후보/페이지/시세·뉴스·보유 탐색/빈·실패 상태 통과. 브리핑45·뉴스775 보존 확인. | docs/product/investment-focus.md |
| BE-29 | 선택적 게임 주간 순위와 우승자 보관 | 680c995 H2/PG 및 전체 CI 성공. 운영 순위/우승자200 빈 상태·개인 기록401·익명 등록401, 브리핑45·뉴스775 보존. 시험 순위 없음. | docs/product/game-weekly-rankings.md |
| WEB-22 | 종료 선택 등록과 주간 순위·우승자 UI | Cloudflare f7663128. 배포 번들1366/390/360px fixture 거절POST0·동의 등록·철회·익명 안내 통과. 순위는 게임 내부에만 표시. | docs/product/game-weekly-rankings.md |
| BE-26 | 사용자 피드백·공지 API | 5215be7 CI 37609558546의 153개/H2·PG 검사 성공, Render 공지 200·비로그인 관리 401. 본인 문의/운영자 계정 관리·중복 방지·KST 오늘 숨김·유한 푸시 outbox. | docs/product/community-support.md |
| WEB-21 | 노트북 게임 시장 탐색·주문 고정 | 완료. Cloudflare 8f5b330f 웹 배포, 배포 번들 5개 데스크톱 해상도와 360/390/768px·라이트/다크·게임 종료·픽→매수→다음 턴 fixture 통과. 총액·체결·다음 버튼 고정, 종목 확대는 BE-28 별도 | `web/src/features/game/{GameExperience.tsx,game.css}` (2026-10-07 [[log]]) |
| WEB-20 | 접수·운영 관리·첫 진입 공지 | Cloudflare 8917ec2f, 실제 390/1440px·익명 관리 숨김·개인정보 안내 확인. fixture 모달/숨김/재시도/답변/공지 저장. 실제 운영자 공지 게시와 푸시 실수신은 별도. | docs/product/community-support.md |
| BE-3 | 스케줄러 + Gemini 실제 응답 확인 | 2026-10-07 운영 수동 트리거로 새 추천 분석·날짜별 저장과 GEMINI_API 출력 기록 확인. Search Grounding 대신 보관 RSS/시세 입력 사용. WARNING은 시간 임계값 초과이며 출력 생성 성공. | ADR 0011·0019, docs/reviews/2026-10-07-followup-review.md |
| WEB-18 | 공통 디자인 토큰과 주요 모바일 화면 개편 | 기본 라이트·선택 웹 다크/오렌지, 색상·간격·타이포·radius 공유, 모바일 주요 화면과 게임 적용. 타입/빌드/린트·브라우저/Android 번들 검증 완료. 네이티브 실기기·선택형 모바일 다크는 별도. | shared/design-tokens.json, mobile/src/components/ScreenIntro.tsx, ADR 0014, 2026-10-07 log |


| # | 과제 | 결과 | 정본·근거 |
|---|---|---|---|
| BE-26 | 사용자 피드백·공지 API | 5215be7 CI 37609558546의 153개/H2·PG 검사 성공, Render 공지 200·비로그인 관리 401. 본인 문의/운영자 계정 관리·중복 방지·KST 오늘 숨김·유한 푸시 outbox. | docs/product/community-support.md |
| WEB-20 | 접수·운영 관리·첫 진입 공지 | Cloudflare 8917ec2f, 실제 390/1440px·익명 관리 숨김·개인정보 안내 확인. fixture 모달/숨김/재시도/답변/공지 저장. 실제 운영자 공지 게시와 푸시 실수신은 별도. | docs/product/community-support.md |
| BE-3 | 스케줄러 + Gemini 실제 응답 확인 | 2026-10-07 운영 수동 트리거로 새 추천 분석·날짜별 저장과 GEMINI_API 출력 기록 확인. Search Grounding 대신 보관 RSS/시세 입력 사용. WARNING은 시간 임계값 초과이며 출력 생성 성공. | ADR 0011·0019, docs/reviews/2026-10-07-followup-review.md |
| APP-10 | 모바일 뉴스 화면 추가 | 완료. 웹 `NewsPage` 대응 — 오늘의 관련 뉴스 목록을 홈 세그먼트 탭 4번째("뉴스")에 표시, 항목을 탭하면 `Linking.openURL`로 외부 브라우저에서 기사를 연다(RN엔 `target="_blank"` 링크 개념이 없어 명시적 오픈 필요). 모바일 `Briefing` 인터페이스에 `news: NewsArticle[]` 필드 추가(APP-9에서 지수 필드를 넣은 것과 동일한 이유로, 그동안 홈 화면만 쓰던 좁은 선언을 웹과 맞춤). 이걸로 2026-10-04 앱 리뷰로 시작된 모바일 기능보강(APP-8 종목·APP-9 지수·APP-10 뉴스)이 전부 끝나, 모바일 홈이 4개 탭(홈/종목/지수/뉴스)을 갖춤. `tsc --noEmit`·`expo lint` 통과, 실기기 검증은 기존과 동일하게 사용자 몫 | `mobile/src/{features/{home/HomeScreen.tsx,news/NewsScreen.tsx},lib/api.ts}` (2026-10-05 [[log]]) |
| APP-9 | 모바일 지수 화면 추가 | 완료. 웹 `IndicesPage` 대응 — 금/은/환율 + 국내외 지수·채권 수익률 현재값을 "지수" 탭(홈 세그먼트 탭 3번째)에 그리드로 표시. 완료 기준이 "확인 가능"까지라 웹의 시계열 `RateChart`·전일대비 트렌드 화살표는 이번엔 빼고 현재값만(필요해지면 `/api/briefings?from=&to=` 히스토리 조회를 추가하면 됨). 모바일 `Briefing` 인터페이스가 그동안 홈 화면이 쓰는 필드만 선언해뒀던 걸 웹과 동일한 지수 필드까지 확장(백엔드 `BriefingDtos.kt` 응답 구조 확인 후 반영). `tsc --noEmit`·`expo lint` 통과, 실기기 검증은 기존과 동일하게 사용자 몫 | `mobile/src/{features/{home/HomeScreen.tsx,indices/**},lib/api.ts}` (2026-10-04 [[log]]) |
| APP-8 | 모바일 종목 화면 추가 | 완료. 웹 `StocksPage` 대응 — 관심종목 검색/티커 직접입력 탭(`StockSearchInput` 신규, RN엔 AntD Select가 없어 TextInput+결과목록 직접 구현) + `react-native-gifted-charts` LineChart로 기간별(하루~5년) 차트. 네비게이션은 사용자가 명시적으로 하단 탭·드로어를 거부("너무 AI티 나는데")하고 고른 **상단 세그먼트 탭**(홈/종목) — 로컬 state, 별도 라우팅 라이브러리 없음. 알림 탭 시 탭 전환에도 바텀시트가 정상 동작해야 해서 브리핑 조회·바텀시트·알림 처리를 `BriefingScreen`에서 신설 `HomeScreen`(상위)으로 끌어올리고 `BriefingScreen`은 표시 전용으로 축소. `KeywordInput`에 웹(WEB-11)과 동일한 `showInput` prop 추가해 검색 탭에서 태그만 노출. `tsc --noEmit`·`expo lint` 통과, 실기기 검증은 기존과 동일하게 사용자 몫 | `mobile/src/{app/index.tsx,features/{home/HomeScreen.tsx,briefing/BriefingScreen.tsx,stocks/**,settings/{SettingsScreen.tsx,components/KeywordInput.tsx},lib/api.ts}}` (2026-10-04 [[log]]) |
| WEB-16 | 가상투자 게임 화면 | 완료(BE-16과 쌍). `/game` 신규 페이지 — 턴 헤더(포트폴리오 가치·수익률·현금), 그날의 지표(`MetricStat` 재사용)·뉴스(`RelatedNewsCard` 재사용)·AI 추천종목 힌트(클릭 시 거래 패널에 종목 채움), 매크로 지표/개별 종목(`StockSearchInput` 재사용) 거래 패널, 보유 자산 목록, "다음 턴으로" 버튼, 게임 종료 결과 화면. 신문 1면형 `SECTION_CARD_PROPS` 그대로 적용해 다른 페이지와 스타일 일관. 프로덕션 배포 후 실제 브라우저로 게임 시작→매수(금 1개, 현금 9,995,818원으로 감소 확인)→보유자산 반영 확인→다음 턴(턴 1/43 2026-10-01 → 턴 2/43 2026-08-21로 비순차 이동, 그날 금 시세·뉴스 갱신 확인)까지 왕복, 라이트·다크 둘 다 확인. `npm run build`·`npm run lint` 통과. **후속(같은 날)** — "시작 자금이랑 공매도 설정 바꿀 수 있게 해줘"로 난이도(쉬움/보통/어려움) 선택 + 공매도 허용 스위치를 가진 "게임 설정" 화면을 추가(활성 세션 없을 때 404 대신 이 화면으로 분기), 보유 자산에 음수 수량·"공매도" 표시·턴 헤더에 공매도 허용 배지 추가. 프로덕션에서 어려움(500만원)+공매도 허용으로 시작→공매도 매도(현금 5,000,000→5,004,466원, `-1개 · 공매도` 표시)까지 브라우저로 재확인 | `web/src/{lib/api.ts,App.tsx,components/AppShell.tsx,features/game/GamePage.tsx}` (2026-10-05 [[log]]) |
| BE-16 | 가상투자 게임 엔진 | 완료. "DB로 흐름을 모아서 AI 추측과 가상투자게임을 만들고 싶다"는 요청으로 시작(뉴스·주식·금/은이 나오며 투자하고 "다음 턴" 버튼으로 기간이 넘어가는 턴제 게임). 가격 데이터 출처를 두 차례 조율 — "과거 재생" vs "AI 매 턴 생성" 중 고르라 했더니 "실제 주식 패턴을 통계적으로 추출해서 섞어서" 쪽으로 확정. 실측 결과 production엔 약 46~49일치 실제 Briefing뿐이라(2026-08-21부터), 종목·지표별 통계적 재표본 대신 **"하루 단위 블록"을 섞는 방식** 채택 — 실제 Briefing 날짜(뉴스+지표+AI추천종목이 이미 한 세트)를 셔플해 턴 덱으로 삼아, 매 턴의 뉴스-가격 정합성이 항상 100% 보장되면서도 턴 순서가 실제 달력과 달라 결과를 미리 알 수 없게 함. 개별 종목(사용자가 "포함" 선택)은 그 턴의 실제 날짜에 맞춰 `StockApiClient.fetchPriceHistory`로 실제 Yahoo 종가를 조회 — 별도 가격 합성 불필요. `game_sessions`/`game_transactions` 2개 테이블 신규(보유량·현금은 컬럼으로 안 두고 거래 내역을 현재 턴까지 재생해서 매번 계산 — 동기화 버그 방지), `POST /api/game/{start,trade,next-turn}`·`GET /api/game/current` 전부 `X-Device-Id` 필수(Settings와 동일 패턴). `GameServiceTest` 9개 시나리오(시작·멱등·매수·잔고부족·보유초과매도·턴진행·게임종료·세션없음·개별종목 날짜매칭) 전부 통과, `./gradlew build` 전체 통과. 로컬 H2에 테스트 Briefing 3건 시드해 curl로 전체 흐름(시작→매수→다음턴→오버셀 거부→게임종료) 선검증 후 배포, 프로덕션에서도 실제 43턴 덱으로 시작→매수→턴 진행(비순차 이동 확인)까지 재검증. **후속(같은 날)** — "시작 자금이랑 공매도 설정 바꿀 수 있게 해줘 시작자금의 경우 난이도 설정에 같이 하면 될 것 같아"로 `GameDifficulty`(EASY 2,000만/NORMAL 1,000만/HARD 500만) enum 추가(이미 활성 세션 있으면 새 설정 무시, 멱등 유지) + `GameSession.allowShortSelling` 컬럼 추가 후 **매도 오버셀 검증만 완화**하고 보유량 집계 필터를 `> ZERO`→`!= ZERO`로 변경(기존 현금/가치 재계산이 음수 보유량에서도 자연히 맞아 롱/숏 분기 로직 불필요). 테스트 2개 추가(총 11개), `./gradlew build` 통과, 프로덕션에서 `{"difficulty":"HARD","allowShortSelling":true}`로 시작해 `startingCash`/`cash` 5,000,000·`allowShortSelling: true` 응답 확인 | `backend/src/main/kotlin/com/firewatch/backend/{entity/{Enums.kt,GameSession.kt,GameTransaction.kt},repository/{GameSessionRepository.kt,GameTransactionRepository.kt},service/GameService.kt,web/{GameController.kt,dto/GameDtos.kt}}`(+테스트), `backend/src/main/resources/schema-{h2,postgresql}.sql` (2026-10-05 [[log]]) |
| BE-15 | 감사로그 응답요약에서 나머지 data class 원시 덤프 제거 | 완료. BE-14(`PushSendResult`) 패턴을 "노출되는 data class가 자기 자리에서 가독성 책임을 진다"는 원칙 그대로 확장 — WEB-15 작업 중 감사로그 페이지를 다시 보다가 재발견. `StockPriceHistory`(캔들 수백 개 nested 덤프 → "005930.KS 시세 361개 포인트 · 최근 276000.0(...)"), `RecommendedStockPerformance`(영문 필드=값 나열 → "스카이랩스(2026-10-05 추천) +3.2%"), `FinancialSnapshot`(12개 필드 전부 라벨 없이 나열 → "금 ... · 은 ... · 코스피 ..." 한글 라벨 붙여 압축), `GeminiBriefingResult`(클래스명 래퍼만 제거하고 marketSummary 본문은 그대로 보존 — 디버깅 핵심 값이라 잘라내지 않음)까지 4개. `AuditLogAspect`는 안 건드림(`result.toString()` 자체는 범용 설계). `./gradlew build` 전체 통과(기존 테스트는 toString 미검증이라 그대로 통과). Render 재배포 후 프로덕션에서 새 호출 2건(`StockService.fetchPriceHistory`, `RecommendedStockPerformanceService.fetchPerformance`)이 새 포맷으로 기록되는 것까지 실측 확인 — 과거 로그는 소급 변경 안 되고 그대로 남음(의도된 동작) | `backend/.../{client/{GeminiClient.kt,StockApiClient.kt},service/{FinancialDataService.kt,RecommendedStockPerformanceService.kt}}` (2026-10-05 [[log]]) |
| BE-14 | 감사로그 응답요약 포맷 정리 | 완료. `PushSendResult`에 `toString()` 오버라이드 추가 — "PushSendResult(recipientCount=3, ...)" 대신 "대상 3명 — FCM 5/5건, 웹푸시 1/2건 성공" 형태. `AuditLogAspect` 쪽은 안 건드리고(`result.toString()` 호출 자체는 범용적으로 맞는 설계) 노출되는 data class가 자기 자리에서 가독성 책임을 지는 패턴 — 나중에 다른 data class도 같은 방식으로 확장 가능. 기존 equals 기반 테스트 그대로 통과, 포맷 검증 테스트 추가. `./gradlew build` 전체 통과, Render 재배포 성공(`bb16790` Live) 확인 | `backend/.../service/PushService.kt`(+테스트) (2026-10-04 [[log]]) |
| WEB-12 | 가이드·사용방법 메뉴 통합 | 완료. `HelpPage` 신설, AntD `Tabs`로 기존 `GuidePage`/`UsagePage`를 그대로 탭 콘텐츠로 재사용(각자 쓰던 자체 Title만 제거). `/guide`·`/usage` 라우트 둘 다 유지(StocksPage의 `/guide` 링크가 안 깨지게, URL로 초기 탭만 결정). 사이드바·헤더 메뉴가 "도움말" 하나로 줄어듦. 프로덕션에서 메뉴·탭 전환 둘 다 브라우저로 확인. `npm run build`·`npm run lint` 통과 | `web/src/{App.tsx,components/AppShell.tsx,features/{help/HelpPage.tsx,guide/GuidePage.tsx,usage/UsagePage.tsx}}` (2026-10-04 [[log]]) |
| WEB-11 | 종목 페이지 검색창/직접입력창 중복 노출 정리 | 완료. "이름으로 찾기"/"티커 직접 입력" Segmented 탭으로 분리(기본은 검색). `KeywordInput`에 `showInput` prop 추가해 Settings 화면(관심 키워드)은 변경 없이 그대로, 종목 화면만 탭에 따라 태그 목록+입력 필드를 분리 렌더링(태그 중복 렌더링 버그를 수정 중 한 번 거쳐감 — 최종은 탭마다 한 번씩만). 프로덕션에서 두 탭 다 브라우저로 확인. `npm run build`·`npm run lint` 통과 | `web/src/features/{stocks/StocksPage.tsx,settings/components/KeywordInput.tsx}` (2026-10-04 [[log]]) |
| WEB-10 | AI 추천종목 가상매매 결과 UI | 완료. 대시보드 브리핑 요약 바로 아래 "AI 추천 성과" 카드 추가 — 종목명·추천일·수익률(%, 상승 빨강/하락 파랑 기존 토큰 재사용), 현재가 조회 실패는 안내 문구, 데이터 0건이면 Empty 안내("아직 쌓인 추천 기록이 없어요"). 프로덕션 배포 후 빈 상태 렌더링까지 브라우저로 확인(실데이터는 스케줄러가 쌓은 뒤 자연 확인 예정). `npm run build`·`npm run lint` 통과 | `web/src/{lib/api.ts,features/dashboard/{DashboardPage.tsx,hooks/useRecommendedStockPerformance.ts,components/RecommendedStockPerformanceCard.tsx}}` (2026-10-04 [[log]]) |
| BE-13 | AI 추천종목 가상매매 트래킹 데이터 모델·API | 완료. `recommended_stock_snapshots` 신규 테이블(H2/Postgres 양쪽, Postgres는 RLS도 활성화) — 스케줄러가 브리핑 저장 후 그날 추천종목마다 이름→티커 검색+그 시점 가격을 스냅샷으로 저장(종목 하나 실패해도 나머지 계속). `GET /api/stocks/recommendations/performance`가 스냅샷 대비 현재가 수익률 계산(같은 symbol 중복 조회 방지). 로컬 H2에 직접 시드 데이터 넣고 실제 Yahoo 가격으로 수익률 계산(294.29%)까지 종단 검증, 종목 못 찾은 케이스의 null 처리도 확인. `./gradlew build` 전체 통과, Render 재배포 후 프로덕션에서 빈 배열 정상 응답(스냅샷은 아직 없음 — 내일 08:00 KST부터 쌓임) 확인. **후속(2026-10-06)** — "AI 추천 성과에 현재가 조회가 왜 실패지" 질문으로 원인 조사 — 실제 프로덕션 응답에서 메타·삼성자산운용·스카이랩스 전부 `symbol: null` 확인. Yahoo 비공식 검색이 ① 한글 쿼리를 못 알아듣고(메타 — 영문 "Meta"로는 찾아지는데 한글로는 빈 배열) ② 영문이어도 중소형주는 인덱스에서 빠져 있고(스카이랩스 — 티커 `376930.KQ`를 직접 입력하면 가격이 정상 조회되는데 이름 검색은 한글·영문 둘 다 실패) ③ 애초에 비상장 자회사를 추천하면 손쓸 방법이 없다(삼성자산운용 — 삼성생명 100% 자회사, 상장 자체가 안 돼 있음)는 걸 실측으로 확인 — Gemini가 종목명과 함께 티커도 주도록 바꿔 해결(아래 [[log]] 2026-10-06 참고) | `backend/.../{entity/RecommendedStockSnapshot,repository/RecommendedStockSnapshotRepository,service/{RecommendedStockSnapshotService,RecommendedStockPerformanceService,SchedulerJob},web/StockController}.kt`(+테스트), `backend/src/main/resources/schema-{h2,postgresql}.sql` (2026-10-04 [[log]]) |
| APP-7 | 모바일 추천종목 칩을 클릭 가능하게 | 완료(범위 조정). 모바일엔 아직 종목 화면이 없어(APP-8 예정) 당초 계획했던 "화면 이동"은 빼고, "이름→티커 검색 → 관심종목 자동 추가 → 토스트 안내"로 축소 — APP-8이 생기면 자동으로 거기 반영됨. `mobile/src/lib/api.ts`에 `searchStocks` 신규 추가(웹과 동일 엔드포인트). `tsc --noEmit`·`expo lint` 통과, 실기기 검증은 기존과 동일하게 사용자 몫 | `mobile/src/{lib/api.ts,features/briefing/components/RecommendedStockChip.tsx}` (2026-10-04 [[log]]) |
| WEB-9 | 브리핑 추천종목 칩을 클릭 가능하게 | 완료. 클릭 시 기존 `searchStocks` API로 이름→티커 변환 후 `/stocks?add=<티커>`로 이동, `StocksPage`의 기존 `handleAddFromSearch` 재사용해 관심종목 추가+차트 표시. 프로덕션 배포 후 "삼성전자" 태그 클릭 → `005930.KS` 자동 추가·차트 렌더링까지 브라우저로 실제 확인 | `web/src/features/dashboard/components/BriefingSummaryCard.tsx`, `web/src/features/stocks/StocksPage.tsx` (2026-10-04 [[log]]) |
| WEB-6 | 웹 푸시(Web Push) 알림 배포 | 완료. ①②(Render VAPID 키, `web/.env`+Cloudflare Pages 배포)는 이전 세션에 이미 끝나 있었음(Next-Tasks 서술이 stale했던 것으로 2026-10-04 재확인). 남은 ③(사용자의 실제 "허용" 클릭)을 세션이 `https://firewatch-eqp.pages.dev` 설정 화면을 직접 열어 "브라우저 알림 켜기" 클릭까지 진행 → 네이티브 권한 팝업에서 사용자가 직접 "허용" → 재클릭 시 "브라우저 알림을 켰습니다" 성공 토스트 + `PUT /api/settings` 저장까지 확인. 브리핑 실제 발송 시 알림 도착 여부는 다음 날 08:00 KST 발송에서 자연 확인 예정 | `web/src/features/settings/{SettingsPage.tsx,hooks/useWebPushSubscription.ts}` (2026-10-04 [[log]]) |
| WEB-8 | Cloudflare Pages 재배포 | 완료. 사용자가 Cloudflare 계정 로그인 후 `wrangler login` 재시도 → 성공(이전 두 차례는 계정 로그인 자체가 안 돼 있어 타임아웃). `npm run build` + `wrangler pages deploy dist --project-name=firewatch`로 X-Device-Id 헤더 포함 최신 번들 배포 완료. 이어서 대기 중이던 백엔드 커밋 7개(X-Device-Id 필수화 포함) push 중 **Render 배포가 한 번 실패**(healthCheckPath였던 `/api/settings`가 이번 변경으로 인증을 요구하게 돼 헬스체크가 400을 받음) — `HealthController`(`/api/health`) 신설 + `render.yaml` 헬스체크 경로 수정으로 해결, 재배포 확인까지 완료 | `web/`(재배포), `backend/.../web/HealthController.kt`, `render.yaml` (2026-09-30 [[log]]) |
| APP-5 | 모바일 X-Device-Id 적용 | 완료. 공개 배포 전환(ADR 0012)에 맞춰 웹과 동일 패턴으로 갱신 — `deviceId.ts`(신규)는 웹의 `legacy-owner-device` 마이그레이션 없이 AsyncStorage에 없으면 새 익명 ID를 생성해 고정(모바일은 아직 실사용자 데이터가 없는 사이드로드 APK 단계). `getDeviceId()`가 비동기라 `fetchSettings`/`updateSettings`를 `async`로 전환. `EXPO_PUBLIC_SETTINGS_API_KEY` 제거(`.env.example`·`SettingsScreen` 401 분기 포함). `tsc --noEmit`·`expo lint` 통과 | `mobile/src/lib/{api.ts,deviceId.ts}` (2026-09-29 [[log]]) |
| BE-11 | 관심 키워드 추천 + 핫이슈용 트렌드 키워드 | 완료. 등록 당시 가정했던 "신규 GET 엔드포인트"는 불필요했음 — `/api/briefings/latest`가 이미 그날 뉴스 전체를 내려주고 있어, 트렌드 키워드는 기존 1일 1회 Gemini 호출에 얹는 걸로 스코프 축소(별도 호출 없음, 무료 티어 쿼터 절약). `GeminiClient` 프롬프트에 "핵심키워드: A, B, C" 트레일링 라인 요청 추가(추천종목과 동일 정규식 패턴), `Briefing.trendingKeywordsRaw` 컬럼 추가. `NewsRssClient` 수집량을 5→20으로 늘리되(핫이슈 매칭 여지 확보), Gemini 프롬프트에는 여전히 상위 5건만 전달(8/28 Gemini TimeoutException 실측 이력이 있어 프롬프트 비대화로 인한 타임아웃 위험을 늘리지 않기 위함) — `SchedulerJob`이 DB 저장용과 Gemini 입력용 뉴스 목록을 분리. `./gradlew build`(신규 테스트 포함) 통과 | `backend/.../client/GeminiClient.kt`, `backend/.../service/SchedulerJob.kt`, `backend/.../entity/Briefing.kt` (2026-09-01 [[log]]) |
| WEB-7 | 설정 화면 키워드 추천 UI + 대시보드 핫이슈 섹션 | 완료. RSS가 키워드 검색을 지원하지 않아([[Decisions/0010-rss-news-instead-of-gemini-grounding]]) 핫이슈는 "새로 검색"이 아니라 "오늘 이미 받은 뉴스를 관심 키워드로 클라이언트 사이드 필터링"으로 구현 — 새 백엔드 로직 없이 기존 `useLatestBriefing`(news)·`useSettings`(interestKeywords) 두 훅만으로 처리. `RelatedNewsCard`를 `title`/`emptyDescription` prop화해 재사용(새 컴포넌트 안 만듦). 설정 화면엔 오늘자 브리핑의 `trendingKeywords`를 클릭 가능한 추천 태그로 노출(이미 등록된 건 자동 제외, `KeywordInput` 내부 20개 상한 가드를 우회하므로 별도 체크 추가). 로컬 H2에 SQL로 브리핑·뉴스·설정을 직접 시드해 브라우저로 3가지 상태(키워드 없음=숨김/매칭 있음=필터링된 기사만 노출/매칭 없음=빈 상태 문구) 전부 실제 확인. `npm run build`·`npm run lint` 통과 | `web/src/features/dashboard/DashboardPage.tsx`, `web/src/features/settings/SettingsPage.tsx`, `web/src/features/news/components/RelatedNewsCard.tsx` (2026-09-01 [[log]]) |
| APP-1 | 모바일 프로젝트 스캐폴딩 | 완료. `npx create-expo-app`(SDK 57 기본 템플릿)으로 `mobile/` 생성 후 데모 콘텐츠 전부 제거, NativeWind v4(babel/metro/tailwind config) 설치. 라우터 루트가 `mobile/app/`이 아니라 `mobile/src/app/`인 건 이 SDK 버전 템플릿의 최신 관례라 Design 문서 경로에서 소폭 벗어남(계층 분리 의도는 동일). `tsc --noEmit`·`expo lint`·`expo export --platform web`(정적 라우트 `/`·`/settings` 정상 생성) 통과. 실기기 Expo Go 검증은 사용자가 `npx expo start`로 직접 진행 필요 | `mobile/`, `docs/02-design/features/mobile-app.design.md` (2026-08-23 [[log]]) |
| WEB-15 | 신문 1면형 섹션 스타일을 종목·설정·감사로그 페이지까지 확대 | 완료. WEB-14(대시보드 신문1면형) 직후 "1번(다른 페이지에도 적용)" 요청으로 착수. 대시보드 3곳에서 반복되던 `variant="borderless"` + 패딩 제거 스타일 조합을 `lib/theme.ts`의 `SECTION_CARD_PROPS` 공통 상수로 추출(대시보드 3개 컴포넌트도 이 상수를 쓰도록 같이 정리). `StocksPage`(관심종목·차트 2곳)·`AuditLogPage`(필터+테이블 1곳)·`SettingsPage`(알림 설정·브라우저 알림 2곳)에 적용 — 설정 화면의 첫 카드는 원래 `title`이 없어서(폼만 감싸고 있었음) 섹션 룰이 보이게 "알림 설정" 제목을 새로 붙임. 라이트 모드 3페이지 전부 프로덕션에서 확인(다크는 대시보드에서 이미 검증한 것과 동일 토큰 메커니즘이라 재검증 생략). 감사로그 페이지를 다시 보면서 "작업명"/"응답 요약" 컬럼에 내부 클래스명이 그대로 노출되는 것도 눈에 띄었지만 이번 요청 범위 밖이라 손 안 댐(사용자에게 별도 과제로 제안함, 아직 착수 여부 미정). `npm run build`·`npm run lint` 통과 | `web/src/{lib/theme.ts,features/{dashboard/components/{RecommendedStockPerformanceCard.tsx,WatchlistSummaryCard.tsx},news/components/RelatedNewsCard.tsx,stocks/StocksPage.tsx,settings/SettingsPage.tsx,audit-log/AuditLogPage.tsx}}` (2026-10-05 [[log]]) |
| WEB-14 | 대시보드 레이아웃을 신문 1면형으로 재구성 | 완료. WEB-13 이후 "박스가 세로로 나열된 느낌은 그대로"라는 지적에 과감한 구조 변경 옵션(뉴스레터형/커맨드센터형/신문1면형/벤토그리드형)을 비교 제시 → 신문 1면형 선택받아 구현. `BriefingSummaryCard`를 `variant="borderless"` + 큰 제목(24px/800)으로 지면 맨 위 메인 기사(마스트헤드)처럼, 그 아래 `AI 추천 성과`·`관심 종목`·`오늘의 핫이슈`를 박스 카드 대신 제목 밑줄만 있는 섹션으로 2단 그리드(`repeat(auto-fit, minmax(320px,1fr))`)에 배치 — 관심 키워드가 없어 핫이슈 섹션이 없을 때도 그리드가 안 비게 좌측 묶음(성과+관심종목)이 단독으로 넓어지도록 처리. `RelatedNewsCard`에 `boxed` prop 추가(기본 true) — 뉴스 페이지는 단독 콘텐츠라 기존 박스 카드 유지, 대시보드 핫이슈만 `boxed={false}`. 라이트·다크 둘 다 프로덕션에서 확인. `npm run build`·`npm run lint` 통과 | `web/src/features/{dashboard/{DashboardPage.tsx,components/{BriefingSummaryCard.tsx,RecommendedStockPerformanceCard.tsx,WatchlistSummaryCard.tsx}},news/components/RelatedNewsCard.tsx}` (2026-10-05 [[log]]) |
| WEB-13 | 웹 대시보드 재설계 — 메뉴 중복 제거 + ECOS 참고 리스킨 | 완료. 2026-10-04 리뷰 "디자인이 마음에 안 듬 ... 햄버거구성도" 지적으로 시작 — 실제 배포 화면 스크린샷으로 문제 특정(사이드바+헤더 메뉴 중복, 카드 flat, 다크모드 카드/배경 명암 거의 없음, 지수 페이지 카드 색 비일관) 후 Before/After Artifact로 먼저 제안·승인받고 구현. 사용자가 지정한 한국은행 ECOS(ecos.bok.or.kr)를 JS로 실측(Noto Sans KR, 큰 숫자 font-weight 300, 선택 카드 틴트 배경)해 반영 — 자세한 내용은 [[design]] §7. `AppShell.tsx`의 `Sider` 삭제해 상단 헤더 하나로 통합, 폰트 Pretendard→Noto Sans KR, 크림 캔버스(`#f2f0eb`)→세이지그레이(`#EEF1ED`, 크림은 AI 생성 디자인 클리셰라 배제), 다크모드 `colorBorderSecondary` 명시 지정으로 카드/배경 명암 버그 수정, `MetricStat` 중립 테두리를 `--ant-color-border`로 올려 비교값 없는 카드도 테두리가 보이게, 대시보드 히어로 카드에 `colorPrimary` 파생 틴트 배경 적용. 로컬 dev 서버는 프로덕션 백엔드 CORS 허용 목록에 없어 데이터 확인이 안 돼(예상된 제약, 버그 아님) Cloudflare Pages에 배포 후 라이트·다크 둘 다 실제 브라우저로 확인. `npm run build`·`npm run lint` 통과 | `web/{index.html,src/{index.css,lib/theme.ts,components/AppShell.tsx,features/{indices/components/MetricStat.tsx,dashboard/components/BriefingSummaryCard.tsx}}}` (2026-10-05 [[log]]) |
| BE-10 | 한국국채 10년물 수익률 데이터 소스 확보 | 완료. 코드(한국은행 ECOS Open API, 817Y002/010210000)는 이미 끝나 있었고 남은 건 사용자가 ECOS에서 무료 인증키를 발급받아 Render `ECOS_API_KEY`에 등록하는 것뿐이었음 — 사용자가 직접 발급·등록 완료, 세션이 프로덕션 `/api/briefings/latest`로 `krBondYield10y: 4.365` 실제 값 채워짐을 확인 | `backend/.../client/FinancialApiClient.kt` (2026-10-05 [[log]]) |
| BE-9 | 국내외 지수 + 미국채 수익률 브리핑 지표 추가 | 완료. 사용자가 리스킨 직후 "금,은,환율,국채,국장,미장 다 볼 수 있고 AI가 관련 뉴스보고 추천하는걸 원했음"이라고 지적 — 실제로 백엔드엔 금/은/환율 3종만 있고 지수·채권은 아예 미구현이었음. Yahoo Finance로 코스피(`^KS11`)·코스닥(`^KQ11`)·S&P500(`^GSPC`)·나스닥(`^IXIC`)·다우(`^DJI`)·미국채10년물(`^TNX`) 6종 실측 확인 후 `FinancialApiClient.fetchMarketIndices()` 신설, `FinancialSnapshot`→`GeminiClient`(프롬프트에 [오늘의 지수·채권] 섹션 추가)→`Briefing` 엔티티→DB 스키마(`ALTER TABLE ADD COLUMN IF NOT EXISTS`)→`BriefingResponse`까지 전체 파이프라인 관통. 웹 대시보드에 "국내외 지수 · 채권" 구분 라벨로 새 Row(MetricStat 6개) 추가, `RateChart` 지표 선택에도 6종 추가. 한국국채10년물은 Yahoo에 수익률 데이터가 없어 제외(→BE-10). `./gradlew build`/`test`, `npm run build` 전체 통과 | `backend/.../client/FinancialApiClient.kt`, `web/src/features/dashboard/DashboardPage.tsx` (2026-08-23 [[log]]) |
| BE-1 | 백엔드 프로젝트 스캐폴딩 | 완료. Spring Initializr로 Kotlin+Spring Boot 4.1.0(+Boot 3.2 대신 채택, [[Decisions/0005-spring-boot-4]])+WebFlux+JPA+H2+Validation 생성, gradle wrapper 포함. `./gradlew build` 통과, `java -jar`로 기동 확인(Netty on port) | `backend/build.gradle.kts`, [[Decisions/0005-spring-boot-4]] (2026-08-19 [[log]]) |
| BE-2 | 감사로그 AOP 인프라 | 완료. `AuditLogAspect`가 `service` 패키지 전체를 포인트컷으로 자동 감사(옵트아웃). SUCCESS/WARNING(임계값 초과)/FALLBACK(`AuditContext.markFallback`)/FAILURE(예외) 4개 상태 전부 단위테스트로 재현·확인(`AuditLogAspectTest`, 4 tests pass). response_summary는 반환값 요약(예: FCM 발송 건수)이 자동으로 남음 | `backend/.../audit/AuditLogAspect.kt`, `docs/02-design/features/firewatch.design.md` §2.0 (2026-08-19 [[log]]) |
| BE-4 | 금융 API 연동 + FALLBACK 처리 | 완료. `FinancialApiClient`(한국수출입은행 exchangeJSON + Yahoo Finance 비공식 v8 chart) + `FinancialDataService`. 실측 확인: 수출입은행 위안화 cur_unit은 "CNY"가 아니라 **"CNH"**, Yahoo는 User-Agent 없으면 429. FALLBACK 범위는 "Gemini 실패 시만" 적용, 금융 API 단독 실패는 NORMAL+null 필드로 처리 — [[Decisions/0006-fallback-scope]]. `SchedulerJobTest` 4개 시나리오(둘 다 성공/Gemini만 실패/금융만 실패/둘 다 실패)로 검증. **실제 EXIM_API_KEY/Yahoo 라이브 호출 확인함(2026-08-20, Render 프로덕션)** — 금/은/환율(USD·JPY·CNY) 전부 실제 값으로 채워짐 | `backend/.../client/FinancialApiClient.kt`, [[Decisions/0006-fallback-scope]] (2026-08-19 [[log]]) |
| BE-8 | Render 배포 | 완료. Oracle Cloud 가입이 막혀 Render(무료, 카드 불필요) + GitHub Actions 예약 워크플로(매일 08:00 KST에 `/api/scheduler/trigger` 호출해 깨움)로 전환 — [[Decisions/0008-deployment-render-github-actions]]. `backend/Dockerfile`(멀티스테이지)·`render.yaml`(Blueprint)·`.github/workflows/daily-trigger.yml` 작성. GitHub Actions 시크릿(`SETTINGS_API_KEY`·`RENDER_BACKEND_URL`) 등록. 로컬 Docker 빌드 검증 중 C: 드라이브가 100% 차 Docker Desktop이 응답 없어져(사용자가 정리) 로컬 검증은 보류, Render 서버 측 빌드로 대신 검증. Render Blueprint 배포 자체(계정 생성·GitHub 연동·API 키 3종 입력)는 카드 미등록 등 사용자만 할 수 있는 단계라 사용자가 브라우저에서 직접 진행, 브라우저 자동화로 동행. 배포 URL `https://firewatch-backend-q3cv.onrender.com` — `curl`로 `/api/settings` 200 확인, **`/api/scheduler/trigger` 수동 트리거로 실제 브리핑 1건 생성 확인**(금/은/환율 실데이터, Gemini는 무료 티어 레이트리밋으로 FALLBACK — BE-3 참고), GitHub Actions 워크플로 수동 실행도 12초 만에 성공(`gh run list`로 확인). **후속: 배포 직후 H2 파일 DB가 슬립→재기동 한 번만으로 통째로 비어버리는 걸 실제로 발견해 Supabase Postgres로 전환**([[Decisions/0009-persistent-db-supabase]]) — Supabase Table Editor에서 실제 데이터 적재까지 확인 | `backend/Dockerfile`, `render.yaml`, `.github/workflows/daily-trigger.yml`, `DEPLOY.md`, [[Decisions/0008-deployment-render-github-actions]], [[Decisions/0009-persistent-db-supabase]] (2026-08-20 [[log]]) |
| WEB-5 | Cloudflare Pages 배포 | 완료. `https://firewatch-eqp.pages.dev`("firewatch" 이름 충돌로 "-eqp" 접미사 자동 부여)에 배포. Cloudflare 대시보드가 2026-08 기준 대개편(Pages가 "Workers & Pages"로 흡수, Compute 하위 메뉴로 이동)되어 있었고 기본 Account API 토큰엔 Pages 편집 권한이 없어 `Pages:Edit` 권한을 추가한 새 토큰을 발급해야 배포됨(`DEPLOY.md` 3번). BE-8 완료 후 `web/.env`의 `VITE_API_BASE_URL`을 실제 Render URL로 바꿔 재빌드+재배포, `render.yaml`의 `FIREWATCH_ALLOWED_ORIGINS`도 실제 Pages URL로 맞춤. **브라우저로 실제 왕복 확인** — 대시보드가 뜨고 `/api/briefings/latest`·`/api/briefings?from&to` 정상 호출(CORS 문제 없음, 데이터 없을 때의 빈 상태 UI도 정상 렌더) | `web/.env`, `render.yaml`, [[Decisions/0007-web-stack-and-cors]] (2026-08-20 [[log]]) |
| WEB-1 | 웹 프로젝트 스캐폴딩 | 완료. Vite로 생성 시 기본값이 React 19+antd 6이라 명세서·Design 문서(darkAlgorithm)에 맞춰 **React 18 / antd v5로 명시 고정**([[Decisions/0007-web-stack-and-cors]]). `AppShell`(Header+Nav+다크토글) + react-router 3라우트. 브라우저로 다크모드 토글까지 실제 확인 | `web/src/components/AppShell.tsx`, [[Decisions/0007-web-stack-and-cors]] (2026-08-19 [[log]]) |
| WEB-2 | 실시간 지표 대시보드 | 완료. `MetricStat`(Framer Motion 틱 애니메이션, 한국 증시 관례대로 상승=빨강/하락=파랑), `RateChart`(Recharts, 지표 선택+7/30일 토글), `BriefingSummaryCard`(FALLBACK 배지·스켈레톤). H2에 직접 시드한 실데이터로 브라우저 확인(카드·차트·상승 화살표 전부 정상 렌더) | `web/src/features/dashboard/` (2026-08-19 [[log]]) |
| WEB-3 | 감사로그 뷰어 | 완료. `AuditLogPage` — event_type/status/날짜 필터, FAILURE 행 배경 강조(`.audit-row-failure`), 상태별 색상 태그. 브라우저에서 실제 감사로그 6건(우리가 만든 USER_SETTING 포함) 렌더 확인 | `web/src/features/audit-log/` (2026-08-19 [[log]]) |
| WEB-4 | 설정 화면 | 완료. `SettingsPage` — TimePicker, `KeywordInput`(태그 추가/삭제, 최대 20개), 저장 시 `X-API-Key` 포함 PUT 호출, 401/성공 메시지 처리. **브라우저로 실제 저장→백엔드 반영→감사로그(USER_SETTING) 기록까지 왕복 확인**(curl로 재검증) | `web/src/features/settings/`, [[Decisions/0004-write-api-protection]] (2026-08-19 [[log]]) |
| BE-6 | 브리핑 이력 저장 API | 완료. `BriefingController`(`GET /latest`, `GET ?from=&to=`). 함께 `AuditLogController`(`GET /api/audit-logs`, 원래 Next-Tasks에 독립 항목이 없었는데 Design §4.1이 요구해 이번에 같이 구현 — WEB-3의 전제조건)와 `SchedulerController`(`POST /api/scheduler/trigger`, 디버그용 수동 실행)도 이 모듈에서 함께 만듦. `ApiIntegrationTest`(WebTestClient, 실제 내장 서버 기동)로 확인 | `backend/.../web/BriefingController.kt` (2026-08-19 [[log]]) |
| BE-7 | 사용자 설정 API | 완료. `SettingsController` + `SettingsService`(USER_SETTING 이벤트). API 키 검증을 컨트롤러가 아니라 **Service 메서드 안에서** 해 인증 실패도 감사로그에 남게 함([[Decisions/0004-write-api-protection]]). `ApiIntegrationTest`로 401/200/400(fieldErrors) 전부 확인, 실제 서버 기동해 curl로도 재확인 | `backend/.../service/SettingsService.kt` (2026-08-19 [[log]]) |
| BE-5 | FCM 푸시 발송 서비스 | 완료. `FirebaseFcmSender`(Firebase Admin SDK `sendEachForMulticast`) + `PushService`, 무효 토큰(`MessagingErrorCode.UNREGISTERED`) 자동 정제해 `user_settings.fcm_tokens`에서 제거. `PushSendResult(tokenCount, successCount)`를 반환해 감사로그 response_summary에 발송 통계가 그대로 남음(FR-07 요건). `PushServiceTest` 3개 시나리오 통과. **Phase 1엔 등록 토큰이 없는 게 정상**(모바일 앱은 Phase 2) — 실기기 발송은 Phase 2에서 검증 | `backend/.../service/PushService.kt` (2026-08-19 [[log]]) |

2026-10-11 사용자 승인 게임 후속: 60기업/12분야·주간 사건/뉴스/가격·24주 관찰/23회 이동 자동 종료·완주 순위 신규 등록·부드러운 안내 구현. 기존 규칙/원장 보존, 시작 자금 난이도별 유지. 설계와 측정은 docs/product/game-weekly-design.md, 웹4폭 fixture 회귀는 game-week-local-20261011.json을 참조한다. 새 과제/APK0. PR#74 main CI38107661790 success 확인. 이번 변경의 CI/배포 상태는 완료 후 추가 기록한다.

2026-10-11 주간 게임 개편: source b4acd29·PR#75 main6cd1b95 머지. 소스CI38110862713/PR38110864785 전체success(H2/PostgreSQL/복원/웹/모바일). 60기업/12분야/68자산·24개 주간 관찰(23회 이동)·분야 사건/뉴스/가격 연결·분야/보유 기업 필터·완주 순위 기준·종료 위험 회고 적용. 로컬 backend221검사 실패0/제외1, 가격·이전 규칙·등록 거절 검증 통과. Cloudflare36ae74e2 배포 후 운영 웹1366/1024/390/360px에서 서버 시험 스냅샷 기반 가상 API로 필터/주문 초기화/마지막 주 자동 종료/선택적 공개/규칙 펼침·하단 버튼 접근 통과, 넘침/JS 오류/운영 쓰기0. 운영 Render API/실제 Android 설치 검증을 의미하지 않는다. main CI38111750172는 조회 당시 진행 중. Render 최신main 배포 후 새 게임 실제 검증 대기·APK/EAS 보류. 기존 v1/v2 원장 보존·새 과제번호0·WEB-38/Issue62 실제 첫 이용자/스크린리더 확인은 계속 미완료.

2026-10-11 전체 디자인 리뷰 반영 구현: PC 한 줄 헤더/읽기 폭·모바일 하단 이동·홈 금액/발견/자산 압축·등록 분류 기반 투자 연결 지도·기업 목록/상세·뉴스 날짜 시트/Android 달력·게임 도구 더보기/선택→사건→가격→자산 회고·계정/설정/도움말 위계 정리. 사용자 원장/권한/서버 계산 변경0. web build/lint 및 mobile type/lint 성공(기존 웹 푸시 effect 경고1). 등록 근거/서버 비중/ETF 한정·날짜 경계5검사 통과, 최초 node test의 sandbox spawn EPERM은 권한 재실행으로 해결. 가상 API7화면×7폭·다크5화면에서 연결/필터 역전과 정상 적용/취소 초점/첫 자산·기사/하단 메뉴/가로 넘침·JS 오류0 확인. 게임4폭 필터/초기화/완주/선택 공개 회귀 통과. 실제 운영 쓰기0·Android 설치/첫 이용자/TalkBack 미확인·APK/EAS0. 기존 Issue62 유지·새 과제번호0. CI/머지/배포는 아직 대기.

2026-10-11 전체 디자인 리뷰 반영 완료: source ab51931, PR #76, main merge 2f2c0e3. 소스 CI 38114984342와 PR CI 38115006952의 웹·Android·백엔드(H2/PostgreSQL/복원 포함) 모두 성공. Cloudflare c284c3f5 배포 완료. 배포된 https://firewatch-eqp.pages.dev에서 시험 API로 7화면×7폭(1920/1366/1024/900/768/390/360px), 다크 5화면, 연결 지도·뉴스 기간 오류/정상 적용·등록 취소 초점·모바일 첫 자산/기사·하단 이동·가로 넘침 검증 통과. 게임 4폭의 분야/보유 필터·주문 초기화·완주/선택 공개·모달 검증 통과. 실제 Chromium 200% 확대 5화면과 등록 키보드/검증/취소/초점 복귀도 통과. 운영 데이터 쓰기0. 배포 검증 JSON 3개와 로컬 확대 JSON을 web30-support-design에 보관. 기존 푸시 effect lint 경고1 유지. 서버 API/DB 변경0, 별도 Render 설정 없음. Android 코드/CI 성공이며 설치·TalkBack·실제 첫 이용자 확인은 미완료로 WEB-38/Issue62를 유지한다. APK/EAS 보류·새 과제번호0.

2026-10-11 사용자 확인: 앞서 안내한 웹 첫 사용자·실제 게임·Android·운영/스토어 점검 목록에 대해 사용자가 ‘다했음’으로 완료를 알림. 기존 자동화 기록과 별도로 사용자 보고를 기록한다. 기기/설치본 버전·TalkBack·개별 백업 운영 기준/제출 결과는 이번 메시지에 상세 결과가 없어 임의로 확정하지 않는다. 기존 APK/EAS 보류 유지. 현재 GitHub 열린 Issue는 WEB-38 #62와 BE-21 #56. 문서에서 발견된 보유 자산0일 때 ‘기존 개별주식과 다른 기업’ 문구는 수정 후보로 남아 있음. 다른 작업자가 수정한 Next-Tasks/log 내용을 보존하며 이번 확인만 추가, 임의 머지/빌드/과제 종료 없음.

2026-10-11 기업 비교 문구 수정 완료: source ab982a5, 문서 정리 포함 head5b45b3f, PR#77 main574dde2 머지. 소스CI38124078261/PR38124080842 attempt2 모두success. 최초 AccountSessionIntegrationTest GET settings 20초 timeout은 로컬 동일9검사 및 CI 실패 작업1회 재검증에서 통과. 원인 미확정·제한 완화/서버 코드 수정0. 웹 build/lint(기존경고1)·Android type/lint·공통6상태 검증 통과. Cloudflare03cbfc0c 배포 후 실제 웹1366/390px 시험 API로 빈 보유/ETF만 보유 문구·가로 넘침0·운영 쓰기0 확인. 사용자 점검 완료 보고는 최신 관찰/제출 체크리스트에 반영하되 상세 미제시 결과로 상위Issue62/56을 임의 종료하지 않는다. APK/EAS/Render변경0·새과제0.

2026-10-11 시각 집중/색 역할 배포 완료: source dac0988, PR#78 main42843cf 머지. 소스38131088925/PR38131154458 전체CI success(웹·Android·서버/H2/PostgreSQL/복원). Cloudflare2e9abb2a 배포 후 https://firewatch-eqp.pages.dev에서 시험 API로 7화면7폭/다크5·연결 기준·뉴스 기간/등록취소·하단 이동/가로 넘침0, 게임4폭 필터/초기화/완주/선택공개, 로비3폭 개별순위/규칙·삭제확인취소·계정메뉴/테마, 실제Chromium200%5화면/키보드등록·취소·수정초점 복귀 통과. 운영쓰기/JS오류0. 배포 JSON3개 보관. Native type/lint 및 CI는 실제Android설치/사람관찰을 대신하지 않음. 기본라이트·선택다크·근거/위험고지·등록/원장/운영권한 유지. 별도Render설정/DB변경/APK/EAS0. 기존WEB38/Issue62 기록·새과제0.
