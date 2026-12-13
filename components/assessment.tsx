"use client";

import { useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Printer,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import {
  type Answer,
  type Inputs,
  assessmentResult,
  choices,
  questions,
  opportunity,
  sampleInputs,
  inputLabels,
} from "@/lib/assessment";
import { ContactForm } from "./contact";

const blank = () => questions.map<Answer>(() => null);
function count(kind: "start" | "finish") {
  void fetch("/api/assessment", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind }),
    keepalive: true,
    referrerPolicy: "no-referrer",
    credentials: "omit",
  }).catch(() => {});
}
const fmt = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
const dollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});
function Opportunity({
  task,
  inputs,
  change,
}: {
  task: string;
  inputs: Inputs;
  change: (values: Inputs) => void;
}) {
  const calc = opportunity(inputs);
  return (
    <div className="opportunity">
      <p className="eyebrow">Monthly opportunity · Example</p>
      <h3>How much time could you reclaim?</h3>
      <p>Try a scenario for {task}. Adjust the example to match your firm.</p>
      <div className="estimate" aria-live="polite" aria-atomic="true">
        {calc ? (
          <>
            <div>
              <strong>{fmt.format(calc.percent)}%</strong>less time per task
            </div>
            <div>
              <strong>{fmt.format(calc.hours)} h</strong>available for clients
            </div>
            <div>
              <strong>{dollars.format(calc.billing)}</strong>potential billings
            </div>
          </>
        ) : (
          <p role="alert">
            Enter nonnegative values, whole tasks and a billable share of
            0–100%. Current minutes must be positive and at least the target.
          </p>
        )}
      </div>
      {calc && (
        <p className="calculation">
          At {inputs.monthly} tasks a month, going from {inputs.before} to{" "}
          {inputs.after} lawyer minutes each frees {fmt.format(calc.hours)}{" "}
          hours. Billing {inputs.share}% of that time (
          {fmt.format(calc.billable)} hours) at{" "}
          {dollars.format(Number(inputs.rate))}/hour gives{" "}
          {dollars.format(calc.billing)} in potential monthly billings.
        </p>
      )}
      <details className="edit-estimate">
        <summary>
          <SlidersHorizontal size={17} />
          Use your own numbers
          <ChevronDown size={17} />
        </summary>
        <div className="input-grid">
          {(Object.keys(inputLabels) as Array<keyof Inputs>).map((key) => (
            <label key={key}>
              {inputLabels[key]}
              <input
                type="number"
                min={key === "before" ? 0.01 : 0}
                max={key === "share" ? 100 : 1000000}
                step={key === "monthly" ? "1" : "any"}
                inputMode={key === "monthly" ? "numeric" : "decimal"}
                value={inputs[key]}
                onChange={(event) =>
                  change({ ...inputs, [key]: event.target.value })
                }
              />
            </label>
          ))}
          <button className="line-link" onClick={() => change(sampleInputs)}>
            Reset example
          </button>
        </div>
      </details>
      <p className="fine-print">
        The estimate uses the assumptions above, independently of your score.
        Include review time. Billings depend on demand and may differ from
        collections. For flat fees, set billable share to zero.
      </p>
    </div>
  );
}

