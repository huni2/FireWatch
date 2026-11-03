// 쿠키 미사용 사실과 로컬 저장소 사용 내역을 안내한다. 내용이 짧아 목차 없이 단일 카드로 표시.
import { Card, Space, Typography } from 'antd'
import policy from '../../../../shared/cookie-policy.json'

const { Title, Paragraph } = Typography

export function CookiesPage() {
  return <Space direction="vertical" size={16} style={{ width: '100%' }}>
    <Title level={4} style={{ margin: 0 }}>쿠키 정책</Title>
    <Card className="hoverable-card">
      <Space direction="vertical" size={20} style={{ width: '100%' }}>
        <Paragraph type="secondary" style={{ margin: 0 }}>시행일자: {policy.effectiveDate}</Paragraph>
        <Paragraph style={{ margin: 0 }}>{policy.intro}</Paragraph>
        {policy.sections.map((section, index) => <section key={section.title} id={`cookies-section-${index}`}>
          <Title level={5}>{section.title}</Title>
          {section.blocks.map((block, blockIndex) => block.kind === 'bullet'
            ? <ul key={blockIndex} style={{ marginBlock: 8 }}><li>{block.text}</li></ul>
            : <Paragraph key={blockIndex}>{block.text}</Paragraph>)}
        </section>)}
      </Space>
    </Card>
  </Space>
}
