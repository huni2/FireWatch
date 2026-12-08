// AI 추천에 자주 등장하는 대형주만 도메인을 알고 있을 때 실제 로고를 보여준다. 모르는 기업은
// CompanyAvatar가 이니셜 원형으로 자연스럽게 대체하므로, 전체 카탈로그(수천 개)를 다 채우지 않고
// 실제로 반복 등장하는 종목만 필요할 때 추가한다 — 별도 저장소 없이 Clearbit 로고 CDN을 그대로 참조.
const COMPANY_LOGO_DOMAINS: Record<string, string> = {
  삼성전자: 'samsung.com',
  SK하이닉스: 'skhynix.com',
  LG에너지솔루션: 'lgensol.com',
  LG화학: 'lgchem.com',
  현대차: 'hyundai.com',
  현대자동차: 'hyundai.com',
  기아: 'kia.com',
  카카오: 'kakaocorp.com',
  네이버: 'navercorp.com',
  NAVER: 'navercorp.com',
  셀트리온: 'celltrion.com',
  삼성바이오로직스: 'samsungbiologics.com',
  포스코홀딩스: 'posco-holdings.com',
  KB금융: 'kbfg.com',
  신한지주: 'shinhangroup.com',
  Apple: 'apple.com',
  애플: 'apple.com',
  NVIDIA: 'nvidia.com',
  엔비디아: 'nvidia.com',
  Microsoft: 'microsoft.com',
  마이크로소프트: 'microsoft.com',
  Tesla: 'tesla.com',
  테슬라: 'tesla.com',
  Amazon: 'amazon.com',
  아마존: 'amazon.com',
}

export function companyLogoUrl(name: string): string | null {
  const domain = COMPANY_LOGO_DOMAINS[name.trim()]
  return domain ? `https://logo.clearbit.com/${domain}?size=80` : null
}
