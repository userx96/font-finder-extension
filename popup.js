document.addEventListener('DOMContentLoaded', () => {
    const toggleButton = document.getElementById('toggle-button');

    chrome.storage.local.get('isPickingEnabled', ({ isPickingEnabled }) => {
        updateButtonState(isPickingEnabled);
    });

    toggleButton.addEventListener('click', () => {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0] && tabs[0].id) {
                const tabId = tabs[0].id;
                chrome.tabs.sendMessage(tabId, { action: 'ping' }, (response) => {
                    if (chrome.runtime.lastError) {
                        chrome.scripting.executeScript({
                            target: { tabId: tabId },
                            files: ['content.js']
                        }).then(() => {
                             chrome.scripting.insertCSS({
                                target: { tabId: tabId },
                                files: ['tooltip.css']
                            });
                            setTimeout(() => togglePickingState(tabId), 100);
                        }).catch(err => {});
                    } else if (response && response.status === 'ready') {
                        togglePickingState(tabId);
                    }
                });
            }
        });
    });

    function togglePickingState(tabId) {
        chrome.storage.local.get('isPickingEnabled', ({ isPickingEnabled }) => {
            const newState = !isPickingEnabled;
            chrome.storage.local.set({ isPickingEnabled: newState }, () => {
                updateButtonState(newState);
                chrome.tabs.sendMessage(tabId, { action: 'togglePicking', isPickingEnabled: newState });
            });
        });
    }

    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
        if (request.action === 'updateButtonState') {
            updateButtonState(request.isPickingEnabled);
        }
    });

    function updateButtonState(isEnabled) {
        if (isEnabled) {
            toggleButton.textContent = 'İncelemeyi Durdur';
            toggleButton.classList.add('active');
        } else {
            toggleButton.textContent = 'İncelemeyi Başlat';
            toggleButton.classList.remove('active');
        }
    }
});
