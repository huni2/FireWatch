import { LoadingState } from '@/components/LoadingState'
import { ScreenIntro } from '@/components/ScreenIntro'
import { InvestmentNotice } from '@/components/InvestmentNotice'
// 홈 탭 콘텐츠 — 오늘의 브리핑 요약 표시만 담당. 브리핑 조회·바텀시트·알림 처리는
// HomeScreen(상단 세그먼트 탭의 상위)이 관리한다(2026-10-04, APP-8 — 탭 전환에도 데이터 유지 위해 분리).
import { useEffect, useState } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { useTheme } from '@/lib/theme'

import { fetchBriefingHistory, type Briefing } from '@/lib/api'
import { briefingText } from '../../../../shared/briefing-text'
import { marketHistoryWindow, marketPoints } from '../../../../shared/market-history'

import { MetricSparkline } from './components/MetricSparkline'
import { RecommendedStockList } from './components/RecommendedStockChip'
import { qualifiedRecommendations } from '../../../../shared/discovery'

function minutesAgoLabel(isoString: string): string {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(isoString).getTime()) / 60000))
  if (minutes < 1) return '방금 전'
  if (minutes < 60) return `${minutes}분 전`
  return `${Math.floor(minutes / 60)}시간 전`
}

// web/src/features/dashboard/components/BriefingSummaryCard.tsx와 같은 지표.
// 2026-12-22 — 사용자 요청으로 모바일 브리핑을 "글보다 그림 위주"로 바꾸면서, 숫자만 보이던
// 칩에 전일 대비 추세 화살표·스파크라인을 추가했다(MetricChip 참고). 이전엔 웹 MetricCard와
// 같은 원칙으로 트렌드 표시를 의도적으로 뺐었는데, 이번 요청으로 그 결정을 뒤집었다.
const RAIL_METRICS = [
  { key: 'kospi', label: '코스피', precision: 2 },
  { key: 'nasdaq', label: '나스닥', precision: 2 },
  { key: 'usdKrw', label: '달러/원', precision: 2 },
  { key: 'goldPrice', label: '금 · USD/oz', precision: 2 },
  { key: 'usBondYield10y', label: '미국채 10년물 · %', precision: 3 },
] as const satisfies readonly { key: keyof Briefing; label: string; precision: number }[]

// 전일 대비 값 하나로는 상승/하락을 못 가리므로, 최근 7일 기록(history)이 있어야 화살표·색·스파크라인이 붙는다 —
// 기록이 모자라면(신규 지표·수집 공백) 숫자만 조용히 보여준다.
function MetricChip({ label, value, precision, history }: { label: string; value: number | null; precision: number; history: number[] }) {
  const { colors } = useTheme()
  const previous = history.length >= 2 ? history[history.length - 2] : null
  const direction = value != null && previous != null ? (value > previous ? 'up' : value < previous ? 'down' : 'flat') : null
  const trendColor = direction === 'up' ? colors.danger : direction === 'down' ? colors.negative : colors.muted
  return (
    <View style={{ minWidth: 104, backgroundColor: colors.canvas, borderRadius: 12, padding: 10, gap: 4 }}>
      <Text style={{ fontSize: 10.5, fontWeight: '700', color: colors.muted }}>{label}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
        <Text style={{ fontSize: 14.5, fontWeight: '800', color: colors.text, fontVariant: ['tabular-nums'] }}>
          {value == null ? '—' : new Intl.NumberFormat('ko-KR', { minimumFractionDigits: precision, maximumFractionDigits: precision }).format(value)}
        </Text>
        {direction && direction !== 'flat' && <Text style={{ fontSize: 12, fontWeight: '800', color: trendColor }}>{direction === 'up' ? '▲' : '▼'}</Text>}
      </View>
      {history.length >= 2 && <MetricSparkline values={history} color={trendColor} />}
    </View>
  )
}

interface BriefingScreenProps {
  briefing: Briefing | null
  cachedAt: string | null
  loading: boolean
  onOpenSheet: () => void
  error?: string | null
  onReload?: () => void
}

