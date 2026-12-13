import { useState } from "react";
import { MessageSquarePlus, Quote, Star } from "lucide-react";
import { BLOOD_GROUPS, COMMUNITY_STORIES } from "../data/initialData";
import { sanitizeText } from "../utils/security";
import { SpotlightCard } from "./SpotlightCard";
function CommunityStoriesSection({
  feedbackList = [],
  onSubmitFeedback
}) {
  const [showForm, setShowForm] = useState(false);
  const [author, setAuthor] = useState("");
  const [role, setRole] = useState("Voluntary Donor");
  const [city, setCity] = useState("Chandigarh");
  const [bloodGroup, setBloodGroup] = useState("O+");
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState("");
  const approvedFeedback = feedbackList.filter((f) => f.status === "approved");
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!author.trim() || !message.trim() || !onSubmitFeedback) return;
    onSubmitFeedback({
      author: sanitizeText(author, 70),
      role: sanitizeText(role, 50),
      city: sanitizeText(city, 50),
      bloodGroup,
      rating,
      message: sanitizeText(message, 220)
    });
    setAuthor("");
    setMessage("");
    setShowForm(false);
  };
  return <section aria-label="Community impact stories" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold tracking-wider uppercase text-[#ff5252] mb-1">
            Real Community Outcomes
          </p>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white">
            Stories &amp; Verified Reviews from Donors &amp; Families
          </h2>
        </div>

        {onSubmitFeedback && <button
    type="button"
    onClick={() => setShowForm((prev) => !prev)}
    className="h-9 px-3.5 rounded-lg bg-[#12161f] hover:bg-[#181d29] border border-[#1e2533] hover:border-[#e60000]/60 text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer"
  >
            <MessageSquarePlus className="w-3.5 h-3.5 text-[#ff5252]" aria-hidden="true" />
            {showForm ? "Close Review Form" : "Submit Review / Story"}
          </button>}
      </div>

      {showForm && onSubmitFeedback && <form
    onSubmit={handleSubmit}
    className="bg-[#12161f] border border-[#1e2533] rounded-2xl p-5 space-y-3"
  >
          <p className="text-xs text-[#9ca3af]">
            All submitted community stories and reviews are held for administrator moderation before publishing.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
    type="text"
    required
    value={author}
    onChange={(e) => setAuthor(e.target.value)}
    placeholder="Your Name"
    className="h-10 px-3 rounded-lg bg-[#06080c] border border-[#1e2533] text-xs text-white outline-none"
  />
            <input
    type="text"
    required
    value={city}
    onChange={(e) => setCity(e.target.value)}
    placeholder="City"
    className="h-10 px-3 rounded-lg bg-[#06080c] border border-[#1e2533] text-xs text-white outline-none"
  />
            <select
    value={bloodGroup}
    onChange={(e) => setBloodGroup(e.target.value)}
    aria-label="Blood Group"
    className="h-10 px-3 rounded-lg bg-[#06080c] border border-[#1e2533] text-xs text-white outline-none"
  >
              {BLOOD_GROUPS.map((bg) => <option key={bg} value={bg}>
                  Group {bg}
                </option>)}
            </select>
            <select
    value={rating}
    onChange={(e) => setRating(Number(e.target.value))}
    aria-label="Rating"
    className="h-10 px-3 rounded-lg bg-[#06080c] border border-[#1e2533] text-xs text-white outline-none"
  >
              {[5, 4, 3].map((r) => <option key={r} value={r}>
                  {r} / 5 Rating
                </option>)}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
    type="text"
    value={role}
    onChange={(e) => setRole(e.target.value)}
    placeholder="Role (Donor / Patient Family)"
    className="h-10 px-3 rounded-lg bg-[#06080c] border border-[#1e2533] text-xs text-white outline-none"
  />
            <input
    type="text"
    required
    value={message}
    onChange={(e) => setMessage(e.target.value)}
    placeholder="Share how BloodCare helped you or your family..."
    className="sm:col-span-2 h-10 px-3 rounded-lg bg-[#06080c] border border-[#1e2533] text-xs text-white outline-none"
  />
            <button
    type="submit"
    className="btn-sheen h-10 rounded-lg bg-[#e60000] hover:bg-[#c40000] text-white text-xs font-bold cursor-pointer"
  >
              Submit for Review
            </button>
          </div>
        </form>}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {COMMUNITY_STORIES.map((story) => <SpotlightCard
    key={story.id}
    className="bg-[#12161f] border border-[#1e2533] hover:border-[#e60000]/55 rounded-2xl p-6 flex flex-col justify-between"
  >
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <Quote className="w-5 h-5 text-[#e60000]" aria-hidden="true" />
                <span className="font-mono-tabular text-xs font-extrabold text-[#ff5252]">
                  Group {story.bloodGroup}
                </span>
              </div>
              <p className="text-sm text-[#d1d5db] leading-relaxed mb-5">
                &ldquo;{story.quote}&rdquo;
              </p>
            </div>

            <div className="pt-4 border-t border-[#1e2533] space-y-1">
              <p className="text-sm font-bold text-white">{story.person}</p>
              <p className="text-xs text-[#8b95a5]">
                {story.role} · {story.location}
              </p>
              <p className="text-xs font-semibold text-emerald-400 tabular-nums pt-0.5">
                {story.outcome}
              </p>
            </div>
          </SpotlightCard>)}
      </div>

      {approvedFeedback.length > 0 && <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          {approvedFeedback.map((fb) => <div
    key={fb.id}
    className="bg-[#090c12] border border-[#1e2533] rounded-xl p-4 flex flex-col justify-between gap-3"
  >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-white">
                  {fb.author} · <span className="text-[#8b95a5] font-normal">{fb.role}, {fb.city}</span>
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-mono-tabular text-amber-400">
                  <Star className="w-3.5 h-3.5 fill-amber-400" aria-hidden="true" />
                  {fb.rating}.0
                </span>
              </div>
              <p className="text-xs text-[#d1d5db] leading-relaxed">&ldquo;{fb.message}&rdquo;</p>
              <p className="text-[11px] text-[#8b95a5]">
                Moderated Review · {fb.submittedAt}
              </p>
            </div>)}
        </div>}
    </section>;
}
export {
  CommunityStoriesSection
};
