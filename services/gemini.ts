import { GoogleGenAI, Type } from "@google/genai";
import { DiscoveryResult, Lead } from "../types";

// Helper to get AI instance
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Discovers potential leads based on a target audience description using Google Search Grounding.
 */
export const discoverLeads = async (query: string): Promise<{ results: DiscoveryResult[], sources: string[] }> => {
  try {
    const ai = getAI();
    // We use gemini-2.5-flash for speed and search capability
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Find 5 distinct real-world companies that match this description: "${query}". 
      For each company, provide the Name, Website URL, and a brief 1-sentence description.
      
      Format the output clearly as a list.`,
      config: {
        tools: [{ googleSearch: {} }],
      }
    });

    const text = response.text || '';
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks
      ?.map(c => c.web?.uri)
      .filter((uri): uri is string => !!uri) || [];

    // Since we can't force JSON with search easily in all cases, we'll parse the text or ask for a cleanup in a 2nd step if needed.
    // For this demo, let's try to extract structured data via a second lightweight call if the first is unstructured,
    // OR just use the text. To make it robust, let's ask Gemini to format it as JSON-like string in the first prompt implicitly.
    
    // Let's refine the prompt to be more specific to help regex parsing, or use a second call to format.
    // A second call is safer for "Software" quality.
    
    const formattingResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Extract the companies from the following text and return a JSON array. 
      The text is:
      ---
      ${text}
      ---
      Return ONLY a raw JSON array (no markdown code blocks) with objects containing: "companyName", "website", "description".`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    companyName: { type: Type.STRING },
                    website: { type: Type.STRING },
                    description: { type: Type.STRING }
                }
            }
        }
      }
    });

    const jsonStr = formattingResponse.text?.trim() || '[]';
    const results = JSON.parse(jsonStr) as DiscoveryResult[];
    
    return { results, sources };

  } catch (error) {
    console.error("Discovery failed:", error);
    return { results: [], sources: [] };
  }
};

/**
 * Enriches a specific lead with industry info and pain points using Google Search.
 */
export const enrichLeadData = async (company: string, website?: string): Promise<Partial<Lead>> => {
  try {
    const ai = getAI();
    const query = `Research the company "${company}" ${website ? `(${website})` : ''}. 
    Identify their Industry, and 3 potential business pain points they might face that a B2B service could solve.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: query,
      config: {
        tools: [{ googleSearch: {} }],
      }
    });

    const text = response.text || '';
    
    // Parse response into structured data
    const structResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Based on this research: "${text}", return a JSON object with:
        "industry" (string),
        "painPoints" (array of strings),
        "score" (number between 0-100 estimating lead quality based on data availability).`,
        config: {
            responseMimeType: "application/json"
        }
    });

    const data = JSON.parse(structResponse.text || '{}');
    return {
        industry: data.industry || 'Unknown',
        painPoints: data.painPoints || [],
        score: data.score || 50
    };

  } catch (error) {
    console.error("Enrichment failed:", error);
    return {};
  }
};

/**
 * Generates a cold outreach email.
 */
export const generateEmail = async (lead: Lead, tone: 'professional' | 'friendly' | 'urgent'): Promise<string> => {
  try {
    const ai = getAI();
    const prompt = `Write a cold outreach email to ${lead.name} at ${lead.company}.
    Context:
    - Industry: ${lead.industry || 'Unknown'}
    - Pain Points: ${lead.painPoints?.join(', ') || 'General growth challenges'}
    - Tone: ${tone}
    - My Goal: Schedule a demo of our lead gen software.
    
    Keep it under 150 words. Subject line included.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Could not generate email.";
  } catch (error) {
    console.error("Email generation failed:", error);
    return "Error generating email.";
  }
};