chrome.runtime.onInstalled.addListener(() => {
  console.log("Keyword email filter Extension Installed");
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'clickScanButton') {
    chrome.scripting.executeScript({
      target: { tabId: sender.tab.id },
      func: (selector) => {
        const btn = document.querySelector(selector);
        if (btn) btn.click();
      },
      args: [request.selector]
    });
  }
});

