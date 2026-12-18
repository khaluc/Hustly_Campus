import { useState } from "react";
import { campusId, campuses } from "@/lib/model";
import { findCampuses } from "@/lib/directory";

export function CampusPicker({
  initial = "",
  onPick,
}: {
  initial?: string;
  onPick?: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(campusId(initial));
  const matches = findCampuses(query);
  const picked = campuses.find((c) => c.id === selected);
  return (
    <div className="campus-picker">
      <label>
        Tìm trường hoặc học viện
        <input
          type="search"
          value={query}
          autoComplete="off"
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Nhập tên, mã trường hoặc tỉnh thành…"
        />
      </label>
      <label>
        Trường của bạn
        <select
          name="campus"
          required
          value={matches.some((c) => c.id === selected) ? selected : ""}
          onChange={(e) => {
            setSelected(e.target.value);
            onPick?.(e.target.value);
            setQuery("");
          }}
        >
          <option value="" disabled>
            {matches.length
              ? "Chọn trong " + matches.length + " cơ sở"
              : "Không tìm thấy trường"}
          </option>
          {matches.map((c) => (
            <option value={c.id} key={c.id}>
              {c.name} · {c.city}
            </option>
          ))}
        </select>
      </label>
      {query && !matches.length && (
        <small role="status">Thử từ khóa ngắn hơn hoặc xóa bộ lọc.</small>
      )}
      {picked && !query && (
        <small>
          {picked.name} · {picked.city}
        </small>
      )}
    </div>
  );
}
