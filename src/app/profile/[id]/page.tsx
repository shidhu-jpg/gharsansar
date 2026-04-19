import { supabase, Profile } from "@/lib/supabase";
import { notFound } from "next/navigation";
import ContactForm from "./ContactForm";

export const revalidate = 60;

async function getProfile(id: string): Promise<Profile | null> {
  const { data } = await supabase.from("profiles").select("*").eq("id", id).single();
  return data as Profile | null;
}

export default async function ProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = await getProfile(id);
  if (!profile) notFound();

  const initials = profile.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="bg-white rounded-2xl border border-gray-100 p-8 mb-6">
        <div className="flex flex-col sm:flex-row items-start gap-6">
          {profile.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt={profile.name}
              className="w-24 h-24 rounded-full object-cover flex-shrink-0"
            />
          ) : (
            <div className="w-24 h-24 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-3xl font-bold flex-shrink-0">
              {initials}
            </div>
          )}

          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900">{profile.name}</h1>
            {profile.tagline && (
              <p className="text-indigo-600 font-medium mt-1">{profile.tagline}</p>
            )}
            <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-gray-500">
              <span className="bg-gray-100 px-3 py-1 rounded-full">{profile.category}</span>
              {profile.location && <span>📍 {profile.location}</span>}
              {profile.hourly_rate > 0 && (
                <span className="font-semibold text-gray-800">${profile.hourly_rate}/hr</span>
              )}
            </div>
          </div>
        </div>

        {profile.bio && (
          <div className="mt-6">
            <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-2">About</h2>
            <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">{profile.bio}</p>
          </div>
        )}

        {profile.skills && profile.skills.length > 0 && (
          <div className="mt-6">
            <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-2">Skills</h2>
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((s) => (
                <span key={s} className="bg-indigo-50 text-indigo-700 text-sm px-3 py-1 rounded-full">
                  {s}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 pt-6 border-t border-gray-100 flex flex-wrap gap-4 text-sm text-gray-600">
          {profile.email && (
            <a href={`mailto:${profile.email}`} className="flex items-center gap-2 hover:text-indigo-600 transition">
              <span>✉</span> {profile.email}
            </a>
          )}
          {profile.phone && (
            <a href={`tel:${profile.phone}`} className="flex items-center gap-2 hover:text-indigo-600 transition">
              <span>📞</span> {profile.phone}
            </a>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-8">
        <h2 className="text-lg font-bold text-gray-900 mb-1">Send a message</h2>
        <p className="text-sm text-gray-500 mb-6">
          Reach out to {profile.name} — they&apos;ll get back to you directly.
        </p>
        <ContactForm providerId={profile.id} providerName={profile.name} />
      </div>
    </div>
  );
}
