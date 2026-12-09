// expo-notifications의 getLastNotificationResponse는 웹에서 UnavailabilityError를 던지므로
// 웹 타겟에서는 항상 null을 반환한다(Metro .web 확장자 규칙).
export function useLastNotificationResponse() {
  return null
}
