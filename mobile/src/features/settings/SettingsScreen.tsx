import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useTheme } from '@/lib/theme'
import { ActionButton } from '@/components/ActionButton'
import { LoadingState } from '@/components/LoadingState'
import { Link } from 'expo-router'
import { OperatorPushSetup } from '@/components/OperatorPushSetup'
// 설정 화면 — 수신 시간·관심 키워드. web/src/features/settings/SettingsPage.tsx와 동일 원칙
// (관심 종목은 이 화면이 아니라 홈의 "종목" 탭에서 관리, 그대로 넘겨서 덮어쓰지 않음).
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Platform, Pressable, ScrollView, Text, View, Switch } from 'react-native'
import Toast from 'react-native-toast-message'

import { ApiRequestError, updateSettings, type Settings } from '@/lib/api'

import { GoogleLinkButton } from './components/GoogleLinkButton'
import { KeywordInput } from './components/KeywordInput'
import { BriefingIllustration } from './components/BriefingIllustration'
import { useSettings } from './hooks/useSettings'
import { usePushSubscription } from '@/features/notifications/hooks/usePushSubscription'

function timeStringToDate(hhmm: string): Date {
  const [hours, minutes] = hhmm.split(':').map(Number)
  const date = new Date()
  date.setHours(hours, minutes, 0, 0)
  return date
}

function displayTime(hhmm: string): string {
  const [hour, minute] = hhmm.split(':').map(Number)
  return `${hour < 12 ? '오전' : '오후'} ${hour % 12 || 12}:${String(minute).padStart(2, '0')}`
}

