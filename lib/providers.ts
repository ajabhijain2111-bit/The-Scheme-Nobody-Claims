import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createGroq } from "@ai-sdk/groq";

type Model = ReturnType<ReturnType<typeof createGoogleGenerativeAI>["languageModel"]>;
type Options = Parameters<Model["doGenerate"]>[0];

export function redact(text: string) {
  return text.replace(/(?:\p{Nd}[ .-]?){8,}\p{Nd}/gu, "[redacted]");
}

export function familyModel(env: NodeJS.ProcessEnv = process.env): Model {
  const google = createGoogleGenerativeAI({apiKey: env.GOOGLE_GENERATIVE_AI_API_KEY});
  const groq = createGroq({apiKey: env.GROQ_API_KEY});
  const gemini = google("gemini-3.1-flash-lite");
  const fast = groq("openai/gpt-oss-20b");
  const large = groq("openai/gpt-oss-120b");
  const primary = env.GOOGLE_GENERATIVE_AI_API_KEY ? gemini : fast;

  async function run<T>(options: Options, send: (model: Model, input: Options) => PromiseLike<T>) {
    let media = false;
    const prompt = structuredClone(options.prompt);
    for (const message of prompt) {
      if (typeof message.content === "string") message.content = redact(message.content);
      else for (const part of message.content) {
        if (part.type === "text") part.text = redact(part.text);
        else if (part.type === "file") media = true;
      }
    }
    const models = [
      ...(env.GOOGLE_GENERATIVE_AI_API_KEY ? [gemini] : []),
      ...(env.GROQ_API_KEY && !media ? [fast, large] : []),
    ];
    if (!models.length) throw new Error(media ? "Synthetic images require Gemini." :
      "No provider key configured. Use npm run dashboard for the offline demo.");
    for (const [i,model] of models.entries()) {
      options.abortSignal?.throwIfAborted();
      const timeout = AbortSignal.timeout(25000);
      const abortSignal = options.abortSignal ? AbortSignal.any([options.abortSignal,timeout]) : timeout;
      try {
        return await send(model,{...options,prompt,abortSignal});
      } catch (error) {
        options.abortSignal?.throwIfAborted();
        const status = (error as {statusCode?:number})?.statusCode;
        if (!timeout.aborted && status !== 429 && status !== 408 && !(status && status >= 500)
          && !(error as {isRetryable?:boolean})?.isRetryable) throw error;
        if (i+1 < models.length) await new Promise(resolve=>setTimeout(resolve,250 * 2**i));
      }
    }
    throw new Error("Providers unavailable. Try again later or use the offline dashboard.");
  }

  return {
    specificationVersion: primary.specificationVersion,
    provider: primary.provider,
    modelId: primary.modelId,
    supportedUrls: primary.supportedUrls,
    doGenerate: options => run(options,(model,input)=>model.doGenerate(input)),
    doStream: options => run(options,(model,input)=>model.doStream(input)),
  };
}
