import { AppSheet, AppSheetScrollView } from '@/components/AppSheet'
import { ChoiceTabs } from '@/components/ChoiceTabs'
import { ActionButton } from '@/components/ActionButton'
import { CompanyAvatar } from '@/components/CompanyAvatar'
import { FirewatchIcon } from '@/components/FirewatchIcon'
import { useTheme } from '@/lib/theme'
import { useSettings } from '../settings/hooks/useSettings'
import { useRef, useState } from 'react'
import { Linking, Pressable, ScrollView, Switch, Text, View } from 'react-native'
import { StockSearchInput } from '../stocks/components/StockSearchInput'
import { CatalogExplorer } from './CatalogExplorer'
import { useStockNames } from '../stocks/hooks/useStockNames'
import Toast from 'react-native-toast-message'
import { fetchSettings, updateSettings } from '@/lib/api'
import { catalogVerifiedAt, companyDefaultVerifiedAt, companyNews, companySector, findCompany, isRecommended, portfolioContext, qualifiedRecommendations, recommendationFor, searchCompanies, sectors, type Company, type DiscoveryBriefing } from '../../../../shared/discovery'
import type { Portfolio } from '../../../../shared/investing'

interface Props { shortTerm?: boolean; briefing?: DiscoveryBriefing | null; portfolio?: Portfolio | null; loading?: boolean; onOpenStock?: (symbol: string) => void; onOpenNews?: (query: string) => void; onOpenPortfolio?: () => void; onSearchStock?: (name: string) => void }
export function CompanyDiscovery({ briefing, portfolio, loading = false, onOpenStock, onOpenNews, onOpenPortfolio, onSearchStock, shortTerm = false }: Props) {
  const { colors } = useTheme()
  const { settings, accept } = useSettings(true)
  const { rememberName } = useStockNames()
  const [view, setView] = useState('picks')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [draftRegion, setDraftRegion] = useState('all')
  const [draftRecommended, setDraftRecommended] = useState(false)

  const [sectorId, setSectorId] = useState('all')
  const [region, setRegion] = useState('all')
  const [query, setQuery] = useState('')
  const [onlyRecommended, setOnlyRecommended] = useState(false)
  const [selected, setSelected] = useState<Company | null>(null)
  const [saving, setSaving] = useState(false)
  const watchLock = useRef(false)
  const [watchFeedback, setWatchFeedback] = useState<{ symbol: string; message: string; failed: boolean } | null>(null)
  const picks = qualifiedRecommendations(briefing)
  const visible = searchCompanies(query, sectorId, region, onlyRecommended, briefing)
  const sector = sectors.find(item => item.id === sectorId)
  const detail = selected && recommendationFor(selected, briefing)
  const news = selected ? companyNews(selected, briefing) : []
  const openLink = (url: string) => { void Linking.openURL(url).catch(() => Toast.show({ type: 'error', text1: '링크를 열지 못했습니다.' })) }
  const watch = async (company: Company) => {
    if (watchLock.current) return
    watchLock.current = true
    setSaving(true)
    setWatchFeedback(null)
    try {
      const current = await fetchSettings()
      const removing = current.watchedStocks.includes(company.symbol)
      if (!removing) {
        if (current.watchedStocks.length >= 20) throw new Error('관심 종목은 최대 20개입니다.')

      }
      const saved = await updateSettings({ watchedStocks: removing ? current.watchedStocks.filter(s => s !== company.symbol) : [...current.watchedStocks, company.symbol] })
      accept(saved)
      Toast.show({ type: 'success', text1: removing ? '관심 기업에서 해제했어요.' : '관심 기업에 담았어요.' })
      setWatchFeedback({ symbol: company.symbol, message: removing ? '관심 기업에서 해제했어요.' : '관심 기업에 담았어요.', failed: false })
    } catch (error) { const message = error instanceof Error ? error.message : '다시 시도해주세요.'; setWatchFeedback({ symbol: company.symbol, message, failed: true }); Toast.show({ type: 'error', text1: '관심 종목 저장 실패', text2: message }) }
    finally { watchLock.current = false; setSaving(false) }
  }
  return <View className="gap-5">
    <StockSearchInput preserveQueryOnSelect onQueryChange={setQuery} onSelect={(symbol, name) => { rememberName(symbol, name); onOpenStock?.(symbol) }} />
    <ChoiceTabs label="기업 탐색 보기" value={view} onChange={setView} options={[{ value: 'picks', label: '후보' }, { value: 'companies', label: '분야' }, ...(!shortTerm ? [{ value: 'etfs', label: 'ETF' }] : [])]} />
    {view === 'etfs' && <CatalogExplorer query={query} onOpenStock={onOpenStock} />}
    {view === 'picks' && <>
    <Text className="text-lg font-bold text-ink">근거가 확인된 후보</Text>
    {loading && !picks.length ? <Text className="text-muted">브리핑 추천 자료를 불러오는 중이에요. 분야와 기업은 먼저 탐색할 수 있어요.</Text> : picks.length ? picks.map(pick => {
      const company = findCompany(pick.stockName)
      const displayName = company?.name ?? pick.stockName
      return (
        <View key={pick.stockName} className="gap-3 border-b border-line py-4">
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <CompanyAvatar name={displayName} size={36} />
            <View style={{ flex: 1 }}>
              <Text className="text-lg font-bold text-ink">{displayName}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <FirewatchIcon name="selected" size={11} color={colors.primary} />
                <Text style={{ color: colors.primary, fontSize: 11, fontWeight: '700' }}>오늘 AI 주목</Text>
              </View>
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <FirewatchIcon name="briefing" size={15} color={colors.primary} />
            <Text className="flex-1 text-ink">{pick.reason}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 8, backgroundColor: colors.riskSoft, borderRadius: 10, padding: 12 }}>
            <FirewatchIcon name="warning" size={15} color={colors.risk} />
            <Text style={{ flex: 1, color: colors.text, fontSize: 13 }}>{pick.risk}</Text>
          </View>
          <Pressable accessibilityRole="button" onPress={() => company ? (onOpenStock ? onOpenStock(company.symbol) : setSelected(company)) : onSearchStock?.(pick.stockName)} className="min-h-12 justify-center rounded-xl bg-canvas p-3"><Text className="text-primary">{company ? '기업과 근거 살펴보기' : '종목명으로 확인'}</Text></Pressable>
        </View>
      )
    }) : <View className="rounded-xl border border-line bg-surface p-4"><Text className="text-ink">종목별 근거가 확인된 추천을 기다리고 있어요.</Text><Text className="mt-2 text-muted">기업 탐색은 계속할 수 있어요. 근거가 없는 과거 추천은 이 목록에 포함하지 않습니다.</Text></View>}
    </>}
    {view === 'companies' && <>
    <Text className="text-lg font-bold text-ink">어떤 분야가 궁금하세요?</Text>
    <ScrollView horizontal showsHorizontalScrollIndicator={false}><View className="flex-row gap-2"><Pressable accessibilityRole="button" accessibilityState={{ selected: sectorId === 'all' }} onPress={() => setSectorId('all')} className={`min-h-12 justify-center rounded-xl px-3 ${sectorId === 'all' ? 'bg-selection' : 'bg-surface'}`}><Text className="text-ink">전체 분야</Text></Pressable>{sectors.map(item => <Pressable key={item.id} accessibilityRole="button" accessibilityState={{ selected: sectorId === item.id }} onPress={() => setSectorId(sectorId === item.id ? 'all' : item.id)} className={`min-h-12 justify-center rounded-xl px-3 ${sectorId === item.id ? 'bg-selection' : 'bg-surface'}`}><Text className="text-ink">{item.name}</Text></Pressable>)}</View></ScrollView>
    <Text className="text-lg font-bold text-ink">{sector?.name ?? '분야별 기업'} · {visible.length}개</Text>

    <View className="flex-row flex-wrap items-center justify-between gap-2"><Text className="text-sm text-muted">{region === 'all' ? '모든 국가' : region === 'KR' ? '한국' : '미국'}{onlyRecommended ? ' · 추천 근거 있음' : ''}</Text><ActionButton label={`필터${(region !== 'all' ? 1 : 0) + Number(onlyRecommended) ? ` · ${(region !== 'all' ? 1 : 0) + Number(onlyRecommended)}` : ''}`} onPress={() => { setDraftRegion(region); setDraftRecommended(onlyRecommended); setFiltersOpen(true) }} /></View>
    {sector && <View className="gap-2 border-b border-line py-4"><Text className="font-bold text-ink">이 분야를 볼 때 확인할 것</Text>{sector.checks.map(check => <Text className="text-muted" key={check}>• {check}</Text>)}<Pressable accessibilityRole="button" onPress={() => onOpenNews?.(sector.keywords[0])} className="min-h-12 justify-center"><Text className="text-primary">이 분야 뉴스 보기 →</Text></Pressable></View>}
    {visible.map(company => <Pressable key={company.symbol} accessibilityRole="button" accessibilityLabel={`${company.name} 기업 살펴보기`} onPress={() => onOpenStock ? onOpenStock(company.symbol) : setSelected(company)} className="gap-2 border-b border-line py-4"><View className="flex-row items-center justify-between gap-3"><Text className="text-lg font-bold text-ink">{company.name}</Text><Text className="text-muted">→</Text></View><Text className="text-xs text-muted">{companySector(company).name} · {company.region === 'KR' ? '한국' : '미국'}{isRecommended(company, briefing) ? ' · 추천 근거 있음' : ''}{portfolio?.holdings.some(row => row.holding.symbol === company.symbol) ? ' · 보유 중' : ''}</Text><Text numberOfLines={2} className="text-sm text-muted">{company.description}</Text></Pressable>)}
    {!visible.length && <Text className="text-muted">조건에 맞는 기업이 없어요. 분야나 국가 필터를 바꿔보세요.</Text>}
    <Pressable accessibilityRole="button" onPress={() => { setSectorId('all'); setRegion('all'); setQuery(''); setOnlyRecommended(false) }} className="min-h-12 justify-center"><Text className="text-primary">필터 초기화</Text></Pressable>
    <Text className="text-xs text-muted">공식 사업 소개 기반의 시작 목록입니다. 전체 상장기업 목록이나 추천 순위가 아닙니다. 정보 확인 {catalogVerifiedAt}.</Text>
    <Pressable accessibilityRole="button" onPress={() => onSearchStock?.(query)} className="min-h-12 justify-center"><Text className="text-primary">이 목록 외 기업 검색하기 →</Text></Pressable>
    </>}
    <AppSheet open={filtersOpen} title="기업 필터" close={() => setFiltersOpen(false)} height="60%" footer={<ActionButton fullWidth tone="primary" label="이 조건으로 보기" onPress={() => { setRegion(draftRegion); setOnlyRecommended(draftRecommended); setFiltersOpen(false) }} />}>
      <AppSheetScrollView><Text className="font-bold text-ink">어느 나라 기업을 볼까요?</Text><ChoiceTabs label="기업 국가" value={draftRegion} onChange={setDraftRegion} options={[{ value: 'all', label: '전체' }, { value: 'KR', label: '한국' }, { value: 'US', label: '미국' }]} /><View className="flex-row items-center justify-between gap-3"><Text className="text-ink">추천 근거가 있는 기업만</Text><Switch accessibilityLabel="추천 근거가 있는 기업만" value={draftRecommended} onValueChange={setDraftRecommended} trackColor={{ false: colors.border, true: colors.primary }} /></View><ActionButton label="조건 초기화" onPress={() => { setDraftRegion('all'); setDraftRecommended(false) }} /></AppSheetScrollView>
    </AppSheet>
    <AppSheet open={!!selected} title={selected?.name ?? '기업 상세'} close={() => setSelected(null)} disabled={saving}>{selected && <AppSheetScrollView >
        <Text className="text-muted">{companySector(selected).name}</Text><Text className="text-ink">{selected.description}</Text><Pressable accessibilityRole="link" onPress={() => openLink(selected.source)}><Text className="text-primary">공식 기업 자료 ↗</Text></Pressable><Text className="text-xs text-muted">기업 정보 확인 {selected.verifiedAt ?? companyDefaultVerifiedAt} · 가격 기준 시각과 달라요.</Text>
        <Text className="text-lg font-bold text-ink">개별 종목 추천 근거</Text>
        {isRecommended(selected, briefing) && detail ? (
          <View className="gap-3">
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <FirewatchIcon name="selected" size={11} color={colors.primary} />
              <Text style={{ color: colors.primary, fontSize: 11, fontWeight: '700' }}>AI 해석 · 자료 기준 {briefing?.briefingDate}</Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <FirewatchIcon name="briefing" size={15} color={colors.primary} />
              <Text className="flex-1 text-ink">{detail.reason}</Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 8, backgroundColor: colors.riskSoft, borderRadius: 10, padding: 12 }}>
              <FirewatchIcon name="warning" size={15} color={colors.risk} />
              <Text style={{ flex: 1, color: colors.text, fontSize: 13 }}>{detail.risk}</Text>
            </View>
            {!detail.sourceNewsLinks.length && <Text className="text-xs text-muted">직접 연결된 근거 기사 없이 제공된 시장 자료에 대한 AI 해석입니다.</Text>}
          </View>
        ) : <Text className="text-muted">현재 근거가 확인된 추천 후보가 아닙니다. 기업과 뉴스를 탐색할 수 있습니다.</Text>}
        <Text className="text-lg font-bold text-ink">내 포트폴리오와 비교</Text><Text className="text-ink">{portfolioContext(selected, portfolio)}</Text><Pressable accessibilityRole="button" onPress={() => { setSelected(null); onOpenPortfolio?.() }} className="min-h-12 justify-center"><Text className="text-primary">내 보유 자산 확인 →</Text></Pressable>
        <Text className="text-lg font-bold text-ink">관련 기사와 근거 확인</Text>{news.length ? news.map(article => <Pressable key={article.link} accessibilityRole="link" onPress={() => openLink(article.link)} className="py-2"><Text className="text-primary">{article.title} ↗</Text></Pressable>) : <Text className="text-muted">저장된 브리핑에서 연결되는 기사가 없습니다.</Text>}
        <Pressable accessibilityRole="button" onPress={() => { const name = selected.name; setSelected(null); onOpenNews?.(name) }} className="min-h-12 justify-center"><Text className="text-primary">이 기업의 보관 뉴스 검색 →</Text></Pressable>
        <Pressable accessibilityRole="button" onPress={() => { const symbol = selected.symbol; setSelected(null); onOpenStock?.(symbol) }} className="min-h-12 justify-center rounded-xl bg-canvas p-3"><Text className="text-ink">차트 보기</Text></Pressable><ActionButton fullWidth busy={saving} label={settings?.watchedStocks.includes(selected.symbol) ? '관심 기업 해제' : '관심 기업에 담기'} onPress={() => void watch(selected)} />
        {watchFeedback?.symbol === selected.symbol && <Text accessibilityRole="alert" className={watchFeedback.failed ? 'text-danger' : 'text-primary'}>{watchFeedback.message}</Text>}
      </AppSheetScrollView>}</AppSheet>
  </View>
}
