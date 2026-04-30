import 'dotenv/config';
import { GoogleGenerativeAI } from "@google/generative-ai";

const run = async () => {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    console.error("❌ GEMINI_API_KEY not found in env");
    return;
  }
  
  console.log("Using key starting with:", key.substring(0, 8));
  const genAI = new GoogleGenerativeAI(key);
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  try {
    console.log("Generating content...");
    const result = await model.generateContent("Hello, write a 1 sentence test summary.");
    const response = await result.response;
    console.log("✅ Success:", response.text());
  } catch (error) {
    console.error("❌ FAILED:");
    console.error(error);
  }
};

run();
