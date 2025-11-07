# Prompt Enhancer Chrome Extension

## Overview
This Chrome extension enhances your prompts using the Deepseek AI model running locally through Ollama. It helps you create better prompts for various purposes like code generation, academic writing, creative writing, technical documentation, and business communication.

## Setup Instructions

1. **Install Ollama**
   - Download and install Ollama from [https://ollama.com/download](https://ollama.com/download)
   - Make sure the Ollama service is running on your system

2. **Pull the Deepseek Model**
   - Open a terminal or command prompt
   - Run the following command to download the model:
     ```
     ollama pull deepseek-coder:1.3b
     ```
   - Alternatively, if you want to use deepseek-r1:1.5b, run:
     ```
     ollama pull deepseek-r1:1.5b
     ```
   - Then update the model name in background.js (line 2)

3. **Install the Extension**
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode" (toggle in the top-right corner)
   - Click "Load unpacked" and select the extension folder

4. **Using the Extension**
   - Click on the extension icon in your browser toolbar
   - Enter your prompt in the input field
   - Select the appropriate mode for your prompt type
   - Click "Refine Prompt" to enhance your prompt
   - Use "Copy to Clipboard" to copy the enhanced prompt

## Troubleshooting

### Connection Issues
- If you see an error about connecting to the Deepseek server, make sure:
  - Ollama is installed and running
  - You have pulled the correct model
  - The model name in background.js matches the model you pulled

### 403 Forbidden Error
If you encounter a 403 error, try these steps:

1. Make sure you've pulled the deepseek-r1:1.5b model:
   ```
   ollama pull deepseek-r1:1.5b
   ```

2. Check if Ollama is running properly by opening a terminal and running:
   ```
   ollama list
   ```
   You should see deepseek-r1:1.5b in the list.

3. Try restarting the Ollama service:
   - On Windows: Close and reopen the Ollama application
   - On Mac/Linux: `pkill ollama` and then restart it

4. If you're using a firewall or antivirus, make sure it's not blocking connections to localhost:11434

5. Try using a different model by updating the `DEEPSEEK_MODEL_NAME` constant in background.js to a model you know is working, such as:
   ```
   const DEEPSEEK_MODEL_NAME = 'llama2'; // A commonly available model
   ```
   Then pull that model with: `ollama pull llama2`

## Using deepseek-r1:1.5b

To specifically use the deepseek-r1:1.5b model:

1. Make sure you have enough disk space and RAM - this model requires approximately 4GB of disk space and at least 8GB of RAM to run efficiently.

2. Pull the model using the terminal:
   ```
   ollama pull deepseek-r1:1.5b
   ```
   This may take some time depending on your internet connection.

3. Verify the model is available:
   ```
   ollama list
   ```

4. The extension is now configured to use deepseek-r1:1.5b by default.

5. If you encounter performance issues, you can try:
   - Closing other memory-intensive applications
   - Adjusting the temperature and token settings in background.js
   - Using a smaller model like 'deepseek-coder:1.3b' which requires less resources