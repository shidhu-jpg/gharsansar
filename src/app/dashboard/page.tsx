"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { supabase, Profile, Message } from "@/lib/supabase";
import { useRouter } from "next/navigation";

const CATEGORIES = ["Design", "Development", "Writing", "Marketing", "Video", "Music", "Business", "Other"];

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState<Partial<Profile>>({
    name: "",
    tagline: "",
    bio: "",
    category: "Development",
    skills: [],
    hourly_rate: 0,
    email: "",
    phone: "",
    location: "",
    avatar_url: "",
  });
  const [skillInput, setSkillInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [profileId, setProfileId] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) router.push("/auth/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("firebase_uid", user.uid)
        .single();
      if (data) {
        setProfile(data);
        setProfileId(data.id);
        const { data: msgs } = await supabase
          .from("messages")
          .select("*")
          .eq("provider_id", data.id)
          .order("created_at", { ascending: false });
        setMessages((msgs as Message[]) ?? []);
      } else {
        setProfile((p) => ({ ...p, email: user.email ?? "" }));
      }
    };
    load();
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    const payload = { ...profile, firebase_uid: user.uid };
    if (profileId) {
      await supabase.from("profiles").update(payload).eq("id", profileId);
    } else {
      const { data } = await supabase.from("profiles").insert(payload).select().single();
      if (data) setProfileId(data.id);
    }
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const addSkill = () => {
    const s = skillInput.trim();
    if (s && !profile.skills?.includes(s)) {
      setProfile((p) => ({ ...p, skills: [...(p.skills ?? []), s] }));
    }
    setSkillInput("");
  };

  const removeSkill = (s: string) => {
    setProfile((p) => ({ ...p, skills: p.skills?.filter((sk) => sk !== s) }));
  };

  if (loading) return <div className="text-center py-20 text-gray-400">Loading...</div>;
  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Your Dashboard</h1>
      <p className="text-sm text-gray-500 mb-8">
        Fill in your details — customers will see this on your public profile.
      </p>

      {profileId && (
        <div className="mb-6 bg-indigo-50 border border-indigo-100 rounded-xl px-4 py-3 flex items-center justify-between text-sm">
          <span className="text-indigo-700">Your profile is live!</span>
          <a
            href={`/profile/${profileId}`}
            target="_blank"
            className="text-indigo-600 underline font-medium"
          >
            View Public Profile →
          </a>
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white rounded-2xl border border-gray-100 p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Full Name *">
            <input
              required
              value={profile.name}
              onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
              className={inputCls}
              placeholder="Jane Doe"
            />
          </Field>
          <Field label="Tagline">
            <input
              value={profile.tagline}
              onChange={(e) => setProfile((p) => ({ ...p, tagline: e.target.value }))}
              className={inputCls}
              placeholder="e.g. Full-Stack Developer & Designer"
            />
          </Field>
        </div>

        <Field label="Bio">
          <textarea
            rows={4}
            value={profile.bio}
            onChange={(e) => setProfile((p) => ({ ...p, bio: e.target.value }))}
            className={inputCls}
            placeholder="Tell customers about yourself..."
          />
        </Field>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Category">
            <select
              value={profile.category}
              onChange={(e) => setProfile((p) => ({ ...p, category: e.target.value }))}
              className={inputCls}
            >
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field label="Hourly Rate (USD)">
            <input
              type="number"
              min={0}
              value={profile.hourly_rate}
              onChange={(e) => setProfile((p) => ({ ...p, hourly_rate: Number(e.target.value) }))}
              className={inputCls}
              placeholder="50"
            />
          </Field>
        </div>

        <Field label="Skills">
          <div className="flex gap-2">
            <input
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())}
              className={`${inputCls} flex-1`}
              placeholder="e.g. React, Figma, SEO"
            />
            <button
              type="button"
              onClick={addSkill}
              className="px-4 py-2 bg-indigo-100 text-indigo-700 rounded-lg text-sm font-medium hover:bg-indigo-200 transition"
            >
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            {profile.skills?.map((s) => (
              <span
                key={s}
                className="bg-indigo-50 text-indigo-700 text-xs px-3 py-1 rounded-full flex items-center gap-1"
              >
                {s}
                <button type="button" onClick={() => removeSkill(s)} className="ml-1 text-indigo-400 hover:text-red-500">
                  ×
                </button>
              </span>
            ))}
          </div>
        </Field>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field label="Email *">
            <input
              required
              type="email"
              value={profile.email}
              onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))}
              className={inputCls}
              placeholder="you@example.com"
            />
          </Field>
          <Field label="Phone">
            <input
              value={profile.phone}
              onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
              className={inputCls}
              placeholder="+1 555 000 0000"
            />
          </Field>
          <Field label="Location">
            <input
              value={profile.location}
              onChange={(e) => setProfile((p) => ({ ...p, location: e.target.value }))}
              className={inputCls}
              placeholder="New York, USA"
            />
          </Field>
        </div>

        <Field label="Avatar URL">
          <input
            value={profile.avatar_url}
            onChange={(e) => setProfile((p) => ({ ...p, avatar_url: e.target.value }))}
            className={inputCls}
            placeholder="https://..."
          />
        </Field>

        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="bg-indigo-600 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-700 transition disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Profile"}
          </button>
          {saved && <span className="text-green-600 text-sm">Saved!</span>}
        </div>
      </form>

      {/* Inbox */}
      <div className="mt-10">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Inbox ({messages.length})
        </h2>
        {messages.length === 0 ? (
          <p className="text-gray-400 text-sm">No messages yet. Share your profile to get inquiries!</p>
        ) : (
          <div className="space-y-3">
            {messages.map((m) => (
              <div key={m.id} className="bg-white border border-gray-100 rounded-xl p-5">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{m.customer_name}</p>
                    <a href={`mailto:${m.customer_email}`} className="text-xs text-indigo-600 hover:underline">
                      {m.customer_email}
                    </a>
                  </div>
                  <span className="text-xs text-gray-400">
                    {new Date(m.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-sm text-gray-700">{m.customer_message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const inputCls =
  "w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      {children}
    </div>
  );
}
