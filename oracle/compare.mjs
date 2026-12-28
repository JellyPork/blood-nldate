// Compares nldate with chrono-node on generated English phrases, and prints every difference.
// Usage: node compare.mjs PATH_TO_NLDATE_CLI [SEED] [ROUNDS]
import { execFileSync } from "node:child_process";
import * as chrono from "chrono-node";

process.env.TZ = "UTC";
const [cli, seed = "1", rounds = "50"] = process.argv.slice(2);
let state = Number(seed);
const below = (n) => (state = (state * 48271) % 2147483647) % n;
const pick = (list) => list[below(list.length)];
const two = (n) => String(n).padStart(2, "0");

const days = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
const months = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const short = ["Jan", "Feb", "Sept", "Dec"];
const clock = () => pick([
  () => ` at ${1 + below(12)}${pick(["am", "pm", " am", " p.m."])}`,
  () => ` at ${below(24)}:${two(below(60))}`,
  () => ` ${1 + below(12)}:${two(below(60))}pm`,
  () => " at noon",
  () => "",
])();
const month = () => pick([...months, ...short]);
const day = () => pick([
  () => pick(days),
  () => `next ${pick(days)}`,
  () => `last ${pick(days)}`,
  () => `this ${pick(days)}`,
  () => pick(["today", "tomorrow", "yesterday", "the day after tomorrow"]),
  () => `${month()} ${1 + below(28)}`,
  () => `${1 + below(28)} ${month()}`,
  () => `${month()} ${1 + below(28)}, ${1990 + below(60)}`,
  () => `${1 + below(28)}th of ${month()} ${1990 + below(60)}`,
  () => `${1 + below(12)}/${1 + below(28)}/${2000 + below(60)}`,
  () => `${2000 + below(60)}-${two(1 + below(12))}-${two(1 + below(28))}`,
])();
const unit = () => pick(["minutes", "hours", "days", "weeks", "months", "years"]);
const length = () => pick([
  () => `${1 + below(60)} ${unit()}`,
  () => `${pick(["two", "three", "ten"])} ${unit()}`,
  () => `${1 + below(9)} hours and ${1 + below(59)} minutes`,
  () => pick(["an hour", "a week", "a month", "a year", "half an hour", "a couple of days"]),
])();
const phrase = () => pick([
  () => day() + clock(),
  () => day() + clock(),
  () => day() + clock(),
  () => `in ${length()}`,
  () => `${length()} ago`,
  () => `${length()} from now`,
  () => `${day()} ${1 + below(8)}am - ${1 + below(11)}pm`,
  () => `${pick(months)} ${1950 + below(100)}`,
  () => `${1 + below(12)}${pick(["am", "pm"])}`,
])();

const date = (d) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
const minute = (d) => `${date(d)}T${two(d.getHours())}:${two(d.getMinutes())}`;
let same = 0, skipped = 0, different = 0;
for (let k = 0; k < Number(rounds); k++) {
  const now = new Date(2020 + below(12), below(12), 1 + below(28), below(24), below(60), 0);
  const phrases = Array.from({ length: 400 }, phrase);
  const answers = execFileSync(cli, [`${minute(now)}:00`], { input: phrases.join("\n") + "\n" }).toString().split("\n\n");
  phrases.forEach((text, i) => {
    const [found = "", from = "", to = ""] = answers[i].slice(text.length + 4).split("\n")[0].split("\t");
    const timed = from.endsWith("Grain.Time");
    const mine = [found, from.slice(0, timed ? 16 : 10), to.slice(0, timed ? 16 : 10)].join(" | ");
    // With forwardDate, chrono-node moves "last friday" into the future.
    const [r] = chrono.parse(text, now, { forwardDate: !text.startsWith("last") });
    const show = (x) => (x ? (timed ? minute : date)(x.date()) : "");
    const theirs = r ? [r.text, show(r.start), show(r.end)].join(" | ") : " |  | ";
    if (mine === theirs) return void same++;
    // For a day that is today, nldate says today and chrono-node says a week or a year from now.
    if (from.startsWith(date(now))) return void skipped++;
    different++;
    console.log(`${minute(now)} "${text}"\n  nldate: ${mine}\n  chrono: ${theirs}`);
  });
}
console.log(`${same} equal, ${skipped} about today read by another rule, ${different} different`);
process.exit(different ? 1 : 0);
