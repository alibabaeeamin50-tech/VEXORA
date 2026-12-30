import { useQuery } from "@tanstack/react-query";

import { fetchSparklines } from "../../../services/sparklineApi";

export function useSparklines(
  symbols: string[],
  resolution = "60",
) {
  const uniqueSymbols = [...new Set(symbols)].sort();
  const key = uniqueSymbols.join(",");

  return useQuery({
    queryKey: ["market-sparklines", resolution, key],
    queryFn: ({ signal }) =>
      fetchSparklines(uniqueSymbols, resolution, signal),
    enabled: uniqueSymbols.length > 0,
    staleTime: 60_000,
    refetchInterval: 120_000,
    retry: 1,
  });
}
