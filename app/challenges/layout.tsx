import { CopyGuard } from "../copy-guard";

export default function ChallengesLayout({ children }: LayoutProps<"/challenges">) {
  return <CopyGuard>{children}</CopyGuard>;
}
