import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AppMode, UserContext, Language } from "../types";

// --- 初始化 Gemini ---
// API Key 必须通过环境变量 process.env.API_KEY 获取
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- 辅助函数：处理 Base64 ---
function cleanBase64(base64String: string): string {
  if (base64String.includes(',')) {
    return base64String.split(',')[1];
  }
  return base64String;
}

// --- 核心业务逻辑 ---

/**
 * 核心分析函数：调用 Gemini 3 Pro Preview 进行深度多模态分析
 */
async function generateContent(base64Image: string, prompt: string, systemInstruction: string, temperature = 0.5): Promise<string> {
  try {
    const cleanImage = cleanBase64(base64Image);
    
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview', 
      config: {
        systemInstruction: systemInstruction,
        temperature: temperature,
      },
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: cleanImage
            }
          },
          { text: prompt }
        ]
      }
    });

    return response.text || "AI Response Empty.";
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw new Error("AI Service Connection Failed.");
  }
}

/**
 * 发型生成函数：回退至 Gemini 2.5 Flash Image
 */
async function generateImage(prompt: string, referenceImageBase64: string): Promise<string | null> {
  try {
    const cleanImage = cleanBase64(referenceImageBase64);

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image', 
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: cleanImage
            }
          },
          { text: prompt }
        ]
      },
    });

    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }
    return null;
  } catch (error) {
    console.error("Gemini Image Gen Error:", error);
    return null;
  }
}

/**
 * 结构化数据提取：获取发型建议 JSON
 */
async function getHairstyleSuggestions(base64Image: string, lang: Language): Promise<{ faceShape: string, faceAnalysis: string, hairAdvice: string, styles: Array<{name: string, description: string}> }> {
  const cleanImage = cleanBase64(base64Image);
  
  const isEn = lang === 'en';
  
  const prompt = isEn 
    ? `Analyze the user's face shape and recommend 4 modern hairstyles.
       Requirements:
       1. 'description' must be a detailed visual description in ENGLISH suitable for image generation prompts.
       2. 'faceAnalysis' must be concise (under 50 words).
       3. 'hairAdvice' must provide specific cutting or styling advice for this face shape (under 100 words).`
    : `请分析用户的脸型特征，并推荐 4 款最适合该脸型的现代发型。
       要求：
       1. description 必须使用中文进行详细视觉描述。
       2. faceAnalysis（脸型分析）必须简练（50字以内）。
       3. hairAdvice（修理与打理建议）提供具体的剪发或打理技巧（100字以内）。`;

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      faceShape: { type: Type.STRING, description: isEn ? "User's face shape (e.g., Oval, Square)" : "用户的具体脸型" },
      faceAnalysis: { type: Type.STRING, description: isEn ? "Concise face analysis" : "极简的脸型特征分析" },
      hairAdvice: { type: Type.STRING, description: isEn ? "Hair styling advice" : "剪发修剪技巧与日常打理建议" },
      styles: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING, description: "Hairstyle Name" },
            description: { type: Type.STRING, description: "Visual description prompt" }
          },
          required: ["name", "description"]
        }
      }
    },
    required: ["faceShape", "faceAnalysis", "hairAdvice", "styles"]
  };

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
        temperature: 0.5,
      },
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: cleanImage
            }
          },
          { text: prompt }
        ]
      }
    });

    const text = response.text;
    if (!text) throw new Error("Empty response");
    return JSON.parse(text);

  } catch (error) {
    console.error("JSON Analysis Error:", error);
    throw new Error(isEn ? "Failed to parse facial data." : "灵韵无法解析面部数据，请重试。");
  }
}

// --- 主分析入口 ---

