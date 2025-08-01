let lastEmailId = '';

const wordlist = ['confidential', 'password', 'urgent', 'alert', 'verify'];

const exclusions = {
  'password': ['query= password', 'reset=password', 'password=', 'key=password'],
  // 'alert': ['email alert', 'alert=low'],
  'verify': ['verify the identity'],
};

const buttonMap = {
  'older': 'div[aria-label="Older"]',
  'newer': 'div[aria-label="Newer"]'
}

// Extracts a normalized version of the text
function normalizeWhitespace(text) {
  return text.replace(/\s+/g, ' ').trim().toLowerCase();
}

// Extracts Gmail email ID (thread ID or subject fallback)
function extractEmailId() {
  const subject = document.querySelector('.hP');
  return subject ? subject.getAttribute('data-thread-perm-id') || subject.textContent.trim() : null;
}

// Extracts email body text
function extractEmailText() {
  const emailBody = document.querySelector('.a3s.aiL');
  return emailBody ? emailBody.textContent.toLowerCase() : '';
}

// Auto-click Gmail (specified) button
function clickButton(button) {
  const clickableBtn = document.querySelector(button);
  if (clickableBtn) {
    // console.log('Clicking button...');
    clickableBtn.click();
  } else {
    console.log('button not found.');
  }
}

// Checks keywords against exclusions and stores the result
function checkKeywordsAndSave(autoScanEnabled, button) {
  const textRaw = extractEmailText();
  const text = normalizeWhitespace(textRaw);
  const foundKeywords = wordlist.filter((keyword) => {
    const keywordLC = keyword.toLowerCase();
    if (!text.includes(keywordLC)) return false;
    const keywordExclusions = exclusions[keywordLC] || [];
    for (const phrase of keywordExclusions) {
      if (text.includes(normalizeWhitespace(phrase))) {
        console.log(`Skipping "${keyword}" due to excluded phrase: "${phrase}"`);
        return false;
      }
    }
    return true;
  });
  const uniqueMatches = [...new Set(foundKeywords)];
  chrome.storage.local.set({
    keywordMatches: uniqueMatches,
    emailOpen: true
  });
  if (uniqueMatches.length === 0) {
    console.log('No keywords found.');
    if (autoScanEnabled) {
      clickButton(buttonMap[button]);
      chrome.storage.local.get('autoScanEnabled', (data) => {
      const autoScanEnabled = !!data.autoScanEnabled;
      checkKeywordsAndSave(autoScanEnabled);
    });
    }
  } else {
    console.log('Keywords found:', uniqueMatches);
  }
}

// Checks the currently opened email and processes it
function handleEmailCheck() {
  const emailBody = document.querySelector('.a3s.aiL');
  if (!emailBody) {
    chrome.storage.local.set({ keywordMatches: [], emailOpen: false });
    return;
  }
  const emailId = extractEmailId();
  if (emailId && emailId !== lastEmailId) {
    lastEmailId = emailId;
    chrome.storage.local.get('autoScanEnabled', (data) => {
      const autoScanEnabled = !!data.autoScanEnabled; //converts to boolean
      chrome.storage.local.get('scanMode', (data) => {
        const scanMode = data.scanMode || 'older'; //defaults to older
        checkKeywordsAndSave(autoScanEnabled, scanMode);
      });
    });
  }
}

// Observe Gmail DOM changes
const observer = new MutationObserver(() => {
  handleEmailCheck();
});

observer.observe(document.body, { childList: true, subtree: true });

// Also run once on page load
window.addEventListener('load', () => {
  handleEmailCheck();
});
