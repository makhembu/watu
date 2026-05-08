import { GoogleGenAI } from '@google/genai';

const client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export async function POST(request: Request) {
  try {
    const { jobDescription, cv } = await request.json();

    if (!jobDescription || !cv) {
      return Response.json({ error: 'Both jobDescription and cv are required' }, { status: 400 });
    }

    if (jobDescription.length > 10000 || cv.length > 10000) {
      return Response.json({ error: 'Each input is limited to 10,000 characters' }, { status: 400 });
    }

    if (!process.env.GEMINI_API_KEY) {
      return Response.json(generateDummyAnalysis(jobDescription, cv));
    }

    const prompt = `You are a senior technical recruiter and hiring manager. Analyze the fit between a job description and a candidate's CV.

Job Description:
${jobDescription}

CV:
${cv}

Return ONLY valid JSON (no markdown, no explanation):
{
  "score": <number 1-10>,
  "summary": "<2-3 sentence overall assessment>",
  "strengths": ["<strength 1>", "<strength 2>", ...],
  "gaps": ["<gap 1>", "<gap 2>", ...],
  "recommendations": ["<recommendation 1>", ...],
  "fit": "strong|moderate|weak",
  "keyQuestions": ["<interview question 1>", ...]
}

Rules:
- Score is holistic (skills, experience, culture, growth potential)
- Be specific — reference actual skills/experience from the CV
- Gaps should be honest but constructive
- Recommendations should be actionable
- Key questions should probe the most important gaps
- Maximum 5 items per array`;

    const response = await client.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: prompt,
      config: { temperature: 0.3, maxOutputTokens: 4096 },
    });

    const text = response.text;
    if (!text) {
      return Response.json(generateDummyAnalysis(jobDescription, cv));
    }

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return Response.json(generateDummyAnalysis(jobDescription, cv));
    }

    return Response.json(JSON.parse(jsonMatch[0]));
  } catch (error: any) {
    console.error('Analysis error:', error);
    return Response.json({ error: error.message || 'Analysis failed' }, { status: 500 });
  }
}

function generateDummyAnalysis(jd: string, cv: string) {
  const jdLower = jd.toLowerCase();
  const cvLower = cv.toLowerCase();
  
  const keywords = ['react', 'typescript', 'node', 'python', 'aws', 'docker', 'kubernetes', 'sql', 'api', 'agile'];
  const matches = keywords.filter(k => cvLower.includes(k) && jdLower.includes(k));
  const score = Math.min(10, Math.max(3, matches.length * 2 + 3));

  return {
    score,
    summary: `Found ${matches.length} matching key skills out of ${keywords.length} identified requirements.`,
    strengths: matches.length > 0 ? matches.map(m => `Experience with ${m}`) : ['General technical background'],
    gaps: keywords.filter(k => !cvLower.includes(k) && jdLower.includes(k)).map(k => `Missing: ${k}`),
    recommendations: [
      'Highlight specific achievements with metrics',
      'Tailor the CV to emphasize required skills',
      'Add a projects section with relevant work samples',
    ],
    fit: score >= 7 ? 'strong' : score >= 5 ? 'moderate' : 'weak',
    keyQuestions: [
      'Can you describe a project where you used these skills?',
      'How do you stay current with industry trends?',
      'Describe a challenging technical problem you solved',
    ],
  };
}
