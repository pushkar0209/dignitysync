import { useMutation, useQuery } from "@tanstack/react-query";
import type { GlossaryTerm, RegisterExample, Result } from "../backend.d.ts";
import { useActor } from "./useActor";

export type { GlossaryTerm, RegisterExample };
export type UsageSummary = Result;

export function useCreateSession() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Actor not ready");
      return actor.createSession();
    },
  });
}

export function useAllTerms() {
  const { actor, isFetching } = useActor();
  return useQuery<GlossaryTerm[]>({
    queryKey: ["allTerms"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllTerms();
    },
    enabled: !!actor && !isFetching,
    staleTime: 5 * 60 * 1000,
  });
}

export function useSearchGlossary(query: string) {
  const { actor, isFetching } = useActor();
  return useQuery<GlossaryTerm[]>({
    queryKey: ["searchGlossary", query],
    queryFn: async () => {
      if (!actor || !query.trim()) return [];
      return actor.searchGlossary(query);
    },
    enabled: !!actor && !isFetching && query.trim().length > 0,
    staleTime: 60 * 1000,
  });
}

export function useTermsBySubject(subject: string) {
  const { actor, isFetching } = useActor();
  return useQuery<GlossaryTerm[]>({
    queryKey: ["termsBySubject", subject],
    queryFn: async () => {
      if (!actor) return [];
      if (subject === "All") return actor.getAllTerms();
      return actor.getTermsBySubject(subject);
    },
    enabled: !!actor && !isFetching,
    staleTime: 5 * 60 * 1000,
  });
}

export function useAllExamples() {
  const { actor, isFetching } = useActor();
  return useQuery<RegisterExample[]>({
    queryKey: ["allExamples"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllExamples();
    },
    enabled: !!actor && !isFetching,
    staleTime: 5 * 60 * 1000,
  });
}

export function useUsageSummary() {
  const { actor, isFetching } = useActor();
  return useQuery<UsageSummary>({
    queryKey: ["usageSummary"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not ready");
      return actor.getUsageSummary();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 30 * 1000,
  });
}

export function useLogUsage() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async ({
      feature,
      termQueried,
      sessionId,
    }: {
      feature: string;
      termQueried: string;
      sessionId: string;
    }) => {
      if (!actor) return BigInt(0);
      return actor.logUsage(feature, termQueried, sessionId);
    },
  });
}
