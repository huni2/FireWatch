// 지표 칩 안에 넣는 초소형 추이 그래프 — 축·격자·포인터 없이 선 하나만 보여준다.
import { View } from 'react-native'
import { LineChart } from 'react-native-gifted-charts'

export function MetricSparkline({ values, color, width = 72, height = 28 }: { values: number[]; color: string; width?: number; height?: number }) {
  if (values.length < 2) return null
  const data = values.map(value => ({ value }))
  return (
    <View style={{ width, height }}>
      <LineChart
        data={data}
        width={width}
        height={height}
        thickness={1.6}
        color={color}
        curved
        hideDataPoints
        hideRules
        hideYAxisText
        yAxisThickness={0}
        xAxisThickness={0}
        initialSpacing={0}
        endSpacing={0}
        disableScroll
        isAnimated={false}
      />
    </View>
  )
}
