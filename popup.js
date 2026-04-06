// ========================================
// Password Generator - Popup Logic
// ========================================

(function () {
  'use strict';

  // Character sets
  const CHARS = {
    uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lowercase: 'abcdefghijklmnopqrstuvwxyz',
    digits: '0123456789',
    symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?'
  };

  const MAX_HISTORY = 50;

  // DOM references
  const passwordOutput = document.getElementById('passwordOutput');
  const regenerateBtn = document.getElementById('regenerateBtn');
  const copyBtn = document.getElementById('copyBtn');
  const strengthBar = document.getElementById('strengthBar');
  const strengthLabel = document.getElementById('strengthLabel');
  const lengthSlider = document.getElementById('lengthSlider');
  const lengthValue = document.getElementById('lengthValue');
  const optUppercase = document.getElementById('optUppercase');
  const optLowercase = document.getElementById('optLowercase');
  const optDigits = document.getElementById('optDigits');
  const optSymbols = document.getElementById('optSymbols');
  const excludeChars = document.getElementById('excludeChars');
  const generateCopyBtn = document.getElementById('generateCopyBtn');
  const historyList = document.getElementById('historyList');
  const historyEmpty = document.getElementById('historyEmpty');
  const historyActions = document.getElementById('historyActions');
  const deleteAllBtn = document.getElementById('deleteAllBtn');
  const tabs = document.querySelectorAll('.tab');
  const generatorTab = document.getElementById('generatorTab');
  const historyTab = document.getElementById('historyTab');

  // ---- Password Generation ----

  function getCharPool() {
    let pool = '';
    if (optUppercase.checked) pool += CHARS.uppercase;
    if (optLowercase.checked) pool += CHARS.lowercase;
    if (optDigits.checked) pool += CHARS.digits;
    if (optSymbols.checked) pool += CHARS.symbols;

    // Remove excluded characters
    const excluded = excludeChars.value;
    if (excluded) {
      pool = pool.split('').filter(function (c) {
        return excluded.indexOf(c) === -1;
      }).join('');
    }

    return pool;
  }

  function getSelectedTypes() {
    var types = [];
    if (optUppercase.checked) types.push('uppercase');
    if (optLowercase.checked) types.push('lowercase');
    if (optDigits.checked) types.push('digits');
    if (optSymbols.checked) types.push('symbols');
    return types;
  }

  function secureRandom(max) {
    var array = new Uint32Array(1);
    crypto.getRandomValues(array);
    return array[0] % max;
  }

  function generatePassword() {
    var length = parseInt(lengthSlider.value, 10);
    var pool = getCharPool();

    if (!pool.length) {
      passwordOutput.value = 'Select at least one option';
      updateStrength('');
      return '';
    }

    var selectedTypes = getSelectedTypes();
    var excluded = excludeChars.value;
    var password = '';

    // Ensure at least one character from each selected type
    selectedTypes.forEach(function (type) {
      var chars = CHARS[type];
      if (excluded) {
        chars = chars.split('').filter(function (c) {
          return excluded.indexOf(c) === -1;
        }).join('');
      }
      if (chars.length) {
        password += chars[secureRandom(chars.length)];
      }
    });

    // Fill remaining length from full pool
    while (password.length < length) {
      password += pool[secureRandom(pool.length)];
    }

    // Shuffle the password (Fisher-Yates)
    var arr = password.split('');
    for (var i = arr.length - 1; i > 0; i--) {
      var j = secureRandom(i + 1);
      var temp = arr[i];
      arr[i] = arr[j];
      arr[j] = temp;
    }

    password = arr.join('');
    passwordOutput.value = password;
    updateStrength(password);
    return password;
  }

  // ---- Strength Calculation ----

  function calculateStrength(password) {
    if (!password) return { level: 0, label: '', color: '' };

    var length = password.length;
    var hasUpper = /[A-Z]/.test(password);
    var hasLower = /[a-z]/.test(password);
    var hasDigit = /[0-9]/.test(password);
    var hasSymbol = /[^A-Za-z0-9]/.test(password);
    var typeCount = (hasUpper ? 1 : 0) + (hasLower ? 1 : 0) + (hasDigit ? 1 : 0) + (hasSymbol ? 1 : 0);

    if (length < 8 || typeCount <= 1) {
      return { level: 1, label: 'Weak', color: 'var(--color-weak)' };
    }
    if (length < 12 && typeCount >= 2) {
      return { level: 2, label: 'Medium', color: 'var(--color-medium)' };
    }
    if (length < 16 && typeCount >= 3) {
      return { level: 3, label: 'Strong', color: 'var(--color-strong)' };
    }
    return { level: 4, label: 'Very Strong', color: 'var(--color-very-strong)' };
  }

  function updateStrength(password) {
    var strength = calculateStrength(password);
    var widths = [0, 25, 50, 75, 100];
    strengthBar.style.width = widths[strength.level] + '%';
    strengthBar.style.backgroundColor = strength.color;
    strengthLabel.textContent = strength.label;
    strengthLabel.style.color = strength.color;
  }

  // ---- Clipboard ----

  function copyToClipboard(text) {
    return navigator.clipboard.writeText(text).then(function () {
      return true;
    }).catch(function () {
      // Fallback
      var textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      var result = document.execCommand('copy');
      document.body.removeChild(textarea);
      return result;
    });
  }

  function showCopiedFeedback() {
    var copyIcon = copyBtn.querySelector('.copy-icon');
    var checkIcon = copyBtn.querySelector('.check-icon');
    copyBtn.classList.add('copied');
    copyIcon.classList.add('hidden');
    checkIcon.classList.remove('hidden');

    setTimeout(function () {
      copyBtn.classList.remove('copied');
      copyIcon.classList.remove('hidden');
      checkIcon.classList.add('hidden');
    }, 1500);
  }

  function showToast(message) {
    var existing = document.querySelector('.toast');
    if (existing) existing.remove();

    var toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    document.body.appendChild(toast);

    requestAnimationFrame(function () {
      toast.classList.add('show');
    });

    setTimeout(function () {
      toast.classList.remove('show');
      setTimeout(function () { toast.remove(); }, 300);
    }, 1500);
  }

  // ---- History ----

  function getHistory() {
    return new Promise(function (resolve) {
      if (typeof chrome !== 'undefined' && chrome.storage) {
        chrome.storage.local.get('passwordHistory', function (data) {
          resolve(data.passwordHistory || []);
        });
      } else {
        // Fallback for testing outside extension
        var stored = localStorage.getItem('passwordHistory');
        resolve(stored ? JSON.parse(stored) : []);
      }
    });
  }

  function saveHistory(history) {
    return new Promise(function (resolve) {
      if (typeof chrome !== 'undefined' && chrome.storage) {
        chrome.storage.local.set({ passwordHistory: history }, resolve);
      } else {
        localStorage.setItem('passwordHistory', JSON.stringify(history));
        resolve();
      }
    });
  }

  function addToHistory(password) {
    return getHistory().then(function (history) {
      var entry = {
        id: Date.now() + '-' + secureRandom(10000),
        password: password,
        timestamp: new Date().toISOString()
      };

      history.unshift(entry);
      if (history.length > MAX_HISTORY) {
        history = history.slice(0, MAX_HISTORY);
      }

      return saveHistory(history).then(function () {
        renderHistory(history);
      });
    });
  }

  function deleteFromHistory(id) {
    return getHistory().then(function (history) {
      history = history.filter(function (entry) {
        return entry.id !== id;
      });
      return saveHistory(history).then(function () {
        renderHistory(history);
      });
    });
  }

  function clearHistory() {
    return saveHistory([]).then(function () {
      renderHistory([]);
    });
  }

  function formatTimestamp(isoString) {
    var date = new Date(isoString);
    var day = String(date.getDate()).padStart(2, '0');
    var month = String(date.getMonth() + 1).padStart(2, '0');
    var year = date.getFullYear();
    var hours = String(date.getHours()).padStart(2, '0');
    var minutes = String(date.getMinutes()).padStart(2, '0');
    var seconds = String(date.getSeconds()).padStart(2, '0');
    return day + '/' + month + '/' + year + ', ' + hours + ':' + minutes + ':' + seconds;
  }

  function renderHistory(history) {
    historyList.innerHTML = '';

    if (!history.length) {
      historyEmpty.classList.remove('hidden');
      historyActions.classList.add('hidden');
      return;
    }

    historyEmpty.classList.add('hidden');
    historyActions.classList.remove('hidden');

    history.forEach(function (entry) {
      var div = document.createElement('div');
      div.className = 'history-entry';
      div.innerHTML =
        '<div class="history-info">' +
          '<div class="history-password">' + escapeHtml(entry.password) + '</div>' +
          '<div class="history-time">Generated on: ' + formatTimestamp(entry.timestamp) + '</div>' +
        '</div>' +
        '<button class="icon-btn copy-history-btn" title="Copy">' +
          '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
            '<rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>' +
            '<path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>' +
          '</svg>' +
        '</button>' +
        '<button class="icon-btn delete-btn" title="Delete">' +
          '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
            '<polyline points="3 6 5 6 21 6"/>' +
            '<path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>' +
          '</svg>' +
        '</button>';

      // Copy button
      div.querySelector('.copy-history-btn').addEventListener('click', function () {
        copyToClipboard(entry.password).then(function () {
          showToast('Copied to clipboard!');
        });
      });

      // Delete button
      div.querySelector('.delete-btn').addEventListener('click', function () {
        deleteFromHistory(entry.id);
      });

      historyList.appendChild(div);
    });
  }

  function escapeHtml(str) {
    var div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // ---- Confirm Dialog ----

  function showConfirmDialog(title, message) {
    return new Promise(function (resolve) {
      var overlay = document.createElement('div');
      overlay.className = 'confirm-overlay';
      overlay.innerHTML =
        '<div class="confirm-dialog">' +
          '<h3>' + title + '</h3>' +
          '<p>' + message + '</p>' +
          '<div class="confirm-buttons">' +
            '<button class="btn btn-secondary cancel-btn">Cancel</button>' +
            '<button class="btn btn-danger confirm-btn">Delete All</button>' +
          '</div>' +
        '</div>';

      overlay.querySelector('.cancel-btn').addEventListener('click', function () {
        overlay.remove();
        resolve(false);
      });

      overlay.querySelector('.confirm-btn').addEventListener('click', function () {
        overlay.remove();
        resolve(true);
      });

      overlay.addEventListener('click', function (e) {
        if (e.target === overlay) {
          overlay.remove();
          resolve(false);
        }
      });

      document.body.appendChild(overlay);
    });
  }

  // ---- Tab Switching ----

  function switchTab(tabName) {
    tabs.forEach(function (tab) {
      tab.classList.toggle('active', tab.dataset.tab === tabName);
    });
    generatorTab.classList.toggle('active', tabName === 'generator');
    historyTab.classList.toggle('active', tabName === 'history');

    if (tabName === 'history') {
      getHistory().then(renderHistory);
    }
  }

  // ---- Ensure at least one checkbox ----

  function enforceMinCheckbox() {
    var checkboxes = [optUppercase, optLowercase, optDigits, optSymbols];
    var checked = checkboxes.filter(function (cb) { return cb.checked; });

    if (checked.length === 1) {
      checked[0].disabled = true;
    } else {
      checkboxes.forEach(function (cb) { cb.disabled = false; });
    }
  }

  // ---- Slider track fill ----

  function updateSliderTrack() {
    var min = parseInt(lengthSlider.min, 10);
    var max = parseInt(lengthSlider.max, 10);
    var val = parseInt(lengthSlider.value, 10);
    var percent = ((val - min) / (max - min)) * 100;
    lengthSlider.style.background =
      'linear-gradient(to right, var(--color-primary-start) 0%, var(--color-primary-end) ' +
      percent + '%, var(--color-border) ' + percent + '%)';
  }

  // ---- Event Listeners ----

  // Tabs
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      switchTab(tab.dataset.tab);
    });
  });

  // Length slider
  lengthSlider.addEventListener('input', function () {
    lengthValue.textContent = lengthSlider.value;
    updateSliderTrack();
    generatePassword();
  });

  // Character option checkboxes
  [optUppercase, optLowercase, optDigits, optSymbols].forEach(function (checkbox) {
    checkbox.addEventListener('change', function () {
      enforceMinCheckbox();
      generatePassword();
    });
  });

  // Exclude characters
  excludeChars.addEventListener('input', function () {
    generatePassword();
  });

  // Regenerate button
  regenerateBtn.addEventListener('click', function () {
    generatePassword();
  });

  // Copy button
  copyBtn.addEventListener('click', function () {
    var password = passwordOutput.value;
    if (!password || password === 'Select at least one option') return;

    copyToClipboard(password).then(function () {
      showCopiedFeedback();
      showToast('Copied to clipboard!');
      addToHistory(password);
    });
  });

  // Generate & Copy button
  generateCopyBtn.addEventListener('click', function () {
    var password = generatePassword();
    if (!password) return;

    copyToClipboard(password).then(function () {
      showCopiedFeedback();
      showToast('Password generated & copied!');
      addToHistory(password);
    });
  });

  // Delete all button
  deleteAllBtn.addEventListener('click', function () {
    showConfirmDialog(
      'Delete All History',
      'Are you sure you want to delete all password history? This cannot be undone.'
    ).then(function (confirmed) {
      if (confirmed) {
        clearHistory();
        showToast('History cleared');
      }
    });
  });

  // ---- Initialize ----
  enforceMinCheckbox();
  updateSliderTrack();
  generatePassword();
})();
