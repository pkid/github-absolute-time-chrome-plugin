document.addEventListener('DOMContentLoaded', function () {
    const saveButton = document.getElementById('saveButton');
    const status = document.getElementById('status');
    const timeFormatRadios = document.querySelectorAll('input[name="timeFormat"]');
    const colorByDayCheckbox = document.getElementById('colorByDay');
    const dateFormatInput = document.getElementById('dateFormat');
    const hoverSwapCheckbox = document.getElementById('hoverSwap');
    const clickToggleCheckbox = document.getElementById('clickToggle');

    // Load saved settings
    chrome.storage.sync.get(['timeFormat', 'colorByDay', 'dateFormat', 'defaultView', 'hoverSwap', 'clickToggle'], function (result) {
        const savedFormat = result.timeFormat || 'auto';
        document.getElementById(`format-${savedFormat}`).checked = true;
        colorByDayCheckbox.checked = Boolean(result.colorByDay);
        dateFormatInput.value = result.dateFormat || '';
        document.getElementById(`view-${result.defaultView || 'absolute'}`).checked = true;
        hoverSwapCheckbox.checked = Boolean(result.hoverSwap);
        clickToggleCheckbox.checked = Boolean(result.clickToggle);
    });

    // Handle save button click
    saveButton.addEventListener('click', function () {
        const selectedFormat = document.querySelector('input[name="timeFormat"]:checked').value;
        const colorByDay = colorByDayCheckbox.checked;
        const dateFormat = dateFormatInput.value.trim() || 'auto';
        const settings = {
            timeFormat: selectedFormat,
            colorByDay: colorByDay,
            dateFormat: dateFormat,
            defaultView: document.querySelector('input[name="defaultView"]:checked').value,
            hoverSwap: hoverSwapCheckbox.checked,
            clickToggle: clickToggleCheckbox.checked
        };

        // Save to chrome storage
        chrome.storage.sync.set(settings, function () {
            if (chrome.runtime.lastError) {
                showStatus('Error saving settings', 'error');
            } else {
                showStatus('Settings saved successfully!', 'success');

                // Notify ALL GitHub tabs to update (not just active, since popup is open)
                chrome.tabs.query({ url: '*://github.com/*' }, function (tabs) {
                    tabs.forEach(function (tab) {
                        chrome.tabs.sendMessage(tab.id, { action: 'updateSettings', ...settings });
                    });
                });
            }
        });
    });

    function showStatus(message, type) {
        status.textContent = message;
        status.className = `status ${type}`;
        status.style.display = 'block';

        setTimeout(() => {
            status.style.display = 'none';
        }, 3000);
    }

    // Handle radio button changes
    timeFormatRadios.forEach(radio => {
        radio.addEventListener('change', function () {
            saveButton.disabled = false;
        });
    });

    colorByDayCheckbox.addEventListener('change', function () {
        saveButton.disabled = false;
    });

    dateFormatInput.addEventListener('input', function () {
        saveButton.disabled = false;
    });
});
