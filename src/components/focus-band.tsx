// Two marquee tapes of core technologies crossing in 3D: an accent tape running
// one way behind, and the main tape running the other way in front.
export function FocusBand({ words }: { words: string[] }) {
  return (
    <div
      aria-label={words.join(", ")}
      className="relative overflow-hidden py-16 [perspective:1400px] sm:py-24"
    >
      <Tape
        words={words}
        className="absolute inset-x-[-10%] top-1/2 -translate-y-1/2 bg-accent text-white [transform:rotateX(18deg)_rotateZ(3deg)]"
        reverse
      />
      <Tape
        words={words}
        className="relative inset-x-[-10%] w-[120%] border-y border-line bg-background shadow-[0_30px_60px_-30px_rgb(0_0_0/0.35)] [transform:rotateX(-14deg)_rotateZ(-2.5deg)_translateZ(40px)]"
      />
    </div>
  );
}

function Tape({
  words,
  className,
  reverse = false,
}: {
  words: string[];
  className: string;
  reverse?: boolean;
}) {
  return (
    <div aria-hidden className={`overflow-hidden py-6 sm:py-8 ${className}`}>
      <div
        className={`flex w-max animate-marquee items-center [animation-duration:45s] ${reverse ? "[animation-direction:reverse]" : ""}`}
      >
        {[0, 1].map((copy) => (
          <ul key={copy} className="flex items-center">
            {words.map((word) => (
              <li key={word} className="flex items-center">
                <span className="font-display text-5xl font-extrabold tracking-[-0.01em] uppercase [font-stretch:125%] sm:text-7xl">
                  {word}
                </span>
                <span
                  className={`mx-8 size-2.5 sm:mx-14 sm:size-3 ${reverse ? "bg-white" : "bg-accent"}`}
                />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
