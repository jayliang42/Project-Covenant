import type { CapacitorConfig } from '@capacitor/cli';

// The iOS and Android apps bundle the same site, built at the root path with PUBLIC_NATIVE=1
// (`npm run build:native`). Links to other hosts, such as the library site, open in the system browser.
const config: CapacitorConfig = {
  appId: 'ai.sojii.covenantlearn',
  appName: '圣约学堂',
  webDir: 'dist-native',
  backgroundColor: '#f7f4ee',
  plugins: {
    LocalNotifications: {
      smallIcon: 'ic_stat_notify',
      iconColor: '#1f3a5f',
    },
  },
};

export default config;
