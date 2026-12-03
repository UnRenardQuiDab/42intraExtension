import React, { useEffect, useState } from 'react';
import { DatePicker, Flex, notification, Spin, Switch, Tag } from 'antd';
import { SyncOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import browserAPI from '../browserAPI';

const { RangePicker } = DatePicker;
const disabledMinutes = Array.from({ length: 60 }, (_, i) => i).filter(i => i % 15 !== 0);

export default function SlotSelector({ projectUrl }) {
  const [api, contextHolder] = notification.useNotification();
  const [dateRange, setDateRange] = useState(null);
  const [started, setStarted] = useState(false);
  const [calendar, setCalendar] = useState(null);
  const [error, setError] = useState('');
  const project = new URL(projectUrl).pathname.split('/').filter(Boolean).slice(-2, -1)[0];

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(projectUrl, { credentials: 'include', signal: controller.signal });
        if (!response.ok || response.redirected) throw new Error('Unable to load the project calendar. Check your Intra session.');
        const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
        const element = doc.getElementById('calendar');
        const indexUrl = element?.getAttribute('data-index-url');
        const duration = Number(element?.getAttribute('data-duration'));
        if (!indexUrl || !Number.isFinite(duration) || duration <= 0) throw new Error('No evaluation calendar is available for this project.');
        const url = new URL(indexUrl, 'https://projects.intra.42.fr');
        if (url.origin !== 'https://projects.intra.42.fr') throw new Error('Invalid calendar address.');
        setCalendar({ url: url.href, duration });
      } catch (err) {
        if (!controller.signal.aborted) setError(err.message || 'Unable to load the project calendar.');
      }
    }
    load();
    return () => controller.abort();
  }, [projectUrl]);

  useEffect(() => {
    if (!started || !calendar || !dateRange?.[0] || !dateRange?.[1]) return;
    let stopped = false;
    let timer;
    const controller = new AbortController();
    const stop = text => {
      if (stopped) return;
      setStarted(false);
      if (text) api.error({ message: 'Slot lookup stopped', description: text, placement: 'topRight', duration: 0 });
    };
    async function poll() {
      if (dayjs().isAfter(dateRange[1])) { stop('The selected date range has expired.'); return; }
      try {
        const url = new URL(calendar.url);
        url.searchParams.set('start', dateRange[0].format('YYYY-MM-DD'));
        url.searchParams.set('end', dateRange[1].add(1, 'day').format('YYYY-MM-DD'));
        const response = await fetch(url.href, { credentials: 'include', signal: controller.signal });
        if (stopped) return;
        if (response.status === 429) {
          const retry = response.headers.get('Retry-After');
          const seconds = Number(retry);
          const delay = retry && Number.isFinite(seconds) ? seconds * 1000 : Date.parse(retry) - Date.now();
          timer = setTimeout(poll, Math.max(5000, Number.isFinite(delay) ? delay : 5000));
          return;
        }
        if (!response.ok || response.redirected) throw new Error('The slot request failed. Check your Intra session.');
        const slots = await response.json();
        if (!Array.isArray(slots) || slots.some(slot => !slot || typeof slot.start !== 'string' || !dayjs(slot.start).isValid())) throw new Error('The slot response was invalid.');
        if (stopped) return;
        const slot = slots.find(item => {
          const start = dayjs(item.start);
          return !start.isBefore(dateRange[0]) && !start.add(calendar.duration * 15, 'minute').isAfter(dateRange[1]);
        });
        if (slot) {
          browserAPI.runtime.sendMessage({ action: 'createNotification', message: `You have a slot available for ${project} on ${dayjs(slot.start).format('DD-MM-YYYY HH:mm')}` });
          stop();
          return;
        }
        timer = setTimeout(poll, 5000);
      } catch (err) {
        if (!stopped) stop(err.message || 'Unable to check for slots.');
      }
    }
    poll();
    return () => { stopped = true; clearTimeout(timer); controller.abort(); };
  }, [started, calendar, dateRange, project, api]);

  return <Flex justify={calendar ? 'space-between' : 'center'} align="center" gap="5px">
    {contextHolder}
    {error ? <span role="status">{error}</span> : !calendar ? <Spin /> : <>
      <RangePicker disabled={started} format="DD-MM-YYYY HH:mm" disabledDate={date => date && date.isBefore(dayjs().startOf('day'))} disabledTime={() => ({ disabledMinutes: () => disabledMinutes })} showTime={{ hideDisabledOptions: true }} onChange={setDateRange} />
      <Flex gap="5px">{started && <Tag icon={<SyncOutlined spin />} color="processing">Checking for slots</Tag>}
        <Switch aria-label="Check for slots" disabled={!dateRange?.[0] || !dateRange?.[1] || dayjs().isAfter(dateRange[1])} onChange={setStarted} checked={started} />
      </Flex>
    </>}
  </Flex>;
}
