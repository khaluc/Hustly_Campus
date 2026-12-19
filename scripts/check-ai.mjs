// Explicit live smoke test. Uses the target server's AI quota, no credentials on this client.
if (!process.argv.includes("--live"))
  throw new Error("Pass --live to use the configured AI provider");
const origin = new URL(process.env.TEST_URL || "http://localhost:3000").origin;
const profile = {
  campus: "uit",
  goal: "AI",
  major: "Công nghệ thông tin",
  skills: "Python",
  time: "Linh hoạt",
};
const input = {
  kind: "Workshop",
  city: "TP. Hồ Chí Minh",
  text: "Workshop AI cho sinh viên, thực hành phân loại văn bản trong 90 phút",
  size: 40,
};
const brief = {
  topic: "AI cho sinh viên",
  goal: "Thực hành phân loại văn bản",
  audience: "Sinh viên",
  level: "Nhập môn",
  organizerId: "club-0",
  format: "Trực tiếp",
  location: "TP. Hồ Chí Minh",
  duration: 90,
  start:
    new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10) + "T09:00",
  capacity: 40,
  budget: "",
};
const items = ["mentor", "event", "team"].map((kind, i) => ({
  id: kind + "-" + i,
  name: ["Mentor Python", "Workshop dữ liệu", "Nhóm AI"][i],
  kind,
  topic: "AI",
  time: "Linh hoạt",
  eligible: true,
  deadline: null,
}));
const cases = [
  ["ask", "assistant", { kind: "ask", text: "Mình tìm đồng đội ở đâu?" }],
  ["outline", "assistant", { kind: "workshop", text: input.text }],
  ["plan", "planner", input],
  ["content", "event-plan", brief],
  ["peers", "peers", { ...profile, track: "Expand", needs: ["Frontend"] }],
  ["recommendations", "recommendations", { profile, items }],
  ["strategy", "planner", { action: "strategy", request: input }],
  ["partners", "planner", { action: "match", brief }],
];
const names = process.argv.slice(2).filter((name) => name !== "--live");
const queue = cases.filter(([name]) => !names.length || names.includes(name));
if (!queue.length) throw new Error("No matching checks");
async function worker() {
  while (queue.length) {
    const [name, route, body] = queue.shift();
    const start = Date.now();
    try {
      const response = await fetch(origin + "/api/ai/" + route, {
        method: "POST",
        headers: { "Content-Type": "application/json", Origin: origin },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(74000),
      });
      const data = await response.json();
      console.log(
        name,
        response.status,
        data.mode || "no mode",
        Date.now() - start,
        "ms",
      );
      if (!response.ok || data.mode !== "AI") process.exitCode = 1;
    } catch (error) {
      console.error(name, error.name);
      process.exitCode = 1;
    }
  }
}
await Promise.all([worker(), worker()]);
