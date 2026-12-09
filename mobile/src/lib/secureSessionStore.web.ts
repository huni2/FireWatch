// expo-secure-store는 웹에서 빈 네이티브 모듈이라 전 메서드가 던진다 — AsyncStorage로 대체(Metro .web 확장자 규칙).
import AsyncStorage from '@react-native-async-storage/async-storage'

export const getItemAsync = (key: string) => AsyncStorage.getItem(key)
export const setItemAsync = (key: string, value: string) => AsyncStorage.setItem(key, value)
export const deleteItemAsync = (key: string) => AsyncStorage.removeItem(key)
