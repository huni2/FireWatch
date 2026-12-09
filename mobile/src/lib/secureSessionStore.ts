// 로그인 세션 토큰 저장소(네이티브 — 웹 전용 구현은 .web.ts 참고).
import * as SecureStore from 'expo-secure-store'

export const getItemAsync = (key: string) => SecureStore.getItemAsync(key)
export const setItemAsync = (key: string, value: string) => SecureStore.setItemAsync(key, value)
export const deleteItemAsync = (key: string) => SecureStore.deleteItemAsync(key)
