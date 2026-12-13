"use client";

import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  CirclePause,
  FileText,
  HandHeart,
  Landmark,
  ListChecks,
  MessagesSquare,
  Phone,
  ShieldCheck,
  Users,
  Workflow,
} from "lucide-react";
import { Call } from "./contact";

const offers = [
  {
    name: "AI strategy, policy & tools",
    icon: ShieldCheck,
    description:
      "We compare two tools against the work your staff actually do. You get a recommendation, a draft policy for attorney review and a staff decision sheet.",
    label: "Staff decision sheet",
    visual: (
      <div className="rules">
        <div>
          <CheckCircle2 />
          Practice with a fictional reminder<b>Approved tool</b>
        </div>
        <div>
          <CirclePause />
          Enter client correspondence<b>Pause for review</b>
        </div>
        <div>
          <ShieldCheck />
          Answer a legal question<b>Refer to attorney</b>
        </div>
      </div>
    ),
  },
  {
    name: "Team training",
    icon: BookOpenCheck,
    description:
      "We run separate workshops for leaders and staff, then practice on fictional matters. Short lessons and monthly demonstrations reinforce what each role needs to do.",
    label: "Workshop exercise",
    visual: (
      <div className="training-example">
        <p>
          “A client asks a legal question in a routine scheduling email. What
          happens next?”
        </p>
        <div>
          <Users />
          <span>
            <b>Staff practice</b>Identify the question and hold the reply.
          </span>
        </div>
        <div>
          <ListChecks />
          <span>
            <b>Leaders review</b>Check who receives the handoff and why.
          </span>
        </div>
      </div>
    ),
  },
  {
    name: "Workflow implementation",
    icon: Workflow,
    description:
      "We map one bottleneck, check existing tools and build a pilot. Your team practices exceptions and leaves with a named owner and a backup process.",
    label: "Intake workflow",
    visual: (
      <div className="workflow-example">
        <div>
          <FileText />
          Check forms
        </div>
        <ArrowRight />
        <div>
          <ListChecks />
          Flag gaps
        </div>
        <ArrowRight />
        <div>
          <Phone />
          Staff call
        </div>
        <p>Still missing a document? Assign a call before the consultation.</p>
      </div>
    ),
  },
  {
    name: "Client experience improvement",
    icon: HandHeart,
    description:
      "We find where clients wait and test a more personal follow-up process. Your report compares updates, staff effort and time with clients before and after the change.",
    label: "Client contact timeline",
    visual: (
      <div className="timeline-example">
        <div>
          <CalendarDays />
          <b>Signing</b>Agree on a contact and a date.
        </div>
        <div>
          <Phone />
          <b>Friday</b>Call even if the bank is still reviewing.
        </div>
        <div>
          <MessagesSquare />
          <b>Tuesday</b>Check that the family knows the next step.
        </div>
      </div>
    ),
  },
  {
    name: "Quarterly AI leadership",
    icon: Landmark,
    description:
      "As your fractional Chief AI Officer, Milind joins leadership meetings to review adoption, vendor decisions and results. Each quarter has one priority, a person responsible and a measure of success.",
    label: "90-day plan",
    visual: (
      <div className="quarter-example">
        <p>Priority · Reduce incomplete intake packets</p>
        <div>
          <b>Days 1–30</b>
          <b>31–60</b>
          <b>61–90</b>
        </div>
        <div>
          <span>Count missing items</span>
          <span>Test a checklist</span>
          <span>Compare results</span>
        </div>
      </div>
    ),
  },
];

export function Services() {
  const [active, setActive] = useState(0);
  return (
    <section id="services" className="section services">
      <div className="wrap">
        <p className="eyebrow">Services</p>
        <h2>Start with one priority.</h2>
        <p>
          Select a service to see an example of the work. We’ll agree on scope
          and fees before we begin.
        </p>
        <div className="service-picker">
          {offers.map(({ icon: Icon, name, description, label, visual }, i) => (
            <div className="service-choice" key={name}>
              <button
                className="service-button"
                id={"service-" + i}
                aria-expanded={i === active}
                aria-controls={"service-panel-" + i}
                onClick={(event) => {
                  const el = event.currentTarget;
                  setActive(i);
                  requestAnimationFrame(() => {
                    if (el.getBoundingClientRect().top < 0)
                      el.scrollIntoView({ block: "start" });
                  });
                }}
              >
                <Icon />
                {name}
                <ChevronRight />
              </button>
              <article
                hidden={active !== i}
                id={"service-panel-" + i}
                aria-labelledby={"service-" + i}
                className="service-card"
              >
                <div className="service-visual">
                  <p className="eyebrow">Example · {label}</p>
                  {visual}
                </div>
                <p>{description}</p>
                <Call source="service" className="line-link">
                  Request a call <ArrowUpRight size={16} />
                </Call>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
