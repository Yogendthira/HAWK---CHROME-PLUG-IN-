document.addEventListener('DOMContentLoaded', function() {
  const promptInput = document.getElementById('promptInput');
  const enhancedPrompt = document.getElementById('enhancedPrompt');
  const refineButton = document.getElementById('refineButton');
  const copyButton = document.getElementById('copyButton');
  const modeButton = document.getElementById('modeButton');
  const modePanel = document.getElementById('modePanel');
  const modeOptions = document.querySelectorAll('.mode-option');
  const status = document.getElementById('status');
  const statusText = document.getElementById('statusText');
  const loadingSpinner = document.getElementById('loadingSpinner');

  // Available modes array (kept for compatibility)
  const modes = [
    'Code Generation',
    'Academic Writing',
    'Creative Writing',
    'Technical Documentation',
    'Business Communication'
  ];
  
  // Current selected mode (default to Code Generation)
  let currentMode = 'Code Generation';
  
  // Load saved mode if exists
  chrome.storage.local.get(['lastMode'], function(result) {
    if (result.lastMode) {
      currentMode = result.lastMode;
      updateActiveModeOption();
      updateModeButtonText();
    } else {
      updateActiveModeOption();
      updateModeButtonText();
    }
  });
  
  // Update the active mode in the panel
  function updateActiveModeOption() {
    modeOptions.forEach(option => {
      if (option.dataset.mode === currentMode) {
        option.classList.add('active');
      } else {
        option.classList.remove('active');
      }
    });
  }
  
  function updateModeButtonText() {
    // Always display "MODE" on the button
    modeButton.textContent = "MODES"; // ADJUSTING MODE
  }
  
  function setLoading(isLoading, message = '') {
    if (isLoading) {
      loadingSpinner.style.display = 'block';
      status.style.padding = '10px';
      status.style.minHeight = '60px';
    } else {
      loadingSpinner.style.display = 'none';
      // Reset padding if no message
      if (!message) {
        status.style.padding = '6px';
        status.style.minHeight = '20px';
      }
    }
    statusText.textContent = message;
  }

  // Load saved prompt if exists
  chrome.storage.local.get(['lastPrompt'], function(result) {
    if (result.lastPrompt) {
      promptInput.value = result.lastPrompt;
    }
  });
  
  // Toggle mode panel visibility
  modeButton.addEventListener('click', function(e) {
    e.stopPropagation();
    modePanel.classList.toggle('hidden');
  });
  
  // Handle clicks on mode options
  modeOptions.forEach(option => {
    option.addEventListener('click', function(e) {
      e.stopPropagation();
      currentMode = this.dataset.mode;
      
      // Update UI
      updateActiveModeOption();
      updateModeButtonText();
      
      // Save the selected mode
      chrome.storage.local.set({ lastMode: currentMode });
      
      // Hide the panel
      modePanel.classList.add('hidden');
      
      // Show status message
      setLoading(false, `Mode changed to: ${currentMode}`);
    });
  });
  
  // Close the panel when clicking elsewhere
  document.addEventListener('click', function(e) {
    if (!modePanel.classList.contains('hidden') && !modePanel.contains(e.target) && e.target !== modeButton) {
      modePanel.classList.add('hidden');
    }
  });

  refineButton.addEventListener('click', async function() {
    const prompt = promptInput.value.trim();
    if (!prompt) {
      setLoading(false, 'Please enter a prompt first');
      return;
    }

    setLoading(true, 'Enhancing prompt...');
    refineButton.disabled = true;

    try {
      const response = await chrome.runtime.sendMessage({
        action: 'enhancePrompt',
        prompt: prompt,
        mode: currentMode
      });

      if (response.error) {
        // Format error message for better readability
        const errorMsg = response.error;
        const formattedError = errorMsg.replace(/\n/g, '<br>');
        
        // Display error with HTML formatting
        status.style.padding = '10px';
        status.style.minHeight = '60px';
        statusText.innerHTML = 'Error: ' + formattedError;
        
        // If error mentions Ollama, add a direct link to download
        if (errorMsg.includes('Ollama')) {
          const downloadLink = document.createElement('a');
          downloadLink.href = 'https://ollama.com/download';
          downloadLink.textContent = 'Download Ollama';
          downloadLink.target = '_blank';
          downloadLink.style.display = 'block';
          downloadLink.style.marginTop = '10px';
          downloadLink.style.color = '#4a90e2';
          statusText.appendChild(downloadLink);
        }
        return;
      }

      enhancedPrompt.value = response.enhancedPrompt;
      setLoading(false, 'Prompt enhanced successfully!');
      
      // Save the prompt
      chrome.storage.local.set({ lastPrompt: prompt });
    } catch (error) {
      setLoading(false, 'Error: Failed to enhance prompt');
    } finally {
      refineButton.disabled = false;
    }
  });

  copyButton.addEventListener('click', function() {
    const textToCopy = enhancedPrompt.value;
    if (!textToCopy) {
      setLoading(false, 'No enhanced prompt to copy');
      return;
    }

    navigator.clipboard.writeText(textToCopy)
      .then(() => {
        setLoading(false, 'Copied to clipboard!');
      })
      .catch(() => {
        setLoading(false, 'Failed to copy to clipboard');
      });
  });
});