/* ================= expressions =================
   A line's feeling: the story can name it (third item of a line: "worried", "happy", "surprised",
   "annoyed", "neutral"); otherwise it's read from the words. The speaker shows it; everyone else
   relaxes to neutral; the player reacts to money moments (a declined payment worries, pay arriving pleases). */
const EMO_RX=[["worried",/(\bsorry\b|\bworr|\bran out\b|\bfail|\bdeclin|late fee|late charge|\bblocked\b|\blost\b|\bcan't\b|\bcannot\b|\bscared\b|\bnervous\b|\bproblem\b|\bmedicine|\bstolen\b|\bmissing\b|deadline passed|didn't approve|\boh no\b|\bbroke\b|\bonly if you can\b)/i],
 ["annoyed",/(\bseriously\b|\bugh\b|not optional|no excuses|\bagain\?|\btold you\b|\bwhatever\b|\bdestroyed\b)/i],
 ["surprised",/(\?!|!\?|\bwhat\?|\bwait\b|\bwhoa\b|\breally\?|\bsuddenly\b|tonight only|\bhold on\b)/i],
 ["happy",/(!|\bhaha\b|\byay\b|\bthank|\bcongrat|\bwelcome\b|\bparty\b|\bcake\b|\blove\b|\bgreat\b|good work|\bproud\b|\bworth it\b)/i]];
function emotionOf(text,x){if(x)return x;for(const [e,rx] of EMO_RX)if(rx.test(String(text)))return e;return "neutral"}
function moneyEmotion(text){return /declin|fail|late|debit you didn't|didn't approve|blocked/i.test(text)?"worried":/credited|received|\+₹|refund/i.test(text)?"happy":null}
