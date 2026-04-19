import { supabase, Profile } from "@/lib/supabase";
import Link from "next/link";

const CATEGORIES = ["All", "Design", "Development", "Writing", "Marketing", "Video", "Music", "Business", "Other"];

async function getProfiles(category: string): Promise<Profile[]> {
  let query = supabase.from("profiles").select("*").order("created_at", { ascending: false });
  if (category && category !== "All") {
    query = query.eq("category", category);
  }
  const { data } = await query;
  return (data as Profile[]) ?? [];
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category = "All" } = await searchParams;
  const profiles = await getProfiles(category);

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      {/* Hero */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-3">
          Find the perfect <span className="text-indigo-600">freelancer</span>
        </h1>
        <p className="text-gray-500 text-lg max-w-xl mx-auto">
          Browse skilled professionals, check their profiles, and reach out directly.
        </p>
        <div className="mt-6 flex gap-3 justify-center">
          <Link
            href="/auth/signup"
            className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-indigo-700 transition"
          >
            List Your Skills
          </Link>
          <a
            href="#browse"
            className="border border-gray-200 text-gray-700 px-6 py-3 rounded-xl font-medium hover:bg-gray-100 transition"
          >
            Browse Freelancers
          </a>
        </div>
      </div>

      {/* Category filter */}
      <div id="browse" className="flex flex-wrap gap-2 justify-center mb-8">
        {CATEGORIES.map((cat) => (
          <Link
            key={cat}
            href={`/?category=${cat}`}
            className={`px-4 py-2 rounded-full text-sm font-medium border transition ${
              category === cat
                ? "bg-indigo-600 text-white border-indigo-600"
                : "bg-white text-gray-600 border-gray-200 hover:border-indigo-400"
            }`}
          >
            {cat}
          </Link>
        ))}
      </div>

      {/* Grid */}
      {profiles.length === 0 ? (
        <div className="text-center py-24 text-gray-400">
          <p className="text-xl mb-2">No freelancers listed yet.</p>
          <p className="text-sm">
            Be the first!{" "}
            <Link href="/auth/signup" className="text-indigo-600 underline">
              Sign up and create your profile.
            </Link>
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {profiles.map((p) => (
            <ProfileCard key={p.id} profile={p} />
          ))}
        </div>
      )}
    </div>
  );
}

function ProfileCard({ profile }: { profile: Profile }) {
  const initials = profile.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <Link
      href={`/profile/${profile.id}`}
      className="bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-md hover:border-indigo-200 transition group"
    >
      <div className="flex items-center gap-4 mb-4">
        {profile.avatar_url ? (
          <img
            src={profile.avatar_url}
            alt={profile.name}
            className="w-14 h-14 rounded-full object-cover"
          />
        ) : (
          <div className="w-14 h-14 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-lg font-bold">
            {initials}
          </div>
        )}
        <div>
          <h3 className="font-semibold text-gray-900 group-hover:text-indigo-600 transition">
            {profile.name}
          </h3>
          <p className="text-sm text-gray-500">{profile.tagline || profile.category}</p>
        </div>
      </div>

      <p className="text-sm text-gray-600 line-clamp-2 mb-4">
        {profile.bio || "No bio yet."}
      </p>

      <div className="flex items-center justify-between">
        <div className="flex flex-wrap gap-1">
          {profile.skills?.slice(0, 3).map((s) => (
            <span
              key={s}
              className="bg-indigo-50 text-indigo-600 text-xs px-2 py-1 rounded-full"
            >
              {s}
            </span>
          ))}
        </div>
        {profile.hourly_rate > 0 && (
          <span className="text-sm font-semibold text-gray-800">
            ${profile.hourly_rate}/hr
          </span>
        )}
      </div>
    </Link>
  );
}