export function Assessment() {
  const [answers, setAnswers] = useState(blank);
  const [index, setIndex] = useState(0);
  const [inputs, setInputs] = useState(sampleInputs);
  const panel = useRef<HTMLDivElement>(null);
  const result = assessmentResult(answers);
  const question = questions[index];
  const last = questions[index - 1];
  const showingResult = index === questions.length && result;
  function go(i: number) {
    setIndex(i);
    requestAnimationFrame(() => {
      const target = panel.current?.querySelector<HTMLElement>("[data-focus]");
      target?.focus({ preventScroll: true });
      const card = panel.current?.querySelector<HTMLElement>("#questions");
      if (!card) return;
      const rect = card.getBoundingClientRect();
      if (
        i === questions.length ||
        rect.top < 0 ||
        rect.bottom > window.innerHeight
      )
        card.scrollIntoView({ block: "start" });
    });
  }
  function choose(answer: Answer) {
    const updated = answers.map((a, i) => (i === index ? answer : a));
    if (!answers.some(Boolean)) count("start");
    const done = updated.every(Boolean);
    if (!result && done) count("finish");
    setAnswers(updated);
    go(done ? questions.length : index + 1);
  }
  function reset() {
    setAnswers(blank());
    setInputs(sampleInputs);
    go(0);
  }
  return (
    <div className="wrap" ref={panel}>
      {showingResult ? (
        <section id="plan" className="results">
          <div className="score-summary" id="questions">
            <p className="eyebrow">Your firm’s workflow efficiency</p>
            <h2 data-focus tabIndex={-1}>
              <span>
                {result.score}
                <small>/10</small>
              </span>
              {result.band}
            </h2>
            <p>
              You reported consistent practices in {result.consistent} of 5
              areas. Each Yes earns 2 points, Sometimes earns 1 and No / unsure
              earns 0. This self-check covers five routines and has no industry
              ranking.
            </p>
            <details className="review">
              <summary>
                Review or change answers <ChevronDown size={20} />
              </summary>
              {questions.map((item, i) => (
                <button key={i} onClick={() => go(i)}>
                  {item.area}
                  <b>{answers[i]} · Edit</b>
                </button>
              ))}
            </details>
          </div>
          <div className="next-step">
            <p className="eyebrow">Your first step</p>
            <h3>{result.plan.title}</h3>
            <p>{result.plan.action}</p>
            <p>
              <b>Track the change</b> · {result.plan.measure}
            </p>
            <div className="plan-links flex flex-wrap gap-5">
              <button
                className="line-link"
                onClick={() => go(questions.length - 1)}
              >
                <ArrowLeft size={16} /> Back
              </button>
              <button className="line-link" onClick={() => window.print()}>
                <Printer size={16} />
                Print my plan
              </button>
              <button className="line-link" onClick={reset}>
                <RotateCcw size={15} />
                Start over
              </button>
            </div>
          </div>
          <div className="plan">
            <Opportunity
              task={result.plan.task}
              inputs={inputs}
              change={setInputs}
            />
            <div className="plan-call">
              <h3>Let’s find time for more clients.</h3>
              <p>
                Milind will call you to discuss {result.plan.service} and where
                AI strategy, policy, training or implementation could free up
                time. Your answers and estimates stay in this tab.
              </p>
              <ContactForm placement="assessment" />
            </div>
          </div>
        </section>
      ) : (
        <div className="split">
          <div className="situation">
            <p className="eyebrow">2-minute assessment</p>
            <h2>Where could your firm save time?</h2>
            <p>
              Think about a typical week, from the first call to the next client
              update. How often does your team have to step in to keep work
              moving?
            </p>
            <p>
              Answer five questions for a workflow score, a practical next step
              and an estimate of the client time and billings you could gain.
            </p>
            <p className="quiz-note">
              Your answers stay in this tab. No email required.
            </p>
          </div>
          <div className="question-card" id="questions">
            <div className="progress-line flex items-center justify-between">
              <span>Question {index + 1} of 5</span>
              <span className="progress-bars">
                {answers.map((a, i) => (
                  <button
                    key={i}
                    onClick={() => go(i)}
                    aria-current={index === i ? "step" : undefined}
                    aria-label={
                      "Go to question " + (i + 1) + (a ? ", answered" : "")
                    }
                    className={a ? "done" : ""}
                    disabled={!result && i > answers.indexOf(null)}
                  />
                ))}
              </span>
            </div>
            <fieldset key={index}>
              <legend data-focus tabIndex={-1}>
                <span className="sr-only">Question {index + 1} of 5. </span>
                {question.question}
              </legend>
              <div className="options">
                {choices.map((option) => (
                  <button
                    key={option}
                    aria-pressed={answers[index] === option}
                    onClick={() => choose(option)}
                  >
                    <i>
                      {answers[index] === option && (
                        <Check size={13} strokeWidth={3} />
                      )}
                    </i>
                    {option}
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="hint" aria-live="polite">
              {last && (
                <p>
                  <b>
                    {last.area} · {answers[index - 1]}
                  </b>{" "}
                  {answers[index - 1] === "Yes" ? last.measure : last.tip}
                </p>
              )}
            </div>
            <div className="quiz-actions flex items-center justify-between">
              {index > 0 ? (
                <button onClick={() => go(index - 1)} className="line-link">
                  <ArrowLeft size={16} /> Back
                </button>
              ) : (
                <span>Select an answer to continue</span>
              )}
              {answers.some(Boolean) && (
                <button className="line-link" onClick={reset}>
                  <RotateCcw size={14} /> Start over
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
