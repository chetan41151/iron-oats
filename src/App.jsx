import React, { useState, useEffect, useMemo } from "react";
import { BarChart, Bar as ChartBar, XAxis, YAxis, Tooltip, ReferenceLine, ResponsiveContainer, Cell } from "recharts";

// ---------- constants ----------
const INK = "#15181A";
const BG = "#F1F2EF";
const CARD = "#FFFFFF";
const MUTED = "#6B7280";
const ACCENT = "#2843E5";
const LIME = "#9BD612";
const RED = "#D64545";
const BORDER = "#E2E4DE";

const STORAGE_KEY = "cutlog:v1";

const DEFAULT_SETTINGS = {
  calTarget: 2600,
  proteinTarget: 155,
  name: "Cut Phase 1",
};

const seedFoods = [
  { id: "f1", name: "Skyr (plain)", mode: "per100", kcal: 63, protein: 11 },
  { id: "f2", name: "Buttermilk (Buttermilch)", mode: "per100", kcal: 35, protein: 3.5 },
  { id: "f3", name: "Whey protein (1 scoop, 30 g)", mode: "piece", kcal: 120, protein: 24, pieceName: "scoop" },
  { id: "f4", name: "Chicken breast, cooked", mode: "per100", kcal: 165, protein: 31 },
  { id: "f5", name: "Roti / chapati (medium)", mode: "piece", kcal: 120, protein: 3, pieceName: "piece" },
  { id: "f6", name: "Basmati rice, cooked", mode: "per100", kcal: 130, protein: 2.7 },
  { id: "f7", name: "Dal, cooked", mode: "per100", kcal: 105, protein: 6 },
  { id: "f8", name: "Paneer", mode: "per100", kcal: 296, protein: 18 },
  { id: "f9", name: "Egg (whole)", mode: "piece", kcal: 78, protein: 6.5, pieceName: "egg" },
  { id: "f10", name: "Magerquark (low-fat quark)", mode: "per100", kcal: 67, protein: 12 },
  { id: "f11", name: "Beer 0.5 L", mode: "piece", kcal: 215, protein: 1.5, pieceName: "glass" },
  { id: "f12", name: "Oats (dry)", mode: "per100", kcal: 379, protein: 13 },
  { id: "f13", name: "Banana", mode: "piece", kcal: 105, protein: 1.3, pieceName: "piece" },
  { id: "f14", name: "Vollkornbrot (1 slice)", mode: "piece", kcal: 90, protein: 3.5, pieceName: "slice" },
  { id: "f15", name: "Dahi / curd (full fat)", mode: "per100", kcal: 62, protein: 3.5 },
  { id: "f16", name: "Ghee (1 tsp)", mode: "piece", kcal: 45, protein: 0, pieceName: "tsp" },
  { id: "f17", name: "Peanut butter (1 tbsp)", mode: "piece", kcal: 95, protein: 4, pieceName: "tbsp" },
  { id: "f18", name: "Soy chunks (dry)", mode: "per100", kcal: 345, protein: 52 },
  { id: "f19", name: "Vemondo Bio Haferdrink ohne Zucker", mode: "per100", kcal: 45, protein: 0.5 },
  { id: "f20", name: "Vemondo High Protein Sojadrink", mode: "per100", kcal: 50, protein: 5 },
  { id: "f21", name: "Freshona Gemüsepfanne Italienische Art", mode: "per100", kcal: 50, protein: 1.6 },
  { id: "f22", name: "Freshona Beerenmischung (frozen berries)", mode: "per100", kcal: 42, protein: 1 },
  { id: "f23", name: "dmBio Omega-3 Mix (1 tbsp ≈ 10 g)", mode: "piece", kcal: 58, protein: 2, pieceName: "tbsp" },
  { id: "f24", name: "Almond", mode: "piece", kcal: 7, protein: 0.3, pieceName: "piece" },
  { id: "f25", name: "Raisin", mode: "piece", kcal: 2, protein: 0, pieceName: "piece" },
  { id: "f26", name: "Honeymelon", mode: "per100", kcal: 36, protein: 0.5 },
  { id: "f27", name: "Basmati rice, dry (uncooked)", mode: "per100", kcal: 350, protein: 7.5 },
  { id: "f28", name: "Protein bread (Eiweißbrot, 1 slice)", mode: "piece", kcal: 105, protein: 7, pieceName: "slice" },
  { id: "f29", name: "Chai tea with oat milk (1 mug ≈ 200 ml)", mode: "piece", kcal: 95, protein: 1, pieceName: "mug" },
];

const GYM_PRESETS = [
  "Shoulder + Tricep",
  "Back + Bicep",
  "Chest + Forearms + Abs",
  "Legs",
];

const RUN_TYPES = ["Long run", "Short run", "Speed session"];

const todayStr = () => {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
};

const shiftDate = (dateStr, delta) => {
  const d = new Date(dateStr + "T12:00:00");
  d.setDate(d.getDate() + delta);
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
};

const niceDate = (dateStr) => {
  const d = new Date(dateStr + "T12:00:00");
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
};

const uid = () => Math.random().toString(36).slice(2, 10);

const paceStr = (minPerKm) => {
  if (!isFinite(minPerKm) || minPerKm <= 0) return "–";
  const m = Math.floor(minPerKm);
  const s = Math.round((minPerKm - m) * 60);
  return `${m}:${String(s === 60 ? 0 : s).padStart(2, "0")} /km`;
};

// ---------- shared UI ----------
const label = {
  fontSize: 11,
  letterSpacing: "0.12em",
  textTransform: "uppercase",
  fontWeight: 700,
  color: MUTED,
};

