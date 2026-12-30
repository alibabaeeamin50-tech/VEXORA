import { useQuery } from "@tanstack/react-query";

import { fetchMarkets } from "../../../services/marketApi";

export function useMarkets() {
  return useQuery({
    queryKey: ["markets", "TMN"],

    queryFn: ({ signal }) =>
      fetchMarkets("TMN", signal),

    staleTime: 15_000,

    refetchInterval: 30_000,

    retry: 1,

    refetchOnWindowFocus: true,
  });
}