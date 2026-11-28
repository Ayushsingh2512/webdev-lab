import { StudyHubClient } from "./components/StudyHubClient";

/**
 * /exp3 Study Hub route.
 * Delegates all interactive behaviour to plain DOM APIs inside StudyHubClient.
 */
export default function Exp3Page() {
  return <StudyHubClient />;
}
