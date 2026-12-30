import { useQuery } from "@tanstack/react-query";

import { fetchMarketOverview } from "../../../services/overviewApi";

export function useMarketOverview() {
  return useQuery({
    queryKey: ["market-overview"],
    queryFn: ({ signal }) =>
      fetchMarketOverview(signal),
    staleTime: 15_000,
    refetchInterval: 30_000,
    retry: 1,
    refetchOnWindowFocus: true,
  });
}
