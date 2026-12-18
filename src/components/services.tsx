import { Reveal } from "@/components/reveal";
import { ServiceStage } from "@/components/service-stage";
import type { Profile } from "@/lib/types";

export function Services({ profile }: { profile: Profile }) {
  return (
    <section id="services" className="page-x py-24 sm:py-32">
      <div className="grid gap-16 lg:grid-cols-[1fr_1.15fr] lg:gap-24">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Reveal>
            <h2 className="font-display text-[clamp(3rem,15vw,6rem)] leading-[0.92] font-extrabold tracking-[-0.04em] 2xl:text-[7rem]">
              How can
              <br />
              <span className="text-accent">I help?</span>
            </h2>
          </Reveal>

          <ServiceStage titles={profile.services.map((service) => service.title)} />
        </div>

        <ol data-service-list className="border-t border-line">
          {profile.services.map((service, i) => (
            <li key={service.title} data-service-row className="border-b border-line">
              <Reveal className="grid grid-cols-[3rem_1fr] py-12 sm:grid-cols-[5.5rem_1fr]">
                <span className="eyebrow pt-3 text-accent">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="font-display text-3xl font-bold tracking-[-0.03em] sm:text-5xl">
                    {service.title}
                  </h3>
                  <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
                    {service.description}
                  </p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>

      {/* Toolkit: the skill groups, full width below the services */}
      <div className="mt-28 border-t border-line pt-14">
        <p className="eyebrow flex items-center gap-3 text-muted">
          <span aria-hidden className="text-lg text-accent">
            ✱
          </span>
          Toolkit
        </p>
        <div className="mt-12 grid gap-x-16 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
          {profile.skills.map((group, i) => (
            <Reveal key={group.category} delay={(i % 3) * 120}>
              <h3 className="eyebrow mb-4 text-muted">{group.category}</h3>
              <Chips items={group.skills} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Chips({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((item) => (
        <li
          key={item}
          className="eyebrow rounded-full border border-foreground/25 px-4 py-2.5 text-[0.68rem] text-foreground transition-colors hover:border-foreground"
        >
          {item}
        </li>
      ))}
    </ul>
  );
}
