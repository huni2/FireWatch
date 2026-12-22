// 전체 브리핑 상세에서 AI 긴 글보다 먼저 보여주는 추천종목 카드 — 로고/이니셜 아바타 +
// 근거·위험을 한 줄씩 아이콘과 함께 보여줘 "글보다 그림" 쪽으로 읽히게 한다.
import { Text, View } from 'react-native'
import { CompanyAvatar } from '@/components/CompanyAvatar'
import { FirewatchIcon } from '@/components/FirewatchIcon'
import { useTheme } from '@/lib/theme'
import type { RecommendationDetail } from '../../../../../shared/discovery'

export function RecommendationHighlightCard({ detail }: { detail: RecommendationDetail }) {
  const { colors } = useTheme()
  return (
    <View style={{ gap: 10, borderRadius: 16, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, padding: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <CompanyAvatar name={detail.stockName} size={40} />
        <Text style={{ fontSize: 16, fontWeight: '800', color: colors.text }}>{detail.stockName}</Text>
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <FirewatchIcon name="stocks" size={16} color={colors.primary} />
        <Text style={{ flex: 1, fontSize: 13, color: colors.text }}>{detail.reason}</Text>
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <FirewatchIcon name="warning" size={16} color={colors.risk} />
        <Text style={{ flex: 1, fontSize: 13, color: colors.muted }}>{detail.risk}</Text>
      </View>
    </View>
  )
}
