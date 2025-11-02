// OpenAI API integration

export interface GenerateBlogParams {
  topic: string;
  keywords: string;
  tone: string;
  wordCount: number;
  apiKey: string;
  humanize?: boolean;
}

export interface BlogResponse {
  title: string;
  content: string;
  wordCount: number;
}

const SYSTEM_PROMPT = `You are an expert blog writer who creates natural, engaging content that is SEO-optimized but doesn't sound like AI. Write in a conversational, human tone with personality and authenticity. Avoid corporate jargon, overly formal language, or AI-typical phrases. Use varied sentence structures, occasional contractions, and natural transitions. Make the content feel like it was written by a real person who is knowledgeable and passionate about the topic.`;

const HUMANIZE_PROMPT = `Write this in an even more natural, human way. Add personal touches, real-world examples, and conversational elements. Vary your sentence length significantly. Use occasional rhetorical questions. Show personality and opinion where appropriate. Make it feel like a real expert sharing insights, not an AI generating content.`;

export const generateBlogPost = async (params: GenerateBlogParams): Promise<BlogResponse> => {
  const { topic, keywords, tone, wordCount, apiKey, humanize } = params;

  const userPrompt = `Write a ${wordCount}-word blog post about: ${topic}. 

${keywords ? `Include these keywords naturally throughout the content: ${keywords}` : ''}

Tone: ${tone}

Requirements:
- Create an engaging, SEO-friendly title
- Write ${wordCount} words (approximately)
- Use natural language that doesn't sound AI-generated
- Include relevant examples and insights
- Structure with clear sections/headings
- Make it informative and valuable for readers
${humanize ? `\n${HUMANIZE_PROMPT}` : ''}

Format the output as:
Title: [Your Title Here]

[Blog content in markdown format]`;

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: SYSTEM_PROMPT
          },
          {
            role: 'user',
            content: userPrompt
          }
        ],
        temperature: 0.7,
        max_tokens: Math.ceil(wordCount * 1.5)
      })
    });

    if (!response.ok) {
      const error = await response.json();
      if (response.status === 401) {
        throw new Error('Invalid API key. Please check your settings.');
      } else if (response.status === 429) {
        // Check if it's a quota issue or rate limit
        if (error.error?.code === 'insufficient_quota') {
          throw new Error('You exceeded your OpenAI quota. Please check your plan and billing at platform.openai.com');
        }
        throw new Error('Rate limit exceeded. Please try again in a moment.');
      } else {
        throw new Error(error.error?.message || 'Failed to generate blog post');
      }
    }

    const data = await response.json();
    const generatedText = data.choices[0]?.message?.content || '';

    // Parse title and content
    const titleMatch = generatedText.match(/Title:\s*(.+?)(?:\n|$)/i);
    const title = titleMatch ? titleMatch[1].trim() : 'Untitled Blog Post';
    
    // Remove title from content
    const content = generatedText.replace(/Title:\s*.+?(?:\n|$)/i, '').trim();
    
    // Count words
    const words = content.split(/\s+/).length;

    return {
      title,
      content,
      wordCount: words
    };
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('An unexpected error occurred while generating the blog post');
  }
};

export const analyzeSEO = (title: string, content: string, keywords: string): {
  score: number;
  issues: string[];
  suggestions: string[];
} => {
  const issues: string[] = [];
  const suggestions: string[] = [];
  let score = 100;

  // Title analysis
  if (title.length < 30) {
    issues.push('Title is too short (aim for 50-60 characters)');
    score -= 10;
  } else if (title.length > 70) {
    issues.push('Title is too long (aim for 50-60 characters)');
    score -= 5;
  }

  // Keyword analysis
  if (keywords) {
    const keywordList = keywords.split(',').map(k => k.trim().toLowerCase());
    const contentLower = (title + ' ' + content).toLowerCase();
    
    keywordList.forEach(keyword => {
      const occurrences = (contentLower.match(new RegExp(keyword, 'g')) || []).length;
      if (occurrences === 0) {
        issues.push(`Keyword "${keyword}" not found in content`);
        score -= 15;
      } else if (occurrences === 1) {
        suggestions.push(`Keyword "${keyword}" appears only once - consider using it more`);
        score -= 5;
      }
    });
  }

  // Content length
  const wordCount = content.split(/\s+/).length;
  if (wordCount < 300) {
    issues.push('Content is too short for good SEO (aim for 500+ words)');
    score -= 20;
  }

  // Headings
  const headingCount = (content.match(/^#{1,6}\s/gm) || []).length;
  if (headingCount < 2) {
    suggestions.push('Add more headings to improve content structure');
    score -= 10;
  }

  // Suggestions
  if (score >= 80) {
    suggestions.push('Great job! Your content is well-optimized');
  } else if (score >= 60) {
    suggestions.push('Good start, but there\'s room for improvement');
  } else {
    suggestions.push('Consider revising your content for better SEO');
  }

  return {
    score: Math.max(0, score),
    issues,
    suggestions
  };
};