export function BriefingScreen({ briefing, cachedAt, loading, onOpenSheet, error, onReload }: BriefingScreenProps) {
  // 스파크라인용 최근 7일 지표 기록 — 브리핑 본문과 별개로 가볍게 받아온다(실패해도 숫자만 보이면 되니 조용히 무시).
  const [historyWindow] = useState(() => marketHistoryWindow(7))
  const [history, setHistory] = useState<Briefing[]>([])
  useEffect(() => {
    let active = true
    fetchBriefingHistory(historyWindow.from, historyWindow.to).then(rows => { if (active) setHistory(rows) }).catch(() => {})
    return () => { active = false }
  }, [briefing?.briefingDate, historyWindow.from, historyWindow.to])
  if (loading && !briefing) return <LoadingState message="오늘의 브리핑을 준비하고 있어요" />
  return (
    <ScrollView className="flex-1 bg-canvas" contentContainerClassName="gap-5 p-5 pb-10">
      <ScreenIntro eyebrow="DAILY MARKET BRIEF" title="오늘의 브리핑" description="시장 흐름을 읽고 내 보유 자산과 함께 살펴보세요." />
      <InvestmentNotice />
      {error && <View className="gap-2 rounded-xl bg-canvas p-4"><Text className="text-ink">{error}</Text><Pressable onPress={onReload}><Text className="text-primary">다시 시도</Text></Pressable></View>}

      {!loading && !briefing && !error && (
        <Text className="mt-10 text-center text-base text-muted">
          오늘자 브리핑이 아직 생성되지 않았습니다
        </Text>
      )}

      {briefing && (
        <>
          {cachedAt && (
            <View className="self-start rounded-full bg-canvas px-3 py-1">
              <Text className="text-xs text-muted">
                {`🔌 마지막 갱신 ${minutesAgoLabel(cachedAt)}`}
              </Text>
            </View>
          )}
          <Pressable accessibilityRole="button" accessibilityLabel="브리핑 상세 열기" onPress={onOpenSheet} className="gap-3 rounded-2xl border border-line bg-surface p-5">
            <Text className="text-base font-bold text-ink">
              {`증시 요약 · 자료 기준 ${briefing.briefingDate}`}
            </Text>
            {(() => {
              const lines = briefingText(briefing.marketSummary).split(/\n+/).map(line => line.trim()).filter(Boolean)
              const excerpts = lines.filter(line => !/^(안녕|오늘도)/.test(line))
              const [headline, subline] = excerpts.length ? excerpts : lines
              return headline ? (
                <View className="gap-1">
                  <Text className="text-sm font-bold text-ink" numberOfLines={2}>{headline}</Text>
                  {subline && <Text className="text-sm text-muted" numberOfLines={2}>{subline}</Text>}
                </View>
              ) : null
            })()}
            {RAIL_METRICS.some(m => briefing[m.key] != null) && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {RAIL_METRICS.filter(m => briefing[m.key] != null).map(m => (
                    <MetricChip key={m.key} label={m.label} value={briefing[m.key] as number | null} precision={m.precision}
                      history={marketPoints(history, m.key as Parameters<typeof marketPoints>[1], historyWindow.from, historyWindow.to).map(point => point.value)} />
                  ))}
                </View>
              </ScrollView>
            )}
            <Text className="text-sm font-semibold text-primary">전체 브리핑 읽기 →</Text>
          </Pressable>
          {qualifiedRecommendations(briefing).length > 0 && (
            <RecommendedStockList stocks={qualifiedRecommendations(briefing).map(pick => pick.stockName)} />
          )}
          {!qualifiedRecommendations(briefing).length && <View className="rounded-2xl border border-line bg-surface p-5"><Text className="text-muted">선정 이유·위험·근거 기사를 갖춘 AI 후보가 아직 없습니다.</Text></View>}
        </>
      )}
    </ScrollView>
  )
}
