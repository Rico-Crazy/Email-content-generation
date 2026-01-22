import OpenAI from 'openai';

const groqClient = new OpenAI({
  apiKey: process.env.GROQ_API_KEY || '',
  baseURL: 'https://api.groq.com/openai/v1',
});

export async function generateEmail(prompt: string): Promise<string> {
  try {
    const response = await groqClient.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'system',
          content: 'You are a professional business email writer. Write concise, persuasive, and professional emails.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 1000
    });

    return response.choices[0]?.message?.content?.trim() || '[Generation failed]';
  } catch (error) {
    console.error('AI generation error:', error);
    throw new Error(`AI generation failed: ${error}`);
  }
}
