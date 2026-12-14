import assert from "node:assert/strict";
import { test } from "node:test";
import { randomUUID } from "node:crypto";
import {
  choices,
  questions,
  recommendation,
  opportunity,
  assessmentResult,
  type Answer,
} from "../lib/assessment";
import { parseRequest } from "../lib/contact";
import { contactMode } from "../lib/config";
import { embedded } from "../lib/db";
import { save, deliver, allowed, retry, message } from "../lib/outbox";

const sampleInputs = {
  monthly: "60",
  before: "15",
  after: "10",
  share: "50",
  rate: "300",
};
const sample = () => ({
  id: randomUUID(),
  phone: "+12025550103",
  email: "demo@example.com",
  placement: "hero" as const,
});
test("priority rule for every possible assessment", () => {
  const seen = new Set<string>();
  for (let i = 0; i < 243; i++) {
    const pattern = i.toString(3).padStart(5, "0");
    const answers: Answer[] = Array.from(pattern, (d) => choices[Number(d)]);
    const expected =
      pattern[4] !== "0"
        ? 4
        : pattern.includes("2")
          ? pattern.indexOf("2")
          : pattern.indexOf("1");
    const plan = recommendation(answers)!;
    const summary = assessmentResult(answers)!;
    assert.equal(
      summary.score,
      10 - Array.from(pattern, Number).reduce((a, b) => a + b, 0),
    );
    assert.equal(summary.consistent, pattern.split("0").length - 1);
    assert.equal(
      plan.title,
      expected === -1
        ? "Check the experience with clients."
        : questions[expected].title,
      pattern,
    );
    assert.equal(summary.priority, questions[expected]);
    if (summary.priority) {
      assert.ok(
        summary.priority.today &&
          summary.priority.benefit &&
          summary.priority.approach,
      );
    }
    assert.ok(opportunity(summary.example)!.hours > 0);
    assert.equal(
      Number(summary.example.monthly),
      plan.example.monthly / (summary.answer === "Sometimes" ? 2 : 1),
    );
    seen.add(plan.title);
    answers[i % 5] = null;
    assert.equal(recommendation(answers), null);
    assert.equal(assessmentResult(answers), null);
  }
  assert.equal(seen.size, 6);
  assert.equal(recommendation([]), null);
});
test("task time, billable share and editable rate determine potential, independent of the score", () => {
  const sample = opportunity(sampleInputs)!;
  assert.equal(sample.hours, 5);
  assert.equal(sample.percent, 100 / 3);
  assert.equal(sample.billable, 2.5);
  assert.equal(sample.billing, 750);
  assert.equal(opportunity({ ...sampleInputs, share: "0" })!.billing, 0);
  assert.equal(
    opportunity({ ...sampleInputs, monthly: "120", share: "100", rate: "350" })!
      .billing,
    3500,
  );
  assert.equal(opportunity({ ...sampleInputs, after: "15" })!.hours, 0);
  for (const patch of [
    { monthly: "" },
    { after: "16" },
    { rate: "-1" },
    { share: "101" },
    { monthly: "4.2" },
    { before: "0" },
    { before: "NaN" },
  ]) {
    assert.equal(opportunity({ ...sampleInputs, ...patch }), null);
  }
});
test("only valid callbacks with the two contact details and allowed metadata are accepted", () => {
  const item = sample();
  assert.deepEqual(parseRequest({ ...item, phone: "(202) 555-0103" }), item);
  assert.equal(
    parseRequest({ ...item, phone: "+44 20 7946 0958" })?.phone,
    "+442079460958",
  );
  for (const patch of [
    { phone: "123" },
    { email: "wrong" },
    { email: "malformed@example.com\nCc:test@example.com" },
    { placement: "other" },
    { id: "bad" },
    { answers: [] },
    { to: "other@example.com" },
  ]) {
    assert.equal(parseRequest({ ...item, ...patch }), null);
  }
});
test("production fails closed and preview stays separate", () => {
  const env = {
    ...process.env,
    VERCEL_ENV: "production",
    CONTACT_MODE: "live",
    DATABASE_URL: "",
  } as NodeJS.ProcessEnv;
  assert.equal(contactMode(env), "unavailable");
  assert.equal(contactMode({ ...env, VERCEL_ENV: "preview" }), "capture");
  assert.equal(
    contactMode({ ...env, VERCEL_ENV: undefined, CONTACT_MODE: "capture" }),
    "capture",
  );
});
test("local capture, concurrent retry, single delivery, and failure recovery", async () => {
  const db = await embedded();
  try {
    const local = sample();
    assert.equal(await save(db, local, true), "created");
    assert.equal(await save(db, local, true), "duplicate");
    assert.equal(
      await save(db, { ...local, email: "other@example.com" }, true),
      "conflict",
    );
    let calls = 0;
    const notify = async (row: Parameters<typeof message>[0]) => {
      calls++;
      const contents = message(row);
      assert.equal(contents.replyTo, row.email);
      assert.ok(
        contents.text.includes(row.phone) && contents.text.includes(row.email),
      );
      assert.ok(!contents.subject.includes(row.email));
      return "provider-" + calls;
    };
    await deliver(db, local.id, notify);
    assert.equal(calls, 0);
    const item = sample();
    const results = await Promise.all([
      save(db, item, false),
      save(db, item, false),
    ]);
    assert.deepEqual(results.sort(), ["created", "duplicate"]);
    await Promise.all([
      deliver(db, item.id, notify),
      deliver(db, item.id, notify),
    ]);
    assert.equal(calls, 1);
    const failed = sample();
    await save(db, failed, false);
    await deliver(db, failed.id, async () => {
      throw Error("temporary failure");
    });
    assert.deepEqual(
      await db.rows("SELECT status,attempts FROM namo_callbacks WHERE id=$1", [
        failed.id,
      ]),
      [{ status: "pending", attempts: 1 }],
    );
    await db.rows("UPDATE namo_callbacks SET next_attempt=now() WHERE id=$1", [
      failed.id,
    ]);
    await deliver(db, failed.id, notify);
    assert.equal(calls, 2);
    assert.deepEqual(
      await db.rows("SELECT total FROM namo_counts WHERE event='request-hero'"),
      [{ total: 3 }],
    );
    const abandoned = sample();
    await save(db, abandoned, false);
    await db.rows(
      "UPDATE namo_callbacks SET created_at=now()-interval '2 days' WHERE id=$1",
      [abandoned.id],
    );
    assert.deepEqual(await retry(db), { processed: 0, attention: 1 });
    const req = new Request("http://localhost/api/contact");
    for (let i = 1; i <= 11; i++)
      assert.equal(await allowed(db, req, "contact"), i <= 10);
  } finally {
    await db.close();
  }
});