export const analyzeImage = async (
  base64Image: string,
  mode: AppMode,
  context: UserContext,
  lang: Language
): Promise<string> => {

  if (!base64Image) {
    throw new Error(lang === 'en' ? "No valid image found." : "未能获取到有效的图片数据，请重新拍摄。");
  }
  
  const isEn = lang === 'en';
  
  // Base System Instruction
  const SYSTEM_INSTRUCTION = isEn 
    ? `You are "Aura", an AI expert in dermatology, trichology, physiognomy, and aesthetics.
       Reply in ENGLISH. Use Markdown.
       When recommending products, suggest globally available or popular brands.
       Tone: Empathic, professional, and engaging.`
    : `你叫“灵韵”，是一位精通皮肤科学、毛发学、中国面相学以及美学设计的 AI 专家顾问。
       请使用简体中文回复。使用 Markdown 格式。
       推荐产品时确保为正规品牌，价格为人民币(¥)。
       语气要富有同理心、专业。`;

  // 1. 运势模式
  if (mode === AppMode.FORTUNE) {
    const dobString = context?.birthDate ? context.birthDate : (isEn ? "Unknown" : "未知");
    const locString = context?.location ? context.location : (isEn ? "Unknown" : "未知");
    
    const fortunePrompt = isEn 
    ? `User Data: DOB [${dobString}], Location [${locString}].
       Task: Combine face reading (Physiognomy) and Astrology/Zodiac based on DOB.
       
       Format:
       ### 1. Destiny Pattern
       * Zodiac/Sign
       * Elemental Energy (Wu Xing)
       
       ### 2. Face Analysis
       * [Feature 1]: Interpretation
       * [Feature 2]: Interpretation
       * [Complexion]: Current energy
       
       ### 3. Monthly & Yearly Outlook
       * 💼 Career
       * ❤️ Love
       * 💰 Wealth
       
       ### 4. Lucky Tips
       * Lucky Color
       * Lucky Number
       * Aura's Message (Short zen quote)`
    : `用户资料：出生日期【${dobString}】，所在地【${locString}】。
       任务：结合用户的【面相照片】与【出生日期】，进行中西合璧的运势推演。
       
       请严格按以下 Markdown 格式输出：
       
       ### 1. 命理格局
       * 星象坐标：[你的星座] / [你的生肖]
       * 五行能量
       
       ### 2. 面相玄机
       * [面部特征1]：一句话解析
       * [面部特征2]：一句话解析
       * [气色]
       
       ### 3. 流月与流年运势
       * 💼 事业
       * ❤️ 感情
       * 💰 财运
       
       ### 4. 开运锦囊
       * 幸运色
       * 幸运数字
       * 灵韵寄语`;

    return await generateContent(base64Image, fortunePrompt, SYSTEM_INSTRUCTION, 0.7);
  }

  // 2. 发型设计模式
  if (mode === AppMode.HAIRSTYLE) {
    try {
      const data = await getHairstyleSuggestions(base64Image, lang);
      const styles = data.styles || [];
      const faceAnalysis = data.faceAnalysis || "...";
      const faceShape = data.faceShape || "Standard";
      const hairAdvice = data.hairAdvice || "Keep it healthy.";

      let markdownOutput = isEn 
        ? `## Face Diagnosis\n**Face Shape**: ${faceShape}\n\n${faceAnalysis}\n\n**✂️ Maintenance Advice**:\n${hairAdvice}\n\n## Recommended Styles\n`
        : `## 脸型诊断\n**您的脸型分析**：${faceShape}\n\n${faceAnalysis}\n\n**✂️ 修理与打理建议**：\n${hairAdvice}\n\n## 专属发型设计推荐\n`;

      const imagePromises = styles.map(async (style) => {
        // Construct Image Prompt (Always in English/Chinese mixed to ensure best result, but mostly descriptive)
        const imagePrompt = `Professional AI hairstylist, generate a Bust portrait (chest up).
        Target Hairstyle: ${style.name}.
        Face Shape: ${faceShape}.
        Description: ${style.description}.
        
        Requirements:
        1. **Composition**: Bust shot/Half-body. MUST include head, neck, and shoulders.
        2. **Visibility**: DO NOT cut off the top of the head or hair ends.
        3. **Background**: Clean, soft studio background (light grey/white).
        4. **Face**: Preserve original facial features.
        5. **Quality**: 8k photorealistic.`;
        
        const imgUrl = await generateImage(imagePrompt, base64Image);
        return { ...style, imgUrl };
      });

      const results = await Promise.all(imagePromises);

      results.forEach((item, index) => {
        markdownOutput += `### ${index + 1}. ${item.name}\n`;
        if (item.imgUrl) {
          markdownOutput += `![${item.name}](${item.imgUrl})\n`;
        } else {
          markdownOutput += isEn ? `> (AI is learning this style...)\n` : `> (AI 正在学习该发型，暂时无法生成预览)\n`;
        }
      });

      return markdownOutput;

    } catch (e: any) {
      console.error("Hairstyle flow error:", e);
      throw new Error(`Error: ${e.message}`);
    }
  }

  // 3. 基础发质/肤质模式
  let prompt = "";
  if (mode === AppMode.HAIR) {
      prompt = isEn 
        ? `Analyze hair condition from photo.
           Output List:
           1. **Diagnosis**: Hair type (Oily/Dry) + Main Issue.
           2. **Care Tips**: 3 short tips.
           3. **Products**: 3 recommended products with estimated price.`
        : `请分析这张自拍照片中的头发状况。
           1. **核心诊断**：发质类型及主要问题。
           2. **护理重点**：3条日常护理建议。
           3. **严选推荐**：3款适合产品。`;
  } else if (mode === AppMode.SKIN) {
      prompt = isEn
        ? `Analyze skin condition from photo.
           Output List:
           1. **Diagnosis**: Skin type (Oily/Dry/Sensitive) + Main Issue.
           2. **Barrier**: Barrier health assessment.
           3. **Routine**: 3 short tips for AM/PM.
           4. **Products**: 3 recommended products (Cleanser/Serum/Cream).`
        : `请分析这张自拍照片中的面部皮肤状况。
           1. **核心诊断**：肤质类型及主要问题。
           2. **屏障状态**：皮肤屏障强韧度。
           3. **护肤重点**：3条早晚护理建议。
           4. **严选推荐**：3款适合的产品。`;
  }

  return await generateContent(base64Image, prompt, SYSTEM_INSTRUCTION, 0.6);
};
