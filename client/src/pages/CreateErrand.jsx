import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createErrand } from "../api/errands.js";
import { ErrandForm } from "../components/ErrandForm.jsx";

export function CreateErrand() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: createErrand,
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ["board"] });
      queryClient.invalidateQueries({ queryKey: ["activity"] });
      navigate(`/errands/${created.id}`, { replace: true });
    },
  });

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-hive-text">Post a request</h1>
        <p className="text-sm text-hive-muted">
          Describe the favor clearly so a nearby community member can help.
        </p>
      </div>

      <div className="bg-hive-surface border border-hive-border rounded-2xl p-6 shadow-sm">
        <ErrandForm
          isPending={mutation.isPending}
          apiError={mutation.error?.message}
          onSubmit={(payload) => mutation.mutate(payload)}
          onCancel={() => navigate(-1)}
        />
      </div>
    </div>
  );
}
