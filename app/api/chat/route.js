import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";

export const runtime = "nodejs";

export async function POST(request) {
  if (!process.env.GOOGLE_API_KEY) {
    return Response.json({ error: "Chat service is not configured." }, { status: 503 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const message = typeof body?.message === "string" ? body.message.trim() : "";
  if (!message) {
    return Response.json({ error: "A message is required." }, { status: 400 });
  }

  try {
    const model = new ChatGoogleGenerativeAI({
      model: "gemini-3.8-flash",
      apiKey: process.env.GOOGLE_API_KEY,
      temperature: 0.7,
    });
    const response = await model.invoke([
      new SystemMessage("You are CoastWatch's coastal cleanup assistant. Give clear, practical, safety-conscious answers about community coastal cleanup and environmental reporting."),
      new HumanMessage(message),
    ]);
    return Response.json({ reply: response.content });
  } catch (error) {
    console.error("CoastWatch Gemini chat error:", error?.message || error);
    return Response.json({ error: "The chat service could not complete your request." }, { status: 502 });
  }
}
