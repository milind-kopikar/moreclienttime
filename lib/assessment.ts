export const choices = ["Yes", "Sometimes", "No / unsure"] as const;
export type Answer = (typeof choices)[number] | null;
type Plan = {
  title: string;
  action: string;
  measure: string;
  service: string;
  task: string;
  example: { monthly: number; before: number; after: number };
};
export const questions: (Plan & {
  area: string;
  question: string;
  tip: string;
  today: string;
  benefit: string;
  approach: string;
})[] = [
  {
    area: "Intake",
    today:
      "When a consultation starts with a search for missing documents, you lose time you could spend listening to the family.",
    benefit: "Give families your full attention from the start",
    approach:
      "We can train your intake team to use a shared checklist and automatic reminders. Your staff can follow up on missing documents before the meeting, leaving you more time to discuss the family’s goals.",
    question:
      "Before a consultation, does your team flag missing documents without an attorney having to chase them?",
    tip: "Assign someone to check for missing items before each meeting.",
    title: "Start with a meeting checklist.",
    action:
      "Have the intake coordinator check for missing items two days before each consultation. Give them a clear point at which to call the client personally.",
    measure: "How many consultations start with everything the attorney needs?",
    service: "workflow implementation",
    task: "preparing for a consultation",
    example: { monthly: 24, before: 20, after: 12 },
  },
  {
    area: "Handoffs",
    today:
      "When someone is out, piecing together a matter from emails and notes can interrupt time you set aside for client work.",
    benefit: "Help the next person pick up where you left off",
    approach:
      "We can set up a short handoff note in your existing software and train staff to keep it current. A colleague can then return a client’s call without pulling you out of a consultation.",
    question:
      "Can a colleague covering an absence find the last update, the open task and its owner in one place?",
    tip: "Keep the verified status, open task and owner together.",
    title: "Make the handoff visible.",
    action:
      "Pick one record in your existing system for the verified status, open task, owner and next promised date. Ask a backup to find all four on a fictional matter.",
    measure: "How many minutes does it take the backup to find the next step?",
    service: "team training",
    task: "reviewing a matter after a handoff",
    example: { monthly: 30, before: 15, after: 9 },
  },
  {
    area: "Repeat work",
    today:
      "Every time your team retypes a client’s name or address, there’s another chance for a mistake you may have to catch and correct.",
    benefit: "Spend less time fixing drafts and more time advising families",
    approach:
      "We can set up templates that carry verified details from intake into each draft and train your team to check them. That leaves you more time to review the family’s choices and explain how the plan works.",
    question:
      "Can your team reuse verified intake details across documents without retyping them?",
    tip: "Check how often staff retype a client’s address.",
    title: "Enter the same detail once.",
    action:
      "Ask a paralegal to walk you through one draft. Where do they type the same information twice? Try filling in the address from the intake form and have them check it against the original.",
    measure:
      "How many minutes of retyping and correction does each draft take?",
    service: "workflow implementation",
    task: "checking repeated details in a draft",
    example: { monthly: 60, before: 15, after: 10 },
  },
  {
    area: "Client updates",
    today:
      "A missed update can turn into several phone calls that interrupt your billable work, even when there’s no news to share.",
    benefit: "Give clients an update before they need to call",
    approach:
      "We can set up reminders and train staff to prepare a short, accurate update for each promised date. Families know what happens next, and you can reserve your calls for questions that need your judgment.",
    question:
      "Do clients hear from you on the promised day even when nothing has changed?",
    tip: "Tie the reminder to the date promised to the client.",
    title: "Keep the date when the bank is quiet.",
    action:
      "Set a reminder for the day you promised an update. Assign a backup, verify the status, call and agree on the next date even if the bank hasn’t replied.",
    measure:
      "Of the updates promised this week, how many reached families on time?",
    service: "client experience improvement",
    task: "preparing a client update",
    example: { monthly: 40, before: 12, after: 8 },
  },
  {
    area: "AI oversight",
    today:
      "If staff are unsure when they can use AI, you may spend time answering the same questions or rewriting drafts before they go out.",
    benefit: "Give your team clear rules for AI drafts",
    approach:
      "We can help you choose an approved tool and train staff to check a draft against the facts before you review it. You keep the final say and can spend more time on the advice each family needs.",
    question:
      "Does your team know which AI uses are approved and who checks the work before it reaches a client?",
    tip: "Practice recognizing when to pause and ask an attorney.",
    title: "Agree on when to stop and ask.",
    action:
      "Use a fictional draft to rehearse which tools and inputs are permitted, who verifies the facts and when to pause for an attorney’s judgment.",
    measure:
      "How many staff members correctly identify the need for attorney review?",
    service: "AI policy and team training",
    task: "reviewing a routine communication",
    example: { monthly: 36, before: 14, after: 11 },
  },
];
const clientCheck: Plan = {
  title: "Check the experience with clients.",
  action:
    "Your answers suggest all five practices are in place. After the next few meetings, ask families what happens next and whom they would contact. Verify that the process works for them.",
  measure: "How many families can name their next step and contact person?",
  service: "quarterly AI strategy",
  task: "preparing a meeting recap",
  example: { monthly: 20, before: 20, after: 15 },
};
export function recommendation(answers: Answer[]): Plan | null {
  if (answers.length !== questions.length || answers.includes(null))
    return null;
  if (answers[4] !== "Yes") return questions[4];
  return (
    questions[answers.indexOf("No / unsure")] ??
    questions[answers.indexOf("Sometimes")] ??
    clientCheck
  );
}
export function assessmentResult(answers: Answer[]) {
  const plan = recommendation(answers);
  if (!plan) return null;
  const consistent = answers.filter((a) => a === "Yes").length;
  const partial = answers.filter((a) => a === "Sometimes").length;
  const score = consistent * 2 + partial;
  const band =
    score === 10
      ? "Your team has the basics covered"
      : score >= 8
        ? "A small change could free up more client time"
        : score >= 4
          ? "Routine work may be cutting into your billable hours"
          : "Start by taking one recurring task off your plate";
  const index = questions.findIndex((q) => q === plan);
  const priority = questions[index];
  const answer = answers[index] ?? null;
  const otherGaps = questions.filter(
    (_, i) => i !== index && answers[i] !== "Yes",
  );
  // Model half the tasks for an intermittent gap. This is an editable
  // illustration, never a conversion from score points to hours.
  const { monthly, before, after } = plan.example;
  const example: Inputs = {
    monthly: String(answer === "Sometimes" ? monthly / 2 : monthly),
    before: String(before),
    after: String(after),
    share: "50",
    rate: "300",
  };
  return {
    plan,
    score,
    band,
    consistent,
    partial,
    priority,
    otherGaps,
    answer,
    example,
  };
}

export type Inputs = Record<
  "monthly" | "before" | "after" | "share" | "rate",
  string
>;
export const inputLabels: Record<keyof Inputs, string> = {
  monthly: "Tasks per month",
  before: "Lawyer minutes now",
  after: "Target minutes",
  share: "Billable share (%)",
  rate: "Hourly rate ($)",
};
export function opportunity(inputs: Inputs) {
  if (
    Object.values(inputs).some(
      (v) =>
        !v.trim() ||
        !Number.isFinite(Number(v)) ||
        Number(v) < 0 ||
        Number(v) > 1000000,
    )
  )
    return null;
  const monthly = Number(inputs.monthly),
    before = Number(inputs.before),
    after = Number(inputs.after),
    share = Number(inputs.share),
    rate = Number(inputs.rate);
  if (
    !Number.isInteger(monthly) ||
    before === 0 ||
    after > before ||
    share > 100
  )
    return null;
  const hours = (monthly * (before - after)) / 60;
  const billable = (hours * share) / 100;
  return {
    percent: (100 * (before - after)) / before,
    hours,
    billable,
    billing: billable * rate,
  };
}
