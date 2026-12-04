import React from 'react';
import { createRoot } from 'react-dom/client';
import SlotSelector from '../slots/SlotSelector';
import { ConfigProvider, theme } from 'antd';

const actions = document.querySelector('.team-actions');
const projectUrl = actions?.querySelector('.btn-primary');
if (actions && projectUrl && !document.getElementById('intratools-slots')) {
  const root = document.createElement('div');
  root.id = 'intratools-slots';
  root.style.cssText = 'width:100%;margin-top:2vh';
  actions.appendChild(root);
  const dark = getComputedStyle(document.body).getPropertyValue('--container-background-color');
  createRoot(root).render(<ConfigProvider theme={{ algorithm: dark ? theme.darkAlgorithm : theme.lightAlgorithm }}><SlotSelector projectUrl={projectUrl.href} /></ConfigProvider>);
}
