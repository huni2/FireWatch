// Gemini 브리핑 텍스트(##/### 헤더, **볼드**, --- 구분선)를 최소 렌더링한다 —
// web/src/lib/markdownLite.tsx와 같은 패턴만 처리하는 RN 버전.
import type { ReactNode } from 'react'
import { Text, View } from 'react-native'
import { useTheme } from './theme'

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? (
      <Text key={`${keyPrefix}-${i}`} style={{ fontWeight: '800' }}>{part.slice(2, -2)}</Text>
    ) : (
      <Text key={`${keyPrefix}-${i}`}>{part}</Text>
    ),
  )
}

export function MarkdownLite({ text }: { text: string }) {
  const { colors } = useTheme()
  return (
    <View>
      {text.split('\n').map((line, i) => {
        const key = `line-${i}`
        const trimmed = line.trim()

        if (trimmed === '---') return <View key={key} style={{ borderTopWidth: 1, borderTopColor: colors.border, marginVertical: 12 }} />
        if (trimmed === '') return <View key={key} style={{ height: 8 }} />

        const headerMatch = trimmed.match(/^#{1,6}\s+(.*)/)
        if (headerMatch) {
          return (
            <Text key={key} selectable style={{ fontSize: 17, fontWeight: '800', color: colors.text, marginTop: 12, marginBottom: 4 }}>
              {renderInline(headerMatch[1], key)}
            </Text>
          )
        }

        return (
          <Text key={key} selectable style={{ fontSize: 15, lineHeight: 24, color: colors.text, marginVertical: 1 }}>
            {renderInline(line, key)}
          </Text>
        )
      })}
    </View>
  )
}
