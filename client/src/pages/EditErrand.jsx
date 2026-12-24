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
        <h1 className="text-2xl font-bold text-hive-text">Edit request</h1>
        <p className="text-sm text-hive-muted">Update details while your request is still open.</p>
      </div>

      <div className="bg-hive-surface border border-hive-border rounded-2xl p-6 shadow-sm">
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
