import browserAPI from './browserAPI';

browserAPI.runtime.onInstalled.addListener(() => {
  browserAPI.storage.local.remove(['token', 'login', 'maxAge']);
});

browserAPI.runtime.onMessage.addListener((message, sender) => {
  if (sender.id !== browserAPI.runtime.id || !sender.tab || !sender.url) return;
  let senderUrl;
  try { senderUrl = new URL(sender.url); } catch { return; }
  if (message?.action === 'createNotification' && senderUrl.origin === 'https://projects.intra.42.fr' &&
      typeof message.message === 'string' && message.message.length > 0 && message.message.length <= 500) {
    browserAPI.notifications.create({ type: 'basic', iconUrl: '/icons/logo128.png', title: '42IntraTools', message: message.message });
  }
});
