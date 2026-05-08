export const fetchAIResponse = async (promptText) => {
  try {
    const apiKey = import.meta.env.VITE_AI_TOKEN;
    if (!apiKey) {
      return "Error: VITE_AI_TOKEN is not set in .env. Please add your Hugging Face token.";
    }

    const response = await fetch(
      "https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          inputs: promptText,
          parameters: {
            max_new_tokens: 200,
            return_full_text: false,
            temperature: 0.6,
            do_sample: true,
          },
        }),
      }
    );

    if (response.status === 503) {
      return "The AI model is currently loading. Please wait 30 seconds and try again.";
    }

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`API ${response.status}: ${err}`);
    }

    const result = await response.json();

    if (Array.isArray(result) && result[0]?.generated_text) {
      let text = result[0].generated_text.trim();
      // Strip any residual [INST] tags the model may echo back
      if (text.includes("[/INST]")) {
        text = text.split("[/INST]").pop().trim();
      }
      return text;
    }

    return "No valid response from AI.";
  } catch (error) {
    console.error("AI Service Error:", error);
    return `Sorry, I couldn't reach the AI right now. (${error.message})`;
  }
};
