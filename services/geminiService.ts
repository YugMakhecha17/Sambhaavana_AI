import { GoogleGenAI, Type } from "@google/genai";
import type { Candidate, AnalysisResult } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.warn("API_KEY environment variable not set. Gemini API calls will fail.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

const analysisSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            candidateId: {
                type: Type.INTEGER,
                description: "The unique ID of the candidate being analyzed.",
            },
            candidateName: {
                type: Type.STRING,
                description: "The full name of the candidate.",
            },
            score: {
                type: Type.INTEGER,
                description: "An alignment score from 0 to 100 based on how well the candidate's skills and experience match the job brief.",
            },
            reasoning: {
                type: Type.STRING,
                description: "A detailed, professional analysis in a concise paragraph (3-4 sentences). It should cover the candidate's strengths, potential gaps or areas to explore, and an overall summary of their alignment with the role.",
            },
            topSkills: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "An array of 3 to 5 of the candidate's most relevant skills that match the job brief."
            }
        },
        required: ["candidateId", "candidateName", "score", "reasoning", "topSkills"],
    },
};

export const analyzeCandidatesWithGemini = async (
  jobBrief: string,
  candidates: Candidate[]
): Promise<AnalysisResult[]> => {
  if (!API_KEY) {
    throw new Error("Gemini API key is not configured.");
  }
  
  const candidateProfiles = candidates.map(c => 
    `Candidate ID: ${c.id}\nName: ${c.name}\nTitle: ${c.title}\nSummary: ${c.summary}\n---`
  ).join('\n');

  const prompt = `
    You are Sambhaavana AI, an expert technical recruiter and talent analyst.
    Your task is to analyze a list of candidates against a specific job brief. For each candidate, you must provide:
    1.  A score from 0 to 100 indicating their alignment with the brief. Base this on key skills, experience level, and other relevant factors.
    2.  A realistic, professional reasoning paragraph (3-4 sentences). This paragraph should concisely detail their strengths, mention any potential gaps or areas to question during an interview, and summarize their overall fit.
    3.  A list of their top 3-5 skills that are most relevant to the job brief.

    **Job Brief:**
    "${jobBrief}"

    **Candidates to Analyze:**
    ${candidateProfiles}

    Return your complete analysis in the specified JSON format. Ensure every candidate from the list is included in your response with all requested fields.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        temperature: 0.3,
      },
    });

    const jsonText = response.text.trim();
    const result = JSON.parse(jsonText);

    // Ensure the result is an array before returning
    if (Array.isArray(result)) {
        return result.map(r => ({ ...r, topSkills: r.topSkills || [] })) as AnalysisResult[];
    } else {
        console.error("Gemini response was not an array:", result);
        return [];
    }
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to get analysis from Gemini API.");
  }
};
