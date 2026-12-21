// Runs only in the iOS and Android apps (built with PUBLIC_NATIVE=1; see capacitor.config.ts).
// The daily review reminder: a local notification at a time the reader picks. Nothing leaves the device.
import { LocalNotifications } from '@capacitor/local-notifications';
import * as store from './store';
import { reminderText, parseTime } from './reminder';

const ID = 1;
const BASE = document.documentElement.dataset.base || '/';
const ui = (zh: string, en: string) => `<span data-ui="zh">${zh}</span><span data-ui="en" lang="en">${en}</span>`;

async function schedule(time: string) {
  const at = parseTime(time);
  if (!at) return;
  const [title, body] = reminderText(store.get().settings.lang);
  await LocalNotifications.cancel({ notifications: [{ id: ID }] });
  await LocalNotifications.schedule({
    notifications: [{ id: ID, title, body, schedule: { on: { hour: at.hour, minute: at.minute }, allowWhileIdle: true } }],
  });
}

async function setupReminder() {
  const card = document.querySelector<HTMLElement>('[data-reminder]');
  const toggle = card?.querySelector<HTMLInputElement>('[data-reminder-on]');
  const time = card?.querySelector<HTMLInputElement>('[data-reminder-time]');
  const note = card?.querySelector<HTMLElement>('[data-reminder-note]');
  if (card && toggle && time && note) {
    card.hidden = false;
    const saved = store.get().settings.remind;
    toggle.checked = Boolean(saved);
    time.value = saved || '20:00';
    time.disabled = !saved;
    const apply = async () => {
      if (!toggle.checked) {
        store.update((s) => { delete s.settings.remind; });
        time.disabled = true;
        await LocalNotifications.cancel({ notifications: [{ id: ID }] });
        note.innerHTML = '';
        return;
      }
      const perm = await LocalNotifications.requestPermissions();
      if (perm.display !== 'granted') {
        toggle.checked = false;
        time.disabled = true;
        note.innerHTML = ui('没有通知权限。可以在系统设置里给圣约学堂打开通知，再回来打开提醒。', 'Notifications are not allowed. Turn them on for Covenant Learn in the system settings, then switch the reminder on again.');
        return;
      }
      if (!parseTime(time.value)) time.value = '20:00';
      store.update((s) => { s.settings.remind = time.value; });
      time.disabled = false;
      await schedule(time.value);
      note.innerHTML = ui(`每天 ${time.value} 提醒你复习。`, `You will be reminded every day at ${time.value}.`);
    };
    toggle.addEventListener('change', () => void apply());
    time.addEventListener('change', () => void apply());
  }
  // Keep the scheduled reminder in step with the saved time and the reading language.
  const remind = store.get().settings.remind;
  if (remind) {
    const perm = await LocalNotifications.checkPermissions();
    if (perm.display === 'granted') await schedule(remind);
  }
  // Tapping the reminder opens today's review.
  await LocalNotifications.addListener('localNotificationActionPerformed', () => {
    location.href = `${BASE}review/`;
  });
}

void setupReminder().catch(() => { /* the plugin is missing in a browser: nothing to do */ });
