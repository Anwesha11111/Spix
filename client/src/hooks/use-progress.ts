import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import type { CreateProgressRequest } from "@shared/schema";

export function useProgressList() {
  return useQuery({
    queryKey: [api.progress.list.path],
    queryFn: async () => {
      const res = await fetch(api.progress.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch progress history");
      return api.progress.list.responses[200].parse(await res.json());
    },
  });
}

export function useProgressStats() {
  return useQuery({
    queryKey: [api.progress.stats.path],
    queryFn: async () => {
      const res = await fetch(api.progress.stats.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch stats");
      return api.progress.stats.responses[200].parse(await res.json());
    },
  });
}

export function useSaveProgress() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: CreateProgressRequest) => {
      const res = await fetch(api.progress.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) throw new Error("Failed to save progress");
      return api.progress.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.progress.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.progress.stats.path] });
    },
  });
}
