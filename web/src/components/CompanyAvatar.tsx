import { useState } from 'react'
import { companyLogoUrl } from '../../../shared/company-logos'

interface CompanyAvatarProps {
  name: string
  size?: number
}

// 기업별 로고를 전부 저장해두면 수천 개 카탈로그 전체에 공간이 들 수 있어, 알려진 대형주만
// shared/company-logos.ts의 도메인으로 Clearbit 로고를 직접 참조하고(별도 저장 없음), 나머지는
// 이름 앞 2글자 이니셜 원형으로 자연스럽게 대체한다. 로고 로드 실패 시에도 같은 이니셜로 되돌아간다.
export function CompanyAvatar({ name, size = 36 }: CompanyAvatarProps) {
  const [logoFailed, setLogoFailed] = useState(false)
  const logoUrl = companyLogoUrl(name)
  const initials = name.trim().slice(0, 2)

  return (
    <span
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: 'var(--ant-color-primary-bg)',
        color: 'var(--ant-color-primary)',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 800,
        fontSize: size * 0.34,
        flexShrink: 0,
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      {initials}
      {logoUrl && !logoFailed && (
        <img
          src={logoUrl}
          alt=""
          aria-hidden="true"
          onError={() => setLogoFailed(true)}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', background: '#fff', padding: size * 0.12 }}
        />
      )}
    </span>
  )
}
