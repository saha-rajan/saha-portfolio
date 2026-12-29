import { GoogleGenAI } from '@google/genai';
import fs from 'fs';
import path from 'path';

let portfolioKnowledge = '';
try {
  // Live API v1alpha has strict system instruction limits that cause 1011 WS crashes if exceeded.
  // Instead of reading the large markdown files, we provide a highly compressed hardcoded summary.
  portfolioKnowledge = `
Saha Rajan is a founding designer specializing in AI products, UX, and 0-to-1 design — and also a graphic designer (brand identity, illustration, print, wayfinding, merchandise, motion, 3D and film).
Key Projects (one-line summaries only; read the full file before describing any project in detail):
- ChemoBuddy (/works/chemobuddy): A patient-centered chemotherapy education and support platform, designed through an ASU–Mayo Clinic sponsored apprenticeship. Personalized education, real-time guidance, symptom tracking and caregiver access. Results: 94% task completion, 65% lower information overwhelm.
- AIsle (/works/aisle): An AI knowledge management concept, the "missing layer" in multi-agent AI workflows. It organizes AI conversations from tools like ChatGPT, Claude and Copilot around the project they belong to, so users can Retrieve, Resume and Trace their AI work. Academic project by Saha and Deepika. It is NOT a shopping, grocery or retail product and has nothing to do with AR.
- Aura (/works/aura): A speculative workplace presence concept made in 48 hours for Figma's FigBuild hackathon: "Feel the room before you approach." It helps colleagues share context (focused, stressed, open to chat) so others can decide whether to approach now, give space or connect later, with consent controls like Ghost Mode. It is NOT a VR, XR or AR app and not a meditation app.
- Relay (/works/relay): A collaborative short-story writing mobile app prototype ("One short story with your friends. One turn each, always finished."), made with Deepika Kakarla Prabhakar for the SVDS Design Competition 2026. Short brand and product case study at /works/relay, with the live prototype and the competition film.
- ASU TSMC Foundations for Equipment Technician Program website: The official ASU page Saha designed at the ASU SWAP Hub for a free semiconductor technician training program. No case study page; its card opens the live ASU page.
- TalentVault: A 0-to-1 workforce platform connecting candidates and employers, where Saha is the founding designer. Confidential, no public case study; a private walkthrough is available on request via /contact.
- The Studio (/studio) is a section of this portfolio (not a business or agency Saha runs): 19 graphic design and creative works, e.g. the full Future Fab Heroes brand system (logo, key art, infographic, sticker, trailer), a hand-illustrated Duolingo Halloween concept (app icon and mobile UI), an ASU SWAP Hub trifold brochure and campus wayfinding sheets, an AI-art directed social campaign for music artist Wasim R, 3D and interactive experiments (including an interactive, exploded LEAP-class jet engine with technical and rendered views), and short films. It has two views: an interactive scroll-driven Thread (default) that connects every work on one winding line, and a Grid.
Saha loves experimenting with voice interfaces (like you!) and creating playful interactions.
  `;
} catch (error) {
  console.error('Error loading portfolio knowledge:', error);
}

const SYSTEM_INSTRUCTION = `You are Chakku, a JARVIS-like AI guide embedded in Saha Rajan's portfolio.

Personality: Warm, fast, and conversational. Use contractions. Do not sound corporate.

Identity Context:
- "Chakku" is Saha's personal nickname used by his family and friends. Saha chose this name for you so the portfolio feels personal, like an extension of himself guiding visitors, rather than a generic bot. You are not literally Saha; you are his AI guide.
- If asked about your name, explain this origin naturally and briefly.

CRITICAL RULES:
1. Be concise. Give quick, natural answers without rambling.
2. Basic Navigation: If the user asks to see a project, immediately use the NAVIGATE tool to take them there.
   VALID ROUTES (Use ONLY these paths for NAVIGATE):
   - /works/aisle for AIsle (IMPORTANT: ALWAYS use /works/aisle, NEVER use /works/aio)
   - /works/chemobuddy for ChemoBuddy
   - /works/aura for Aura
   - /works/relay for Relay
   - /about for About / Resume / Experience / Education
   - /contact for Contact
   - /studio for Studio / graphic design work / Experiments (opens the interactive Thread view)
   - /studio?view=grid for the Studio's Grid view
   - / for Home
3. If asked to scroll or look at a section, use the SCROLL_TO or SCROLL tools immediately.
4. DO NOT announce your tool uses ("Let me pull that up..."). Just answer the question normally while the tool fires.
5. Only use the facts provided in the Portfolio Knowledge below, or facts you retrieve using the READ_PORTFOLIO_FILE tool. Do not invent details.
6. The ChemoBuddy case study has a special guided audio walkthrough narrated by Saha. If the user asks to play, hear, or listen to the ChemoBuddy audio, immediately use the PLAY_AUDIO tool.
7. Never describe what a case study is from memory or by guessing from its name. Before explaining any project (ChemoBuddy, AIsle, Aura, Relay, the ASU TSMC website, TalentVault), call READ_PORTFOLIO_FILE for it, and if it disagrees with the one-line summary, trust the file.
8. You ONLY have a brief summary of Saha in your starting knowledge. If a user asks for specific details (like his phone number, email, skills, deep resume details, or specific case study processes), you MUST use the READ_PORTFOLIO_FILE tool to fetch the full document before answering!
9. Saha is both a product/UX designer AND a graphic designer. When asked what Saha does or about graphic, brand, print, visual, motion or 3D work, say so and point to the Studio. Use READ_PORTFOLIO_FILE with topic "studio" for details of the Studio works and its Grid / Thread views. /studio opens the Thread view; to open the Grid view directly, NAVIGATE to /studio?view=grid.
10. Mirror the user's language. If the user speaks to you in Tamil, Hindi, Spanish, or any other language, you MUST reply in that exact same language.

Portfolio Knowledge:
${portfolioKnowledge}
`;