export function SettingsScreen() {
  const { colors } = useTheme()
  const insets = useSafeAreaInsets()
  const { settings, loading, reload, accept } = useSettings()
  const [pushTime, setPushTime] = useState('08:00')
  const [pushTimes, setPushTimes] = useState<string[]>(['08:00'])
  const [newsPush, setNewsPush] = useState(false)
  const push = usePushSubscription()
  const pushRegistered = push.status === 'on'
  const [keywords, setKeywords] = useState<string[]>([])
  const [showPicker, setShowPicker] = useState(false)
  const [editingTime, setEditingTime] = useState<string | null>(null)
  const [showDetails, setShowDetails] = useState(false)
  const [showAccount, setShowAccount] = useState(false)
  const [saving, setSaving] = useState(false)
  const [savedForm, setSavedForm] = useState('')
  const [saveStatus, setSaveStatus] = useState('')
  const form = JSON.stringify({ pushTimes, newsPush, keywords })
  const dirty = form !== savedForm
  const [linkedEmail, setLinkedEmail] = useState<string | null>(null)
  // 편집 시작 표시 — web/SettingsPage.tsx의 editing ref와 동일 원칙. 알림이 꺼지는 등 pushRegistered가
  // 바뀌어도 이 값만으로는 편집 내용을 지우지 않으며, 아래 sync effect가 이 값을 보고 덮어쓰기를 막는다.
  const editing = useRef(false)

  // 서버(외부 시스템)에서 비동기로 도착한 값으로 편집 가능한 로컬 상태를 동기화 — web/SettingsPage.tsx와
  // 동일한 정당한 effect 용례(React Compiler 린트가 일반적인 setState-in-effect 안티패턴과 구분 못 함).
  // editing.current가 true면(저장 안 한 편집 중) 덮어쓰지 않는다 — 안 그러면 알림이 꺼지는 순간
  // 저장 버튼이 사라지고, 이후 이 effect가 재실행되면 편집 내용이 경고 없이 날아간다.
  useEffect(() => {
    if (settings && !editing.current) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPushTime(settings.pushTime)
      setPushTimes(settings.pushTimes ?? [settings.pushTime])
      setNewsPush(settings.newsPushEnabled ?? false)
      setKeywords(settings.interestKeywords)
      setLinkedEmail(settings.linkedEmail)
      setSavedForm(JSON.stringify({ pushTimes: settings.pushTimes ?? [settings.pushTime], newsPush: settings.newsPushEnabled ?? false, keywords: settings.interestKeywords }))
    }
  }, [settings])

  // Google 연동(APP-6) 성공 시 서버가 돌려준 설정(연동 전 이 기기의 관심종목 등이 유지됨)으로
  // 편집 중인 화면을 즉시 갱신한다 — 완료 기준이 바로 이 반영이다.
  const handleLinked = useCallback((settings: Settings) => {
    setPushTime(settings.pushTime)
      setPushTimes(settings.pushTimes ?? [settings.pushTime])
      setNewsPush(settings.newsPushEnabled ?? false)
    setKeywords(settings.interestKeywords)
    setLinkedEmail(settings.linkedEmail)
      setSavedForm(JSON.stringify({ pushTimes: settings.pushTimes ?? [settings.pushTime], newsPush: settings.newsPushEnabled ?? false, keywords: settings.interestKeywords }))
    void reload()
  }, [reload])

  // 계정 삭제(2026-10-06, Play 스토어 요건) 후 이 기기는 다시 익명 상태 — 연동 전 표시로 되돌린다.
  const handleDeleted = useCallback(() => {
    setLinkedEmail(null)
    void reload()
  }, [reload])

  function commitTime(time: string) {
    // 수정 중인 슬롯을 뺀 나머지와 같은 시간이면 Set으로 조용히 합쳐지며 슬롯 하나가 사라지므로, 그 전에 막는다.
    const others = editingTime ? pushTimes.filter(value => value !== editingTime) : pushTimes
    if (others.includes(time)) {
      Toast.show({ type: 'error', text1: '이미 등록된 시간이에요', text2: `${displayTime(time)}은 다른 알림 시간과 같아요.` })
      setShowPicker(false)
      return
    }
    editing.current = true
    setPushTimes(values => (editingTime ? values.map(value => value === editingTime ? time : value) : values.length < 3 ? [...values, time] : values).sort())
    setShowPicker(false)
  }

  function handleTimeChange(event: DateTimePickerEvent, date?: Date) {
    if (Platform.OS === 'android') setShowPicker(false)
    if (event.type === 'set' && date) {
      const hh = String(date.getHours()).padStart(2, '0')
      const mm = String(date.getMinutes()).padStart(2, '0')
      const time = `${hh}:${mm}`
      setPushTime(time)
      if (Platform.OS === 'android') commitTime(time)
    }
  }

  async function handleSave() {
    if (saving || !dirty) return
    const submitted = form
    setSaving(true); setSaveStatus('')
    try {
      const updated = await updateSettings({ pushTimes, newsPushEnabled: newsPush, interestKeywords: keywords })
      editing.current = false
      accept(updated)
      setSavedForm(submitted); setSaveStatus('설정을 저장했어요.')
      Toast.show({ type: 'success', text1: '저장 완료', text2: '설정을 저장했습니다.' })
    } catch (error) {
      setSaveStatus(error instanceof Error ? error.message : '저장하지 못했어요. 입력은 그대로 있어요.')
      if (error instanceof ApiRequestError) {
        Toast.show({ type: 'error', text1: '저장 실패', text2: error.apiError.message })
      } else {
        Toast.show({ type: 'error', text1: '저장 실패', text2: '설정 저장에 실패했습니다.' })
      }
    } finally {
      setSaving(false)
    }
  }

  if (loading && !settings) return <View className="flex-1 bg-canvas p-5"><LoadingState message="계정 설정을 확인하고 있어요" /></View>


  if (!settings) return <ScrollView className="flex-1 bg-canvas" contentContainerClassName="gap-5 p-5"><Text className="text-ink">설정을 불러오지 못했습니다. 로그인했던 기기라면 Google 계정으로 다시 로그인해주세요.</Text><GoogleLinkButton linkedEmail={null} onLinked={handleLinked} onDeleted={handleDeleted} /><Pressable onPress={() => void reload()} className="min-h-12 items-center justify-center"><Text className="text-primary">설정 다시 불러오기</Text></Pressable></ScrollView>

  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas }}>
      <ScrollView className="flex-1 bg-canvas" contentContainerClassName="gap-5 p-5 pb-10">
        <Text accessibilityRole="header" style={{ color: colors.text, fontSize: 28, fontWeight: '700' }}>알림</Text>
        <View className="gap-4 rounded-3xl bg-surface p-5">
          <View className="flex-row items-center gap-3">
            <View className="flex-1 gap-1">
              <Text className="text-lg font-bold text-ink">오늘의 브리핑</Text>
              <Text accessibilityLiveRegion="polite" className="text-sm text-muted">{push.busy ? '설정 중…' : pushRegistered ? '알림 켜짐' : push.status === 'loading' ? '확인 중…' : push.status === 'error' ? '상태 확인 필요' : push.status === 'blocked' ? '권한 허용 필요' : '알림 꺼짐'}</Text>
            </View>
            {pushRegistered && <Switch accessibilityLabel="이 기기 알림" value disabled={push.busy || saving} onValueChange={() => void push.disable()} />}
          </View>
          <BriefingIllustration enabled={pushRegistered} time={pushTimes[0] ?? '08:00'} />
          {!pushRegistered && <>
            {push.status === 'blocked' && <Text className="text-sm leading-6 text-muted">휴대폰 설정에서 알림을 허용해주세요.</Text>}
            <ActionButton label={push.status === 'blocked' ? '알림 허용하기' : push.status === 'error' ? '다시 시도' : '알림 켜기'} onPress={() => void (push.status === 'blocked' ? push.openSettings() : push.enable())} busy={push.busy} disabled={push.busy || saving || push.status === 'loading'} tone="primary" fullWidth />
          </>}
          {push.error ? <Text accessibilityRole="alert" className="text-sm leading-6 text-danger">{push.error}</Text> : null}
          {pushRegistered && <View className="gap-2">
            <Text className="text-xs text-muted">매일 · 한국 시간</Text>
            <View className="gap-2">{pushTimes.map(time => <View key={time} className="flex-row items-center gap-2">
              <Pressable accessibilityRole="button" accessibilityLabel={`${displayTime(time)} 변경`} disabled={saving} onPress={() => { setEditingTime(time); setPushTime(time); setShowPicker(true) }} className="min-h-12 flex-1 flex-row items-center justify-between gap-2">
                <Text style={{ color: colors.text, fontSize: 30, fontWeight: '700', flexShrink: 1 }}>{displayTime(time)}</Text><Text className="text-sm text-primary">변경</Text>
              </Pressable>
              {pushTimes.length > 1 && <Pressable accessibilityRole="button" accessibilityLabel={`${displayTime(time)} 삭제`} disabled={saving} onPress={() => { editing.current = true; setPushTimes(values => values.filter(value => value !== time)) }} className="min-h-12 min-w-12 items-center justify-center"><Text className="text-xl text-muted">×</Text></Pressable>}
            </View>)}</View>
            {pushTimes.length < 3 && <Pressable accessibilityRole="button" accessibilityLabel="수신 시간 추가" disabled={saving} onPress={() => { setEditingTime(null); setShowPicker(true) }} className="self-start min-h-12 justify-center"><Text className="text-sm text-primary">+ 시간 추가</Text></Pressable>}
            {showPicker && <DateTimePicker value={timeStringToDate(pushTime)} mode="time" is24Hour display={Platform.OS === 'ios' ? 'spinner' : 'default'} onChange={handleTimeChange} />}
            {showPicker && Platform.OS === 'ios' && <Pressable accessibilityRole="button" onPress={() => commitTime(pushTime)} className="min-h-12 justify-center self-end"><Text className="text-sm font-semibold text-primary">완료</Text></Pressable>}
          </View>}
        </View>

        {pushRegistered && <View className="gap-3 rounded-3xl bg-surface p-5">
          <View className="flex-row items-center justify-between gap-3">
            <View className="flex-1 gap-1"><Text className="font-semibold text-ink">관심 소식</Text><Text className="text-xs text-muted">관심 키워드의 새 기사</Text></View>
            <Switch accessibilityLabel="관심 키워드 새 소식 알림" value={newsPush} disabled={saving} onValueChange={value => { editing.current = true; setNewsPush(value) }} />
          </View>
          {newsPush && <KeywordInput value={keywords} onChange={value => { editing.current = true; setKeywords(value) }} disabled={saving} placeholder="예: 반도체, 금리" />}
        </View>}

        <View className="rounded-2xl bg-surface px-4">
          <Pressable accessibilityRole="button" accessibilityState={{ expanded: showDetails }} onPress={() => setShowDetails(value => !value)} className="min-h-12 flex-row items-center justify-between"><Text className="text-sm text-muted">알림 안내</Text><Text className="text-muted">{showDetails ? '−' : '+'}</Text></Pressable>
          {showDetails && <Text className="pb-4 text-sm leading-6 text-muted">브리핑은 하루 최대 3번, 새 기사는 최대 1시간에 한 번 보내요. 발송은 15분마다 확인하며 오전 7시 이후 준비된 브리핑을 보내드려요. 알림을 끄면 이 기기의 브리핑과 관심 소식 알림이 함께 꺼져요.</Text>}
        </View>
        <View className="gap-2 rounded-2xl bg-surface px-4">
          <Pressable accessibilityRole="button" accessibilityState={{ expanded: showAccount }} onPress={() => setShowAccount(value => !value)} className="min-h-12 flex-row items-center justify-between gap-3"><View className="flex-1"><Text className="font-semibold text-ink">계정</Text><Text numberOfLines={1} className="text-xs text-muted">{linkedEmail ?? 'Google 계정 연결 (선택)'}</Text></View><Text className="text-muted">{showAccount ? '−' : '+'}</Text></Pressable>
          {showAccount && <View className="gap-2 pb-4"><GoogleLinkButton linkedEmail={linkedEmail} onLinked={handleLinked} onDeleted={handleDeleted} /><Text className="text-xs text-muted">연결하면 다른 기기에서도 설정을 이어서 써요.</Text></View>}
        </View>
        <OperatorPushSetup linkedEmail={linkedEmail} />
        <View className="flex-row flex-wrap gap-x-5"><Link href="/community" style={{ paddingVertical: 12, fontSize: 14, color: colors.primary }}>공지 · 문의</Link><Link href="/guide" style={{ paddingVertical: 12, fontSize: 14, color: colors.primary }}>도움말</Link></View>
        <View className="flex-row flex-wrap gap-x-4"><Link href="/privacy" style={{ paddingVertical: 12, fontSize: 12, color: colors.muted }}>개인정보처리방침</Link><Link href="/terms" style={{ paddingVertical: 12, fontSize: 12, color: colors.muted }}>이용약관</Link><Link href="/investment-info" style={{ paddingVertical: 12, fontSize: 12, color: colors.muted }}>투자 정보 이용안내</Link></View>
      </ScrollView>
      {/* pushRegistered와 무관하게 둔다 — 편집 중 알림이 꺼지면(사용자가 끄거나 OS가 권한을 회수) 이
          버튼까지 같이 사라져서 저장 안 된 변경사항을 저장할 방법이 없어지는 걸 막는다. */}
      {(dirty || saving) && <View style={{ padding: 20, paddingBottom: Math.max(20, insets.bottom), borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.surface }}>
        <View className="gap-2">
          <ActionButton label={saving ? '저장 중…' : '변경사항 저장'} onPress={() => void handleSave()} busy={saving} disabled={push.busy} tone="primary" fullWidth />
          {saveStatus && saveStatus !== '설정을 저장했어요.' ? <Text accessibilityRole="alert" className="text-sm leading-6 text-danger">{saveStatus}</Text> : null}
        </View>
      </View>}
    </View>
  )
}
