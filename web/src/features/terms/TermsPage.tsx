// 웹에 이용약관 전문을 표시한다. 구조는 PrivacyPage와 동일(섹션 목차 + 본문).
import { Card, Space, Typography } from 'antd'
import terms from '../../../../shared/terms-of-service.json'
import './terms.css'

const { Title, Paragraph } = Typography

export function TermsPage() {
  return <Space direction="vertical" size={16} style={{ width: '100%' }}>
    <Title level={4} style={{ margin: 0 }}>이용약관</Title>
    <div className="terms-layout">
      <nav className="terms-toc" aria-label="이용약관 목차">
        {terms.sections.map((section, index) => <a key={section.title} href={`#terms-section-${index}`}>{section.title}</a>)}
      </nav>
      <Card className="hoverable-card">
        <Space direction="vertical" size={20} style={{ width: '100%' }}>
          <Paragraph type="secondary" style={{ margin: 0 }}>시행일자: {terms.effectiveDate}</Paragraph>
          <Paragraph style={{ margin: 0 }}>{terms.intro}</Paragraph>
          {terms.sections.map((section, index) => <section key={section.title} id={`terms-section-${index}`} className="terms-section">
            <Title level={5}>{section.title}</Title>
            {section.blocks.map((block, blockIndex) => block.kind === 'bullet'
              ? <ul key={blockIndex} style={{ marginBlock: 8 }}><li>{block.text}</li></ul>
              : <Paragraph key={blockIndex}>{block.text}</Paragraph>)}
          </section>)}
        </Space>
      </Card>
    </div>
  </Space>
}
