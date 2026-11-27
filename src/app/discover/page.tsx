import { DiscoverWorkspace } from "@/components/DiscoverWorkspace";
import { getFeed, getMatches } from "@/lib/discoverService";

export const dynamic = "force-dynamic";

export default function DiscoverPage() {
  const initialFeed = getFeed();
  const initialMatches = getMatches();

  return (
    <DiscoverWorkspace
      initialFeed={initialFeed}
      initialMatches={initialMatches}
    />
  );
}
