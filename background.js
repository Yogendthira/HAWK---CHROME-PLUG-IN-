// Replace with your OpenRouter API key
const OPENROUTER_API_KEY = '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';
const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const MODEL = 'deepseek/deepseek-r1-0528-qwen3-8b:free';

//MAKING LLM PROGRESSIONS USING MODEL 

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'enhancePrompt') {
    enhancePrompt(request.prompt, request.mode)
      .then(enhancedPrompt => {
        sendResponse({ enhancedPrompt });
      })
      .catch(error => {
        console.error('Error details:', error);
        sendResponse({ error: error.message });
      });
    return true; 
  }
});
function getPromptTemplate(mode) {
  const templates = {
    'Code Generation': `You are a prompt engineering expert specializing in code generation. Your task is to enhance the following prompt to get better code from AI chatbots like ChatGPT. The enhanced prompt should:

1. Clearly specify the programming language and environment
2. Include specific requirements and constraints
3. START DIRECTLY FROM THE PROMPT. DONT GIVE ANY INTRODUCTIONS like  "Okay, here is the enhanced prompt:". i dont like that.
4. Specify the expected input/output format
5. Include any performance or optimization requirements
6. Add error handling requirements
7. Specify code style and documentation requirements
8. Include any specific edge cases to handle`,

    'Academic Writing': `You are a prompt engineering expert specializing in academic writing. Your task is to enhance the following prompt to get better academic content from AI chatbots like ChatGPT. The enhanced prompt should:

1. Specify the academic discipline and sub-field
2. Define the academic level (undergraduate, graduate, doctoral)
3. START DIRECTLY FROM THE PROMPT. DONT GIVE ANY INTRODUCTIONS like  "Okay, here is the enhanced prompt:". i dont like that.
4. Request evidence-based arguments with scholarly sources
5. Specify required structure (abstract, introduction, literature review, etc.)
6. Include requirements for critical analysis
7. Add instructions for balanced perspective and counterarguments
8. Specify tone and language formality`,

    'Creative Writing': `You are a prompt engineering expert specializing in creative writing. Your task is to enhance the following prompt to get better creative content from AI chatbots like ChatGPT. The enhanced prompt should:

1. Define the genre and style (fantasy, sci-fi, horror, etc.)
2. Specify narrative perspective (first person, third person, etc.)
3. START DIRECTLY FROM THE PROMPT. DONT GIVE ANY INTRODUCTIONS like  "Okay, here is the enhanced prompt:". i dont like that.
4. Add character development guidelines
5. Include world-building elements
6. Define pacing and structure preferences
7. Specify any literary techniques to incorporate
8. Add thematic elements or motifs to include`,

    'Technical Documentation': `You are a prompt engineering expert specializing in technical documentation. Your task is to enhance the following prompt to get better technical documentation from AI chatbots like ChatGPT. The enhanced prompt should:

1. Specify the documentation type (user manual, API docs, etc.)
2. Define the target audience technical level
3. START DIRECTLY FROM THE PROMPT. DONT GIVE ANY INTRODUCTIONS like  "Okay, here is the enhanced prompt:". i dont like that.
4. Specify required diagrams or visual aids
5. Add terminology and glossary requirements
6. Include accessibility considerations
7. Specify formatting and layout preferences
8. Add requirements for examples and code snippets`,

    'Business Communication': `You are a prompt engineering expert specializing in business communication. Your task is to enhance the following prompt to get better business content from AI chatbots like ChatGPT. The enhanced prompt should:

1. Specify the communication type (report, proposal, email, etc.)
2. Define the business context and industry
3. START DIRECTLY FROM THE PROMPT. DONT GIVE ANY INTRODUCTIONS like  "Okay, here is the enhanced prompt:". i dont like that.
4. Specify level of formality and tone
5. Add data presentation requirements
6. Include branding and messaging guidelines
7. Specify action items or next steps
8. Add compliance and legal considerations`
  };

  return templates[mode] || templates['Code Generation'];
}

async function enhancePrompt(prompt, mode = 'Code Generation') {
  try {
    console.log('Sending request to OpenRouter with model:', MODEL);
    const promptTemplate = getPromptTemplate(mode);
    
    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'HTTP-Referer': 'chrome-extension://',
        'X-Title': 'Prompt Enhancer'
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [{
          role: 'user',
          content: `${promptTemplate}

Original prompt: "${prompt}"

Please enhance this prompt following the above guidelines. Make it detailed and structured while maintaining the core functionality. Format the response in a clear, professional manner. IMPORTANT: Do not use any special characters, markdown formatting, or decorative elements like asterisks, hashtags, or other symbols. Use plain text only.`
        }],
        temperature: 0.7,
        max_tokens: 2000
      })
    });

    console.log('Response status:', response.status);
    const responseText = await response.text();
    console.log('Response text:', responseText);

    if (!response.ok) {
      throw new Error(`API call failed with status ${response.status}: ${responseText}`);
    }

    const data = JSON.parse(responseText);
    
    if (!data.choices || !data.choices[0] || !data.choices[0].message || !data.choices[0].message.content) {
      throw new Error('Invalid response format from OpenRouter API');
    }

    // Clean up any remaining special characters
    let cleanText = data.choices[0].message.content
      .replace(/[*#_`]/g, '') // Remove markdown characters
      .replace(/\n{3,}/g, '\n\n') // Replace multiple newlines with double newlines
      .trim();

    return cleanText;
  } catch (error) {
    console.error('Detailed error:', error);
    throw new Error('Failed to enhance prompt: ' + error.message);
  }
}
