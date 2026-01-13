
import { GoogleGenAI, Type } from "@google/genai";
import { FaceAnalysis, RegisteredProfile } from "../types";

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  async analyzeFace(base64Image: string, knownProfiles: RegisteredProfile[] = []): Promise<FaceAnalysis> {
    try {
      const profilesContext = knownProfiles.length > 0 
        ? `\n\nREGISTERED PROFILES:\n${knownProfiles.map(p => `- ID: ${p.id}, Name: ${p.name}, Description: ${p.description}`).join('\n')}\nCompare the person in the image to these registered profiles. If you are highly confident (>90%) that the person matches a profile, return that profile's 'id'. If no match is found, generate a unique new ID.`
        : "Generate a unique new ID for this analysis.";

      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: 'image/jpeg',
                data: base64Image.split(',')[1],
              },
            },
            {
              text: `Perform a detailed facial recognition analysis. Identify if a face is present, estimate gender, primary emotion, and detect landmarks like eyes, nose, and mouth. Provide a concise description of the person's appearance.${profilesContext}\n\nAGE RANGE REQUIREMENT: Provide a granular age range estimation. Use categories like '0-12', '13-17', '18-24', '25-34', '35-44', '45-54', '55-64', or '65+'.\n\nLANGUAGE REQUIREMENT: The following properties MUST be written in Burmese (Myanmar) language: 'description', 'emotion', 'gender', 'expression', 'eyes', 'nose', 'mouth'. Use natural and common Burmese terms for these attributes. Keep 'ageRange' and 'accessories' in English or universal notation.`,
            },
          ],
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              faceDetected: { type: Type.BOOLEAN },
              confidence: { type: Type.NUMBER },
              id: { type: Type.STRING, description: "The matched profile ID or a new random ID" },
              attributes: {
                type: Type.OBJECT,
                properties: {
                  emotion: { type: Type.STRING },
                  ageRange: { type: Type.STRING },
                  gender: { type: Type.STRING },
                  accessories: { type: Type.ARRAY, items: { type: Type.STRING } },
                  expression: { type: Type.STRING },
                },
                required: ["emotion", "ageRange", "gender", "accessories", "expression"]
              },
              landmarks: {
                type: Type.OBJECT,
                properties: {
                  eyes: { type: Type.STRING },
                  nose: { type: Type.STRING },
                  mouth: { type: Type.STRING },
                },
                required: ["eyes", "nose", "mouth"]
              },
              description: { type: Type.STRING },
            },
            required: ["faceDetected", "confidence", "id", "attributes", "landmarks", "description"]
          },
        },
      });

      const text = response.text;
      if (!text) throw new Error("No response from AI");
      
      const analysis: FaceAnalysis = JSON.parse(text);
      return {
        ...analysis,
        timestamp: Date.now()
      };
    } catch (error) {
      console.error("Gemini Analysis Error:", error);
      throw error;
    }
  }
}

export const geminiService = new GeminiService();