const card = {
  background: CARD,
  border: `1px solid ${BORDER}`,
  borderRadius: 14,
  padding: 16,
};

const inputStyle = {
  width: "100%",
  padding: "10px 12px",
  borderRadius: 10,
  border: `1px solid ${BORDER}`,
  fontSize: 15,
  background: "#FBFBF9",
  color: INK,
  outline: "none",
  boxSizing: "border-box",
};

const btn = (variant = "primary") => ({
  padding: "10px 14px",
  borderRadius: 10,
  border: variant === "ghost" ? `1px solid ${BORDER}` : "none",
  background: variant === "primary" ? ACCENT : variant === "danger" ? RED : "transparent",
  color: variant === "ghost" ? INK : "#fff",
  fontWeight: 700,
  fontSize: 14,
  cursor: "pointer",
});

const chip = (active) => ({
  padding: "8px 12px",
  borderRadius: 999,
  border: `1px solid ${active ? INK : BORDER}`,
  background: active ? INK : "#FBFBF9",
  color: active ? "#fff" : INK,
  fontWeight: 600,
  fontSize: 13,
  cursor: "pointer",
});

function Bar({ value, max, color, height = 12 }) {
  const pct = Math.min(100, (value / max) * 100);
  const over = value > max;
  return (
    <div style={{ background: "#E7E9E3", borderRadius: 999, height, overflow: "hidden" }}>
      <div
        style={{
          width: `${pct}%`,
          height: "100%",
          background: over ? RED : color,
          borderRadius: 999,
          transition: "width 0.4s ease",
        }}
      />
    </div>
  );
}

