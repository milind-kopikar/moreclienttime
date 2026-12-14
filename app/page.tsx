import {
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  MessagesSquare,
  Plus,
  ShieldCheck,
} from "lucide-react";
import { site } from "@/lib/site";
import { Call, ContactForm } from "@/components/contact";
import { Services } from "@/components/services";
import { Assessment } from "@/components/assessment";
import { GuideList } from "@/components/guides";
import { guides } from "@/lib/guides";
export const metadata = { alternates: { canonical: "/" } };

function Hero() {
  return (
    <section className="hero wrap">
      <div className="intro">
        <p className="eyebrow">AI consulting for law firms</p>
        <h1>
          Less time chasing
          <br /> paperwork.{" "}
          <em>
            More
            <br /> time with families.
          </em>
        </h1>
        <p className="lede">
          We help estate planning and administration teams choose AI tools,
          train staff and fix the handoffs that leave families waiting.
        </p>
        <div className="hero-actions flex items-center">
          <a className="btn" href="#questions">
            Take the 2-minute assessment <ArrowRight size={19} />
          </a>
          <Call source="hero" className="line-link">
            Request a call <ArrowUpRight size={17} />
          </Call>
        </div>
        <p className="reassure">
          <Clock3 size={15} /> Five questions. Instant results. No email
          required.
        </p>
      </div>
      <figure className="painting">
        <img
          src="/images/consultation-v2.webp"
          srcSet="/images/consultation-v2-small.webp 768w, /images/consultation-v2.webp 1536w"
          sizes="(max-width: 800px) 100vw, 50vw"
          alt="Watercolor of a Black woman estate planning attorney listening to a couple at a sunlit desk"
          width="1536"
          height="1280"
          fetchPriority="high"
        />
        <figcaption>
          <a className="friday" href="#handoff">
            <span className="calendar">
              <CalendarClock size={27} />
            </span>
            <span>
              <small>Friday, 4:00 pm · Example</small>
              <strong>Who calls the family next?</strong>
            </span>
            <ArrowRight size={20} />
          </a>
        </figcaption>
      </figure>
    </section>
  );
}

