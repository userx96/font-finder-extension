chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.set({ isPickingEnabled: false, selectedFont: 'N/A' });
});

const injectScript = (tabId) => {
  chrome.scripting.executeScript({
    target: { tabId: tabId },
    files: ['content.js']
  }).catch(err => console.log('content.js yüklenemedi.:', err));

  chrome.scripting.insertCSS({
    target: { tabId: tabId },
    files: ['tooltip.css']
  }).catch(err => console.log('CSS yüklenemedi:', err));
};

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url && tab.url.startsWith('http')) {
    injectScript(tabId);
  }
});

chrome.runtime.onStartup.addListener(() => {
  chrome.tabs.query({ url: ['http://*/*', 'https://*/*'] }, (tabs) => {
    tabs.forEach(tab => injectScript(tab.id));
  });
});
