import type { Model } from "../src/engine/model";

export function watchModel(model: Model, log: (line: string) => void): Model {
  const startedAt = Date.now();
  const second = () => ((Date.now() - startedAt) / 1000).toFixed(0);
  return {
    longestPrompt: model.longestPrompt,
    async ask(question) {
      const from = second();
      const answer = await model.ask(question);
      const about = question.prompt.slice(0, 44).replace(/\s+/g, " ");
      const { model: name = "fast", effort = "low" } = question;
      log(
        `${from}s to ${second()}s ${name} ${effort}, ${question.prompt.length} letters, "${about}" -> ${JSON.stringify(answer)}`,
      );
      return answer;
    },
    async search(query, signal) {
      const from = second();
      const results = await model.search(query, signal);
      log(`${from}s to ${second()}s search "${query}" -> ${results.length}`);
      return results;
    },
  };
}
