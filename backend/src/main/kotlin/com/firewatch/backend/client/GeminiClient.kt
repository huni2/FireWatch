package com.firewatch.backend.client

import org.springframework.beans.factory.annotation.Value
import org.springframework.stereotype.Component
import org.springframework.web.reactive.function.client.WebClient
import org.springframework.web.reactive.function.client.bodyToMono
import java.math.BigDecimal
import java.time.Duration
import com.firewatch.backend.entity.StockRecommendationDetail
import tools.jackson.databind.json.JsonMapper

data class GeminiBriefingResult(
    val marketSummary: String,
    val recommendedStocks: List<String>,
    // 2026-09-01 — 관심 키워드 추천(BE-11). 기본값 필수: 기존 테스트가 named-arg로 이 필드 없이
    // 생성 중이라 기본값이 없으면 전부 깨진다.
    val trendingKeywords: List<String> = emptyList(),
    // 2026-10-06 — 추천종목 이름→티커 변환을 Yahoo 검색(한글 미지원, 중소형주 인덱스 누락)에만 맡기면
    // "현재가 조회 실패"가 잦았다(RecommendedStockPerformanceService). Gemini가 프롬프트에서 함께 준
    // 티커를 이름→심볼 맵으로 들고 있다가 RecommendedStockSnapshotService가 우선 시도하게 한다.
    val recommendedStockSymbols: Map<String, String> = emptyMap(),
    val recommendationDetails: List<StockRecommendationDetail> = emptyList(),
    val modelUsed: String? = null,
    val generatedAt: java.time.Instant = java.time.Instant.now(),
) {
    // fetchTodaysBriefing()이 이 값을 그대로 반환해, AuditLogAspect의 감사로그 응답요약에
    // "GeminiBriefingResult(marketSummary=..., recommendedStocks=[...])" 같은 필드명 래퍼가 그대로
    // 남던 문제(2026-10-05 지적) — marketSummary 본문은 그대로 보존하고(디버깅에 제일 유용한 값이라
    // 잘라내지 않음) 필드명 노이즈만 걷어낸다.
    override fun toString(): String = buildString {
        if (modelUsed != null) append("모델: $modelUsed\n")
        append(marketSummary)
        if (recommendedStocks.isNotEmpty()) append(" · 추천종목: ${recommendedStocks.joinToString(", ")}")
        if (trendingKeywords.isNotEmpty()) append(" · 트렌드키워드: ${trendingKeywords.joinToString(", ")}")
    }
}

/**
 * Design Ref: docs/02-design/features/firewatch.design.md §2.2 — Gemini 호출 (FR-01, FR-02).
 * REST 형식: endpoint `{base}/models/{model}:generateContent`, 인증은 `x-goog-api-key` 헤더.
 * 모델명은 자주 바뀌므로 `firewatch.gemini.model`로 뺐다.
 *
 * **Search Grounding 도구(`tools: [{"google_search": {}}]`)는 안 쓴다** — 2026-08-21 실측 확인 결과 무료 티어에서
 * Gemini 3 계열 전부(3/3.1/3.5/3.6/3.7) grounding 도구 자체의 일일 할당량이 0건이라 항상 429/404였음
 * ([[llm-wiki/Decisions/0011-gemini-no-grounding]]). 대신 이미 다른 소스(Yahoo/수출입은행 시세, RSS 뉴스)로
 * 실제 데이터를 확보해두고, Gemini는 실시간 검색 없이 **그 데이터를 자연어로 요약·해설**하는 역할만 한다 —
 * 이건 grounding과 별개인 일반 `generateContent` 호출이라 무료 티어 할당량이 훨씬 넉넉하다.
 *
 * 실패(예외)·지연(3초+)에 대한 WARNING/FAILURE 판정은 이 클래스가 아니라 [com.firewatch.backend.audit.AuditLogAspect]가
 * 호출 소요시간을 재서 일괄 처리한다 — 이 클라이언트는 그냥 호출하고 실패하면 예외를 던지기만 하면 된다.
 */
