import { ChatGoogle } from "@langchain/google";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";

export const runtime = "nodejs";

export async function POST(request) {
  const idToken = request.headers.get("authorization")?.match(/^Bearer (.+)$/i)?.[1];
  if (!idToken) {
    return Response.json({ error: "Sign in to use the chat assistant." }, { status: 401 });
  }

  const firebaseApiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!firebaseApiKey) {
    return Response.json({ error: "Firebase Authentication is not configured." }, { status: 503 });
  }

  let tokenCheck;
  try {
    tokenCheck = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseApiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
        cache: "no-store",
      }
    );
  } catch (error) {
    console.error("Firebase token verification failed:", error?.message || error);
    return Response.json({ error: "Could not verify your sign-in. Please try again." }, { status: 503 });
  }

  if (!tokenCheck.ok) {
    return Response.json({ error: "Your sign-in has expired. Please sign in again." }, { status: 401 });
  }

  const googleApiKey = process.env.GOOGLE_API_KEY?.trim();
  if (!googleApiKey || googleApiKey === "your_gemini_api_key_here") {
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
    const model = new ChatGoogle({
      model: process.env.GOOGLE_CHAT_MODEL || "gemini-2.5-flash",
      apiKey: googleApiKey,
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