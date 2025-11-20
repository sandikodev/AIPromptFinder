import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function analyzeImage(base64Image: string): Promise<string> {
  const response = await openai.chat.completions.create({
    model: "gpt-5",
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: "Analyze this image in detail. Describe the key elements, subjects, colors, composition, mood, style, and any notable aspects. Focus on visual details that would be useful for creating AI prompts.",
          },
          {
            type: "image_url",
            image_url: {
              url: `data:image/jpeg;base64,${base64Image}`,
            },
          },
        ],
      },
    ],
    max_completion_tokens: 2048,
  });

  return response.choices[0].message.content || "";
}

export async function analyzePDF(text: string): Promise<string> {
  const response = await openai.chat.completions.create({
    model: "gpt-5",
    messages: [
      {
        role: "system",
        content:
          "You are an expert at analyzing documents and extracting key information. Focus on the main topics, themes, concepts, and important details.",
      },
      {
        role: "user",
        content: `Analyze this PDF document text and provide a comprehensive summary of its content, key themes, and notable details:\n\n${text.slice(0, 10000)}`,
      },
    ],
    max_completion_tokens: 2048,
  });

  return response.choices[0].message.content || "";
}


export async function generatePrompts(summary: string, fileType: string): Promise<{
  chatgpt: string;
  claude: string;
  gemini: string;
  canva: string;
  googleflow: string;
}> {
  const response = await openai.chat.completions.create({
    model: "gpt-5",
    messages: [
      {
        role: "system",
        content: `You are an expert prompt engineer. Generate optimized prompts for different AI platforms based on the analysis provided. Each platform has different strengths:
        
- ChatGPT: Conversational, creative, and detailed responses
- Claude: Analytical, thoughtful, and nuanced understanding
- Gemini: Multimodal capabilities, factual, and informative
- Canva AI: Visual design, creative layouts, and aesthetics
- Google Flow: Workflow automation, data processing, and integration

Generate specific, detailed prompts that leverage each platform's strengths. Each prompt should be ready-to-use and self-contained. Output in JSON format with keys: chatgpt, claude, gemini, canva, googleflow`,
      },
      {
        role: "user",
        content: `File type: ${fileType}\n\nAnalysis Summary:\n${summary}\n\nGenerate optimized prompts for all five platforms.`,
      },
    ],
    response_format: { type: "json_object" },
    max_completion_tokens: 4096,
  });

  const result = JSON.parse(response.choices[0].message.content || "{}");
  
  return {
    chatgpt: result.chatgpt || "No prompt generated",
    claude: result.claude || "No prompt generated",
    gemini: result.gemini || "No prompt generated",
    canva: result.canva || "No prompt generated",
    googleflow: result.googleflow || "No prompt generated",
  };
}
