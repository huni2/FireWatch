import { AppDrawer as Drawer } from '../../components/AppDrawer'
import { articleText } from '../../../../shared/article-text'
import { useEffect, useId, useRef, useState } from 'react'
import { Alert, Button, Card, Empty, Grid, Modal, Segmented, Space, Typography } from 'antd'
import { LinkOutlined } from '@ant-design/icons'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { catalogVerifiedAt, companies, companySector, findCompany, isRecommended, qualifiedRecommendations, portfolioContext, searchCompanies, sectors, type RecommendationDetail, type RecommendationReport } from '../../../../shared/discovery'
import type { Portfolio } from '../../../../shared/investing'
import { searchStocks, type StockSearchResult } from '../../lib/api'
import { StockSearchInput } from '../stocks/components/StockSearchInput'
import { CatalogExplorer } from './CatalogExplorer'
import { CompanyDetail } from './CompanyDetail'
import { CompanyAvatar } from '../../components/CompanyAvatar'
import { FirewatchIcon } from '../../components/FirewatchIcon'
import './discovery.css'

export function CompanyDiscovery({ briefing, portfolio, loading = false, shortTerm = false }: { briefing?: RecommendationReport | null; portfolio?: Portfolio | null; loading?: boolean; shortTerm?: boolean }) {
  const screens = Grid.useBreakpoint()
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  const searchId = useId()
  const [view, setView] = useState(['picks', 'companies', 'etfs'].includes(params.get('view') ?? '') ? params.get('view')! : 'picks')
  const [sectorId, setSectorId] = useState(params.get('sector') ?? 'all')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [region, setRegion] = useState(params.get('region') ?? 'all')
  const [query, setQuery] = useState(params.get('q') ?? '')
  const [initialQuery] = useState(params.get('q') ?? '')
  const [selected, setSelected] = useState<StockSearchResult | null>(() => params.get('company') && params.get('name') ? { symbol: params.get('company')!, name: params.get('name')!, exchange: null } : null)
  const [choices, setChoices] = useState<StockSearchResult[] | null>(null)
  const [lookup, setLookup] = useState('')
  const [lookupError, setLookupError] = useState('')
  const generation = useRef(0)
  useEffect(() => {
    if (!['/candidates', '/short-term'].includes(location.pathname)) return
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries({ view, sector: sectorId, region, q: query, company: selected?.symbol ?? '', name: selected?.name ?? '' })) {
      if (value && value !== 'all' && value !== 'picks') next.set(key, value); else next.delete(key)
    }
    if (next.toString() !== params.toString()) setParams(next, { replace: true })
  }, [view, sectorId, region, query, selected, params, setParams, location.pathname])

  const picks = qualifiedRecommendations(briefing)
  const visible = searchCompanies(query, sectorId, region, false, briefing)
  const sector = sectors.find(item => item.id === sectorId)
  function select(target: StockSearchResult) { generation.current++; setSelected(target); setChoices(null); setLookup('') }
  async function open(name: string) {
    const company = findCompany(name)
    if (company) { select({ symbol: company.symbol, name: company.name, exchange: company.region }); return }
    const id = ++generation.current
    setLookup(name); setLookupError('')
    try {
      const results = await searchStocks(name)
      if (id !== generation.current) return
      if (results.length === 1) select(results[0]); else setChoices(results)
    } catch (e) { if (id === generation.current) setLookupError(e instanceof Error ? e.message : '회사를 찾지 못했습니다.') }
    finally { if (id === generation.current) setLookup('') }
  }
  // 이유·위험·근거 기사를 각각 <details>로 쌓지 않고 한 카드 안에서 아이콘 한 줄씩으로 — 2026-12-08 리디자인.
  function renderPickCard(pick: RecommendationDetail) {
    const evidence = pick.sourceNewsLinks
      .filter(link => /^https?:\/\//i.test(link))
      .map(link => briefing?.news.find(n => n.link === link))
      .filter((n): n is NonNullable<typeof n> => n != null)
    return (
      <Card key={pick.stockName} className="company-card">
        <div className="candidate-head">
          <CompanyAvatar name={pick.stockName} size={38} />
          <div className="candidate-head-mid">
            <Typography.Title level={4}>{pick.stockName}</Typography.Title>
            <span className="candidate-source"><FirewatchIcon name="selected" size={11} />오늘 AI 주목</span>
          </div>
          <Button type="text" loading={lookup === pick.stockName} onClick={() => void open(pick.stockName)}>살펴보기 →</Button>
        </div>
        <div className="candidate-reason-row">
          <FirewatchIcon name="briefing" size={15} />
          <p className="candidate-reason">{pick.reason}</p>
        </div>
        {portfolio && findCompany(pick.stockName) && <div className="candidate-connection"><strong>내 보유와 연결</strong><p>{portfolioContext(findCompany(pick.stockName)!, portfolio)}</p><Link to="/">내 비중 점검 →</Link></div>}
        <div className="candidate-risk">
          <FirewatchIcon name="warning" size={15} monochrome />
          <p>{pick.risk}</p>
        </div>
        {evidence.length > 0 && (
          <div className="candidate-evidence">
            {evidence.map(n => <a key={n.link} className="evidence-chip" href={n.link} target="_blank" rel="noopener noreferrer"><LinkOutlined />
              <span>{articleText(n.title)}</span></a>)}
          </div>
        )}
      </Card>
    )
  }
  const detail = selected && <CompanyDetail key={selected.symbol} target={selected} briefing={briefing} portfolio={portfolio} />
  return <div className="discovery-page">
    <header className="compact-intro discovery-intro"><Typography.Title level={2}>{shortTerm ? '단기 관찰 후보' : '기업 찾기'}</Typography.Title>{shortTerm && <p>장전 자료로 살펴보는 후보예요. 실시간 매매 신호는 제공하지 않아요.</p>}</header>
    <div className="discovery-search"><div className="discovery-search-field"><label className="sr-only" htmlFor={searchId}>회사 이름으로 찾기</label><StockSearchInput initialQuery={initialQuery} fullWidth id={searchId} onQueryChange={setQuery} onSelect={(symbol, name) => select({ symbol, name: name || '회사', exchange: null })} /></div><Segmented aria-label="기업 탐색 보기" value={view} onChange={v => setView(String(v))} options={[{ value: 'picks', label: '추천 후보' }, { value: 'companies', label: '분야' }, ...(!shortTerm ? [{ value: 'etfs', label: 'ETF' }] : [])]} /></div>
    {briefing && <div className="data-status-line discovery-data-status"><div><strong>자료 기준 · {briefing.sourceBriefingDate ?? briefing.briefingDate}</strong><details><summary>분석 시각</summary><span>{briefing.analyzedAt ? new Date(briefing.analyzedAt).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' }) + ' KST' : '분석 시각 확인 필요'}</span></details></div><Link to="/news">이후 뉴스 확인 →</Link></div>}
    {lookupError && <Alert type="error" message={lookupError} />}
    <div className={`discovery-layout ${selected ? 'has-detail' : ''}`}><div className="discovery-results">
      {view === 'etfs' ? <CatalogExplorer query={query} onSelect={(symbol, name) => select({ symbol, name, exchange: null })} /> : view === 'picks' ? <section aria-label="개별 종목 추천" data-tour="candidate-recommendations"><Typography.Title level={4}>{shortTerm ? '관찰할 후보' : '근거가 확인된 후보'}{loading && !briefing ? ' · 확인 중' : ` · ${picks.length}개`}</Typography.Title>
        {loading && !picks.length ? <p>추천 자료를 확인 중입니다. 회사 검색과 분야 탐색은 이용할 수 있어요.</p> : picks.length ? <div className={`company-grid ${picks.length === 1 ? 'single-pick' : ''}`}>{picks.map(renderPickCard)}</div> : <Alert type="info" message="근거가 확인된 추천을 기다리고 있어요." description="분야별 기업 또는 회사 이름 검색으로 탐색을 계속할 수 있습니다." />}
      </section> : <section aria-label="분야별 기업 목록"><div className="sector-chips" aria-label="투자 분야 탐색"><Button aria-pressed={sectorId === 'all'} type={sectorId === 'all' ? 'primary' : 'default'} onClick={() => setSectorId('all')}>전체 분야</Button>{sectors.map(s => <Button key={s.id} aria-pressed={sectorId === s.id} type={sectorId === s.id ? 'primary' : 'default'} onClick={() => setSectorId(s.id)}>{s.name}</Button>)}</div><div className="discovery-filter-summary"><span>{region === 'all' ? '모든 국가' : region === 'KR' ? '한국' : '미국'}</span><Button aria-expanded={filtersOpen} aria-controls="company-country-filters" onClick={() => setFiltersOpen(!filtersOpen)}>필터{region !== 'all' ? ' · 1' : ''}</Button></div><div id="company-country-filters" hidden={!filtersOpen} className="discovery-filters"><Segmented aria-label="기업 국가" value={region} onChange={v => setRegion(String(v))} options={[{ label: '전체', value: 'all' }, { label: '한국', value: 'KR' }, { label: '미국', value: 'US' }]} /><Button onClick={() => { setSectorId('all'); setQuery(''); setRegion('all') }}>필터 초기화</Button></div>
        {sector && <details className="sector-notes"><summary>{sector.name} · 확인할 것</summary><p>{sector.description}</p><ul>{sector.checks.map(c => <li key={c}>{c}</li>)}</ul><Link to={`/news?q=${encodeURIComponent(sector.keywords[0])}`}>분야 뉴스 보기 →</Link></details>}
        <Typography.Title level={4}>분야별 기업 · {visible.length}개</Typography.Title>{visible.length ? <div className="company-list">{visible.map(company => <button type="button" className="company-row" key={company.symbol} aria-label={`${company.name} 기업 살펴보기`} aria-pressed={selected?.symbol === company.symbol} onClick={() => void open(company.name)}><span><strong>{company.name}</strong><small>{companySector(company).name} · {company.region === 'KR' ? '한국' : '미국'}{isRecommended(company, briefing) ? ' · 추천 근거 있음' : ''}{portfolio?.holdings.some(h => h.holding.symbol === company.symbol) ? ' · 보유 중' : ''}</small></span><span aria-hidden="true">상세 →</span></button>)}</div> : <Empty description="시작 목록에 해당 기업이 없습니다. 위 회사 검색에서 전체 종목을 찾아보세요." />}
        <p className="catalog-note">분야별 {companies.length}개 기업의 시작 목록입니다. 전체 상장기업이나 추천 순위가 아닙니다. 정보 확인 {catalogVerifiedAt}.</p>
      </section>}
    </div>{screens.lg && selected && <aside className="company-detail-pane" aria-label={`${selected.name} 기업 상세`}><div className="discovery-toolbar"><strong>기업 상세</strong><Button onClick={() => setSelected(null)}>상세 닫기</Button></div>{detail}</aside>}</div>
    <Drawer title="기업 상세" open={!!selected && !screens.lg} onClose={() => setSelected(null)} width={screens.sm ? 'min(720px, 100vw)' : '100%'}>{!screens.lg && detail}</Drawer>
    <Modal title="동일 이름의 기업을 확인하세요" open={choices != null} onCancel={() => { generation.current++; setChoices(null) }} footer={<Button onClick={() => { generation.current++; setChoices(null) }}>닫기</Button>}>{choices?.length ? <Space direction="vertical" style={{ width: '100%' }}>{choices.map(c => <Button key={c.symbol} block onClick={() => select(c)}>{c.name} · {c.exchange}</Button>)}</Space> : <p>검색 결과가 없습니다. 위 검색에서 다른 이름으로 찾아보세요.</p>}</Modal>
  </div>
}
