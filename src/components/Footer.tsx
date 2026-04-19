export default function Footer() {
  return (
    <footer className="bg-gray-50 border-t border-gray-100 mt-auto py-8">
      <div className="max-w-7xl mx-auto px-4 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} SkillMarket — Connect with talented freelancers.
      </div>
    </footer>
  );
}
