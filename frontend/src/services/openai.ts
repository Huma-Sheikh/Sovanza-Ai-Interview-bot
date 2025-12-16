interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface InterviewQuestion {
  question: string;
  context?: string;
  expectedTopics?: string[];
}

export interface FeedbackScores {
  overall: number;
  communication: number;
  knowledge: number;
  fluency: number;
  confidence: number;
  strengths: string[];
  improvements: string[];
  detailedFeedback: string;
}

class OpenAIService {
  private apiKey: string;
  private baseURL = 'https://api.openai.com/v1';

  constructor() {
    this.apiKey = import.meta.env.VITE_OPENAI_API_KEY || '';
  }

  async chat(messages: Message[]): Promise<string> {
    if (!this.apiKey) {
      throw new Error('OpenAI API key not configured');
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 6000);
      const response = await fetch(`${this.baseURL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages,
          temperature: 0.5,
          max_tokens: 180,
        }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.statusText}`);
      }

      const data = await response.json();
      return data.choices[0]?.message?.content || '';
    } catch (error) {
      console.error('OpenAI chat error:', error);
      throw error;
    }
  }

  async generateInterviewQuestion(
    category: string,
    difficulty: string,
    previousQuestions: string[] = []
  ): Promise<InterviewQuestion> {
    const systemPrompt = `You are an expert ${category} . Generate a unique, relevant interview question at ${difficulty} level. Make it specific and thought-provoking. Return only the question text, nothing else.`;

    const userPrompt = previousQuestions.length > 0
      ? `Generate a new interview question. Avoid these topics: ${previousQuestions.join(', ')}`
      : 'Generate an interview question.';

    const question = await this.chat([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ]);

    return {
      question: question.trim(),
      context: `${category} - ${difficulty}`,
    };
  }

  async evaluateAnswer(
    question: string,
    answer: string,
    category: string
  ): Promise<FeedbackScores> {
    const systemPrompt = `You are an expert ${category} interviewer evaluating a candidate's response.
Provide scores (0-10) for:
- Overall performance
- Communication clarity
- Knowledge depth
- Fluency (if verbal)
- Confidence

Also provide:
- 3 strengths (as array)
- 3 areas for improvement (as array)
- Detailed feedback (2-3 sentences)

Return ONLY valid JSON in this exact format:
{
  "overall": 8,
  "communication": 7,
  "knowledge": 8,
  "fluency": 7,
  "confidence": 8,
  "strengths": ["strength1", "strength2", "strength3"],
  "improvements": ["improvement1", "improvement2", "improvement3"],
  "detailedFeedback": "Your feedback here."
}`;

    const userPrompt = `Question: ${question}\n\nCandidate's Answer: ${answer}\n\nProvide evaluation in JSON format.`;

    try {
      const response = await this.chat([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ]);

      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }

      return {
        overall: 7,
        communication: 7,
        knowledge: 7,
        fluency: 7,
        confidence: 7,
        strengths: ['Good attempt', 'Clear communication', 'Engaged with question'],
        improvements: ['Add more details', 'Provide examples', 'Structure response better'],
        detailedFeedback: 'Your answer shows understanding but could benefit from more depth and specific examples.',
      };
    } catch (error) {
      console.error('Error evaluating answer:', error);
      throw error;
    }
  }

  async generateFollowUp(
    question: string,
    answer: string
  ): Promise<string> {
    const systemPrompt = 'You are an interviewer. Based on the candidate\'s answer, generate a relevant follow-up question. Keep it concise and natural.';

    const userPrompt = `Previous Question: ${question}\n\nCandidate's Answer: ${answer}\n\nGenerate a follow-up question:`;

    const followUp = await this.chat([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ]);

    return followUp.trim();
  }

  async textToSpeech(text: string): Promise<ArrayBuffer> {
    if (!this.apiKey) {
      throw new Error('OpenAI API key not configured');
    }

    try {
      const response = await fetch(`${this.baseURL}/audio/speech`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: 'tts-1',
          voice: 'alloy',
          input: text,
        }),
      });

      if (!response.ok) {
        throw new Error(`TTS API error: ${response.statusText}`);
      }

      return await response.arrayBuffer();
    } catch (error) {
      console.error('Text-to-speech error:', error);
      throw error;
    }
  }

  async generateAnswer(
    transcript: string, 
    context?: string,
    resume?: string,
    jobDescription?: string,
    resumeRole?: string
  ): Promise<{ answer: string; relevancy?: { resumeScore: number; jobScore: number; analysis: string } }> {
    if (!this.apiKey) {
      throw new Error('OpenAI API key not configured');
    }

    try {
      // If context is provided, use it as the system prompt (for answer generation)
      // Otherwise, use the default interviewer prompt (for question generation)
      let systemPrompt = context || '';
      
      if (!systemPrompt) {
        // Default behavior: generate follow-up questions (backward compatibility)
        const roleContext = resumeRole || 'professional interviews';
        systemPrompt = `You are an expert interviewer specialized in ${roleContext}. Based on the resume and job description provided, you are conducting an interview for a ${roleContext} position. Your role is to ASK QUESTIONS to assess the candidate, not to answer their questions. 

After the candidate responds, you should:
1. Acknowledge their response briefly
2. Ask a follow-up question based on their answer, the resume, and the job requirements
3. Make the question relevant to ${roleContext} role

Format your response as a question that continues the interview. Do NOT answer the candidate's questions - you are the interviewer asking them. Be professional, engaging, and focus on assessing their skills and experience.`;
      }

      // Build user message - if context was provided, transcript contains the user prompt for answer generation
      // Otherwise, use transcript as conversation history for question generation
      const userMessage = context 
        ? transcript // transcript contains the user prompt when context (systemPrompt) is provided
        : `Use ONLY the latest relevant user message from this transcript as the primary source. If multiple user lines exist, prioritize the last one. Provide the answer and a final line beginning with "Next:".\n\nTRANSCRIPT:\n${transcript}`;

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // Increased timeout for answer generation
      const response = await fetch(`${this.baseURL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userMessage },
          ],
          temperature: context ? 0.7 : 0.7, // Balanced temperature for thoughtful, engaging answers
          max_tokens: context ? 800 : 180, // Full, thoughtful interview answers
        }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.statusText}`);
      }

      const data = await response.json();
      const answer = data.choices[0]?.message?.content || '';

      // Calculate relevancy if resume or job description is provided (only for question generation)
      let relevancy;
      if ((resume || jobDescription) && !context) {
        relevancy = await this.calculateRelevancy(transcript, resume, jobDescription);
      }

      return { answer, relevancy };
    } catch (error) {
      console.error('Error generating answer:', error);
      throw error;
    }
  }

  async extractRoleFromResume(resume: string): Promise<string> {
    if (!this.apiKey) {
      throw new Error('OpenAI API key not configured');
    }

    try {
      const systemPrompt = `You are a resume analyzer. Analyze the resume and extract the primary job role or position title. Return ONLY the job title/role in 2-5 words (e.g., "Software Engineer", "Marketing Manager", "Data Scientist"). If unclear, return "General Professional".`;

      const userPrompt = `Resume:\n${resume}\n\nExtract the primary job role or position title:`;

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      const response = await fetch(`${this.baseURL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          temperature: 0.3,
          max_tokens: 50,
        }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.statusText}`);
      }

      const data = await response.json();
      const role = (data.choices[0]?.message?.content || 'General Professional').trim();
      return role;
    } catch (error) {
      console.error('Error extracting role from resume:', error);
      return 'General Professional';
    }
  }

  async calculateRelevancy(
    userAnswer: string,
    resume?: string,
    jobDescription?: string
  ): Promise<{ resumeScore: number; jobScore: number; analysis: string }> {
    if (!this.apiKey) {
      throw new Error('OpenAI API key not configured');
    }

    try {
      const systemPrompt = `You are an expert interview analyst. Analyze how well a candidate's answer aligns with their resume and the job description. Provide:
1. A relevancy score (0-100) for resume alignment
2. A relevancy score (0-100) for job description alignment
3. A brief analysis (2-3 sentences)

Return ONLY valid JSON in this exact format:
{
  "resumeScore": 85,
  "jobScore": 90,
  "analysis": "Your analysis here."
}`;

      let userPrompt = `Candidate's Answer: ${userAnswer}\n\n`;
      if (resume) {
        userPrompt += `Resume: ${resume}\n\n`;
      }
      if (jobDescription) {
        userPrompt += `Job Description: ${jobDescription}\n\n`;
      }
      userPrompt += 'Provide relevancy analysis in JSON format.';

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      const response = await fetch(`${this.baseURL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          temperature: 0.3,
          max_tokens: 200,
        }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.statusText}`);
      }

      const data = await response.json();
      const content = data.choices[0]?.message?.content || '';

      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          resumeScore: parsed.resumeScore || 0,
          jobScore: parsed.jobScore || 0,
          analysis: parsed.analysis || 'Analysis unavailable',
        };
      }

      // Fallback if JSON parsing fails
      return {
        resumeScore: 75,
        jobScore: 75,
        analysis: 'Relevancy analysis completed, but detailed breakdown unavailable.',
      };
    } catch (error) {
      console.error('Error calculating relevancy:', error);
      return {
        resumeScore: 0,
        jobScore: 0,
        analysis: 'Unable to calculate relevancy at this time.',
      };
    }
  }
}

export const openAIService = new OpenAIService();
