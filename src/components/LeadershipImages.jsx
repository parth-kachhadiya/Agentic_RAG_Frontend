import { API_BASE_URL } from "../api";

export default function LeadershipImages({ docs }) {
  if (!docs) return null;

  const people = [];
  const seen = new Set();
  for (const doc of docs) {
    if (doc.image_path && !seen.has(doc.image_path)) {
      seen.add(doc.image_path);
      people.push({ name: doc.section, imagePath: doc.image_path });
    }
  }

  if (people.length === 0) return null;

  return (
    <div className="flex gap-3 mt-2 flex-wrap">
      {people.map((p) => (
        <div key={p.imagePath} className="flex flex-col items-center gap-1.5 w-24">
          <img
            src={`${API_BASE_URL}${p.imagePath}`}
            alt={p.name}
            className="w-24 h-24 rounded-full object-cover border-2 border-white shadow-sm ring-1 ring-gray-100"
            onError={(e) => { e.target.style.display = "none"; }}
          />
          <span className="text-[11px] text-muted text-center leading-tight">{p.name}</span>
        </div>
      ))}
    </div>
  );
}
