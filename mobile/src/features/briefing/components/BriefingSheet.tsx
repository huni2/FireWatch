// Long briefings use a full-screen reader with a fixed close button.
import { useImperativeHandle, useState, type Ref } from 'react'
import { Modal, Pressable, ScrollView, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Toast from 'react-native-toast-message'
import { ModalHeader } from '@/components/ModalHeader'
import { ThemeSurface, useTheme } from '@/lib/theme'
import { toastConfig } from '@/lib/toastConfig'
import { MarkdownLite } from '@/lib/markdownLite'

import type { Briefing } from '@/lib/api'
import { qualifiedRecommendations } from '../../../../../shared/discovery'

import { RecommendationHighlightCard } from './RecommendationHighlightCard'
import { RecommendedStockList } from './RecommendedStockChip'
import { InvestmentNotice } from '@/components/InvestmentNotice'

export interface BriefingSheetRef { present(): void; dismiss(): void }

interface BriefingSheetProps {
  ref: Ref<BriefingSheetRef>
  briefing: Briefing
}

export function BriefingSheet({ ref, briefing }: BriefingSheetProps) {
  const [open, setOpen] = useState(false)
  // 2026-12-22 — "글보다 그림 위주" 요청으로 긴 AI 원문을 기본 접어두고, 근거·위험이 갖춰진
  // 추천종목은 카드로 먼저 보여준다. 원문은 원하면 펼쳐서 볼 수 있게 토글만 추가.
  const [showFullText, setShowFullText] = useState(false)
  const insets = useSafeAreaInsets()
  const { colors } = useTheme()
  useImperativeHandle(ref, () => ({ present: () => { setOpen(true); setShowFullText(false) }, dismiss: () => setOpen(false) }), [])
  if (!open) return null
  const highlights = qualifiedRecommendations(briefing)
  return (
    <Modal visible animationType="slide" presentationStyle="fullScreen" statusBarTranslucent navigationBarTranslucent onRequestClose={() => setOpen(false)}>
      <ThemeSurface>
        <View style={{ flex: 1, backgroundColor: colors.surface, paddingTop: insets.top, paddingBottom: insets.bottom }}>
          <ModalHeader title="오늘의 브리핑" close={() => setOpen(false)} />
          <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator contentContainerStyle={{ gap: 20, padding: 20, paddingBottom: 48 }}>
            <InvestmentNotice />
            <Text className="text-lg font-bold text-ink">
              {`증시 요약 · 자료 기준 ${briefing.briefingDate}`}
            </Text>
            {highlights.length > 0 && (
              <View style={{ gap: 10 }}>
                <Text className="text-sm font-semibold text-muted">오늘의 핵심 포인트</Text>
                {highlights.map(detail => <RecommendationHighlightCard key={detail.stockName} detail={detail} />)}
              </View>
            )}
            {!highlights.length && <Text className="text-sm text-muted">선정 이유·위험·근거 기사를 갖춘 후보가 아직 없습니다.</Text>}
            <Pressable accessibilityRole="button" onPress={() => setShowFullText(value => !value)} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text className="text-sm font-semibold text-primary">{showFullText ? '전체 글 접기 ▲' : '전체 브리핑 원문 읽기 ▼'}</Text>
            </Pressable>
            {showFullText && <MarkdownLite text={briefing.marketSummary} />}
            {highlights.length > 0 && (
              <RecommendedStockList stocks={highlights.map(pick => pick.stockName)} />
            )}
          </ScrollView>
        </View>
        <Toast config={toastConfig} topOffset={insets.top + 12} />
      </ThemeSurface>
    </Modal>
  )
}
