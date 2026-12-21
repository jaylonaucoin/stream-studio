/**
 * Electron store configuration
 */
const electronStoreModule = require('electron-store');
const Store = electronStoreModule.default ?? electronStoreModule;

const store = new Store({
  defaults: {
    windowBounds: { width: 900, height: 700 },
    outputFolder: null,
    conversionHistory: [],
    settings: {
      notificationsEnabled: true,
      maxHistoryItems: 50,
      defaultMode: 'audio',
      defaultAudioFormat: 'mp3',
      defaultVideoFormat: 'mp4',
      defaultQuality: 'best',
      theme: 'dark',
      defaultSearchSite: 'youtube',
      defaultSearchLimit: 15,
      discogsToken: '',
    },
  },
});

module.exports = store;