// ---------- main app ----------
export default function CutTracker() {
  const [loaded, setLoaded] = useState(false);
  const [foods, setFoods] = useState(seedFoods);
  const [days, setDays] = useState({});
  const [exercise, setExercise] = useState({});
  const [weights, setWeights] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [tab, setTab] = useState("today");
  const [date, setDate] = useState(todayStr());
  const [saveState, setSaveState] = useState("");

  // load
  useEffect(() => {
    (async () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const data = JSON.parse(raw);
          if (data.foods) {
            const have = new Set(data.foods.map((f) => f.id));
            setFoods([...data.foods, ...seedFoods.filter((f) => !have.has(f.id))]);
          }
          if (data.days) setDays(data.days);
          if (data.exercise) setExercise(data.exercise);
          if (data.weights) setWeights(data.weights);
          if (data.settings) setSettings({ ...DEFAULT_SETTINGS, ...data.settings });
        }
      } catch (e) {
        // first run: nothing stored yet
      }
      setLoaded(true);
    })();
  }, []);

  // save (debounced)
  useEffect(() => {
    if (!loaded) return;
    const t = setTimeout(async () => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ foods, days, exercise, weights, settings })
        );
        setSaveState("Saved");
        setTimeout(() => setSaveState(""), 1500);
      } catch (e) {
        setSaveState("Save failed");
      }
    }, 400);
    return () => clearTimeout(t);
  }, [foods, days, exercise, weights, settings, loaded]);

  const entries = days[date] || [];
  const workouts = exercise[date] || [];
  const totals = useMemo(
    () =>
      entries.reduce(
        (a, e) => ({ kcal: a.kcal + e.kcal, protein: a.protein + e.protein }),
        { kcal: 0, protein: 0 }
      ),
    [entries]
  );
  const burned = workouts.reduce((a, w) => a + (w.kcal || 0), 0);

  const addEntry = (entry) => setDays((d) => ({ ...d, [date]: [...(d[date] || []), entry] }));
  const removeEntry = (id) =>
    setDays((d) => ({ ...d, [date]: (d[date] || []).filter((e) => e.id !== id) }));
  const addWorkout = (w) => setExercise((x) => ({ ...x, [date]: [...(x[date] || []), w] }));
  const removeWorkout = (id) =>
    setExercise((x) => ({ ...x, [date]: (x[date] || []).filter((e) => e.id !== id) }));

  const latestWeight = weights.length
    ? [...weights].sort((a, b) => a.date.localeCompare(b.date)).slice(-1)[0].kg
    : 82;

  if (!loaded)
    return (
      <div style={{ minHeight: "100vh", background: BG, display: "flex", alignItems: "center", justifyContent: "center", color: MUTED, fontFamily: "system-ui" }}>
        Loading your log…
      </div>
    );

  const remaining = settings.calTarget - totals.kcal;

  return (
    <div style={{ minHeight: "100vh", background: BG, color: INK, fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif" }}>
      <div style={{ maxWidth: 760, margin: "0 auto", padding: "18px 12px 60px" }}>
        {/* header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 12 }}>
          <div>
            <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: "-0.02em" }}>CUT LOG</div>
            <div style={{ ...label, marginTop: 2 }}>
              {settings.name} · {settings.calTarget} kcal / {settings.proteinTarget} g protein
            </div>
          </div>
          <div style={{ fontSize: 12, color: MUTED, minWidth: 60, textAlign: "right" }}>{saveState}</div>
        </div>

        {/* date strip */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
          <button style={btn("ghost")} onClick={() => setDate(shiftDate(date, -1))}>←</button>
          <div style={{ flex: 1, textAlign: "center", fontWeight: 700, fontSize: 15 }}>
            {date === todayStr() ? "Today · " : ""}{niceDate(date)}
          </div>
          <button style={btn("ghost")} onClick={() => setDate(shiftDate(date, 1))}>→</button>
          {date !== todayStr() && (
            <button style={btn("ghost")} onClick={() => setDate(todayStr())}>Today</button>
          )}
        </div>

        {/* hero gauge */}
        <div style={{ ...card, marginBottom: 12, background: INK, color: "#fff", border: "none" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 10, flexWrap: "wrap", gap: 8 }}>
            <div>
              <div style={{ ...label, color: "#9CA3AF" }}>Calories remaining</div>
              <div style={{ fontSize: 42, fontWeight: 800, lineHeight: 1.05, color: remaining < 0 ? "#FF8A8A" : "#fff", fontVariantNumeric: "tabular-nums" }}>
                {remaining}
              </div>
            </div>
            <div style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
              <div style={{ fontSize: 13, color: "#9CA3AF" }}>
                eaten <b style={{ color: "#fff" }}>{Math.round(totals.kcal)}</b> / {settings.calTarget} kcal
              </div>
              <div style={{ fontSize: 13, color: "#9CA3AF", marginTop: 3 }}>
                protein <b style={{ color: totals.protein >= settings.proteinTarget ? LIME : "#fff" }}>{Math.round(totals.protein)}</b> / {settings.proteinTarget} g
              </div>
              {burned > 0 && (
                <div style={{ fontSize: 13, color: LIME, marginTop: 3 }}>
                  🔥 trained: ~{burned} kcal burned
                </div>
              )}
            </div>
          </div>
          <Bar value={totals.kcal} max={settings.calTarget} color={ACCENT} />
          <div style={{ height: 8 }} />
          <Bar value={totals.protein} max={settings.proteinTarget} color={LIME} height={8} />
        </div>

        {/* tabs */}
        <div style={{ display: "flex", gap: 5, marginBottom: 14 }}>
          {[
            ["today", "Food"],
            ["exercise", "Train"],
            ["stats", "Stats"],
            ["foods", "Library"],
            ["weight", "Weight"],
            ["plan", "Plan"],
          ].map(([key, name]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              style={{
                ...btn(tab === key ? "primary" : "ghost"),
                background: tab === key ? INK : "transparent",
                flex: 1,
                padding: "9px 4px",
                fontSize: 13,
              }}
            >
              {name}
            </button>
          ))}
        </div>

        {tab === "today" && (
          <TodayTab foods={foods} entries={entries} addEntry={addEntry} removeEntry={removeEntry} />
        )}
        {tab === "exercise" && (
          <ExerciseTab workouts={workouts} addWorkout={addWorkout} removeWorkout={removeWorkout} weightKg={latestWeight} />
        )}
        {tab === "stats" && (
          <StatsTab days={days} exercise={exercise} settings={settings} />
        )}
        {tab === "foods" && <FoodsTab foods={foods} setFoods={setFoods} />}
        {tab === "weight" && <WeightTab weights={weights} setWeights={setWeights} />}
        {tab === "plan" && (
          <PlanTab
            settings={settings}
            setSettings={setSettings}
            fullState={{ foods, days, exercise, weights, settings }}
            restoreState={(data) => {
              if (data.foods) setFoods(data.foods);
              if (data.days) setDays(data.days);
              if (data.exercise) setExercise(data.exercise);
              if (data.weights) setWeights(data.weights);
              if (data.settings) setSettings({ ...DEFAULT_SETTINGS, ...data.settings });
            }}
          />
        )}
      </div>
    </div>
  );
}

// ---------- Stats ----------
function StatsTab({ days, exercise, settings }) {
  const data = useMemo(() => {
    const arr = [];
    for (let i = 13; i >= 0; i--) {
      const d = shiftDate(todayStr(), -i);
      const meals = days[d] || [];
      const train = exercise[d] || [];
      arr.push({
        date: d,
        day: niceDate(d).split(" ")[0] + " " + d.slice(8),
        kcal: Math.round(meals.reduce((a, e) => a + e.kcal, 0)),
        protein: Math.round(meals.reduce((a, e) => a + e.protein, 0)),
        burn: Math.round(train.reduce((a, w) => a + (w.kcal || 0), 0)),
        km: train.filter((w) => w.kind === "run").reduce((a, w) => a + (w.km || 0), 0),
        sessions: train.length,
      });
    }
    return arr;
  }, [days, exercise]);

  const logged = data.filter((x) => x.kcal > 0);
  const avgKcal = logged.length ? Math.round(logged.reduce((a, x) => a + x.kcal, 0) / logged.length) : 0;
  const avgProtein = logged.length ? Math.round(logged.reduce((a, x) => a + x.protein, 0) / logged.length) : 0;
  const proteinHits = logged.filter((x) => x.protein >= settings.proteinTarget).length;
  const last7 = data.slice(-7);
  const km7 = Math.round(last7.reduce((a, x) => a + x.km, 0) * 10) / 10;
  const sessions7 = last7.reduce((a, x) => a + x.sessions, 0);
  const weeklyDeficit = avgKcal ? (settings.calTarget - avgKcal) : 0;

  const statBox = (title, value, sub) => (
    <div style={{ flex: "1 1 140px", background: "#FBFBF9", border: `1px solid ${BORDER}`, borderRadius: 12, padding: 12 }}>
      <div style={label}>{title}</div>
      <div style={{ fontSize: 26, fontWeight: 800, fontVariantNumeric: "tabular-nums", marginTop: 2 }}>{value}</div>
      {sub && <div style={{ fontSize: 12, color: MUTED, marginTop: 2 }}>{sub}</div>}
    </div>
  );

  const tooltipStyle = { background: INK, border: "none", borderRadius: 10, color: "#fff", fontSize: 13 };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        {statBox("Avg intake", `${avgKcal || "–"}`, logged.length ? `kcal on ${logged.length} logged days` : "log food to see stats")}
        {statBox("Avg protein", `${avgProtein || "–"} g`, `target hit ${proteinHits}/${logged.length || 0} days`)}
        {statBox("Last 7 days", `${km7} km`, `${sessions7} training sessions`)}
      </div>

      <div style={card}>
        <div style={{ ...label, marginBottom: 4 }}>Calories · last 14 days</div>
        <div style={{ fontSize: 12, color: MUTED, marginBottom: 10 }}>
          Blue = under target ({settings.calTarget}), red = over. Grey days weren't logged.
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
            <XAxis dataKey="day" tick={{ fontSize: 10, fill: MUTED }} interval={1} />
            <YAxis tick={{ fontSize: 10, fill: MUTED }} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(0,0,0,0.05)" }} />
            <ReferenceLine y={settings.calTarget} stroke={INK} strokeDasharray="4 4" />
            <ChartBar dataKey="kcal" radius={[4, 4, 0, 0]}>
              {data.map((d) => (
                <Cell key={d.date} fill={d.kcal === 0 ? "#E7E9E3" : d.kcal > settings.calTarget ? RED : ACCENT} />
              ))}
            </ChartBar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div style={card}>
        <div style={{ ...label, marginBottom: 4 }}>Protein · last 14 days</div>
        <div style={{ fontSize: 12, color: MUTED, marginBottom: 10 }}>
          Green = target reached ({settings.proteinTarget} g). This chart matters more than the calorie one.
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
            <XAxis dataKey="day" tick={{ fontSize: 10, fill: MUTED }} interval={1} />
            <YAxis tick={{ fontSize: 10, fill: MUTED }} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(0,0,0,0.05)" }} />
            <ReferenceLine y={settings.proteinTarget} stroke={INK} strokeDasharray="4 4" />
            <ChartBar dataKey="protein" radius={[4, 4, 0, 0]}>
              {data.map((d) => (
                <Cell key={d.date} fill={d.protein === 0 ? "#E7E9E3" : d.protein >= settings.proteinTarget ? "#4CAF50" : "#F0A93B"} />
              ))}
            </ChartBar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div style={card}>
        <div style={{ ...label, marginBottom: 4 }}>Training burn · last 14 days</div>
        <div style={{ fontSize: 12, color: MUTED, marginBottom: 10 }}>
          Estimated kcal from gym, runs and steps — for context, not for eating back.
        </div>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
            <XAxis dataKey="day" tick={{ fontSize: 10, fill: MUTED }} interval={1} />
            <YAxis tick={{ fontSize: 10, fill: MUTED }} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(0,0,0,0.05)" }} />
            <ChartBar dataKey="burn" fill={LIME} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {avgKcal > 0 && (
        <div style={{ ...card, background: "#EEF1FF", border: "1px solid #C9D2F5" }}>
          <div style={{ fontSize: 13, lineHeight: 1.7 }}>
            <b>Read of your data:</b> average intake {avgKcal} kcal vs target {settings.calTarget} kcal
            ({weeklyDeficit > 0 ? `${weeklyDeficit} under` : `${Math.abs(weeklyDeficit)} over`} per logged day).
            Protein target hit on {proteinHits} of {logged.length} days.
            {avgProtein < settings.proteinTarget - 15 ? " Priority: close the protein gap before touching calories." : ""}
          </div>
        </div>
      )}
    </div>
  );
}

// ---------- Exercise ----------
function ExerciseTab({ workouts, addWorkout, removeWorkout, weightKg }) {
  const [kind, setKind] = useState("gym"); // gym | run | walk
  const [gymName, setGymName] = useState(GYM_PRESETS[0]);
  const [customGym, setCustomGym] = useState("");
  const [gymMin, setGymMin] = useState("");
  const [gymNotes, setGymNotes] = useState("");
  const [runType, setRunType] = useState(RUN_TYPES[0]);
  const [km, setKm] = useState("");
  const [runMin, setRunMin] = useState("");
  const [steps, setSteps] = useState("");

  const pace = parseFloat(runMin) > 0 && parseFloat(km) > 0 ? parseFloat(runMin) / parseFloat(km) : null;

  const addGym = () => {
    const min = parseFloat(gymMin);
    if (!min || min <= 0) return;
    const name = gymName === "Other" ? (customGym || "Gym session") : gymName;
    // ~5.5 kcal/min moderate-to-hard lifting at ~80 kg, scaled to bodyweight
    const kcal = Math.round(min * 5.5 * (weightKg / 82));
    addWorkout({ id: uid(), kind: "gym", name, detail: `${min} min${gymNotes ? " · " + gymNotes : ""}`, kcal });
    setGymMin(""); setGymNotes(""); setCustomGym("");
  };

  const addRun = () => {
    const d = parseFloat(km);
    if (!d || d <= 0) return;
    const min = parseFloat(runMin) || 0;
    // net running cost ≈ 1.0 kcal per kg per km
    const kcal = Math.round(weightKg * d);
    addWorkout({
      id: uid(),
      kind: "run",
      name: runType,
      detail: `${d} km${min ? ` · ${min} min · ${paceStr(min / d)}` : ""}`,
      kcal,
      km: d,
      min,
    });
    setKm(""); setRunMin("");
  };

  const addWalk = () => {
    const s = parseInt(steps);
    if (!s || s <= 0) return;
    // ~0.04 kcal per step at ~80 kg
    const kcal = Math.round(s * 0.04 * (weightKg / 82));
    addWorkout({ id: uid(), kind: "walk", name: "Steps", detail: `${s.toLocaleString()} steps`, kcal });
    setSteps("");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={card}>
        <div style={{ ...label, marginBottom: 10 }}>Log training</div>
        <div style={{ display: "flex", gap: 6, marginBottom: 12, flexWrap: "wrap" }}>
          <button style={chip(kind === "gym")} onClick={() => setKind("gym")}>🏋️ Gym</button>
          <button style={chip(kind === "run")} onClick={() => setKind("run")}>🏃 Run</button>
          <button style={chip(kind === "walk")} onClick={() => setKind("walk")}>🚶 Steps</button>
        </div>

        {kind === "gym" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {[...GYM_PRESETS, "Other"].map((p) => (
                <button key={p} style={chip(gymName === p)} onClick={() => setGymName(p)}>{p}</button>
              ))}
            </div>
            {gymName === "Other" && (
              <input style={inputStyle} placeholder="Session name" value={customGym} onChange={(e) => setCustomGym(e.target.value)} />
            )}
            <div style={{ display: "flex", gap: 8 }}>
              <input style={{ ...inputStyle, flex: 1 }} type="number" placeholder="duration (min)" value={gymMin} onChange={(e) => setGymMin(e.target.value)} />
              <button style={btn()} onClick={addGym}>Add</button>
            </div>
            <input style={inputStyle} placeholder="Notes — PRs, top sets (e.g. bench 80×5)…" value={gymNotes} onChange={(e) => setGymNotes(e.target.value)} />
          </div>
        )}

        {kind === "run" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {RUN_TYPES.map((t) => (
                <button key={t} style={chip(runType === t)} onClick={() => setRunType(t)}>{t}</button>
              ))}
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <input style={{ ...inputStyle, flex: "1 1 100px" }} type="number" step="0.1" placeholder="distance (km)" value={km} onChange={(e) => setKm(e.target.value)} />
              <input style={{ ...inputStyle, flex: "1 1 100px" }} type="number" placeholder="time (min)" value={runMin} onChange={(e) => setRunMin(e.target.value)} />
              <button style={btn()} onClick={addRun}>Add</button>
            </div>
            <div style={{ fontSize: 13, color: MUTED }}>
              {pace ? `Pace: ${paceStr(pace)} · ` : ""}Estimated burn: ~{km ? Math.round(weightKg * parseFloat(km)) : 0} kcal ({weightKg} kg × km)
            </div>
          </div>
        )}

        {kind === "walk" && (
          <div style={{ display: "flex", gap: 8 }}>
            <input style={{ ...inputStyle, flex: 1 }} type="number" placeholder="steps today (e.g. 6500)" value={steps} onChange={(e) => setSteps(e.target.value)} />
            <button style={btn()} onClick={addWalk}>Add</button>
          </div>
        )}
      </div>

      <div style={card}>
        <div style={{ ...label, marginBottom: 10 }}>Trained on this day</div>
        {workouts.length === 0 ? (
          <div style={{ color: MUTED, fontSize: 14 }}>No training logged for this day.</div>
        ) : (
          workouts.map((w) => (
            <div key={w.id} style={{ display: "flex", alignItems: "center", padding: "10px 0", borderBottom: `1px solid ${BORDER}` }}>
              <div style={{ fontSize: 20, marginRight: 10 }}>{w.kind === "run" ? "🏃" : w.kind === "walk" ? "🚶" : "🏋️"}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 15 }}>{w.name}</div>
                <div style={{ fontSize: 12, color: MUTED }}>{w.detail}</div>
              </div>
              <div style={{ fontWeight: 700, marginRight: 12, fontVariantNumeric: "tabular-nums" }}>~{w.kcal} kcal</div>
              <button onClick={() => removeWorkout(w.id)} style={{ ...btn("ghost"), padding: "6px 10px", color: RED }}>✕</button>
            </div>
          ))
        )}
      </div>

      <div style={{ ...card, background: "#FDF6E3", border: "1px solid #F0E2B6" }}>
        <div style={{ fontSize: 13, lineHeight: 1.7 }}>
          <b>Important:</b> don't "eat back" these calories. Your {""}
          daily target already includes your training — that's how your maintenance was estimated.
          The burn numbers are here so you can see your work and spot patterns (e.g. weight dropping
          faster in high-mileage weeks), not to unlock extra food. Only exception: a very long run
          (15 km+) can justify eating a bit more that day.
        </div>
      </div>
    </div>
  );
}

