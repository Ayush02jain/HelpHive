import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { editErrand, fetchErrandDetail } from "../api/errands.js";
import { useAuth } from "../context/AuthContext.jsx";
import { ErrandForm } from "../components/ErrandForm.jsx";
import { ErrorBanner, LoadingSpinner } from "../components/Feedback.jsx";

export function EditErrand() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const detailQuery = useQuery({
    queryKey: ["errand", id],
    queryFn: ({ signal }) => fetchErrandDetail(id, signal),
  });

  const mutation = useMutation({
    mutationFn: (payload) => editErrand(id, payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(["errand", id], updated);
      queryClient.invalidateQueries({ queryKey: ["board"] });
      queryClient.invalidateQueries({ queryKey: ["activity"] });
      navigate(`/errands/${id}`, { replace: true });
    },
  });

  if (detailQuery.isLoading) {
    return <LoadingSpinner label="Loading request..." />;
  }

  if (detailQuery.isError) {
    return <ErrorBanner message={detailQuery.error?.message || "Could not load request"} />;
  }

  const errand = detailQuery.data;
  const isOwner = errand.requester?.id === user?.id;

  if (!isOwner || errand.status !== "OPEN") {
    return (
      <ErrorBanner message="Only the requester can edit an open request." />
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-[28px] sm:text-[34px] font-semibold text-hive-text leading-tight">
          Edit request
        </h1>
        <p className="text-[15px] font-normal text-hive-muted mt-1">
          Update details while your request is still open.
        </p>
      </div>

      <div className="bg-white border-[3px] border-[#f3b6cb] rounded-[20px] p-[28px]">
        <ErrandForm
          isEdit
          hasExistingLocation={errand.hasLocation}
          initialValues={errand}
          isPending={mutation.isPending}
          apiError={mutation.error?.message}
          onSubmit={(payload) => mutation.mutate(payload)}
          onCancel={() => navigate(`/errands/${id}`)}
        />
      </div>
    </div>
  );
}
