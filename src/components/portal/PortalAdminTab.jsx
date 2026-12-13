import { Award, Building2, Check, FileText, Lock, ShieldCheck, Users, X } from "lucide-react";
const ROLES = [
  "Normal User",
  "Blood Donor",
  "Blood Requester",
  "Blood Bank Staff",
  "Administrator"
];
function PortalAdminTab({
  currentUser,
  usersList,
  donors,
  bloodBanks,
  records,
  feedbackList,
  volunteers,
  auditLogs,
  onVerifyDonor,
  onVerifyBank,
  onChangeUserRole,
  onModerateFeedback,
  onOpenCertificate,
  onActivateDemoAdmin
}) {
  const isAdmin = currentUser?.role === "Administrator" || currentUser?.role === "coordinator";
  if (!isAdmin) {
    return <div className="bg-[#12161f] border border-[#1e2533] rounded-2xl p-8 text-center space-y-4">
        <Lock className="w-10 h-10 text-[#ff5252] mx-auto" aria-hidden="true" />
        <div className="space-y-1 max-w-md mx-auto">
          <h3 className="text-lg font-extrabold text-white">Administrator Access Required</h3>
          <p className="text-xs text-[#9ca3af] leading-relaxed">
            Role-based access control protects user accounts, donor verification, feedback moderation, and security audit logs. Sign in with an Administrator role or launch an Administrator demo session to inspect governance controls.
          </p>
        </div>
        <button
      type="button"
      onClick={onActivateDemoAdmin}
      className="btn-sheen h-10 px-5 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-xs font-bold cursor-pointer"
    >
          Sign In as Administrator (Demo)
        </button>
      </div>;
  }
  return <div className="space-y-6">
      {
    /* Donor & Blood Bank Verification */
  }
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-[#12161f] border border-[#1e2533] rounded-2xl p-5 space-y-3">
          <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#ff5252]" aria-hidden="true" />
            Donor Verification Queue ({donors.length})
          </h3>
          <div className="divide-y divide-[#1e2533] max-h-72 overflow-y-auto pr-1 text-xs">
            {donors.map((d) => <div key={d.id} className="py-2.5 flex items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-white">
                    {d.name}{" "}
                    <span className="font-mono-tabular text-[#ff5252]">({d.bloodGroup})</span>
                  </p>
                  <p className="text-[11px] text-[#8b95a5]">
                    {d.id} · {d.city} · {d.donationsCount} donations
                  </p>
                </div>
                <button
    type="button"
    onClick={() => onVerifyDonor(d.id)}
    className={`px-3 py-1 rounded-md font-bold cursor-pointer ${d.verified ? "bg-emerald-500/15 border border-emerald-500/40 text-emerald-300" : "bg-amber-500/15 border border-amber-500/40 text-amber-300"}`}
  >
                  {d.verified ? "Verified" : "Verify Donor"}
                </button>
              </div>)}
          </div>
        </div>

        <div className="bg-[#12161f] border border-[#1e2533] rounded-2xl p-5 space-y-3">
          <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#ff5252]" aria-hidden="true" />
            Blood Bank Verification &amp; Licenses ({bloodBanks.length})
          </h3>
          <div className="divide-y divide-[#1e2533] text-xs">
            {bloodBanks.map((b) => <div key={b.id} className="py-2.5 flex items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-white">{b.name}</p>
                  <p className="text-[11px] text-[#8b95a5] font-mono-tabular">
                    {b.licenseNo} · {b.city}
                  </p>
                </div>
                <button
    type="button"
    onClick={() => onVerifyBank(b.id)}
    className={`px-3 py-1 rounded-md font-bold cursor-pointer ${b.verified ? "bg-emerald-500/15 border border-emerald-500/40 text-emerald-300" : "bg-amber-500/15 border border-amber-500/40 text-amber-300"}`}
  >
                  {b.verified ? "Licensed & Verified" : "Approve Bank"}
                </button>
              </div>)}
          </div>
        </div>
      </div>

      {
    /* User Role Management & Verified Donation Records */
  }
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-[#12161f] border border-[#1e2533] rounded-2xl p-5 space-y-3">
          <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
            <Users className="w-4 h-4 text-[#ff5252]" aria-hidden="true" />
            Registered Users &amp; RBAC Roles ({usersList.length})
          </h3>
          {usersList.length === 0 ? <p className="text-xs text-[#8b95a5]">No registered users stored on this device yet.</p> : <div className="divide-y divide-[#1e2533] text-xs">
              {usersList.map((u) => <div key={u.email} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-bold text-white truncate">{u.name}</p>
                    <p className="text-[11px] text-[#8b95a5] truncate">
                      {u.email} · {u.bloodGroup}
                    </p>
                  </div>
                  <select
    value={u.role}
    onChange={(e) => onChangeUserRole(u.email, e.target.value)}
    aria-label={`Change role for ${u.name}`}
    className="h-8 px-2 rounded bg-[#06080c] border border-[#1e2533] text-[11px] text-white outline-none"
  >
                    {ROLES.map((r) => <option key={r} value={r}>
                        {r}
                      </option>)}
                  </select>
                </div>)}
            </div>}
        </div>

        <div className="bg-[#12161f] border border-[#1e2533] rounded-2xl p-5 space-y-3">
          <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
            <Award className="w-4 h-4 text-[#ff5252]" aria-hidden="true" />
            Verified Donation Records &amp; Certificates ({records.length})
          </h3>
          <div className="divide-y divide-[#1e2533] max-h-64 overflow-y-auto pr-1 text-xs">
            {records.map((rec) => <div key={rec.id} className="py-2.5 flex items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-white">
                    {rec.donorName} ({rec.bloodGroup})
                  </p>
                  <p className="text-[11px] text-[#8b95a5]">
                    {rec.centerName} · {rec.component} · {rec.date}
                  </p>
                </div>
                {rec.verified && rec.certificateId && <button
    type="button"
    onClick={() => onOpenCertificate(rec)}
    className="px-2.5 py-1 rounded bg-[#e60000] hover:bg-[#c40000] text-white font-bold cursor-pointer shrink-0"
  >
                    {rec.certificateId}
                  </button>}
              </div>)}
          </div>
        </div>
      </div>

      {
    /* Feedback Moderation & Volunteers */
  }
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-[#12161f] border border-[#1e2533] rounded-2xl p-5 space-y-3">
          <h3 className="text-sm font-extrabold text-white">
            Community Story &amp; Review Moderation ({feedbackList.length})
          </h3>
          <div className="space-y-2.5 text-xs">
            {feedbackList.map((fb) => <div
    key={fb.id}
    className="bg-[#090c12] border border-[#1e2533] rounded-xl p-3 flex flex-col gap-2"
  >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">
                    {fb.author} · {fb.city}
                  </span>
                  <span
    className={`font-bold uppercase text-[10px] ${fb.status === "approved" ? "text-emerald-400" : fb.status === "rejected" ? "text-red-400" : "text-amber-300"}`}
  >
                    {fb.status}
                  </span>
                </div>
                <p className="text-[#d1d5db]">{fb.message}</p>
                <div className="flex items-center gap-2">
                  <button
    type="button"
    onClick={() => onModerateFeedback(fb.id, "approved")}
    className="px-2.5 py-1 rounded bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 font-bold inline-flex items-center gap-1 cursor-pointer"
  >
                    <Check className="w-3 h-3" aria-hidden="true" />
                    Approve
                  </button>
                  <button
    type="button"
    onClick={() => onModerateFeedback(fb.id, "rejected")}
    className="px-2.5 py-1 rounded bg-red-500/15 border border-red-500/40 text-red-300 font-bold inline-flex items-center gap-1 cursor-pointer"
  >
                    <X className="w-3 h-3" aria-hidden="true" />
                    Reject
                  </button>
                </div>
              </div>)}
          </div>
        </div>

        <div className="bg-[#12161f] border border-[#1e2533] rounded-2xl p-5 space-y-3">
          <h3 className="text-sm font-extrabold text-white">
            Volunteer Applications ({volunteers.length})
          </h3>
          <div className="divide-y divide-[#1e2533] text-xs">
            {volunteers.map((v) => <div key={v.id} className="py-2.5 flex items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-white">
                    {v.name} · <span className="text-[#ff5252]">{v.roleInterest}</span>
                  </p>
                  <p className="text-[11px] text-[#8b95a5]">
                    {v.city} · {v.availability} · {v.email}
                  </p>
                </div>
                <span className="text-[11px] text-[#8b95a5]">{v.submittedAt}</span>
              </div>)}
          </div>
        </div>
      </div>

      {
    /* Security Audit Logs */
  }
      <div className="bg-[#12161f] border border-[#1e2533] rounded-2xl p-5 space-y-3 overflow-x-auto">
        <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
          <FileText className="w-4 h-4 text-[#ff5252]" aria-hidden="true" />
          Security &amp; Operations Audit Trail
        </h3>
        <table className="w-full text-left text-xs min-w-[600px]">
          <thead>
            <tr className="border-b border-[#1e2533] text-[#8b95a5]">
              <th className="py-2 pr-3 font-semibold">Timestamp</th>
              <th className="py-2 pr-3 font-semibold">Actor</th>
              <th className="py-2 pr-3 font-semibold">Role</th>
              <th className="py-2 pr-3 font-semibold">Operation</th>
              <th className="py-2 font-semibold">Target</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1e2533]">
            {auditLogs.map((log) => <tr key={log.id}>
                <td className="py-2 pr-3 font-mono-tabular text-[#8b95a5]">{log.timestamp}</td>
                <td className="py-2 pr-3 font-bold text-white">{log.actor}</td>
                <td className="py-2 pr-3 text-[#ff5252]">{log.role}</td>
                <td className="py-2 pr-3 text-[#d1d5db]">{log.action}</td>
                <td className="py-2 text-[#9ca3af]">{log.target}</td>
              </tr>)}
          </tbody>
        </table>
      </div>
    </div>;
}
export {
  PortalAdminTab
};
