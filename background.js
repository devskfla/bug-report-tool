chrome.runtime.onInstalled.addListener(() => {
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });

  chrome.contextMenus.create({
    id: 'translate-korean-to-english',
    title: '한글을 영어로 번역',
    contexts: ['selection']
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === 'translate-korean-to-english' && info.selectionText) {
    try {
      const translatedText = await translateText(info.selectionText);

      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: showTranslationResult,
        args: [info.selectionText, translatedText]
      });
    } catch (error) {
      console.error('번역 실패:', error);
    }
  }
});

async function translateText(text) {
  const encodedText = encodeURIComponent(text);
  const url = `https://api.mymemory.translated.net/get?q=${encodedText}&langpair=ko|en`;

  const response = await fetch(url);
  const data = await response.json();

  if (data.responseStatus !== 200) {
    throw new Error(data.responseDetails || '번역 실패');
  }

  return data.responseData.translatedText;
}

function showTranslationResult(original, translated) {
  const existing = document.getElementById('korean-translate-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.id = 'korean-translate-toast';
  toast.innerHTML = `
    <div style="
      position: fixed;
      top: 20px;
      right: 20px;
      max-width: 400px;
      padding: 16px 20px;
      background: linear-gradient(135deg, #2c3e50 0%, #34495e 100%);
      color: white;
      border-radius: 12px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.2);
      z-index: 2147483647;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      font-size: 14px;
      line-height: 1.5;
      animation: translateFadeIn 0.3s ease;
    ">
      <div style="margin-bottom: 8px; font-weight: 600; font-size: 12px; opacity: 0.9;">한글 → 영어</div>
      <div style="margin-bottom: 12px; opacity: 0.8;">${original}</div>
      <div style="border-top: 1px solid rgba(255,255,255,0.2); padding-top: 12px; margin-bottom: 12px;">${translated}</div>
      <button style="
        width: 100%;
        padding: 8px;
        background: #4a90d9;
        color: white;
        border: none;
        border-radius: 6px;
        cursor: pointer;
        font-size: 13px;
      " id="copy-translation">복사</button>
    </div>
  `;

  const style = document.createElement('style');
  style.textContent = `
    @keyframes translateFadeIn {
      from { opacity: 0; transform: translateY(-10px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `;
  toast.appendChild(style);

  document.body.appendChild(toast);

  toast.querySelector('#copy-translation').addEventListener('click', () => {
    navigator.clipboard.writeText(translated);
    toast.querySelector('#copy-translation').textContent = '복사됨!';
    setTimeout(() => toast.remove(), 1000);
  });

  setTimeout(() => toast.remove(), 10000);
}
