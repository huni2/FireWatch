import { useState } from 'react'
import { App, Button, Card, Skeleton, Space, Tag } from 'antd'
import { ArrowDownOutlined, ArrowUpOutlined, RightOutlined } from '@ant-design/icons'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { searchStocks, type Briefing } from '../../../lib/api'
import { renderMarkdownLite } from '../../../lib/markdownLite'
import { qualifiedRecommendations } from '../../../../../shared/discovery'
import { CompanyAvatar } from '../../../components/CompanyAvatar'
import { FirewatchIcon } from '../../../components/FirewatchIcon'
import { TREND_DOWN_COLOR, TREND_UP_COLOR } from '../../../lib/theme'

interface BriefingSummaryCardProps {
  briefing: Briefing | null
  loading: boolean
  // 지표 칩의 상승/하락 화살표를 그리기 위한 직전 값 조회용 — DashboardPage가 이미 빈 상태 문구에
  // 쓰려고 조회해둔 7일 이력을 그대로 재사용한다(별도 fetch 없음).
  history?: Briefing[] | null
}

const RAIL_METRICS = [
  { key: 'kospi', label: '코스피', precision: 2 },
  { key: 'nasdaq', label: '나스닥', precision: 2 },
  { key: 'usdKrw', label: '달러/원', precision: 2 },
  { key: 'goldPrice', label: '금 · USD/oz', precision: 2 },
  { key: 'usBondYield10y', label: '미국채 10년물 · %', precision: 3 },
] as const satisfies readonly { key: keyof Briefing; label: string; precision: number }[]

function MetricChip({ label, value, previousValue, precision }: { label: string; value: number | null; previousValue: number | null | undefined; precision: number }) {
  const diff = value != null && previousValue != null ? value - previousValue : null
  const trend: 'up' | 'down' | null = diff == null || diff === 0 ? null : diff > 0 ? 'up' : 'down'
  const color = trend === 'up' ? TREND_UP_COLOR : trend === 'down' ? TREND_DOWN_COLOR : undefined
  return (
    <div style={{ flexShrink: 0, minWidth: 100, background: 'var(--ant-color-fill-tertiary)', borderRadius: 12, padding: '10px 13px' }}>
      <div style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--ant-color-text-tertiary)', marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 14.5, fontWeight: 800, color, display: 'flex', alignItems: 'center', gap: 3, fontVariantNumeric: 'tabular-nums' }}>
        {trend === 'up' && <ArrowUpOutlined style={{ fontSize: 10 }} />}
        {trend === 'down' && <ArrowDownOutlined style={{ fontSize: 10 }} />}
        {value == null ? '—' : new Intl.NumberFormat('ko-KR', { minimumFractionDigits: precision, maximumFractionDigits: precision }).format(value)}
      </div>
    </div>
  )
}

// Design Ref: §5.4 Dashboard 체크리스트 — 증시 요약 + 추천 종목 + FALLBACK 배지 + 로딩 스켈레톤
export function BriefingSummaryCard({ briefing, loading, history }: BriefingSummaryCardProps) {
  const [expanded, setExpanded] = useState(false)
  const navigate = useNavigate()
  const { message } = App.useApp()

  // 추천종목 태그가 그냥 텍스트라 눌러도 아무 일이 없다는 지적(2026-10-04 리뷰) — 이름으로 티커를
  // 찾아 종목 화면에서 바로 관심종목에 추가되게 한다. 기존 검색(StockSearchInput)과 동일한 API 재사용.
  const handleStockClick = async (stockName: string) => {
    try {
      const results = await searchStocks(stockName)
      if (results.length === 0) {
        message.warning(`"${stockName}" 종목을 찾지 못했습니다.`)
        return
      }
      navigate(`/stocks?add=${encodeURIComponent(results[0].symbol)}`)
    } catch {
      message.error('종목 검색에 실패했습니다.')
    }
  }

  if (loading) {
    return (
      <Card variant="borderless" style={{ background: 'transparent' }} title="오늘의 증시 요약">
        <Skeleton active paragraph={{ rows: 3 }} />
      </Card>
    )
  }

  if (!briefing) {
    return null
  }

  const paragraphs = briefing.marketSummary.split(/\n+/).map(line => line.trim()).filter(Boolean)
  const excerpts = paragraphs.filter(line => !/^(안녕|오늘도|\[|#|[-=*]{3})/.test(line))
  const [headline, subline] = (excerpts.length ? excerpts : paragraphs)

  // 과거 기록 중 "오늘보다 이전 날짜 + 해당 지표가 null 아님"인 가장 최근 기록을 비교값으로 — IndicesPage와 동일 규칙.
  const previousOf = (key: keyof Briefing) => (history ?? []).find(b => b.briefingDate < briefing.briefingDate && b[key] != null)?.[key] as number | null | undefined
  const railMetrics = RAIL_METRICS.filter(m => briefing[m.key] != null)

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <Card
        // 신문 1면형 재설계(2026-10-05) — 박스 카드가 아니라 지면 맨 위 메인 기사처럼: 테두리·배경
        // 없이 큰 제목 + 굵은 가로줄(마스트헤드 룰)만으로 구분한다.
        variant="borderless"
        style={{ background: 'transparent' }}
        styles={{
          header: { borderBottomWidth: 2 },
          title: { fontSize: 24, fontWeight: 800, letterSpacing: -0.4, whiteSpace: 'normal' },
        }}
        title={<div className="briefing-title"><strong>증시 요약</strong><small>자료 기준 {briefing.briefingDate}</small></div>}
        extra={
          briefing.dataSourceStatus === 'FALLBACK' ? (
            <Tag color="processing">대체 데이터(FALLBACK)</Tag>
          ) : null
        }
      >
        {!expanded && headline && (
          <div className="briefing-headline">
            <div className="briefing-headline-main">{renderMarkdownLite(headline)}</div>
            {subline && <div className="briefing-headline-sub">{renderMarkdownLite(subline)}</div>}
          </div>
        )}
        {expanded && <div className="briefing-full-text">{renderMarkdownLite(briefing.marketSummary)}</div>}

        {railMetrics.length > 0 && (
          <div className="briefing-metric-rail">
            {railMetrics.map(m => (
              <MetricChip key={m.key} label={m.label} value={briefing[m.key] as number | null} previousValue={previousOf(m.key)} precision={m.precision} />
            ))}
          </div>
        )}

        <Button type="text" size="small" icon={<RightOutlined rotate={expanded ? 90 : 0} style={{ fontSize: 10 }} />} iconPosition="end" aria-expanded={expanded} onClick={() => setExpanded(v => !v)} style={{ paddingInline: 0, marginBottom: 8 }}>
          {expanded ? '접기' : '전체 분석 읽기'}
        </Button>

        {qualifiedRecommendations(briefing).length > 0 && (
          <Space wrap size={8}>
            {qualifiedRecommendations(briefing).map(({ stockName: stock }) => (
              <button type="button" key={stock} className="briefing-pick-chip" onClick={() => handleStockClick(stock)}>
                <CompanyAvatar name={stock} size={26} />
                <span>{stock}</span>
                <FirewatchIcon name="selected" size={12} />
              </button>
            ))}
          </Space>
        )}
      </Card>
    </motion.div>
  )
}
