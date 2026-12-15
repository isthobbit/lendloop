"use client";

import { useMutation, useQuery } from "convex/react";
import { useState } from "react";
import { LoanTable } from "@/components/LoanTable";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { errorMessage } from "@/lib/format";

export default function MyRequestsPage() {
  const rows = useQuery(api.loans.myRequests);
  const cancel = useMutation(api.loans.cancel);
  const reportReturn = useMutation(api.loans.reportReturn);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<Id<"loans"> | null>(null);

  function run(id: Id<"loans">, p: Promise<unknown>) {
    setError(null);
    setBusy(id);
    p.catch((e) => setError(errorMessage(e))).finally(() => setBusy(null));
  }

  return (
    <>
      <div className="section-head">
        <h1>My requests</h1>
        <span className="muted small">Things you&apos;ve asked to borrow.</span>
      </div>
      {error && <div className="error" style={{ marginBottom: "1rem" }}>{error}</div>}
      <LoanTable
        rows={rows}
        counterpartLabel="Lender"
        empty="You haven't requested anything yet. Head to Browse."
        actions={(r) => {
          const disabled = busy === r._id;
          if (r.status === "pending")
            return (
              <button className="btn small" disabled={disabled} onClick={() => run(r._id, cancel({ loanId: r._id }))}>
                Cancel request
              </button>
            );
          if (r.status === "approved" && r.isActive && !r.returnReportedAt)
            return (
              <button className="btn small" disabled={disabled} onClick={() => run(r._id, reportReturn({ loanId: r._id }))}>
                I&apos;ve returned it
              </button>
            );
          return null;
        }}
      />
    </>
  );
}
