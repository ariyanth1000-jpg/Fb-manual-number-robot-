// ==UserScript==
// @name         Tamim Auto Facebook.
// @namespace    https://viayoo.com/xp5r70
// @version      100.0
// @description  Tabbed UI, manual number checking, auto registration, success tracking.
// @author       You
// @match        https://m.facebook.com/*
// @match        https://www.facebook.com/*
// @match        https://limited.facebook.com/*
// @run-at       document-end
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_deleteValue
// ==/UserScript==

(function() {
    'use strict';

    // ==================== User Agents (20 devices) ====================
    const userAgents = [
        "Mozilla/5.0 (Linux; Android 13; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/112.0.0.0 Mobile Safari/537.36",
        "Mozilla/5.0 (iPhone; CPU iPhone OS 16_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.5 Mobile/15E148 Safari/604.1",
        "Mozilla/5.0 (Linux; Android 12; Pixel 6 Pro) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/110.0.0.0 Mobile Safari/537.36",
        "Mozilla/5.0 (iPhone; CPU iPhone OS 15_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.7 Mobile/15E148 Safari/604.1",
        "Mozilla/5.0 (Linux; Android 11; SM-A525F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/109.0.0.0 Mobile Safari/537.36",
        "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/113.0.0.0 Mobile Safari/537.36",
        "Mozilla/5.0 (Linux; Android 14; SM-S928B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Mobile Safari/537.36",
        "Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Mobile/15E148 Safari/604.1",
        "Mozilla/5.0 (Linux; Android 12; SM-G991B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Mobile Safari/537.36",
        "Mozilla/5.0 (iPhone; CPU iPhone OS 14_8 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.8 Mobile/15E148 Safari/604.1",
        "Mozilla/5.0 (Linux; Android 13; M2101K7AG) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/117.0.0.0 Mobile Safari/537.36",
        "Mozilla/5.0 (iPhone; CPU iPhone OS 16_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.2 Mobile/15E148 Safari/604.1",
        "Mozilla/5.0 (Linux; Android 11; Redmi Note 10) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/108.0.0.0 Mobile Safari/537.36",
        "Mozilla/5.0 (iPhone; CPU iPhone OS 15_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.4 Mobile/15E148 Safari/604.1",
        "Mozilla/5.0 (Linux; Android 14; Pixel 8 Pro) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
        "Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Mobile/15E148 Safari/604.1",
        "Mozilla/5.0 (Linux; Android 12; SM-A325F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/116.0.0.0 Mobile Safari/537.36",
        "Mozilla/5.0 (Linux; Android 13; Infinix X6815) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Mobile Safari/537.36",
        "Mozilla/5.0 (iPhone; CPU iPhone OS 16_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.7 Mobile/15E148 Safari/604.1",
        "Mozilla/5.0 (Linux; Android 14; SM-A546B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Mobile Safari/537.36"
    ];

    let currentUA = getStorage('fb_current_ua');
    if (!currentUA) {
        currentUA = userAgents[Math.floor(Math.random() * userAgents.length)];
        setStorage('fb_current_ua', currentUA);
    }
    try {
        Object.defineProperty(navigator, 'userAgent', { get: function () { return currentUA; } });
        Object.defineProperty(navigator, 'appVersion', { get: function () { return currentUA.replace('Mozilla/', ''); } });
    } catch(e) {}

    // ==================== Config ====================
    const STORAGE_KEY_PASSWORD = 'fb_reg_password';
    const STORAGE_KEY_FRESH_PHONE = 'fb_fresh_phone_number';
    const STORAGE_KEY_STATE = 'fb_script_state';
    const STORAGE_KEY_UI_POS = 'fb_ui_position';
    const STORAGE_KEY_INPUT_NUMBERS = 'fb_input_numbers';
    const STORAGE_KEY_SUCCESS_NUMBERS = 'fb_success_numbers';
    const STORAGE_KEY_IS_RUNNING = 'fb_is_running';
    const STORAGE_KEY_CHECKING_NUM = 'fb_checking_number';
    const STORAGE_KEY_ACTIVE_TAB = 'fb_active_tab';

    const firstNames = ["John","Emma","Michael","Olivia","William","Ava","James","Isabella","Oliver","Sophia","Liam","Mia","Noah","Charlotte","Ethan","Amelia","David","Riley","Daniel","Zoe"];
    const lastNames = ["Smith","Johnson","Williams","Brown","Jones","Garcia","Miller","Davis","Rodriguez","Martinez","Hernandez","Lopez","Gonzalez","Wilson","Anderson","Thomas","Taylor","Moore","Jackson","Martin"];

    // ==================== Storage ====================
    function setStorage(k, v) { if (typeof GM_setValue === 'function') GM_setValue(k, v); else localStorage.setItem(k, v); }
    function getStorage(k) { if (typeof GM_getValue === 'function') return GM_getValue(k, null); else return localStorage.getItem(k); }
    function removeStorage(k) { if (typeof GM_deleteValue === 'function') GM_deleteValue(k); else localStorage.removeItem(k); }

    // ==================== Number Helpers ====================
    function parseNumbers(text) {
        if (!text) return [];
        return text.split(/[\n,;\s]+/).map(n => n.replace(/\D/g, '').trim()).filter(n => n.length >= 10 && n.length <= 15);
    }
    function getInputNumbers() { return parseNumbers(getStorage(STORAGE_KEY_INPUT_NUMBERS) || ''); }
    function getSuccessNumbers() {
        try { return JSON.parse(getStorage(STORAGE_KEY_SUCCESS_NUMBERS) || '[]'); } catch(e) { return []; }
    }
    function removeFromInput(num) {
        const currentText = getStorage(STORAGE_KEY_INPUT_NUMBERS) || '';
        const lines = currentText.split('\n').filter(line => {
            const cleaned = line.replace(/\D/g, '');
            return cleaned !== num && cleaned !== '';
        });
        const newText = lines.join('\n');
        setStorage(STORAGE_KEY_INPUT_NUMBERS, newText);
        return newText;
    }
    function addToSuccessNumbers(num) {
        const success = getSuccessNumbers();
        if (!success.includes(num)) {
            success.unshift(num);
            setStorage(STORAGE_KEY_SUCCESS_NUMBERS, JSON.stringify(success));
        }
    }

    // ==================== UI ====================
    function createConsoleUI() {
        if (document.getElementById('floating-api-console')) return;

        const style = document.createElement('style');
        style.innerHTML = `
            #floating-api-console {
                position: fixed; top: 10px; left: 10px;
                width: 240px;
                background: rgba(15, 15, 15, 0.97); color: #00ff00;
                font-family: monospace; font-size: 10px; z-index: 9999999;
                border: 1px solid #00ff00; border-radius: 8px;
                display: flex; flex-direction: column;
                box-shadow: 0 4px 10px rgba(0,0,0,0.5);
                max-height: 85vh;
            }
            #fac-header {
                display: flex; justify-content: space-between; align-items: center;
                padding: 5px 7px; background: #222; color: #fff; font-weight: bold;
                cursor: grab; border-radius: 6px 6px 0 0; user-select: none;
            }
            .fac-body { padding: 6px; display: flex; flex-direction: column; gap: 5px; overflow-y: auto; }
            .fac-input-group { display: flex; flex-direction: column; gap: 2px; width: 100%; }
            .fac-input-group label { font-size: 9px; color: #aaa; }
            .fac-input-group input, .fac-input-group textarea {
                padding: 5px; font-size: 10px; border-radius: 4px; border: 1px solid #555;
                background: #222; color: #fff; outline: none; width: 100%; box-sizing: border-box;
                font-family: monospace;
            }
            .fac-input-group input:focus, .fac-input-group textarea:focus { border-color: #00ff00; }
            .fac-input-group textarea { resize: vertical; min-height: 60px; max-height: 140px; }

            .fac-tabs { display: flex; gap: 3px; }
            .fac-tab-btn {
                flex: 1; padding: 5px 3px; border: 1px solid #444;
                background: #1a1a1a; color: #888; border-radius: 4px;
                font-size: 9px; font-weight: bold; cursor: pointer;
                transition: all 0.15s;
                display: flex; justify-content: center; align-items: center; gap: 3px;
            }
            .fac-tab-btn.active { background: #00ff00; color: #000; border-color: #00ff00; }
            .fac-tab-btn .tab-badge {
                background: rgba(0,0,0,0.3); color: inherit; padding: 0 3px;
                border-radius: 8px; font-size: 8px; min-width: 14px; text-align: center;
            }

            .fac-tab-content { display: flex; flex-direction: column; gap: 4px; }
            .fac-tab-content.hidden { display: none; }

            #fac-hide-btn {
                background: #444; border: none; color: white; border-radius: 50%;
                width: 18px; height: 18px; font-size: 11px; line-height: 1;
                cursor: pointer; display: flex; justify-content: center; align-items: center;
            }
            #fac-restore-btn {
                position: fixed; top: 10px; left: 10px;
                width: 36px; height: 36px; background: #00ff00; border-radius: 50%;
                display: none; justify-content: center; align-items: center;
                color: black; font-weight: bold; font-size: 16px; z-index: 9999999;
                box-shadow: 0 2px 5px rgba(0,0,0,0.5); cursor: grab;
            }
            .fac-btn-row { display: flex; gap: 3px; }
            .fac-btn {
                flex: 1; border: none; padding: 5px; border-radius: 3px;
                font-size: 9px; font-weight: bold; cursor: pointer;
            }
            .fac-btn-start { background: #4caf50; color: white; }
            .fac-btn-start:disabled { background: #555; color: #999; cursor: not-allowed; }
            .fac-btn-stop { background: #dc3545; color: white; }
            .fac-btn-clear { background: #ff9800; color: black; }

            .fac-success-list {
                display: flex; flex-direction: column; gap: 3px;
                max-height: 200px; overflow-y: auto; padding: 1px;
            }
            .fac-success-item {
                background: #1e3a1e; padding: 4px 6px; border-radius: 4px;
                display: flex; justify-content: space-between; align-items: center;
                font-size: 10px; color: #4caf50; font-weight: bold;
                border-left: 2px solid #4caf50;
            }
            .fac-success-copy {
                background: #007bff; color: white; border: none;
                padding: 2px 6px; border-radius: 3px; font-size: 8px;
                cursor: pointer; font-weight: bold;
            }
            .fac-success-empty {
                color: #666; font-size: 9px; text-align: center; padding: 15px 5px;
                border: 1px dashed #333; border-radius: 4px;
            }
        `;
        document.head.appendChild(style);

        const savedPass = getStorage(STORAGE_KEY_PASSWORD) || '';
        const activeTab = getStorage(STORAGE_KEY_ACTIVE_TAB) || 'input';

        const consoleDiv = document.createElement('div');
        consoleDiv.id = 'floating-api-console';
        const savedPos = JSON.parse(getStorage(STORAGE_KEY_UI_POS) || '{"top":"10px","left":"10px"}');
        consoleDiv.style.top = savedPos.top;
        consoleDiv.style.left = savedPos.left;

        consoleDiv.innerHTML = `
            <div id="fac-header">
                <span>Tamim Auto Facebook</span>
                <button id="fac-hide-btn">−</button>
            </div>
            <div class="fac-body">
                <div class="fac-input-group">
                    <input type="text" id="fac-pass-input" value="${savedPass}" placeholder="Password">
                </div>

                <div class="fac-tabs">
                    <button class="fac-tab-btn" id="fac-tab-input" data-tab="input">
                        Input <span class="tab-badge" id="fac-input-badge">0</span>
                    </button>
                    <button class="fac-tab-btn" id="fac-tab-output" data-tab="output">
                        Output <span class="tab-badge" id="fac-success-badge">0</span>
                    </button>
                </div>

                <div class="fac-tab-content" id="fac-content-input">
                    <div class="fac-input-group">
                        <textarea id="fac-numbers-input" placeholder="Paste numbers (one per line)..."></textarea>
                    </div>
                    <div class="fac-btn-row">
                        <button class="fac-btn fac-btn-start" id="fac-start-btn">Start</button>
                        <button class="fac-btn fac-btn-stop" id="fac-stop-btn" style="display:none;">Stop</button>
                        <button class="fac-btn fac-btn-clear" id="fac-clear-btn">Clear</button>
                    </div>
                </div>

                <div class="fac-tab-content hidden" id="fac-content-output">
                    <div class="fac-success-list" id="fac-success-list">
                        <div class="fac-success-empty">No success yet</div>
                    </div>
                    <button class="fac-btn fac-btn-clear" id="fac-clear-success-btn" style="width:100%;">Clear All</button>
                </div>
            </div>
        `;
        document.body.appendChild(consoleDiv);

        const restoreBtn = document.createElement('div');
        restoreBtn.id = 'fac-restore-btn';
        restoreBtn.innerHTML = '🟢';
        document.body.appendChild(restoreBtn);

        // Drag
        let isDragging = false, offsetX, offsetY;
        const header = document.getElementById('fac-header');
        header.addEventListener('mousedown', (e) => {
            isDragging = true;
            const rect = consoleDiv.getBoundingClientRect();
            offsetX = e.clientX - rect.left; offsetY = e.clientY - rect.top;
        });
        header.addEventListener('touchstart', (e) => {
            isDragging = true;
            const rect = consoleDiv.getBoundingClientRect();
            offsetX = e.touches[0].clientX - rect.left; offsetY = e.touches[0].clientY - rect.top;
        }, { passive: false });
        const onDrag = (e) => {
            if (!isDragging) return;
            e.preventDefault();
            const cx = e.touches ? e.touches[0].clientX : e.clientX;
            const cy = e.touches ? e.touches[0].clientY : e.clientY;
            consoleDiv.style.left = Math.max(0, Math.min(cx - offsetX, window.innerWidth - consoleDiv.offsetWidth)) + 'px';
            consoleDiv.style.top = Math.max(0, Math.min(cy - offsetY, window.innerHeight - consoleDiv.offsetHeight)) + 'px';
        };
        const stopDrag = () => {
            if (!isDragging) return;
            isDragging = false;
            setStorage(STORAGE_KEY_UI_POS, JSON.stringify({ top: consoleDiv.style.top, left: consoleDiv.style.left }));
        };
        document.addEventListener('mousemove', onDrag);
        document.addEventListener('touchmove', onDrag, { passive: false });
        document.addEventListener('mouseup', stopDrag);
        document.addEventListener('touchend', stopDrag);

        // Hide/Restore
        document.getElementById('fac-hide-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            consoleDiv.style.display = 'none';
            restoreBtn.style.top = consoleDiv.style.top; restoreBtn.style.left = consoleDiv.style.left;
            restoreBtn.style.display = 'flex';
        });
        restoreBtn.addEventListener('click', () => {
            restoreBtn.style.display = 'none'; consoleDiv.style.display = 'flex';
        });
        let isRestoreDragging = false, rOffsetX, rOffsetY;
        restoreBtn.addEventListener('mousedown', (e) => {
            isRestoreDragging = true;
            rOffsetX = e.clientX - restoreBtn.getBoundingClientRect().left;
            rOffsetY = e.clientY - restoreBtn.getBoundingClientRect().top;
        });
        restoreBtn.addEventListener('touchstart', (e) => {
            isRestoreDragging = true;
            rOffsetX = e.touches[0].clientX - restoreBtn.getBoundingClientRect().left;
            rOffsetY = e.touches[0].clientY - restoreBtn.getBoundingClientRect().top;
        }, { passive: false });
        document.addEventListener('mousemove', (e) => {
            if (!isRestoreDragging) return;
            restoreBtn.style.left = Math.max(0, Math.min(e.clientX - rOffsetX, window.innerWidth - 36)) + 'px';
            restoreBtn.style.top = Math.max(0, Math.min(e.clientY - rOffsetY, window.innerHeight - 36)) + 'px';
        });
        document.addEventListener('touchmove', (e) => {
            if (!isRestoreDragging) return;
            e.preventDefault();
            restoreBtn.style.left = Math.max(0, Math.min(e.touches[0].clientX - rOffsetX, window.innerWidth - 36)) + 'px';
            restoreBtn.style.top = Math.max(0, Math.min(e.touches[0].clientY - rOffsetY, window.innerHeight - 36)) + 'px';
        }, { passive: false });
        document.addEventListener('mouseup', () => isRestoreDragging = false);
        document.addEventListener('touchend', () => isRestoreDragging = false);

        document.getElementById('fac-pass-input').addEventListener('input', (e) => {
            setStorage(STORAGE_KEY_PASSWORD, e.target.value.trim());
        });

        const numbersInput = document.getElementById('fac-numbers-input');
        numbersInput.value = getStorage(STORAGE_KEY_INPUT_NUMBERS) || '';

        const updateInputBadge = () => {
            const nums = parseNumbers(numbersInput.value);
            document.getElementById('fac-input-badge').innerText = nums.length;
        };
        numbersInput.addEventListener('input', (e) => {
            setStorage(STORAGE_KEY_INPUT_NUMBERS, e.target.value);
            updateInputBadge();
        });
        updateInputBadge();

        function switchTab(tab) {
            const inputBtn = document.getElementById('fac-tab-input');
            const outputBtn = document.getElementById('fac-tab-output');
            const inputContent = document.getElementById('fac-content-input');
            const outputContent = document.getElementById('fac-content-output');
            if (tab === 'input') {
                inputBtn.classList.add('active');
                outputBtn.classList.remove('active');
                inputContent.classList.remove('hidden');
                outputContent.classList.add('hidden');
            } else {
                outputBtn.classList.add('active');
                inputBtn.classList.remove('active');
                outputContent.classList.remove('hidden');
                inputContent.classList.add('hidden');
            }
            setStorage(STORAGE_KEY_ACTIVE_TAB, tab);
        }
        document.getElementById('fac-tab-input').addEventListener('click', () => switchTab('input'));
        document.getElementById('fac-tab-output').addEventListener('click', () => switchTab('output'));
        switchTab(activeTab);

        document.getElementById('fac-start-btn').addEventListener('click', startChecking);
        document.getElementById('fac-stop-btn').addEventListener('click', stopChecking);
        document.getElementById('fac-clear-btn').addEventListener('click', () => {
            if (confirm('Clear all input numbers?')) {
                numbersInput.value = '';
                setStorage(STORAGE_KEY_INPUT_NUMBERS, '');
                updateInputBadge();
            }
        });
        document.getElementById('fac-clear-success-btn').addEventListener('click', () => {
            if (confirm('Clear all success numbers?')) {
                setStorage(STORAGE_KEY_SUCCESS_NUMBERS, '[]');
                renderSuccessList();
            }
        });

        renderSuccessList();
        updateButtonsForRunningState();
    }

    function renderSuccessList() {
        const list = document.getElementById('fac-success-list');
        const badge = document.getElementById('fac-success-badge');
        if (!list) return;
        const success = getSuccessNumbers();
        badge.innerText = success.length;
        if (success.length === 0) {
            list.innerHTML = '<div class="fac-success-empty">No success yet</div>';
            return;
        }
        list.innerHTML = '';
        success.forEach(num => {
            const item = document.createElement('div');
            item.className = 'fac-success-item';
            item.innerHTML = `<span>${num}</span><button class="fac-success-copy">Copy</button>`;
            item.querySelector('.fac-success-copy').onclick = () => copyToClipboard(num);
            list.appendChild(item);
        });
    }

    function updateInputBadge() {
        const badge = document.getElementById('fac-input-badge');
        if (!badge) return;
        badge.innerText = getInputNumbers().length;
    }

    function updateButtonsForRunningState() {
        const isRunning = getStorage(STORAGE_KEY_IS_RUNNING) === 'true';
        const startBtn = document.getElementById('fac-start-btn');
        const stopBtn = document.getElementById('fac-stop-btn');
        if (!startBtn || !stopBtn) return;
        startBtn.style.display = isRunning ? 'none' : 'block';
        stopBtn.style.display = isRunning ? 'block' : 'none';
    }

    // ==================== Control ====================
    function startChecking() {
        const input = document.getElementById('fac-numbers-input');
        const allNums = parseNumbers(input.value);
        if (allNums.length === 0) return;

        setStorage(STORAGE_KEY_INPUT_NUMBERS, input.value);
        setStorage(STORAGE_KEY_IS_RUNNING, 'true');
        setStorage(STORAGE_KEY_STATE, 'checking');
        updateButtonsForRunningState();

        setTimeout(() => {
            window.location.href = 'https://m.facebook.com/login/identify/';
        }, 200);
    }

    function stopChecking() {
        setStorage(STORAGE_KEY_IS_RUNNING, 'false');
        removeStorage(STORAGE_KEY_CHECKING_NUM);
        setStorage(STORAGE_KEY_STATE, 'idle');
        updateButtonsForRunningState();
    }

    // ==================== Identify Page ====================
    function runIdentifyPageCheck() {
        if (getStorage(STORAGE_KEY_IS_RUNNING) !== 'true') return;
        const inputNums = getInputNumbers();
        if (inputNums.length === 0) {
            stopChecking();
            return;
        }
        const nextNum = inputNums[0];
        setStorage(STORAGE_KEY_CHECKING_NUM, nextNum);
        fillIdentifyPage(nextNum);
    }

    function fillIdentifyPage(phoneNumber) {
        let attempts = 0;
        const tryFill = () => {
            if (getStorage(STORAGE_KEY_IS_RUNNING) !== 'true') return;
            const inputField = document.querySelector('input[name="email"]') || document.querySelector('input[type="text"]');
            if (inputField && inputField.offsetHeight > 0) {
                setReactInputValue(inputField, phoneNumber);
                setTimeout(() => {
                    const btns = Array.from(document.querySelectorAll('button, div[role="button"], input[type="submit"], a'));
                    const btn = btns.find(el => {
                        const t = (el.innerText || el.value || '').trim().toLowerCase();
                        return t === 'continue' || t === 'search';
                    });
                    if (btn) {
                        ultraAggressiveClick(btn);
                    } else {
                        inputField.focus();
                        inputField.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', keyCode: 13, bubbles: true }));
                        if (inputField.form) inputField.form.submit();
                    }
                    startResultCheck(phoneNumber);
                }, 80);
            } else if (attempts < 40) {
                attempts++;
                setTimeout(tryFill, 100);
            }
        };
        tryFill();
    }

    function startResultCheck(phoneNumber) {
        let checks = 0;
        const maxChecks = 250;
        const interval = setInterval(() => {
            if (getStorage(STORAGE_KEY_IS_RUNNING) !== 'true') {
                clearInterval(interval);
                return;
            }
            checks++;
            const pageText = document.body.innerText.toLowerCase();

            if (pageText.includes('create new account') || pageText.includes("couldn't find your account")) {
                clearInterval(interval);
                setStorage(STORAGE_KEY_FRESH_PHONE, phoneNumber);
                setStorage(STORAGE_KEY_STATE, 'reg_name');
                removeStorage(STORAGE_KEY_CHECKING_NUM);
                setTimeout(() => {
                    window.location.href = 'https://limited.facebook.com/reg/';
                }, 300);
                return;
            }

            if (!window.location.href.includes('/login/identify')) {
                clearInterval(interval);
                const newText = removeFromInput(phoneNumber);
                const inputEl = document.getElementById('fac-numbers-input');
                if (inputEl) inputEl.value = newText;
                updateInputBadge();
                if (getStorage(STORAGE_KEY_IS_RUNNING) === 'true') {
                    setTimeout(() => {
                        window.location.href = 'https://m.facebook.com/login/identify/';
                    }, 300);
                }
                return;
            }

            if (checks >= maxChecks) {
                clearInterval(interval);
                const newText = removeFromInput(phoneNumber);
                const inputEl = document.getElementById('fac-numbers-input');
                if (inputEl) inputEl.value = newText;
                updateInputBadge();
                if (getStorage(STORAGE_KEY_IS_RUNNING) === 'true') {
                    setTimeout(() => {
                        window.location.href = 'https://m.facebook.com/login/identify/';
                    }, 300);
                }
            }
        }, 30);
    }

    // ==================== Registration ====================
    let regFinalized = false;

    function handleRegPage() {
        let isProcessing = false;
        let lastPageText = "";
        let lastActiveTime = Date.now();

        const interval = setInterval(() => {
            if (isProcessing || regFinalized) return;
            const pageText = document.body.innerText.toLowerCase();

            if (pageText !== lastPageText) {
                lastPageText = pageText;
                lastActiveTime = Date.now();
            } else if (Date.now() - lastActiveTime > 35000) {
                window.location.reload();
                return;
            }

            if (pageText.includes('something went wrong') || pageText.includes('try again later')) {
                isProcessing = true;
                setTimeout(() => window.location.reload(), 3000);
                return;
            }

            if (pageText.includes('log in with one tap') ||
                pageText.includes('save your password now') ||
                pageText.includes('confirmation code') ||
                pageText.includes('sent via sms') ||
                pageText.includes('welcome to facebook')) {
                isProcessing = true;
                regFinalized = true;
                clearInterval(interval);
                onRegistrationSuccess();
                return;
            }

            const passInput = document.querySelector('input[type="password"], input[name="reg_passwd__"]');
            if (passInput && passInput.offsetHeight > 0) {
                if (passInput.value.length === 0) {
                    isProcessing = true;
                    const savedPass = getStorage(STORAGE_KEY_PASSWORD);
                    if (savedPass) {
                        setReactInputValue(passInput, savedPass);
                        setTimeout(() => {
                            const btn = findButton(['sign up','next','submit','continue']);
                            if (btn) ultraAggressiveClick(btn);
                            isProcessing = false;
                        }, 80);
                    } else isProcessing = false;
                }
                return;
            }

            const phoneInput = document.querySelector('input[type="tel"], input[name="reg_email__"], input[name="phone_number"]');
            if (phoneInput && phoneInput.offsetHeight > 0) {
                if (phoneInput.value.length < 5) {
                    isProcessing = true;
                    const savedPhone = getStorage(STORAGE_KEY_FRESH_PHONE);
                    if (savedPhone) {
                        const p = savedPhone.startsWith('+') ? savedPhone.substring(1) : savedPhone;
                        setReactInputValue(phoneInput, p);
                        setTimeout(() => {
                            const btn = findButton(['next','continue']);
                            if (btn) ultraAggressiveClick(btn);
                            isProcessing = false;
                        }, 80);
                    } else isProcessing = false;
                }
                return;
            }

            const fn = document.querySelector('input[name="firstname"], input[aria-label="First name"]');
            const ln = document.querySelector('input[name="lastname"], input[aria-label="Last name"], input[aria-label="Surname"]');
            if (fn && ln && fn.offsetHeight > 0) {
                if (fn.value.length === 0 || ln.value.length === 0) {
                    isProcessing = true;
                    setReactInputValue(fn, firstNames[Math.floor(Math.random() * firstNames.length)]);
                    setReactInputValue(ln, lastNames[Math.floor(Math.random() * lastNames.length)]);
                    setTimeout(() => {
                        const btn = findButton(['next']);
                        if (btn) ultraAggressiveClick(btn);
                        isProcessing = false;
                    }, 80);
                }
                return;
            }

            const ySel = document.querySelector('select[name="birthday_year"], select[title="Year"]');
            const mSel = document.querySelector('select[name="birthday_month"], select[title="Month"]');
            const dSel = document.querySelector('select[name="birthday_day"], select[title="Day"]');
            if (pageText.includes("what's your date of birth?")) {
                if (ySel && mSel && dSel && ySel.options.length > 1) {
                    const cy = parseInt(ySel.value);
                    if (isNaN(cy) || cy > 2000 || cy === 0) {
                        isProcessing = true;
                        setReactSelectValue(ySel, Math.floor(Math.random() * 21) + 1980);
                        setReactSelectValue(mSel, Math.floor(Math.random() * 12) + 1);
                        setReactSelectValue(dSel, Math.floor(Math.random() * 28) + 1);
                        setTimeout(() => {
                            const btn = findButton(['next']);
                            if (btn) ultraAggressiveClick(btn);
                            isProcessing = false;
                        }, 80);
                    }
                }
                return;
            }

            if (pageText.includes("what's your gender?")) {
                const femaleEl = Array.from(document.querySelectorAll('label, span, div, td')).find(el => (el.innerText || '').trim() === "Female");
                if (femaleEl) {
                    const radio = femaleEl.closest('label')?.querySelector('input[type="radio"]') ||
                                  femaleEl.parentElement?.querySelector('input[type="radio"]') ||
                                  document.querySelector('input[type="radio"][value="1"]');
                    if (radio && !radio.checked) {
                        isProcessing = true;
                        ultraAggressiveClick(radio); ultraAggressiveClick(femaleEl);
                        setTimeout(() => {
                            if (radio && !radio.checked) { isProcessing = false; return; }
                            const btn = findButton(['next']);
                            if (btn) ultraAggressiveClick(btn);
                            isProcessing = false;
                        }, 80);
                    }
                }
                return;
            }

            if (!passInput && !phoneInput && !fn && !ySel) {
                const btn = findButton(['next','submit','sign up','continue','ok','get started','try again']);
                if (btn) {
                    isProcessing = true;
                    ultraAggressiveClick(btn);
                    setTimeout(() => { isProcessing = false; }, 80);
                }
            }
        }, 30);
    }

    function findButton(texts) {
        return Array.from(document.querySelectorAll('button, div[role="button"], a, input[type="submit"]')).find(el => {
            const t = (el.innerText || el.value || '').trim().toLowerCase();
            return texts.includes(t) && el.offsetHeight > 0;
        });
    }

    // ==================== Success ====================
    function onRegistrationSuccess() {
        const freshPhone = getStorage(STORAGE_KEY_FRESH_PHONE);
        if (freshPhone) {
            addToSuccessNumbers(freshPhone);
            renderSuccessList();
            const newText = removeFromInput(freshPhone);
            const inputEl = document.getElementById('fac-numbers-input');
            if (inputEl) inputEl.value = newText;
            updateInputBadge();
        }

        setStorage(STORAGE_KEY_IS_RUNNING, 'false');
        setStorage(STORAGE_KEY_STATE, 'idle');
        removeStorage(STORAGE_KEY_FRESH_PHONE);
        removeStorage(STORAGE_KEY_CHECKING_NUM);
        updateButtonsForRunningState();
    }

    // ==================== Setters ====================
    function ultraAggressiveClick(element) {
        if (!element) return;
        try { element.scrollIntoView({ behavior: 'instant', block: 'center' }); } catch(e) {}
        const rect = element.getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;
        const realElement = document.elementFromPoint(x, y) || element;
        const ev = { bubbles: true, cancelable: true, view: window, clientX: x, clientY: y };
        try {
            realElement.dispatchEvent(new PointerEvent('pointerdown', { ...ev, pointerType: 'touch' }));
            realElement.dispatchEvent(new MouseEvent('mousedown', ev));
            realElement.dispatchEvent(new PointerEvent('pointerup', { ...ev, pointerType: 'touch' }));
            realElement.dispatchEvent(new MouseEvent('mouseup', ev));
            realElement.click();
            if (realElement.parentElement) realElement.parentElement.click();
        } catch(e) {}
        try {
            element.focus();
            element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true }));
            element.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true }));
        } catch(e) {}
    }

    function setReactInputValue(input, value) {
        if (!input) return;
        input.focus();
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(input, value);
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
        input.dispatchEvent(new KeyboardEvent('keyup', { key: 'a', bubbles: true }));
        input.blur();
    }

    function setReactSelectValue(select, value) {
        if (!select) return;
        const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
        setter.call(select, value);
        select.dispatchEvent(new Event('input', { bubbles: true }));
        select.dispatchEvent(new Event('change', { bubbles: true }));
        select.blur();
    }

    function copyToClipboard(text) {
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
        } else fallbackCopy(text);
    }
    function fallbackCopy(text) {
        const ta = document.createElement("textarea");
        ta.value = text; ta.style.position = "fixed"; ta.style.top = "-9999px";
        document.body.appendChild(ta); ta.focus(); ta.select();
        ta.setSelectionRange(0, 99999);
        try { document.execCommand('copy'); } catch(e) {}
        document.body.removeChild(ta);
    }

    // ==================== Runner ====================
    window.addEventListener('load', () => {
        createConsoleUI();

        const isRunning = getStorage(STORAGE_KEY_IS_RUNNING) === 'true';
        const state = getStorage(STORAGE_KEY_STATE);
        const url = window.location.href;
        const isIdentifyPage = url.includes('/login/identify');
        const isRegPage = url.includes('limited.facebook.com/reg') || url.includes('/reg/');

        if (isRunning && isIdentifyPage) {
            runIdentifyPageCheck();
        } else if (state === 'reg_name' || isRegPage) {
            handleRegPage();
        }
    });

})();
