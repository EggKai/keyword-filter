function updatePopup() {
  chrome.storage.local.get(['keywordMatches', 'emailOpen', 'autoScanEnabled', 'scanMode'], (data) => {
    const resultList = document.getElementById('keyword-results');
    const toggle = document.getElementById('auto-scan-toggle');
    const select = document.getElementById('scan-mode-select');

    resultList.innerHTML = '';

    if (!data.emailOpen) {
      const li = document.createElement('li');
      li.className = 'message';
      li.textContent = 'Please open an email to check keywords.';
      resultList.appendChild(li);
    } else if (data.keywordMatches && data.keywordMatches.length > 0) {
      data.keywordMatches.forEach(word => {
        const li = document.createElement('li');
        li.textContent = word;
        resultList.appendChild(li);
      });
    } else {
      const li = document.createElement('li');
      li.className = 'message';
      li.textContent = 'No keywords found in this email.';
      resultList.appendChild(li);
    }

    const autoEnabled = data.autoScanEnabled === true; // Default to false if undefined
    toggle.checked = autoEnabled;
    select.disabled = !autoEnabled;
    select.value = data.scanMode || 'older';
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('auto-scan-toggle');
  const select = document.getElementById('scan-mode-select');

  toggle.addEventListener('change', () => {
    const enabled = toggle.checked;
    chrome.storage.local.set({ autoScanEnabled: enabled });
    select.disabled = !enabled;
  });

  select.addEventListener('change', () => {
    const mode = select.value;
    chrome.storage.local.set({ scanMode: mode });
  });

  updatePopup();
});
