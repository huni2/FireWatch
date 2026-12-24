# 코드베이스 구조 설명 (비개발자용)

2026-12-24 작성. 코드를 잘 모르는 상태에서 "어디에 뭐가 있는지" 감을 잡기 위한 문서. 상세 규칙·결정은 [[../Decisions/0001-tech-stack-baseline]] 등 ADR을, 지금 뭘 만드는지는 [[../Context]]를 본다.

## 전체 그림

독립된 서비스 3개 + 공용 코드 묶음 1개로 나뉜다.

| 폴더 | 역할 |
|---|---|
| `backend/` | 서버(두뇌) — 시세·뉴스를 긁어오고, AI로 브리핑 글을 만들고, DB에 저장하고, 푸시 알림을 보낸다. Kotlin |
| `web/` | 브라우저에서 보는 웹사이트 화면. React |
| `mobile/` | 안드로이드 앱 화면. React Native |
| `shared/` | web·mobile이 똑같이 써야 하는 규칙(색상, 게임 규칙, 종목 이름 매핑 등) |

web과 mobile은 화면만 다르고, 실제 데이터와 계산은 전부 backend가 한다. 둘 다 backend에 "오늘 브리핑 줘", "내 포트폴리오 줘" 하고 물어보기만 한다.

## backend — 서버 (가장 핵심)

시작점: `BackendApplication.kt`.

- `client/` — 바깥 세상과 통신하는 코드
  - `GeminiClient.kt` — Gemini AI에 브리핑 글 생성을 요청
  - `FinancialApiClient.kt`·`StockApiClient.kt` — 주가·환율·금리 시세를 가져옴
  - `FcmSender.kt`·`ExpoPushSender.kt`·`WebPushSender.kt` — 휴대폰/브라우저에 알림 발송
- `service/` — 실제 업무 로직. **이 앱이 "무슨 일을 하는지"가 다 여기 있다**
  - `MarketCollectionService.kt` — 주기적으로 시세·뉴스를 자동 수집
  - `GeminiBriefingService.kt` — 수집한 자료로 AI 브리핑 글을 완성
  - `PortfolioService.kt` — 입력한 투자 정보로 포트폴리오 계산
  - `PushService.kt` — 브리핑 완성 시 누구에게 알림을 보낼지 결정
  - `GameService.kt`/`GameSimulation.kt` — 가상투자 게임 로직
- `web/` (웹사이트가 아니라 **API 창구** — 이름만 헷갈림) — web/mobile 화면이 "데이터 줘" 하고 요청을 보내는 문. 예: `BriefingController.kt`, `PortfolioController.kt` — 요청을 받아 `service/`에 일을 시킴
- `entity/`·`repository/` — DB 테이블 모양 정의와 저장/조회

흐름 요약: 스케줄러가 주기적으로 시세·뉴스를 모음(`service`) → AI에게 글을 쓰게 시킴(`client`) → DB 저장(`entity`/`repository`) → 화면이 물어보면 꺼내줌(`web` 컨트롤러) → 알림 발송(`client`).

## web — 웹사이트 화면

시작점: `main.tsx` → `App.tsx`.

- `lib/api.ts` — backend에 요청을 보내는 공통 코드(다른 화면들이 전부 이걸 씀)
- `features/dashboard/DashboardPage.tsx` — 홈 화면(오늘의 브리핑 요약 카드)
- `features/portfolio/PortfolioPage.tsx` — 내 포트폴리오 화면

`features/` 아래는 화면 단위 폴더(indices=지표, news=뉴스, game=가상투자게임, settings=설정 등) — 폴더 이름이 곧 화면 이름이다.

## mobile — 안드로이드 앱 화면

시작점: `app/_layout.tsx`(전체 틀) → `app/index.tsx`(첫 화면).

- `lib/api.ts` — backend 요청 공통 코드
- `features/home/HomeScreen.tsx` — 앱 실행 시 첫 화면
- `features/briefing/BriefingScreen.tsx` — 오늘의 브리핑 화면
- `features/portfolio/PortfolioScreen.tsx` — 포트폴리오 화면

구조는 web과 거의 동일하게 `features/화면이름/` 패턴이다.

## shared — 공용 코드

- `design-tokens.json`·`firewatch-brand.ts` — 색상·브랜드(web/mobile이 같은 색을 쓰게)
- `market-history.ts`·`discovery.ts` — 계산 로직(두 번 안 짜려고 공유)
- `krx-companies.json`·`stock-names.json` — 종목 이름↔코드 매핑 데이터

## 뭔가 고치고 싶을 때

- 데이터/계산 문제 → `backend/service/`
- 웹 화면 → `web/src/features/`
- 앱 화면 → `mobile/src/features/`
- 색이나 공통 규칙 → `shared/`
