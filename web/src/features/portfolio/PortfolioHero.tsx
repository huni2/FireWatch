// 체크업 카드 안에 묻혀있던 총자산 숫자를 화면 맨 위 독립된 히어로로 분리 — "0.5초 안에 보이는" 숫자.
// 색 톤만 바꾸는 리스킨을 반복해도 "AI 생성 같다"는 인상이 안 가셔서, 이 한 화면만 과감하게
// 브랜드 색 블록 + 게임 전용이던 불꽃 정찰대 마스코트를 끌어와 시그니처 모먼트로 만든다.
import type { Portfolio } from '../../../../shared/investing'
import { portfolioCheckup } from '../../../../shared/portfolio-checkup'
import scout from '../../../../shared/assets/firewatch-scout.png'

export function PortfolioHero({ portfolio }: { portfolio: Portfolio }) {
  const check = portfolioCheckup(portfolio)
  const hasValue = check.pricedCount > 0 || portfolio.cash > 0
  const total = check.complete ? portfolio.totalValueKrw : check.includedValue
  return <div className="portfolio-hero">
    <div className="portfolio-hero-text">
      <span className="portfolio-hero-label">내 총 자산</span>
      <strong className="portfolio-hero-amount">{hasValue && total != null ? `${total.toLocaleString('ko-KR')}원` : '평가 자료 확인 중'}</strong>
      <span className="portfolio-hero-caption">{check.complete ? '등록한 자산과 현금 기준' : `확인된 자산과 현금 기준 · 일부`} · {check.asOf}</span>
    </div>
    <img className="portfolio-hero-mascot" src={scout} alt="" aria-hidden="true" />
  </div>
}
