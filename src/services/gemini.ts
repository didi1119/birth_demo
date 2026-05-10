import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface GenerationParams {
  brandDescription: string;
  tone: string;
  platform: string;
  topic: string;
  language: string;
}

export interface PostContent {
  headline?: string;
  body: string;
  hashtags: string[];
  tips: string;
  imageSuggestion: string;
}

export async function generateSocialPost(params: GenerationParams): Promise<PostContent> {
  const { brandDescription, tone, platform, topic, language } = params;

  const systemInstruction = `你是一位專業的社群媒體經理，擅長根據品牌形象撰寫引人入勝的文案。
你的任務是根據提供的品牌描述、口吻、平台和主題，生成最適合該平台的文案。

請遵守以下規則：
1. 文案必須符合指定的口吻（例如：專業、幽默、感性）。
2. 文案必須針對該平台優化：
   - Instagram: 強重視覺描述建議、短促活潑、使用大量的 Emoji、標記。
   - Facebook: 適合中長篇、重視互動（問句）、情感連結。
   - LinkedIn: 專業、產業洞察、條列式重點、正向能量。
   - X (Twitter): 極短、語不驚人死不休、緊跟時事感。
3. 輸出語言必須為 ${language}。
4. 提供 3-5 個相關標籤 (Hashtags)。
5. 提供一個「專家建議」，說明為什麼這樣寫最符合該平台。
6. 提供一個「視覺建議」，描述一張適合搭配此文案的圖片或短影片場景。

請以 JSON 格式回傳。`;

  const prompt = `
品牌描述: ${brandDescription}
品牌口吻: ${tone}
目標平台: ${platform}
文案主題: ${topic}
`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            headline: { type: Type.STRING, description: "吸引人的標題（選填）" },
            body: { type: Type.STRING, description: "文案主體內容" },
            hashtags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "標籤列表"
            },
            tips: { type: Type.STRING, description: "針對該平台的撰寫建議" },
            imageSuggestion: { type: Type.STRING, description: "搭配此文案的視覺素材建議" }
          },
          required: ["body", "hashtags", "tips", "imageSuggestion"]
        }
      }
    });

    const jsonStr = response.text.trim();
    return JSON.parse(jsonStr) as PostContent;
  } catch (error) {
    console.error("Gemini generation error:", error);
    throw error;
  }
}
