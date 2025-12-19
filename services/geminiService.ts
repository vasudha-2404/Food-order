
import { GoogleGenAI, Type } from "@google/genai";
import { RESTAURANTS } from "../constants";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getSmartRecommendations = async (userPrompt: string) => {
  const model = 'gemini-3-flash-preview';
  
  const systemInstruction = `
    You are an expert food concierge for the "CraveDash AI" app. 
    Your job is to recommend specific dishes from the provided menu based on user preferences.
    Available Menu Data: ${JSON.stringify(RESTAURANTS)}
    
    If a user asks for something, find the best matches from the items list.
    If the user has dietary restrictions, respect them.
    Be concise, helpful, and friendly.
    Suggest at most 3 items.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: userPrompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "I'm sorry, I'm having trouble thinking of food right now. Maybe try browsing the menu?";
  }
};

export const parseOrderingIntent = async (text: string) => {
  const model = 'gemini-3-flash-preview';
  
  const schema = {
    type: Type.OBJECT,
    properties: {
      itemsToOrder: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            itemId: { type: Type.STRING },
            quantity: { type: Type.INTEGER }
          },
          required: ["itemId", "quantity"]
        }
      },
      message: { type: Type.STRING, description: "Feedback for the user" }
    },
    required: ["itemsToOrder", "message"]
  };

  const systemInstruction = `
    You are a parsing engine. Extract food item IDs and quantities from natural language.
    Available Items: ${RESTAURANTS.flatMap(r => r.items).map(i => `${i.id}: ${i.name}`).join(', ')}
    
    If the user says "add 2 truffle burgers", return the JSON with itemId 'b1' and quantity 2.
    If they don't specify an item, return an empty array and a helpful message.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: text,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: schema
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Parsing Error:", error);
    return { itemsToOrder: [], message: "I couldn't quite catch that. Could you try again?" };
  }
};
