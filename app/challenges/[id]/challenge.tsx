import { CopyButton } from "@/app/copy-button";
import { blob } from "@/lib/level2";
import { secret } from "@/lib/level10";
import { Mascot } from "@/app/mascot";
import { Helpdesk } from "./helpdesk";
import { MorsePlayer } from "./morse-player";
import { Stacker } from "./stacker";

const STORY =
  "In the whimsical forest of Mystoria, a wizard named Oliver turned his friend Benjamin into a frog by mistake. After he reversed the spell, a hen named Emily touched his wand and turned into a peacock. The owl who kept the forest's secrets laughed and wrote everything down in a script no one else could read, then hid the pages where only the curious would look.";

const POSTCARDS = [
  { at: "40.7196, -74.0066", year: 1984 },
  { at: "39.9648, -75.1800", year: 1976 },
  { at: "48.8850, 2.3336", year: 2001 },
  { at: "48.8556, 2.2876", year: 2010 },
  { at: "35.6857, 139.6910", year: 2003 },
];

const CLUES = [
  "The Rajini fan sits directly left of the chai drinker.",
  "Divya and Chitra sit at the two ends.",
  "The Vijay fan drinks juice.",
  "Bala sits next to Chitra.",
  "The water drinker is a Prabhas fan.",
  "The Ajith fan sits somewhere to the right of the Mahesh fan.",
  "Arun drinks neither chai nor water.",
  "The buttermilk drinker sits next to the juice drinker.",
  "Divya is not a Vijay fan.",
  "The juice drinker sits in an end seat.",
  "Bala sits somewhere to the right of Arun.",
];

export async function Challenge({ id }: { id: number }) {
  switch (id) {
    case 2: {
      const draft = await blob();
      return (
        <div className="flex flex-col gap-2">
          <p className="font-mono text-base text-muted">untitled.txt</p>
          <textarea
            readOnly
            value={draft}
            aria-label="Draft contents"
            className="h-40 w-full resize-y border-4 border-line bg-well p-2 font-mono text-sm break-all text-muted"
          />
          <CopyButton text={draft} label="Copy file contents" />
        </div>
      );
    }
    case 3:
      return (
        <div className="flex flex-col gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/evidence/photo.jpg" alt="Meme: a monkey pondering. Caption: when they say the flag is hiding in plain sight"  />
          <a href="/evidence/photo.jpg" download className="w-fit px-link font-mono text-base">Download original</a>
        </div>
      );
    case 4:
      return (
        <div className="flex flex-col gap-3">
          <form action="/social" target="_blank" className="flex gap-2">
            <input name="q" required placeholder="Search Chirpy users" aria-label="Search Chirpy users" autoComplete="off" className="px-input flex-1" />
            <button className="px-btn">Search</button>
          </form>
        </div>
      );
    case 5:
      return (
        <div className="flex flex-col gap-4">
          <pre className="overflow-x-auto bg-well p-3 font-mono text-sm leading-relaxed text-muted">{`--
Meera Iyer
Research Analyst · Project NILGIRI
Kestrel Labs · Badge KL-0417-MI
"Please don't print this email."`}</pre>
          <Helpdesk />
        </div>
      );
    case 6:
      return (
        <div className="flex flex-col gap-4">
          <p>
            Five friends — Arun, Bala, Chitra, Divya and Esha — sit in seats 1 to 5, left to right. Each drinks a different one of
            chai, coffee, juice, water and buttermilk, and each is a fan of a different actor: Rajini, Vijay, Ajith, Mahesh and Prabhas.
          </p>
          <ol className="list-decimal space-y-2 pl-8">
            {CLUES.map((c) => <li key={c}>{c}</li>)}
          </ol>
          <p className="text-muted">
            The answer is the first letter of each friend&apos;s name, in seat order 1 to 5. Example: if the seats were Arun, Bala,
            Chitra, Divya, Esha, the flag would be <code className="font-mono text-base text-leaf">hexa{'{'}abcde{'}'}</code>.
          </p>
        </div>
      );
    case 7:
      return (
        <div className="flex flex-col gap-3">
          <MorsePlayer />
          <p className="text-base text-muted">No sound? Turn the volume up, or open it in your phone&apos;s player:</p>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <a href="/evidence/beep.wav" target="_blank" rel="noreferrer" className="w-fit px-link font-mono text-base">Play in new tab</a>
            <a href="/evidence/beep.wav" download className="w-fit px-link font-mono text-base">Download intercept</a>
          </div>
        </div>
      );
    case 8:
      return (
        <div className="flex flex-col gap-4">
          {[1, 2].map((n) => (
            <div key={n} className="flex flex-col gap-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/evidence/half?n=${n}`} alt={`Half ${n}: black and white static`} className="w-full bg-white" style={{ imageRendering: "pixelated" }} />
              <a href={`/evidence/half?n=${n}`} download={`half_${n}.png`} className="w-fit px-link font-mono text-base">Download half_{n}.png</a>
            </div>
          ))}
          <Stacker />
        </div>
      );
    case 10:
      return (
        <div className="flex flex-col gap-3">
          <p className="text-ink">
            {STORY}
          </p>
          <p className="font-mono text-[4px] leading-none break-all text-panel">{secret()}</p>
          <CopyButton text={`${STORY}\n\n${secret()}`} label="Copy story" />
        </div>
      );
    case 11:
      return (
        <ol className="grid gap-4 sm:grid-cols-2">
          {POSTCARDS.map((p, i) => (
            <li key={p.at} className="flex items-start justify-between gap-3 border-4 border-line bg-well p-4">
              <div className="flex flex-col gap-1">
                <p className="px-title text-grape">Postcard {i + 1}</p>
                <p className="font-mono text-base font-semibold">{p.at}</p>
                <p className="text-base text-muted">Film year: {p.year}</p>
                <CopyButton text={p.at} label="Copy coordinates" />
              </div>
              <span aria-hidden className="border-2 border-dashed border-line bg-panel p-1"><Mascot size={40} /></span>
            </li>
          ))}
        </ol>
      );
    default:
      return <p className="text-muted">Challenge coming soon.</p>;
  }
}
