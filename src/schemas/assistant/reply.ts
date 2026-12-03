import { assistantAnswer } from "./answer";
import { assistantQuota } from "./quota";

export const assistantReply = assistantQuota.extend({
  answer: assistantAnswer,
});