@Component
class GeminiClient(
    @Value("\${firewatch.gemini.base-url}") baseUrl: String,
    @Value("\${firewatch.gemini.api-key}") private val apiKey: String,
    @Value("\${firewatch.gemini.model}") model: String,
    private val budget: GeminiCallBudget? = null,
) {
    // 2026-12-03 Gemini 4 세대 출시로 3.5/3.6 계열 전부가 유료 전용으로 전환돼(무료 키 호출 시 항상 400)
    // 기존 Render 환경변수가 그 값들 중 하나로 남아 있어도 현재 무료 등급인 대체 모델을 직접 호출한다.
    private val model = if (model in setOf("gemini-3.5-flash", "gemini-3.6-flash", "gemini-3.5-flash-lite")) "gemini-4-hydrogen" else model
    // Boot 4에서 WebClient.Builder 오토컨피그 빈이 기본 제공되지 않아(webflux 스타터만으로는 부족) 직접 생성한다.
    private val webClient = WebClient.builder().baseUrl(baseUrl).build()

    fun fetchMarketBriefing(
        goldPrice: BigDecimal?,
        silverPrice: BigDecimal?,
        usdKrw: BigDecimal?,
        jpy100Krw: BigDecimal?,
        cnyKrw: BigDecimal?,
        kospi: BigDecimal?,
        kosdaq: BigDecimal?,
        sp500: BigDecimal?,
        nasdaq: BigDecimal?,
        dow: BigDecimal?,
        usBondYield10y: BigDecimal?,
        krBondYield10y: BigDecimal?,
        newsArticles: List<NewsArticleResult>,
    ): GeminiBriefingResult {
        check(apiKey.isNotBlank()) { "GEMINI_API_KEY가 설정되지 않았습니다" }

        val prompt = buildPrompt(
            goldPrice, silverPrice, usdKrw, jpy100Krw, cnyKrw,
            kospi, kosdaq, sp500, nasdaq, dow, usBondYield10y, krBondYield10y,
            newsArticles,
        )
        val requestBody = mapOf(
            "contents" to listOf(mapOf("parts" to listOf(mapOf("text" to prompt)))),
        )

        // 한 작업은 최대 두 번, 실제 HTTP 요청은 DB 예산으로 하루 최대 세 번이다.
        repeat(2) { localAttempt ->
            val attempt = if (budget == null) localAttempt + 1 else budget.reserve()
                ?: throw GeminiCallException(null, true, FALLBACK_MODEL, requestAttempted = false)
            val selectedModel = if (attempt == 1) model else FALLBACK_MODEL
            try {
                val response = webClient.post()
                    .uri("/models/$selectedModel:generateContent")
                    .header("x-goog-api-key", apiKey)
                    .bodyValue(requestBody)
                    .retrieve()
                    .bodyToMono<Map<String, Any?>>()
                    .timeout(Duration.ofSeconds(TIMEOUT_SECONDS))
                    .block() ?: error("Gemini 응답 본문이 비어 있음")
                return parseResponse(response, newsArticles.map { it.link }.toSet()).copy(modelUsed = selectedModel)
            } catch (ex: Exception) {
                val cause = reactor.core.Exceptions.unwrap(ex)
                val webClientEx = cause as? org.springframework.web.reactive.function.client.WebClientResponseException
                val status = webClientEx?.statusCode?.value()
                if (status in setOf(401, 403, 429)) budget?.stop()
                val exhausted = budget?.exhausted() == true
                val transient = status in setOf(408, 500, 502, 503, 504) || cause is java.util.concurrent.TimeoutException ||
                    cause is org.springframework.web.reactive.function.client.WebClientRequestException
                // 400 응답 본문(에러 사유)을 그대로 버리면 원인 추적이 안 돼 (2026-12-10 지적) — 응답 본문을 함께 남긴다.
                // 2026-12-21 — HTTP 에러가 아닌 예외(타임아웃·연결 실패 등)는 status가 null이라 responseBody도
                // null이 되어 원인이 완전히 사라졌다 — cause를 체이닝하고 메시지도 폴백으로 남긴다.
                if (!transient || exhausted || localAttempt == 1) throw GeminiCallException(status, exhausted || status in setOf(401, 403, 429), selectedModel, responseBody = webClientEx?.responseBodyAsString ?: "${cause.javaClass.simpleName}: ${cause.message}", cause = cause)
                Thread.sleep(kotlin.random.Random.nextLong(1000, 2001))
            }
        }
        error("Gemini 호출이 완료되지 않았습니다")
    }

    companion object {
        private const val TIMEOUT_SECONDS = 35L
        private const val FALLBACK_MODEL = "gemini-4-hydrogen"
        private val STOCK_LINE_REGEX = Regex("""^추천\s*종목\s*[:：]\s*(.+)$""", RegexOption.MULTILINE)
        private val KEYWORD_LINE_REGEX = Regex("""^핵심\s*키워드\s*[:：]\s*(.+)$""", RegexOption.MULTILINE)
        private val DETAIL_LINE_REGEX = Regex("""^종목근거\s*[:：]\s*(\[.*\])\s*$""", RegexOption.MULTILINE)
        // "삼성전자(005930.KS)"에서 이름·티커를 분리. 괄호가 없으면(모델이 티커를 못 줬으면) 전체를
        // 이름으로 보고 심볼은 비워둔다 — 기존 "추천종목: 삼성전자" 형식과도 호환.
        private val STOCK_ENTRY_REGEX = Regex("""^(.+?)\((.+?)\)$""")

        internal fun buildPrompt(
            goldPrice: BigDecimal?,
            silverPrice: BigDecimal?,
            usdKrw: BigDecimal?,
            jpy100Krw: BigDecimal?,
            cnyKrw: BigDecimal?,
            kospi: BigDecimal?,
            kosdaq: BigDecimal?,
            sp500: BigDecimal?,
            nasdaq: BigDecimal?,
            dow: BigDecimal?,
            usBondYield10y: BigDecimal?,
            krBondYield10y: BigDecimal?,
            newsArticles: List<NewsArticleResult>,
        ): String {
            val newsSection = if (newsArticles.isEmpty()) {
                "(오늘은 참고할 뉴스 데이터가 없습니다)"
            } else {
                newsArticles.joinToString("\n") { "- ${it.title}: ${it.description} (원문: ${it.link})" }
            }
            return """
                당신은 한국 개인 투자자를 위한 아침 증시 브리핑 작성자입니다. 아래 오늘의 데이터를 참고해
                자연스러운 문장으로 브리핑을 작성해주세요. 실시간 검색은 하지 말고 주어진 데이터만 근거로 삼으세요.
                본문은 일반 텍스트 문단으로 작성하세요. 마크다운 제목(#), 강조(**), 구분선(---), 코드 블록은 쓰지 마세요.

                [오늘의 시세]
                - 금(XAU) 가격: ${goldPrice ?: "정보 없음"} USD/oz
                - 은(XAG) 가격: ${silverPrice ?: "정보 없음"} USD/oz
                - 원/달러: ${usdKrw ?: "정보 없음"}
                - 원/엔(100엔): ${jpy100Krw ?: "정보 없음"}
                - 원/위안: ${cnyKrw ?: "정보 없음"}

                [오늘의 지수·채권]
                - 코스피: ${kospi ?: "정보 없음"}
                - 코스닥: ${kosdaq ?: "정보 없음"}
                - S&P500: ${sp500 ?: "정보 없음"}
                - 나스닥종합: ${nasdaq ?: "정보 없음"}
                - 다우존스: ${dow ?: "정보 없음"}
                - 미국채 10년물 수익률: ${usBondYield10y ?: "정보 없음"}%
                - 한국국채 10년물 수익률: ${krBondYield10y ?: "정보 없음"}%

                [오늘의 관련 뉴스]
                $newsSection

                요청:
                1. 위 시세 데이터를 참고해 오늘 국내외 증시에 참고할 만한 코멘트를 3분 안에 읽을 분량으로 정리해줘.
                2. 위 뉴스와 시세 흐름을 참고해 관심 가질 만한 테마주나 섹터를 2~3개 추천하고 간단한 이유를 붙여줘
                   — 실시간 시세 조회 없이 일반적인 상관관계 수준의 참고용 추천이라는 점을 자연스럽게 녹여줘.
                3. 본문 뒤에는 아래 두 형식을 각각 정확히 지켜서 한 줄씩 추가해줘(다른 설명 없이) —
                   첫 줄은 위에서 언급한 구체적인 종목명 뒤에 괄호로 정확한 티커를 붙여 쉼표로 구분해줘
                   (국내는 코스피 .KS·코스닥 .KQ 접미사를 붙인 종목코드, 해외는 영문 티커 그대로).
                   실제로 거래소에 상장돼 매매 가능한 종목만 추천하고, 티커를 확신할 수 없으면 그 종목은
                   추천에서 빼줘. 둘째 줄은 위 뉴스에서 오늘 자주 등장한 핵심 키워드나 이슈 3~5개를
                   쉼표로 구분:
                   추천종목: 삼성전자(005930.KS), SK하이닉스(000660.KS)
                   핵심키워드: 반도체, 금리인하, 환율
                4. 각 추천 종목에 대해 제공된 자료로 설명 가능한 이유와 별도로 확인할 위험을 작성하고,
                   마지막에 '종목근거: ' 뒤에 JSON 배열을 한 줄로 추가해줘. stockName은 추천종목 이름과 정확히 같아야 해.
                   reason은 주어진 뉴스/시장 흐름에 대한 해석, risk는 확인해야 할 위험이다. 수익률/목표가를 지어내지 마.
                   sourceNewsLinks는 위에서 제공된 뉴스 원문 URL만 사용하고 직접 근거 뉴스가 없으면 빈 배열로 둬.
                   예: 종목근거: [{"stockName":"삼성전자","reason":"제공된 반도체 수요 뉴스에 대한 관찰 후보","risk":"수요 전망이 실적에 반영되는지 확인","sourceNewsLinks":[]}]
            """.trimIndent()
        }

        @Suppress("UNCHECKED_CAST")
        internal fun parseResponse(response: Map<String, Any?>, allowedNewsLinks: Set<String> = emptySet()): GeminiBriefingResult {
            val candidates = response["candidates"] as? List<Map<String, Any?>>
                ?: error("Gemini 응답에 candidates 없음: $response")
            val firstCandidate = candidates.firstOrNull() ?: error("Gemini candidates가 비어 있음")
            val content = firstCandidate["content"] as? Map<String, Any?>
                ?: error("Gemini 응답 형식 이상: content 없음")
            val parts = content["parts"] as? List<Map<String, Any?>>
                ?: error("Gemini 응답 형식 이상: parts 없음")
            val text = parts.joinToString("\n") { it["text"]?.toString().orEmpty() }.trim()
            check(text.isNotEmpty()) { "Gemini 응답 텍스트가 비어 있음" }

            // 프롬프트가 마지막 두 줄에 "추천종목: A, B"·"핵심키워드: A, B" 형식을 요청 — 각각 뽑아
            // 구조화하고 본문에서는 뺀다. 형식을 안 지키면(정규식 매칭 실패) 그냥 빈 리스트로 떨어진다 —
            // 크래시 없이 열화되는 기존 추천종목과 동일한 방식.
            val stockLine = STOCK_LINE_REGEX.find(text)
            val stockEntries = stockLine?.groupValues?.get(1)
                ?.split(",", "、")
                ?.map { it.trim() }
                ?.filter { it.isNotEmpty() }
                ?: emptyList()
            val recommendedStocks = stockEntries.map { entry -> STOCK_ENTRY_REGEX.find(entry)?.groupValues?.get(1)?.trim() ?: entry }
            val recommendedStockSymbols = stockEntries.mapNotNull { entry ->
                val match = STOCK_ENTRY_REGEX.find(entry) ?: return@mapNotNull null
                val name = match.groupValues[1].trim()
                val symbol = match.groupValues[2].trim()
                if (name.isEmpty() || symbol.isEmpty()) null else name to symbol
            }.toMap()
            val keywordLine = KEYWORD_LINE_REGEX.find(text)
            val trendingKeywords = keywordLine?.groupValues?.get(1)
                ?.split(",", "、")
                ?.map { it.trim() }
                ?.filter { it.isNotEmpty() }
                ?: emptyList()
            var marketSummary = text
            val detailLine = DETAIL_LINE_REGEX.find(text)
            val details = runCatching {
                val json = detailLine?.groupValues?.get(1)?.takeIf { it.length <= 16000 } ?: return@runCatching emptyList()
                JsonMapper.builder().build().readValue(json, Array<StockRecommendationDetail>::class.java).toList()
                    .filter { it.stockName in recommendedStocks && it.reason.isNotBlank() && it.risk.isNotBlank() }
                    .distinctBy { it.stockName }.take(10).map { it.copy(reason = it.reason.take(1000), risk = it.risk.take(500), sourceNewsLinks = it.sourceNewsLinks.filter { link -> link in allowedNewsLinks }.distinct().take(5)) }
            }.getOrDefault(emptyList())
            if (detailLine != null) marketSummary = marketSummary.replace(detailLine.value, "")
            if (stockLine != null) marketSummary = marketSummary.replace(stockLine.value, "")
            if (keywordLine != null) marketSummary = marketSummary.replace(keywordLine.value, "")
            marketSummary = marketSummary.trim()

            return GeminiBriefingResult(
                marketSummary = marketSummary,
                recommendedStocks = recommendedStocks,
                trendingKeywords = trendingKeywords,
                recommendedStockSymbols = recommendedStockSymbols,
                recommendationDetails = details,
            )
        }
    }
}
