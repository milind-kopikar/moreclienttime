import { ArrowRight } from "lucide-react";
import type { Guide } from "@/lib/guides";
export function GuideList({ items }: { items: Guide[] }) {
  return (
    <div className="thirds guides">
      {items.map((g) => (
        <a key={g.slug} href={"/blog/" + g.slug}>
          <div className="guide-art">
            <img
              alt=""
              width={800}
              height={800}
              loading="lazy"
              src={"/images/" + g.image + ".webp"}
            />
          </div>
          <p className="guide-meta">
            {g.category} · {g.minutes} min read
          </p>
          <h3>{g.title}</h3>
          <p>{g.excerpt}</p>
          <span className="line-link">
            Read guide <ArrowRight size={16} />
          </span>
        </a>
      ))}
    </div>
  );
}
