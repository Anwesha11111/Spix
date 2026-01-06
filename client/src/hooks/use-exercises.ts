import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useExercises(moduleId: number) {
  return useQuery({
    queryKey: [api.exercises.list.path, moduleId],
    queryFn: async () => {
      const url = api.exercises.list.path.replace(':moduleId', String(moduleId));
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch exercises");
      return api.exercises.list.responses[200].parse(await res.json());
    },
    enabled: !!moduleId,
  });
}

export function useExercise(id: number) {
  return useQuery({
    queryKey: [api.exercises.get.path, id],
    queryFn: async () => {
      const url = api.exercises.get.path.replace(':id', String(id));
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch exercise");
      return api.exercises.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useGenerateExercise() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: { topic: string; difficulty: string; moduleId?: number }) => {
      const res = await fetch(api.exercises.generate.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) throw new Error("Failed to generate exercise");
      return api.exercises.generate.responses[201].parse(await res.json());
    },
    onSuccess: (data) => {
      toast({
        title: "Exercise Generated!",
        description: `Ready to practice: ${data.title}`,
      });
      // Invalidate relevant queries
      if (data.moduleId) {
        queryClient.invalidateQueries({ queryKey: [api.exercises.list.path, data.moduleId] });
      }
      queryClient.invalidateQueries({ queryKey: [api.modules.list.path] });
    },
    onError: () => {
      toast({
        title: "Generation Failed",
        description: "Could not generate exercise. Please try again.",
        variant: "destructive",
      });
    }
  });
}
