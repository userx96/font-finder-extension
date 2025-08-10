let isPickingEnabled = false;
let tooltip;

function createTooltip() {
    if (document.getElementById('font-finder-tooltip')) return;
    tooltip = document.createElement('div');
    tooltip.id = 'font-finder-tooltip';
    tooltip.className = 'font-finder-tooltip';
    document.body.appendChild(tooltip);
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'ping') {
        sendResponse({ status: 'ready' });
        return true;
    }
    
    if (request.action === 'togglePicking') {
        isPickingEnabled = request.isPickingEnabled;
        if (isPickingEnabled) {
            createTooltip();
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseout', handleMouseOut);
        } else {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseout', handleMouseOut);
            hideTooltip();
        }
    }
});

function handleMouseMove(event) {
    if (!isPickingEnabled) return;

    const target = event.target;
    if (target && target.nodeType === Node.ELEMENT_NODE && target.id !== 'font-finder-tooltip') {
        const computedStyle = window.getComputedStyle(target);
        const fontFamily = computedStyle.fontFamily;
        
        tooltip.textContent = fontFamily;
        showTooltip(event.clientX, event.clientY);
    }
}

function handleMouseOut(event) {
    if (!isPickingEnabled) return;
    hideTooltip();
}

function showTooltip(x, y) {
    tooltip.style.left = `${x + 15}px`;
    tooltip.style.top = `${y + 15}px`;
    tooltip.classList.add('visible');
}

function hideTooltip() {
    if (tooltip) {
        tooltip.classList.remove('visible');
    }
}

(function() {
    if (window.fontFinderContentScriptLoaded) {
        return;
    }
    window.fontFinderContentScriptLoaded = true;
})();
