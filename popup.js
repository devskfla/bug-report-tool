const FIELD_KEYS = ['Summary', 'Frequency', 'PreCondition', 'Steps', 'ActualResult', 'ExpectedResult'];
const INPUT_IDS = FIELD_KEYS.map(k => `input${k}`);

document.addEventListener('DOMContentLoaded', () => {
  const translateBtn = document.getElementById('translateBtn');
  const copyBtn = document.getElementById('copyBtn');
  const themeToggle = document.getElementById('themeToggle');

  // 테마 초기화 및 토글
  initTheme();
  if (themeToggle) {
    themeToggle.addEventListener('click', toggleTheme);
  }

  // Tab 키로 다음 필드로 이동 (IME 조합 중일 땐 건너뜀 - 마지막 글자가 다음 필드로 넘어가는 현상 방지)
  INPUT_IDS.forEach((id, index) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('keydown', (e) => {
        if (e.key !== 'Tab') return;
        if (e.isComposing) return; // 한글 등 IME 조합 중이면 Tab 처리 안 함

        e.preventDefault();
        if (e.shiftKey) {
          const prev = document.getElementById(INPUT_IDS[index - 1]);
          if (prev) prev.focus();
        } else {
          const next = document.getElementById(INPUT_IDS[index + 1]);
          if (next) next.focus();
        }
      });
    }
  });

  translateBtn.addEventListener('click', async () => {
    const hasInput = FIELD_KEYS.some(key => {
      const el = document.getElementById(`input${key}`);
      return el && el.value.trim();
    });

    if (!hasInput) {
      return;
    }

    setLoading(true);
    clearOutputs();
    setOutputPlaceholder('번역 중...');

    try {
      const results = await translateAllFields();
      FIELD_KEYS.forEach(key => {
        const outputEl = document.getElementById(`output${key}`);
        if (outputEl && results[key] !== undefined) {
          let value = results[key];
          if (key === 'Steps' && value) {
            value = formatStepsWithNumbers(value);
          }
          outputEl.value = value;
          outputEl.placeholder = '번역 결과';
        }
      });
      copyBtn.disabled = false;
    } catch (error) {
      setOutputPlaceholder(`번역 실패: ${error.message}`);
    } finally {
      setLoading(false);
    }
  });

  copyBtn.addEventListener('click', () => {
    const text = buildFullOutput();
    if (text) {
      navigator.clipboard.writeText(text).then(() => {
        const originalText = copyBtn.textContent;
        copyBtn.textContent = '복사됨!';
        setTimeout(() => {
          copyBtn.textContent = originalText;
        }, 1500);
      });
    }
  });

  const refreshBtn = document.getElementById('refreshBtn');
  if (refreshBtn) {
    refreshBtn.addEventListener('click', () => {
      clearAllFields();
      copyBtn.disabled = true;
    });
  }

  function setLoading(loading) {
    translateBtn.disabled = loading;
    translateBtn.classList.toggle('loading', loading);
  }
});

async function initTheme() {
  try {
    const { theme } = await chrome.storage.local.get('theme');
    applyTheme(theme || 'system');
  } catch {
    applyTheme('system');
  }
}

function applyTheme(theme) {
  const root = document.documentElement;
  const toggle = document.getElementById('themeToggle');
  if (theme === 'dark') {
    root.setAttribute('data-theme', 'dark');
    if (toggle) {
      toggle.textContent = '☀️';
      toggle.title = '라이트 모드로 전환';
    }
  } else {
    if (theme === 'light') {
      root.setAttribute('data-theme', 'light');
    } else {
      root.removeAttribute('data-theme');
    }
    const showingDark = theme === 'light' ? false : window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (toggle) {
      toggle.textContent = showingDark ? '☀️' : '🌙';
      toggle.title = showingDark ? '라이트 모드로 전환' : '다크 모드로 전환';
    }
  }
}

function getEffectiveTheme() {
  const root = document.documentElement;
  const manual = root.getAttribute('data-theme');
  if (manual === 'dark') return 'dark';
  if (manual === 'light') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

async function toggleTheme() {
  const current = getEffectiveTheme();
  const next = current === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  try {
    await chrome.storage.local.set({ theme: next });
  } catch (e) {
    console.warn('Theme preference not saved:', e);
  }
}

function clearOutputs() {
  FIELD_KEYS.forEach(key => {
    const el = document.getElementById(`output${key}`);
    if (el) el.value = '';
  });
}

function clearAllFields() {
  FIELD_KEYS.forEach(key => {
    const inputEl = document.getElementById(`input${key}`);
    const outputEl = document.getElementById(`output${key}`);
    if (inputEl) inputEl.value = '';
    if (outputEl) {
      outputEl.value = '';
      outputEl.placeholder = '번역 결과';
    }
  });
}

function setOutputPlaceholder(text) {
  FIELD_KEYS.forEach(key => {
    const el = document.getElementById(`output${key}`);
    if (el) el.placeholder = text;
  });
}

async function translateAllFields() {
  const results = {};
  const promises = FIELD_KEYS.map(async key => {
    const inputEl = document.getElementById(`input${key}`);
    const text = inputEl?.value?.trim() || '';
    if (text) {
      results[key] = await translateKoreanToEnglish(text);
    } else {
      results[key] = '';
    }
  });
  await Promise.all(promises);
  return results;
}

function formatStepsWithNumbers(text) {
  const lines = text.split(/\n/).filter(line => line.trim());
  if (lines.length <= 1) return text;
  return lines.map((line, i) => `${i + 1}. ${line.trim()}`).join('\n');
}

function buildFullOutput() {
  const labels = {
    Summary: 'Summary',
    Frequency: 'Frequency',
    PreCondition: 'Pre-Condition',
    Steps: 'Steps',
    ActualResult: 'Actual Result',
    ExpectedResult: 'Expected Result'
  };

  const divider = '\n──────────────\n';

  const englishParts = [];
  const koreanParts = [];
  FIELD_KEYS.forEach(key => {
    const outputEl = document.getElementById(`output${key}`);
    const inputEl = document.getElementById(`input${key}`);
    const engValue = outputEl?.value?.trim() || '';
    const korValue = inputEl?.value?.trim() || '';
    const label = labels[key];
    if (engValue || korValue) {
      if (engValue) {
        englishParts.push(`[${label}]\n${engValue}`);
      }
      if (korValue) {
        const formattedKor = key === 'Steps' ? formatStepsWithNumbers(korValue) : korValue;
        koreanParts.push(`[${label}]\n${formattedKor}`);
      }
    }
  });

  const sections = [];
  if (englishParts.length) sections.push(englishParts.join('\n\n'));
  if (koreanParts.length) sections.push(koreanParts.join('\n\n'));
  return sections.join(divider);
}

async function translateKoreanToEnglish(text) {
  const encodedText = encodeURIComponent(text);
  const url = `https://api.mymemory.translated.net/get?q=${encodedText}&langpair=ko|en`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error('번역 API 요청 실패');
  }

  const data = await response.json();

  if (data.responseStatus !== 200) {
    throw new Error(data.responseDetails || '번역에 실패했습니다.');
  }

  return data.responseData.translatedText;
}