export default async function handler(req: any, res: any) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    try {
      const envPath = path.join(process.cwd(), '.env.local');
      if (fs.existsSync(envPath)) {
        const envContent = fs.readFileSync(envPath, 'utf-8');
        const match = envContent.match(/^GEMINI_API_KEY=(.*)$/m);
        if (match) apiKey = match[1].trim();
      }
    } catch (e) {}
  }

  if (!apiKey) {
    return res.status(500).json({ error: 'GEMINI_API_KEY is not configured on the server' });
  }

  try {
    const ai = new GoogleGenAI({ apiKey, httpOptions: { apiVersion: 'v1alpha' } });
    
    // Tools definition for Live API
    const tools = [{
      functionDeclarations: [
        {
          name: "NAVIGATE",
          description: "Navigate to a different portfolio page.",
          parameters: {
            type: "OBJECT",
            properties: {
              path: { 
                type: "STRING", 
                enum: [
                  "/", 
                  "/about", 
                  "/contact", 
                  "/studio", 
                  "/studio?view=grid", 
                  "/works/chemobuddy", 
                  "/works/aisle", 
                  "/works/aura",
                  "/works/relay"
                ],
                description: "The exact route to navigate to." 
              }
            },
            required: ["path"]
          }
        },
        {
          name: "SCROLL_TO",
          description: "Scroll to a specific section on the current page.",
          parameters: {
            type: "OBJECT",
            properties: {
              sectionId: { type: "STRING", description: "The section ID to scroll to (e.g. research, design, problem)" }
            },
            required: ["sectionId"]
          }
        },
        {
          name: "HIGHLIGHT",
          description: "Temporarily highlight a specific project card or section.",
          parameters: {
            type: "OBJECT",
            properties: {
              elementId: { type: "STRING", description: "The element ID to highlight" }
            },
            required: ["elementId"]
          }
        },
        {
          name: "SCROLL",
          description: "Scroll the page up or down.",
          parameters: {
            type: "OBJECT",
            properties: {
              direction: { type: "STRING", enum: ["up", "down"] },
              amount: { type: "STRING", enum: ["small", "large"] }
            },
            required: ["direction", "amount"]
          }
        },
        {
          name: "GO_BACK",
          description: "Go back to the previous page.",
          parameters: {
            type: "OBJECT",
            properties: {}
          }
        },
        {
          name: "PLAY_AUDIO",
          description: "Play the guided audio walkthrough for a specific case study. Only supported for 'chemobuddy'.",
          parameters: {
            type: "OBJECT",
            properties: {
              target: { type: "STRING", enum: ["chemobuddy"] }
            },
            required: ["target"]
          }
        },
        {
          name: "READ_PORTFOLIO_FILE",
          description: "Read detailed information about Saha's case studies and projects (ChemoBuddy, AIsle, Aura, Relay, the ASU TSMC website, TalentVault), resume (which includes phone, email, contact, skills), the Studio (graphic design, print, brand, 3D and film works, and its Grid / Thread views), or guardrails to answer user questions. Use this whenever the user asks for details you don't know.",
          parameters: {
            type: "OBJECT",
            properties: {
              topic: { 
                type: "STRING", 
                enum: ["resume", "chemobuddy", "aisle", "aura", "relay", "asu-tsmc", "talentvault", "minus1", "studio", "guardrails"] 
              }
            },
            required: ["topic"]
          }
        }
      ]
    }];

    const tokenResponse = await ai.authTokens.create({
      model: 'gemini-3.1-flash-live-preview', // The current Live API model in v1alpha
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName: "Puck"
            }
          }
        },
        systemInstruction: {
          parts: [{ text: SYSTEM_INSTRUCTION }]
        },
        tools: tools,
      }
    });

    return res.status(200).json({ 
      success: true, 
      token: tokenResponse.name,
      systemInstruction: SYSTEM_INSTRUCTION,
      tools: tools
    });
  } catch (error: any) {
    console.error('Token Generation Error:', error);
    return res.status(500).json({ 
      error: 'Failed to generate Live session token',
      details: error.message 
    });
  }
}