// ---------- Today (food) ----------
function TodayTab({ foods, entries, addEntry, removeEntry }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const [qty, setQty] = useState("");
  const [quick, setQuick] = useState({ name: "", kcal: "", protein: "" });

  const results = query.trim()
    ? foods.filter((f) => f.name.toLowerCase().includes(query.toLowerCase())).slice(0, 6)
    : [];

  const commit = () => {
    if (!selected || !qty) return;
    const q = parseFloat(qty);
    if (!q || q <= 0) return;
    const factor = selected.mode === "per100" ? q / 100 : q;
    addEntry({
      id: uid(),
      name: selected.name,
      detail: selected.mode === "per100" ? `${q} g` : `${q} × ${selected.pieceName || "piece"}`,
      kcal: Math.round(selected.kcal * factor),
      protein: Math.round(selected.protein * factor * 10) / 10,
    });
    setSelected(null);
    setQty("");
    setQuery("");
  };

  const commitQuick = () => {
    if (!quick.kcal) return;
    addEntry({
      id: uid(),
      name: quick.name || "Quick entry",
      detail: "manual",
      kcal: Math.round(parseFloat(quick.kcal) || 0),
      protein: Math.round((parseFloat(quick.protein) || 0) * 10) / 10,
    });
    setQuick({ name: "", kcal: "", protein: "" });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={card}>
        <div style={{ ...label, marginBottom: 10 }}>Add food</div>
        {!selected ? (
          <>
            <input
              style={inputStyle}
              placeholder="Search your foods… (e.g. skyr, roti, chicken)"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {results.length > 0 && (
              <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 6 }}>
                {results.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => { setSelected(f); setQty(f.mode === "piece" ? "1" : "100"); }}
                    style={{
                      textAlign: "left", padding: "10px 12px", borderRadius: 10,
                      border: `1px solid ${BORDER}`, background: "#FBFBF9", cursor: "pointer", fontSize: 14,
                    }}
                  >
                    <b>{f.name}</b>
                    <span style={{ color: MUTED }}>
                      {" "}· {f.kcal} kcal / {f.protein} g P {f.mode === "per100" ? "per 100 g" : `per ${f.pieceName || "piece"}`}
                    </span>
                  </button>
                ))}
              </div>
            )}
            {query && results.length === 0 && (
              <div style={{ marginTop: 8, fontSize: 13, color: MUTED }}>
                Nothing found — add it once in the Library tab and it stays saved.
              </div>
            )}
          </>
        ) : (
          <div>
            <div style={{ fontWeight: 700, marginBottom: 8 }}>{selected.name}</div>
            <div style={{ display: "flex", gap: 8 }}>
              <input
                style={{ ...inputStyle, flex: 1 }}
                type="number"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                placeholder={selected.mode === "per100" ? "grams" : selected.pieceName || "pieces"}
              />
              <button style={btn()} onClick={commit}>Add</button>
              <button style={btn("ghost")} onClick={() => setSelected(null)}>Cancel</button>
            </div>
            <div style={{ fontSize: 12, color: MUTED, marginTop: 6 }}>
              {selected.mode === "per100" ? "Amount in grams" : `Number of ${selected.pieceName || "pieces"}`}
            </div>
          </div>
        )}
      </div>

      <div style={card}>
        <div style={{ ...label, marginBottom: 10 }}>Quick add (calories only)</div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input style={{ ...inputStyle, flex: "2 1 140px" }} placeholder="Name (optional)" value={quick.name} onChange={(e) => setQuick({ ...quick, name: e.target.value })} />
          <input style={{ ...inputStyle, flex: "1 1 90px" }} type="number" placeholder="kcal" value={quick.kcal} onChange={(e) => setQuick({ ...quick, kcal: e.target.value })} />
          <input style={{ ...inputStyle, flex: "1 1 90px" }} type="number" placeholder="protein g" value={quick.protein} onChange={(e) => setQuick({ ...quick, protein: e.target.value })} />
          <button style={btn()} onClick={commitQuick}>Add</button>
        </div>
      </div>

      <div style={card}>
        <div style={{ ...label, marginBottom: 10 }}>Logged on this day</div>
        {entries.length === 0 ? (
          <div style={{ color: MUTED, fontSize: 14 }}>Nothing logged yet for this day.</div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column" }}>
            {entries.map((e) => (
              <div key={e.id} style={{ display: "flex", alignItems: "center", padding: "10px 0", borderBottom: `1px solid ${BORDER}` }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 15 }}>{e.name}</div>
                  <div style={{ fontSize: 12, color: MUTED }}>{e.detail}</div>
                </div>
                <div style={{ textAlign: "right", fontVariantNumeric: "tabular-nums", marginRight: 12 }}>
                  <div style={{ fontWeight: 700 }}>{e.kcal} kcal</div>
                  <div style={{ fontSize: 12, color: MUTED }}>{e.protein} g P</div>
                </div>
                <button onClick={() => removeEntry(e.id)} style={{ ...btn("ghost"), padding: "6px 10px", color: RED }}>✕</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ---------- Foods library ----------
function FoodsTab({ foods, setFoods }) {
  const emptyForm = { name: "", mode: "per100", kcal: "", protein: "", pieceName: "piece" };
  const [form, setForm] = useState(emptyForm);
  const [filter, setFilter] = useState("");

  const save = () => {
    if (!form.name || !form.kcal) return;
    setFoods((fs) => [
      { id: uid(), name: form.name, mode: form.mode, kcal: parseFloat(form.kcal) || 0, protein: parseFloat(form.protein) || 0, pieceName: form.mode === "piece" ? form.pieceName || "piece" : undefined },
      ...fs,
    ]);
    setForm(emptyForm);
  };

  const shown = foods.filter((f) => f.name.toLowerCase().includes(filter.toLowerCase()));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={card}>
        <div style={{ ...label, marginBottom: 10 }}>Add a food to your library</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <input style={inputStyle} placeholder="Name (e.g. Aloo sabzi, less oil)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <div style={{ display: "flex", gap: 8 }}>
            <button style={{ ...btn(form.mode === "per100" ? "primary" : "ghost"), flex: 1, background: form.mode === "per100" ? INK : "transparent" }} onClick={() => setForm({ ...form, mode: "per100" })}>Per 100 g</button>
            <button style={{ ...btn(form.mode === "piece" ? "primary" : "ghost"), flex: 1, background: form.mode === "piece" ? INK : "transparent" }} onClick={() => setForm({ ...form, mode: "piece" })}>Per piece / serving</button>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <input style={{ ...inputStyle, flex: 1 }} type="number" placeholder={form.mode === "per100" ? "kcal per 100 g" : "kcal per piece"} value={form.kcal} onChange={(e) => setForm({ ...form, kcal: e.target.value })} />
            <input style={{ ...inputStyle, flex: 1 }} type="number" placeholder={form.mode === "per100" ? "protein g per 100 g" : "protein g per piece"} value={form.protein} onChange={(e) => setForm({ ...form, protein: e.target.value })} />
            {form.mode === "piece" && (
              <input style={{ ...inputStyle, flex: 1 }} placeholder="unit name (piece, scoop…)" value={form.pieceName} onChange={(e) => setForm({ ...form, pieceName: e.target.value })} />
            )}
          </div>
          <button style={btn()} onClick={save}>Save food</button>
          <div style={{ fontSize: 12, color: MUTED }}>
            Tip: in Germany, nutrition per 100 g is printed on every package (Nährwerte) — copy kcal (Brennwert) and Eiweiß straight from the label.
          </div>
        </div>
      </div>

      <div style={card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <div style={label}>Your foods ({foods.length})</div>
        </div>
        <input style={{ ...inputStyle, marginBottom: 10 }} placeholder="Filter…" value={filter} onChange={(e) => setFilter(e.target.value)} />
        {shown.map((f) => (
          <div key={f.id} style={{ display: "flex", alignItems: "center", padding: "9px 0", borderBottom: `1px solid ${BORDER}` }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{f.name}</div>
              <div style={{ fontSize: 12, color: MUTED }}>
                {f.kcal} kcal · {f.protein} g P {f.mode === "per100" ? "/ 100 g" : `/ ${f.pieceName || "piece"}`}
              </div>
            </div>
            <button onClick={() => setFoods((fs) => fs.filter((x) => x.id !== f.id))} style={{ ...btn("ghost"), padding: "6px 10px", color: RED }}>✕</button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------- Weight ----------
function WeightTab({ weights, setWeights }) {
  const [kg, setKg] = useState("");
  const sorted = [...weights].sort((a, b) => a.date.localeCompare(b.date));

  const add = () => {
    const v = parseFloat(kg);
    if (!v || v < 30 || v > 250) return;
    const d = todayStr();
    setWeights((w) => [...w.filter((x) => x.date !== d), { date: d, kg: v }]);
    setKg("");
  };

  // entry-based trend: works with 1–2 weigh-ins per week
  const avg = (arr) => (arr.length ? arr.reduce((a, x) => a + x.kg, 0) / arr.length : null);
  const recent = avg(sorted.slice(-3));
  const before = sorted.length >= 6 ? avg(sorted.slice(-6, -3)) : null;

  const chart = () => {
    if (sorted.length < 2) return null;
    const data = sorted.slice(-30);
    const w = 640, h = 180, pad = 28;
    const min = Math.min(...data.map((d) => d.kg)) - 0.5;
    const max = Math.max(...data.map((d) => d.kg)) + 0.5;
    const x = (i) => pad + (i / (data.length - 1)) * (w - pad * 2);
    const y = (v) => h - pad - ((v - min) / (max - min)) * (h - pad * 2);
    const pts = data.map((d, i) => `${x(i)},${y(d.kg)}`).join(" ");
    return (
      <svg viewBox={`0 0 ${w} ${h}`} style={{ width: "100%", height: "auto" }}>
        <line x1={pad} y1={h - pad} x2={w - pad} y2={h - pad} stroke={BORDER} />
        <polyline points={pts} fill="none" stroke={ACCENT} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        {data.map((d, i) => (
          <circle key={d.date} cx={x(i)} cy={y(d.kg)} r="3.5" fill={INK} />
        ))}
        <text x={pad} y={y(max) + 4} fontSize="11" fill={MUTED}>{max.toFixed(1)}</text>
        <text x={pad} y={y(min) + 4} fontSize="11" fill={MUTED}>{min.toFixed(1)}</text>
      </svg>
    );
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={card}>
        <div style={{ ...label, marginBottom: 10 }}>Log weight</div>
        <div style={{ display: "flex", gap: 8 }}>
          <input style={{ ...inputStyle, flex: 1 }} type="number" step="0.1" placeholder="kg" value={kg} onChange={(e) => setKg(e.target.value)} />
          <button style={btn()} onClick={add}>Log</button>
        </div>
        <div style={{ fontSize: 13, color: MUTED, marginTop: 8 }}>
          Once or twice a week is perfect. Keep conditions identical: morning, after the toilet,
          before food or water, ideally the same weekday (e.g. every Wednesday and Saturday).
          Avoid weighing the morning after beer night — alcohol and salty food hold water.
        </div>
      </div>

      {recent && (
        <div style={card}>
          <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
            <div>
              <div style={label}>Avg of last 3 weigh-ins</div>
              <div style={{ fontSize: 30, fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>{recent.toFixed(1)} kg</div>
            </div>
            {before && (
              <div>
                <div style={label}>vs previous 3</div>
                <div style={{ fontSize: 30, fontWeight: 800, color: recent - before < 0 ? "#2E7D32" : RED, fontVariantNumeric: "tabular-nums" }}>
                  {(recent - before >= 0 ? "+" : "") + (recent - before).toFixed(2)} kg
                </div>
              </div>
            )}
          </div>
          <div style={{ fontSize: 13, color: MUTED, marginTop: 8 }}>
            With twice-weekly weigh-ins, "last 3 vs previous 3" compares roughly 10 days against the
            10 days before. Aim for a downward drift of ~0.25–0.5 kg per week.
          </div>
        </div>
      )}

      {sorted.length >= 2 && (
        <div style={card}>
          <div style={{ ...label, marginBottom: 8 }}>Trend</div>
          {chart()}
        </div>
      )}

      {sorted.length > 0 && (
        <div style={card}>
          <div style={{ ...label, marginBottom: 8 }}>History</div>
          {[...sorted].reverse().slice(0, 20).map((wt) => (
            <div key={wt.date} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: `1px solid ${BORDER}`, fontVariantNumeric: "tabular-nums" }}>
              <span style={{ color: MUTED }}>{niceDate(wt.date)}</span>
              <span style={{ fontWeight: 700 }}>{wt.kg.toFixed(1)} kg</span>
              <button onClick={() => setWeights((w) => w.filter((x) => x.date !== wt.date))} style={{ ...btn("ghost"), padding: "2px 8px", color: RED }}>✕</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------- Plan ----------
function PlanTab({ settings, setSettings, fullState, restoreState }) {
  const [cal, setCal] = useState(String(settings.calTarget));
  const [pro, setPro] = useState(String(settings.proteinTarget));
  const [name, setName] = useState(settings.name);

  const apply = () => {
    setSettings({
      calTarget: parseInt(cal) || settings.calTarget,
      proteinTarget: parseInt(pro) || settings.proteinTarget,
      name: name || settings.name,
    });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={card}>
        <div style={{ ...label, marginBottom: 10 }}>Your numbers (6 ft · 82 kg · 25 y)</div>
        <div style={{ fontSize: 14, lineHeight: 1.7 }}>
          Estimated maintenance (TDEE) with 4 lifting days, 2 running days and 5–7k steps: <b>≈ 2,800–2,900 kcal/day</b>.
          <br />Protein target on a cut: <b>~1.8–2 g per kg → 150–165 g/day</b>. Your 2 scoops give roughly 48 g, so food needs to cover ~110 g.
        </div>
      </div>

      <div style={card}>
        <div style={{ ...label, marginBottom: 10 }}>Suggested phases</div>
        {[
          ["Phase 1 · Weeks 1–4", "2,600 kcal", "Small deficit (~250 kcal). Expect ~0.25 kg/week down. Focus on hitting protein daily."],
          ["Phase 2 · Weeks 5–10", "2,400 kcal", "Only move here if the weigh-in trend stalls for 2+ weeks at Phase 1."],
          ["Phase 3 · Weeks 11+", "2,250–2,300 kcal", "Deeper cut if needed. Keep lifting heavy — that is what protects muscle."],
        ].map(([t, k, d]) => (
          <div key={t} style={{ padding: "10px 0", borderBottom: `1px solid ${BORDER}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: 14 }}>
              <span>{t}</span><span style={{ color: ACCENT }}>{k}</span>
            </div>
            <div style={{ fontSize: 13, color: MUTED, marginTop: 2 }}>{d}</div>
          </div>
        ))}
        <div style={{ fontSize: 13, color: MUTED, marginTop: 10 }}>
          Adjust every 2–3 weeks based on the weigh-in trend, not on hunger or a single scale reading.
          Don't cut below ~2,000 kcal at your size and activity level.
        </div>
      </div>

      <div style={card}>
        <div style={{ ...label, marginBottom: 10 }}>Edit current targets</div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input style={{ ...inputStyle, flex: "2 1 140px" }} placeholder="Phase name" value={name} onChange={(e) => setName(e.target.value)} />
          <input style={{ ...inputStyle, flex: "1 1 100px" }} type="number" placeholder="kcal" value={cal} onChange={(e) => setCal(e.target.value)} />
          <input style={{ ...inputStyle, flex: "1 1 100px" }} type="number" placeholder="protein g" value={pro} onChange={(e) => setPro(e.target.value)} />
          <button style={btn()} onClick={apply}>Apply</button>
        </div>
      </div>

      <div style={card}>
        <div style={{ ...label, marginBottom: 10 }}>Backup your data</div>
        <div style={{ fontSize: 13, color: MUTED, marginBottom: 10, lineHeight: 1.6 }}>
          Your log lives only in this browser. Phones can silently clear it when storage runs low.
          Export a backup file weekly and keep it somewhere safe (email it to yourself, save to Files/Drive).
          If your data ever disappears, Import brings it straight back.
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            style={btn()}
            onClick={() => {
              const blob = new Blob([JSON.stringify(fullState, null, 2)], { type: "application/json" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              const d = new Date().toISOString().slice(0, 10);
              a.href = url;
              a.download = "iron-oats-backup-" + d + ".json";
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              URL.revokeObjectURL(url);
            }}
          >
            ⬇ Export backup
          </button>
          <label style={{ ...btn("ghost"), display: "inline-block", cursor: "pointer" }}>
            ⬆ Import backup
            <input
              type="file"
              accept="application/json"
              style={{ display: "none" }}
              onChange={(e) => {
                const file = e.target.files && e.target.files[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = (ev) => {
                  try {
                    const data = JSON.parse(ev.target.result);
                    restoreState(data);
                    alert("Backup restored.");
                  } catch (err) {
                    alert("Could not read that file — is it a valid IronOats backup JSON?");
                  }
                };
                reader.readAsText(file);
                e.target.value = "";
              }}
            />
          </label>
        </div>
      </div>

      <div style={card}>
        <div style={{ ...label, marginBottom: 10 }}>Cut rules of thumb</div>
        <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14, lineHeight: 1.8, color: INK }}>
          <li>Protein first: skyr, Magerquark, eggs, chicken, dal, soy chunks. Your buttermilk + skyr habit is excellent — keep it.</li>
          <li>Weigh food raw where possible; oil counts even when it's "a little" (1 tbsp ≈ 120 kcal).</li>
          <li>Your 2 weekly beers ≈ 430 kcal — fine, just log them like any food.</li>
          <li>Keep lifting heavy with progressive overload; the deficit does the fat loss, the barbell keeps the muscle. Use the Train tab notes to record top sets.</li>
          <li>Sleep 7–8 h; a cut on bad sleep loses more muscle and less fat.</li>
        </ul>
      </div>
    </div>
  );
}
