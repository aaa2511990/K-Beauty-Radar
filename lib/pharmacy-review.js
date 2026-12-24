// 내부 검수 전용. 공개 데이터에 연결하지 않는다.
const parents = new Set(["easyderm", "cold", "eyedrop", "coolpatch", "madecassol", "oypatch"]);
const types = new Set(["drug", "quasi-drug", "device", "cosmetic"]);
const identifiers = ["itemSeq", "permitNo", "reportNo", "standardCode", "goodsNo"];

export function reviewPharmacy(rows) {
  const seen = new Set();
  return rows.map(row => {
    if (!parents.has(row.parentId) || !types.has(row.legalType) ||
        typeof row.id !== "string" || !row.id.trim() || seen.has(row.id)) {
      throw new Error("Invalid pharmacy mapping");
    }
    seen.add(row.id);
    const ids = {};
    for (const key of identifiers) {
      const value = row[key] ?? null;
      if (value !== null && (typeof value !== "string" || !value.trim())) {
        throw new Error(key);
      }
      ids[key] = value;
    }
    const candidates = {};
    for (const key of ["name", "description", "caution"]) {
      const field = row.fields?.[key];
      if (row.status === "HOLD" || field?.status !== "PASS" || typeof field.copy !== "string" || !field.copy.trim()) continue;
      if (!URL.canParse(field.source) || new URL(field.source).protocol !== "https:") continue;
      const url = new URL(field.source);
      const tracked = url.searchParams.getAll("utm_source").includes("chatgpt.com");
      if (tracked) url.searchParams.delete("utm_source", "chatgpt.com");
      const date = field.checkedAt;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) ||
          new Date(date).toISOString().slice(0, 10) !== date || Date.parse(date) > Date.now()) continue;
      candidates[key] = { status: field.status, copy: field.copy, source: tracked ? url.href : field.source, checkedAt: date };
    }
    return { id: row.id, parentId: row.parentId, legalType: row.legalType, ids, candidates, published: false };
  });
}
