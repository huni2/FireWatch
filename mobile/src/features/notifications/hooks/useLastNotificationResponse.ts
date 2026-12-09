// 알림 탭으로 앱이 열렸을 때의 응답을 구독한다(네이티브 전용 — 웹은 .web.ts 참고).
import * as Notifications from 'expo-notifications'

export function useLastNotificationResponse() {
  return Notifications.useLastNotificationResponse()
}
