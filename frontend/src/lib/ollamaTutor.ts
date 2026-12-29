import type { TutorMessage } from "@/components/tutor/TutorMessageList";
import type { TutorScenario } from "@/components/tutor/scenarios";
import { getOllamaBaseUrl, tutorHeaders } from "@/config/laravelRoutes";

const OLLAMA_MODEL =
  import.meta.env.VITE_OLLAMA_MODEL || "qwen3:4b-instruct";

export interface StreamOllamaUpdate {
  text: string;
  translation?: string;
}

export interface StreamOllamaParams {
  userMessage: string;
  history: TutorMessage[];
  targetLanguage: string;
  targetLocale: string;
  nativeLanguage: string;
  proficiencyLevel: string;
  scenario: TutorScenario;
  signal?: AbortSignal;
  onToken: (update: StreamOllamaUpdate) => void;
  onSentence?: (sentence: string) => void;
}

function buildSystemPrompt(params: {
  targetLanguage: string;
  targetLocale: string;
  nativeLanguage: string;
  proficiencyLevel: string;
  scenario: TutorScenario;
}): string {
  const {
    targetLanguage,
    targetLocale,
    nativeLanguage,
    proficiencyLevel,
    scenario,
  } = params;

  return [
    `You are EasyTalk AI Tutor acting as "${scenario.role}" in the "${scenario.title}" scenario (${scenario.category}).`,
    `Scenario context: ${scenario.intro(targetLanguage)}`,
    `Learner target language: ${targetLanguage} (${targetLocale}).`,
    `Learner native language: ${nativeLanguage}.`,
    `Learner proficiency level: ${proficiencyLevel}.`,
    `Rules:`,
    `1. Always output exactly two lines using these exact labels:`,
    `REPLY: <1 to 2 natural spoken sentences in ${targetLanguage} at a ${proficiencyLevel} level, no emojis>`,
    `TRANSLATION: <accurate translation of your REPLY in ${nativeLanguage}, no emojis>`,
    `Example format:`,
    `REPLY: Merhaba! Bugun nasilsin?`,
    `TRANSLATION: مرحبا! كيف حالك اليوم؟`,
    `2. Stay in character as ${scenario.role} and ask a brief follow-up question when appropriate.`,
    `3. Never output anything outside REPLY and TRANSLATION.`,
  ].join("\n");
}

function parseTutorStream(raw: string): StreamOllamaUpdate {
  const transIdx = raw.search(/\n\s*TRANSLATION\s*:/i);
  let replyPart = transIdx >= 0 ? raw.slice(0, transIdx) : raw;
  const transPart =
    transIdx >= 0
      ? raw.slice(transIdx).replace(/^\s*\n\s*TRANSLATION\s*:\s*/i, "")
      : undefined;

  replyPart = replyPart.replace(/^\s*REPLY\s*:\s*/i, "").trim();
  const translation = transPart?.trim() || undefined;
  return { text: replyPart, translation };
}

const SENTENCE_BOUNDARY = /[^.!?؟\n]+[.!?؟\n]+(?=\s|$)/g;

export async function streamOllamaChat({
  userMessage,
  history,
  targetLanguage,
  targetLocale,
  nativeLanguage,
  proficiencyLevel,
  scenario,
  signal,
  onToken,
  onSentence,
}: StreamOllamaParams): Promise<string> {
  const systemPrompt = buildSystemPrompt({
    targetLanguage,
    targetLocale,
    nativeLanguage,
    proficiencyLevel,
    scenario,
  });

  const chatMessages = [
    { role: "system", content: systemPrompt },
    ...history
      .filter((m) => m.text.trim().length > 0)
      .slice(-12)
      .map((m) => ({
        role: m.user ? "user" : "assistant",
        content: m.text,
      })),
    { role: "user", content: userMessage },
  ];

  const ollamaBase = getOllamaBaseUrl();
  let res: Response;
  try {
    res = await fetch(`${ollamaBase}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...tutorHeaders(ollamaBase) },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        messages: chatMessages,
        stream: true,
        keep_alive: "30m",
        options: {
          num_ctx: 4096,
          temperature: 0.7,
          num_predict: 200,
        },
      }),
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;
    throw new Error(
      /^https?:/i.test(ollamaBase)
        ? "Tutor connection failed. Check your network or open the latest demo link."
        : "Tutor unavailable. Check the server connection or open the demo link.",
    );
  }

  if (!res.ok) {
    if (res.status === 429) throw new Error("Tutor is busy. Please try again shortly.");
    if (res.status === 404 || res.status >= 500)
      throw new Error("Tutor offline. Check the server or open the latest demo link.");
    const detail = await res.text().catch(() => "");
    throw new Error(
      `Ollama error (${res.status}): ${detail || res.statusText || "Request failed"}`,
    );
  }

  if (!res.body) {
    throw new Error("Ollama returned an empty response stream.");
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let lineBuffer = "";
  let fullText = "";
  let emittedLength = 0;

  const flushSentences = (isFinal: boolean) => {
    if (!onSentence) return;
    const { text: replyOnly } = parseTutorStream(fullText);
    const pending = replyOnly.slice(emittedLength);
    if (!pending) return;

    SENTENCE_BOUNDARY.lastIndex = 0;
    let lastEnd = 0;
    let match: RegExpExecArray | null;
    while ((match = SENTENCE_BOUNDARY.exec(pending)) !== null) {
      const sentence = match[0].trim();
      if (sentence) onSentence(sentence);
      lastEnd = match.index + match[0].length;
    }
    emittedLength += lastEnd;

    if (isFinal) {
      const tail = replyOnly.slice(emittedLength).trim();
      if (tail) onSentence(tail);
      emittedLength = replyOnly.length;
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    lineBuffer += decoder.decode(value, { stream: true });
    const lines = lineBuffer.split("\n");
    lineBuffer = lines.pop() ?? "";

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) continue;
      let parsed: { message?: { content?: string }; error?: string };
      try {
        parsed = JSON.parse(line);
      } catch {
        continue;
      }
      if (parsed.error) {
        throw new Error(parsed.error);
      }
      const delta = parsed.message?.content;
      if (delta) {
        fullText += delta;
        onToken(parseTutorStream(fullText));
        flushSentences(false);
      }
    }
  }

  if (lineBuffer.trim()) {
    try {
      const parsed = JSON.parse(lineBuffer.trim()) as {
        message?: { content?: string };
      };
      if (parsed.message?.content) {
        fullText += parsed.message.content;
        onToken(parseTutorStream(fullText));
      }
    } catch {
      // ignore trailing partial JSON
    }
  }

  flushSentences(true);
  const finalParsed = parseTutorStream(fullText);

  if (finalParsed.text && !finalParsed.translation) {
    try {
      const trRes = await fetch(`${ollamaBase}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...tutorHeaders(ollamaBase) },
        body: JSON.stringify({
          model: OLLAMA_MODEL,
          messages: [
            {
              role: "system",
              content: `Translate the following ${targetLanguage} text into natural ${nativeLanguage}. Output ONLY the translation, nothing else.`,
            },
            { role: "user", content: finalParsed.text },
          ],
          stream: false,
          keep_alive: "30m",
          options: { num_ctx: 4096, temperature: 0.2, num_predict: 100 },
        }),
        signal,
      });
      if (trRes.ok) {
        const trJson = (await trRes.json()) as {
          message?: { content?: string };
        };
        const trText = trJson.message?.content?.trim();
        if (trText) {
          onToken({ text: finalParsed.text, translation: trText });
        }
      }
    } catch {
      // ignore fallback translation error
    }
  }

  return finalParsed.text;
}
