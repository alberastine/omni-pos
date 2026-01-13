
import { GoogleGenAI } from "@google/genai";
import { Order, Supply, Product } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getBusinessInsights = async (
  orders: Order[],
  supplies: Supply[],
  products: Product[]
): Promise<string> => {
  if (!process.env.API_KEY) return "API Key not configured for insights.";

  const prompt = `
    As a senior business analyst, analyze this POS data for a business.
    
    Current Supplies: ${JSON.stringify(supplies.map(s => ({ name: s.name, stock: s.stock, unit: s.unit })))}
    Current Products: ${JSON.stringify(products.map(p => ({ name: p.name, price: p.price })))}
    Recent Sales (Last ${orders.length} orders): ${JSON.stringify(orders.slice(-20).map(o => ({ total: o.total, timestamp: o.timestamp })))}

    Provide:
    1. A summary of sales performance.
    2. Any supply chain warnings (low stock).
    3. Recommendations for pricing or marketing.
    Keep it concise and professional.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "No insights available.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Error generating insights.";
  }
};
