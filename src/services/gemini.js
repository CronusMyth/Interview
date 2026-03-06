import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function evaluateCodeWithAI(code) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `
      Evaluate the following code for correctness, efficiency, and style.
      
      CODE:
      ${code}
      
      Return a JSON object with:
      {
        "feedback": "Detailed feedback on the code",
        "isCorrect": boolean
      }
    `,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          feedback: { type: Type.STRING },
          isCorrect: { type: Type.BOOLEAN },
        },
        required: ["feedback", "isCorrect"],
      },
    },
  });

  return JSON.parse(response.text || "{}");
}

export async function generateInterviewQuestions(resumeText) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `
      Analyze the following candidate resume and generate 5-7 challenging interview questions.
      
      The questions should include:
      1. Questions about their core skills and what they deserve based on their experience.
      2. "Tricky" questions designed to verify if the claims in their resume are accurate (e.g., asking for specific details about a project or technology they mentioned).
      
      RESUME:
      ${resumeText}
      
      Return a JSON object with:
      {
        "questions": ["Question 1", "Question 2", ...]
      }
    `,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          questions: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
        },
        required: ["questions"],
      },
    },
  });

  return JSON.parse(response.text || '{"questions": []}');
}
