import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || ''; 

let ai: GoogleGenAI | null = null;

try {
  if (apiKey) {
    ai = new GoogleGenAI({ apiKey });
  }
} catch (e) {
  console.warn("Failed to initialize Gemini Client", e);
}

const cleanText = (text: string) => {
  return text.replace(/\*\*/g, '').replace(/\*/g, '').replace(/`/g, '').trim();
};

export const getChatResponse = async (message: string, context?: string): Promise<string> => {
  if (!ai) {
    await new Promise(resolve => setTimeout(resolve, 1500)); 
    return "I've analyzed your input. Based on your current vitals and history, I recommend maintaining your current hydration levels. Would you like me to schedule a reminder for your next medication?";
  }

  try {
    const model = 'gemini-2.5-flash';
    const response = await ai.models.generateContent({
      model,
      contents: `System: You are HashCare AI, a helpful, empathetic, and professional medical health assistant. Keep responses concise and plain text (ABSOLUTELY NO MARKDOWN, NO BOLDING **).
      Context: ${context || 'User is a 45-year-old patient with mild hypertension.'}
      User: ${message}`,
    });
    return cleanText(response.text || "I'm having trouble processing that request right now.");
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "I'm currently offline. Please check your internet connection or API configuration.";
  }
};

export const getDailyTip = async (): Promise<string> => {
    if (!ai) {
        return "Drink at least 8 glasses of water today to improve kidney function.";
    }
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: "Give me a short, single sentence health tip for a dashboard. Do not use bold formatting or markdown.",
        });
        return cleanText(response.text || "Stay active and hydrated!");
    } catch (e) {
        return "Take a deep breath and relax for 5 minutes.";
    }
}

export const getHospitalsNear = async (lat: number, lng: number): Promise<any[]> => {
    if (!ai) return [];
    try {
        const prompt = `Find 4 real hospitals near latitude ${lat}, longitude ${lng} using Google Maps. 
        Return ONLY a raw JSON array (no markdown, no code blocks, just the array) where each object has these fields:
        - id: number (random)
        - name: string (real name found)
        - distance: string (estimated distance)
        - rating: number (real or estimated)
        - bedsAvailable: number (random between 0-20)
        - waitList: number (random minutes)
        - specialties: array of strings (e.g. ["Cardiology", "General"])
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                tools: [{googleMaps: {}}],
            }
        });
        
        let text = response.text || "[]";
        text = cleanText(text).replace(/json/gi, '');
        
        // Find the first [ and last ]
        const firstBracket = text.indexOf('[');
        const lastBracket = text.lastIndexOf(']');
        
        if (firstBracket !== -1 && lastBracket !== -1) {
             text = text.substring(firstBracket, lastBracket + 1);
        }

        try {
            const data = JSON.parse(text);
            return Array.isArray(data) ? data : [];
        } catch (parseError) {
            console.warn("Failed to parse hospital JSON", parseError);
            return [];
        }

    } catch (e) {
        console.error("Hospital Fetch Error", e);
        return [];
    }
}

export const getHealthNews = async (): Promise<any[]> => {
    if (!ai) return [];
    try {
        const prompt = `Search for the top 5 latest health news headlines specifically from "Times of India" (TOI Health), "The Hindu", or "NDTV Health" within the last 48 hours.
        Return ONLY a raw JSON array (no markdown, no code blocks). 
        The JSON objects must have:
        - title: string (The headline)
        - desc: string (A very short 1-sentence summary)
        - source: string (e.g., "Times of India")
        - link: string (The direct URL to the article found in search)
        - time: string (e.g., "2h ago")
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                tools: [{googleSearch: {}}],
            }
        });

        let text = response.text || "[]";
        text = cleanText(text).replace(/json/gi, '');
        
        const firstBracket = text.indexOf('[');
        const lastBracket = text.lastIndexOf(']');
        
        if (firstBracket !== -1 && lastBracket !== -1) {
             text = text.substring(firstBracket, lastBracket + 1);
        }

        try {
            const data = JSON.parse(text);
            return Array.isArray(data) ? data : [];
        } catch (parseError) {
            console.warn("Failed to parse news JSON", parseError);
            return [];
        }

    } catch (e) {
        console.error("News Fetch Error", e);
        return [];
    }
}