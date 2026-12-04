import React from 'react';
import { createRoot } from 'react-dom/client';
import { Alert, Image, Typography } from 'antd';

const { Title, Paragraph, Link } = Typography;
createRoot(document.getElementById('root')).render(<div style={{ width: 320, padding: 16 }}>
  <Image src="/icons/logo128.png" width={48} preview={false} alt="42 IntraTools" />
  <Title level={4}>42 IntraTools</Title>
  <Paragraph>Works automatically on supported 42 Intra pages using your existing Intra session.</Paragraph>
  <Paragraph>Preview profile pictures and look for evaluation slots.</Paragraph>
  <Alert type="info" showIcon message="Slot lookup sends notifications; it does not book evaluations." />
  <Paragraph style={{ marginTop: 12 }}><Link href="https://intra.42.fr/" target="_blank" rel="noreferrer">Open 42 Intra</Link></Paragraph>
</div>);
