import type { Metadata } from "next";
import Link from "next/link";
import { MAX_EXITS } from "@/lib/challenges";
import { CopyGuard } from "@/app/copy-guard";
import { DemoLevel } from "./demo-level";

export const metadata: Metadata = { title: "Demo level · Hexa Quest" };

const FLAG = "hexa{welcome}";

const STEPS = [
  "Read the story and look at the evidence in the box.",
  "Work out the hidden flag. Use any website or tool you like.",
  "Type the flag and press Submit. Wrong answers shake the box.",
  "Stuck? Open the hint chest. Hints are free.",
];

export default function Demo() {
  return (
    <CopyGuard>
      <main className="pixel mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-12">
        <Link href="/bubblebee" className="px-btn px-btn-alt">← Admin</Link>
        <section className="px-panel flex flex-col gap-3 p-4 sm:p-6">
          <h2 className="px-title text-lg text-grape">How every level works</h2>
          <ol className="list-decimal space-y-1 pl-8">{STEPS.map((s) => <li key={s}>{s}</li>)}</ol>
        </section>
        <header className="flex flex-col gap-2">
          <p className="px-title text-lg text-leaf">DEMO · 0 PTS</p>
          <h1 className="px-logo text-xl text-grape sm:text-3xl">Warm Up</h1>
          <p className="text-muted">A friendly message was scrambled. Turn it back into plain text to find the flag.</p>
        </header>
        <DemoLevel flag={FLAG} secret={Buffer.from(FLAG).toString("base64")} max={MAX_EXITS} />
      </main>
    </CopyGuard>
  );
}
