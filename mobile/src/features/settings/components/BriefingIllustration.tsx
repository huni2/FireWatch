// 설정 화면의 장식용 삽화 — 알림 상태는 이 컴포넌트가 아니라 카드의 텍스트·컨트롤이 전달한다.
import Svg, { Circle, Ellipse, G, Line, Path, Rect } from 'react-native-svg'

import { useTheme } from '@/lib/theme'

export function BriefingIllustration({ enabled, time }: { enabled: boolean; time: string }) {
  const { colors: c } = useTheme()
  const [hour, minute] = time.split(':').map(Number)
  const night = hour < 6 || hour >= 18
  const ink = enabled ? c.primary : c.muted

  return <Svg width="100%" height={140} viewBox="0 0 320 140" fill="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
    <Path d="M36 113C14 87 34 37 83 30C125 24 147 4 196 14C244 23 294 53 287 87C280 122 236 130 175 126C105 122 59 139 36 113Z" fill={c.primarySoft} />
    <Ellipse cx={161} cy={125} rx={107} ry={7} fill={c.border} opacity={0.3} />

    {night ? <Path d="M79 19A20 20 0 1 0 99 45A19 19 0 0 1 79 19Z" fill={c.primary} opacity={0.65} /> : <G stroke={c.primary} strokeWidth={2} strokeLinecap="round">
      <Circle cx={77} cy={38} r={15} fill={c.surface} />
      <Path d="M77 13V9M77 67V63M52 38H48M106 38H102M59 20L56 17M98 59L95 56M59 56L56 59M98 17L95 20" />
    </G>}

    <G transform="rotate(6 161 73)">
      <Rect x={111} y={22} width={101} height={103} rx={12} fill={c.surface} stroke={c.border} strokeWidth={1.5} />
      <Rect x={123} y={35} width={32} height={6} rx={3} fill={c.primary} />
      <Rect x={123} y={49} width={75} height={4} rx={2} fill={c.border} />
      <Rect x={123} y={60} width={58} height={4} rx={2} fill={c.border} />
      <Rect x={123} y={77} width={28} height={32} rx={5} fill={c.primarySoft} />
      <Path d="M130 101V94M137 101V86M144 101V90" stroke={c.primary} strokeWidth={3} strokeLinecap="round" />
      <Path d="M160 80H197M160 90H194M160 100H183" stroke={c.border} strokeWidth={4} strokeLinecap="round" />
    </G>

    <Circle cx={78} cy={97} r={28} fill={c.surface} stroke={c.border} strokeWidth={2} />
    <Path d="M78 74V77M101 97H98M78 120V117M55 97H58" stroke={c.muted} strokeWidth={1.5} strokeLinecap="round" />
    <Line x1={78} y1={97} x2={78} y2={83} stroke={ink} strokeWidth={3} strokeLinecap="round" transform={`rotate(${(hour % 12) * 30 + minute / 2} 78 97)`} />
    <Line x1={78} y1={97} x2={78} y2={78} stroke={ink} strokeWidth={2} strokeLinecap="round" transform={`rotate(${minute * 6} 78 97)`} />
    <Circle cx={78} cy={97} r={3} fill={ink} />

    <Circle cx={244} cy={79} r={31} fill={c.surface} stroke={c.border} strokeWidth={1.5} />
    <G stroke={ink} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M231 88H257L253 82V73A9 9 0 0 0 235 73V82L231 88ZM240 94A4 4 0 0 0 248 94M244 61V63" />
      {enabled ? <Path d="M226 69L224 75M262 69L264 75" /> : <Path d="M229 62L259 95" stroke={c.surface} strokeWidth={7} />}
      {!enabled && <Path d="M229 62L259 95" />}
    </G>
    {enabled && <G>
      <Circle cx={266} cy={104} r={12} fill={c.successSoft} stroke={c.surface} strokeWidth={3} />
      <Path d="M261 104L265 108L271 101" stroke={c.success} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </G>}
  </Svg>
}
