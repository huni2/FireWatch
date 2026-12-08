// 푸시 알림 등록/해제 상태와 권한을 관리하는 훅 — 설정 화면이 이 상태로 알림 켜짐/꺼짐을 표시한다.
import { useCallback, useEffect, useRef, useState } from 'react'
import { AppState, Linking } from 'react-native'

import { getPushRegistrationStatus, registerPushToken, unregisterPushToken, type PushRegistrationStatus } from './useNotificationRegistration'

export function usePushSubscription() {
  const [status, setStatus] = useState<PushRegistrationStatus | 'loading' | 'error'>('loading')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const locked = useRef(false)
  const resumeEnable = useRef(false)

  const enable = useCallback(async () => {
    if (locked.current) return
    locked.current = true
    setBusy(true)
    setError('')
    try {
      const registered = await registerPushToken()
      setStatus(registered ? 'on' : 'blocked')
    } catch {
      setStatus('error')
      setError('알림을 켜지 못했어요. 연결을 확인하고 다시 시도해주세요.')
    } finally {
      locked.current = false
      setBusy(false)
    }
  }, [])

  const disable = useCallback(async () => {
    if (locked.current) return
    locked.current = true
    resumeEnable.current = false
    setBusy(true)
    setError('')
    try {
      await unregisterPushToken()
      setStatus('off')
    } catch {
      setError('알림을 끄지 못했어요. 연결을 확인하고 다시 시도해주세요.')
    } finally {
      locked.current = false
      setBusy(false)
    }
  }, [])

  const openSettings = useCallback(async () => {
    resumeEnable.current = true
    setError('')
    try {
      await Linking.openSettings()
    } catch {
      resumeEnable.current = false
      setError('휴대폰 설정에서 FireWatch 알림을 허용한 뒤 다시 시도해주세요.')
    }
  }, [])

  useEffect(() => {
    let active = true
    const refresh = async () => {
      if (locked.current) return
      if (resumeEnable.current) {
        resumeEnable.current = false
        await enable()
        return
      }
      try {
        const next = await getPushRegistrationStatus()
        if (active && !locked.current) setStatus(next)
      } catch {
        if (active && !locked.current) setStatus('error')
      }
    }
    void refresh()
    const subscription = AppState.addEventListener('change', state => { if (state === 'active') void refresh() })
    return () => { active = false; subscription.remove() }
  }, [enable])

  return { status, busy, error, enable, disable, openSettings }
}
