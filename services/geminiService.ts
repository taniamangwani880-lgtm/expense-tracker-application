
import { GoogleGenAI, Type } from "@google/genai";
import { Transaction, Budget } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getFinancialAdvice = async (
  transactions: Transaction[],
  budgets: Budget[],
  currency: string
) => {
  try {
    const summary = transactions.map(t => ({
      type: t.type,
      amount: t.amount,
      category: t.category,
      date: t.date,
      note: t.note
    })).slice(-30); // Last 30 transactions for context

    const prompt = `
      Act as a wise and friendly personal finance advisor.
      Here are the user's recent transactions and budget settings:
      Transactions: ${JSON.stringify(summary)}
      Budgets: ${JSON.stringify(budgets)}
      Currency: ${currency}

      Provide 3-4 short, actionable pieces of advice to improve their financial health. 
      Focus on overspending categories, saving opportunities, or trends.
      Be encouraging and concise.
    `;

    // Removed maxOutputTokens as it requires a thinkingBudget configuration for Gemini 3 models to prevent response blocking
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        temperature: 0.7,
      }
    });

    return response.text || "Keep tracking your expenses to get personalized insights!";
  } catch (error) {
    console.error("Error getting financial advice:", error);
    return "Your financial data is private. Add more transactions to see patterns emerge!";
  }
};

export const suggestCategory = async (note: string) => {
  try {
    // Removed maxOutputTokens to ensure the model has enough token budget for thinking and response
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Based on this expense note: "${note}", suggest one of these categories: Food, Transport, Rent, Shopping, Entertainment, Bills, Other. Return only the category name.`,
    });
    return response.text.trim();
  } catch (error) {
    return "Other";
  }
};
