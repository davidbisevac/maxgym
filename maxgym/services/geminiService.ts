
import { GoogleGenAI } from "@google/genai";
import { Member, InventoryItem } from "../types";

export const getGymInsights = async (members: Member[], inventory: InventoryItem[]) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const prompt = `
    Kao stručnjak za menadžment teretana, analiziraj sledeće podatke:
    
    Članovi: ${JSON.stringify(members)}
    Roba/Inventure: ${JSON.stringify(inventory)}
    
    Molim te, daj kratak izveštaj (do 200 reči) na srpskom jeziku koji uključuje:
    1. Analizu rasta članstva.
    2. Preporuke za nabavku robe ako je stanje nisko.
    3. Jedan savet za povećanje prihoda.
    
    Odgovori direktno i profesionalno.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Greška pri pozivu Gemini API-ja:", error);
    return "Trenutno nije moguće generisati AI analizu. Molimo pokušajte kasnije.";
  }
};