function Checkup() {
  return (
    <section className="checkup section" id="assessment">
      <Assessment />
      <div className="wrap">
        <details className="handoff">
          <summary>
            <MessagesSquare size={21} />
            See how the Friday handoff could work <Plus size={22} />
          </summary>
          <div className="split" id="handoff">
            <div>
              <p>
                It’s Friday. The firm promised a family an update on trust
                funding. The bank hasn’t replied, and Jo, their usual contact,
                is out.
              </p>
              <ol>
                <li>
                  A reminder flags the promised update. Alex takes over for Jo.
                </li>
                <li>
                  Alex verifies the bank’s status and routes legal questions to
                  the attorney. Where permitted, an approved AI tool can draft a
                  recap from verified details.
                </li>
                <li>Alex makes the call and records the next promised date.</li>
              </ol>
              <a
                className="line-link"
                href="/tools/after-the-signing.pdf"
                download
              >
                Download the team worksheet
              </a>
            </div>
            <blockquote>
              “Hi, it’s Alex. I’m covering for Jo today. We’re still waiting to
              hear from the bank. I’ll check again on Monday and call you by
              Tuesday afternoon, even if we’re still waiting.”
            </blockquote>
          </div>
        </details>
      </div>
    </section>
  );
}
const examples = [
  [
    ShieldCheck,
    "Staff are unsure what they can share with AI.",
    "Compare tools, agree on permitted tasks and practice a situation that requires approval.",
    "Can staff tell when to stop and ask?",
  ],
  [
    ClipboardCheck,
    "Consultations start with missing paperwork.",
    "Pair a short document checklist with a personal call when a reminder isn’t enough.",
    "How many meetings start with everything in hand?",
  ],
  [
    MessagesSquare,
    "Families wait weeks for news.",
    "Assign a contact, a backup and a date for the next personal update during estate administration.",
    "Do families know what happens next and whom to call?",
  ],
] as const;
const faq = [
  [
    "Will you need access to client files?",
    "We start with fictional examples. Before a live pilot, we agree on approved systems, who needs access, what data can be used and who will review the work.",
  ],
  [
    "Who approves the AI policy?",
    "We help draft operational rules. Your attorneys review them for your practice and decide how legal questions and client communications are handled.",
  ],
  [
    "Will we need to change software?",
    "We’ll check your existing tools first. Sometimes a calendar reminder and a clearer handoff can solve the problem.",
  ],
  [
    "How will we know it worked?",
    "We compare similar matters over equivalent periods. For example, we count on-time updates out of all updates due. We track actual time with clients separately from estimated staff time saved.",
  ],
];
function Examples() {
  return (
    <>
      <section className="wrap section examples">
        <p className="eyebrow">Inside the practice</p>
        <h2>Where does work get stuck?</h2>
        <div className="thirds">
          {examples.map(([Icon, title, change, measure]) => (
            <article key={title}>
              <Icon size={34} strokeWidth={1.5} />
              <h3>{title}</h3>
              <p>{change}</p>
              <p className="measure">
                <CheckCircle2 size={18} />
                {measure}
              </p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
function About() {
  return (
    <section className="section wrap bio" id="about">
      <p className="eyebrow">About Us</p>
      <h2>The team behind {site.name}</h2>
      <p className="ownership">{site.name} is a registered WOSB.</p>
      <article className="bio-layout">
        <img
          src={site.portrait}
          srcSet={site.portraitSmall + " 440w, " + site.portrait + " 880w"}
          sizes="(max-width: 620px) 84px, 216px"
          alt={site.founder}
          width={880}
          height={880}
          loading="lazy"
        />
        <h3>{site.founder}</h3>
        <div>
          <p>
            Milind consulted with law firms at McKinsey &amp; Company and helped
            build robust AI systems at Google. He led product for the Experience
            Management &amp; Research Suite at Qualtrics and led Great
            Learning’s North American business.
          </p>
          <p>
            He works alongside attorneys and staff to improve intake and
            follow-up, then checks whether clients notice the difference.
          </p>
        </div>
      </article>
      <article className="bio-layout">
        <img
          src="/images/madhavi-mandloi.webp"
          alt="Madhavi Mandloi"
          width={432}
          height={432}
          loading="lazy"
        />
        <h3>Madhavi Mandloi</h3>
        <div>
          <p>
            Madhavi holds a master’s degree in psychology and has led workshops
            for managers and other professionals on leadership and
            organizational practices. She teaches special education in the
            School District of Philadelphia.
          </p>
          <p>
            Her teaching experience shapes how we train law firm teams. We break
            a new workflow into steps, practice with realistic examples and give
            each person a chance to demonstrate the process.
          </p>
        </div>
      </article>
      <a className="line-link company-email" href={"mailto:" + site.email}>
        {site.email} <ArrowUpRight size={17} />
      </a>
    </section>
  );
}
export default function Home() {
  return (
    <>
      <Hero />
      <Checkup />
      <Examples />
      <Services />
      <About />
      <section className="guide-section section">
        <div className="wrap">
          <p className="eyebrow">Field guides</p>
          <div className="heading-row">
            <h2>Tools for your next team meeting</h2>
            <a href="/blog" className="line-link">
              All guides <ArrowRight size={17} />
            </a>
          </div>
          <GuideList items={guides().slice(0, 3)} />
        </div>
      </section>
      <section className="section wrap split faq">
        <div>
          <p className="eyebrow">Before we talk</p>
          <h2>Common questions</h2>
        </div>
        <div>
          {faq.map(([q, a]) => (
            <details key={q}>
              <summary>
                {q}
                <Plus size={22} />
              </summary>
              <p className="detail-body">{a}</p>
            </details>
          ))}
        </div>
      </section>
      <section className="closing section" id="contact">
        <div className="wrap split">
          <div>
            <p className="eyebrow">Contact More Client Time</p>
            <h2>What keeps pulling you away from clients?</h2>
          </div>
          <ContactForm placement="footer" />
        </div>
      </section>
    </>
  );
}
