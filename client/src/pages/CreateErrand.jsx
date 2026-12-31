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
        <h1 className="text-[28px] sm:text-[34px] font-semibold text-hive-text leading-tight">
          Ask for a cup of sugar
        </h1>
        <p className="text-[15px] font-normal text-hive-muted mt-1">
          Describe the favor clearly so someone on your block can help.
        </p>
      </div>

      <div className="bg-white border-[3px] border-[#f3b6cb] rounded-[20px] p-[28px]">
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
