export function Rules({ format }: { format: string }) {
  const example = format.replace("...", "example");
  return (
    <ul className="flex flex-col list-[square] gap-2 pl-6 text-ink">
      <li>
        <b>Flag format:</b> <code className="bg-well px-1.5 py-0.5 font-mono text-base text-leaf">{format}</code> — letters only
        inside the braces, for example <code className="bg-well px-1.5 py-0.5 font-mono text-base">{example}</code>. Upper or lower case
        both work.
      </li>
      <li>Solve challenges in any order. Highest score wins; on a tie, the team that got there first wins.</li>
      <li>Hints are free. Organisers can see which hints you opened.</li>
      <li>Logic Lock allows 5 wrong attempts, On Location allows 10. The Helpdesk bot allows 60 messages per team.</li>
      <li>On a laptop, Helpdesk and Logic Lock run in fullscreen. Leaving fullscreen or switching tabs counts as an exit. 3 exits in total block your team until an organizer unblocks it. On a phone there is no fullscreen and no exit limit.</li>
      <li>Pen and paper are allowed.</li>
      <li>Copy and paste are off on challenge pages. Levels that need it have a Copy button. Type your flags.</li>
      <li>Each team has a password. Only one device per team can be logged in — logging in elsewhere signs out the other device.</li>
      <li>Only the challenge pages are in scope. Don&apos;t attack the platform, the server or other teams.</li>
    </ul>
  );
}
