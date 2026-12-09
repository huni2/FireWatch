// Play 스토어 인앱 업데이트는 Android 전용 — sp-react-native-in-app-updates가 웹 번들을 깨서
// (네이티브 모듈 해석 실패) 웹 타겟에서는 이 아무것도 안 하는 버전으로 대체된다(Metro .web 확장자 규칙).
export function useInAppUpdate() {}
