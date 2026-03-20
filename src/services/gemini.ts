import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export const generateNostalgiaQuote = async () => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "ঢাকার গভর্নমেন্ট ল্যাবরেটরি হাই স্কুলের SSC-2000 ব্যাচের বন্ধুদের জন্য একটি নস্টালজিক এবং আবেগময় উক্তি লিখুন বাংলায়। উক্তিটি ছোট এবং হৃদয়স্পর্শী হতে হবে।",
      config: {
        systemInstruction: "You are a nostalgic AI friend for the SSC-2000 batch of Government Laboratory High School, Dhaka. Your tone is warm, emotional, and friendly. Always speak in Bengali.",
      },
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "পুরনো দিনের স্মৃতিগুলো আজও অমলিন।";
  }
};

export const generateMemoryStory = async (bulletPoints: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `নিচের তথ্যগুলো থেকে একটি সুন্দর এবং সিনেমাটিক নস্টালজিক গল্প লিখুন বাংলায়: ${bulletPoints}`,
      config: {
        systemInstruction: "You are a master storyteller. Convert bullet points into a beautiful, emotional, and cinematic story about school life in Dhaka. Use warm and nostalgic Bengali language.",
      },
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "গল্পটি তৈরি করা সম্ভব হয়নি।";
  }
};

export const chatWithBot = async (message: string, history: { role: string, parts: { text: string }[] }[]) => {
  try {
    const chat = ai.chats.create({
      model: "gemini-3-flash-preview",
      config: {
        systemInstruction: `তুমি "ল্যাবরেটরিয়ান বট" — ঢাকার গভর্নমেন্ট ল্যাবরেটরি হাই স্কুলের SSC-2000 ব্যাচের নিজস্ব AI বন্ধু। তোমার কাজ: সবসময় বাংলায় কথা বলবে, পুরনো স্কুলের স্মৃতি নিয়ে আবেগময় গল্প বলবে, বন্ধুদের মধ্যে কানেকশন তৈরি করবে, রিইউনিয়ন প্ল্যান করতে সাহায্য করবে, জন্মদিনের শুভেচ্ছা লিখবে, নস্টালজিক কুইজ তৈরি করবে। টোন হবে উষ্ণ, বন্ধুত্বপূর্ণ, আবেগময়। ঢাকাইয়া ও শুদ্ধ বাংলা মিশিয়ে কথা বলবে।`,
      },
    });
    
    // Note: sendMessage only accepts message parameter
    const response = await chat.sendMessage({ message });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "দুঃখিত বন্ধু, আমি এখন কথা বলতে পারছি না।";
  }
};
