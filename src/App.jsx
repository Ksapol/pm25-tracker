import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  MapPin,
  LocateFixed,
  SunMedium,
  Moon,
  AlertTriangle,
  Info,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

/*
  PM2.5 Tracker – History + Forecast + All-city KPI
  -------------------------------------------------
  - ใช้ Open-Meteo Air Quality API
  - การ์ดบน = ข้อมูลจริงล่าสุดของเมืองที่เลือก
  - กราฟ = ข้อมูลจริงย้อนหลัง + พยากรณ์ รอบปัจจุบัน ±hours
  - ด้านล่างมี KPI box สำหรับ "ทุกเมืองในฐานข้อมูล" (ALL_CITIES)
    • แสดง PM2.5 / US AQI / คำแนะนำสุขภาพ ล่าสุด
    • ไล่สีตามระดับสุขภาพ
    • คลิก KPI box เพื่อสลับเมืองบน + อัปเดตกราฟทันที
*/

// ---------- Config: ฐานข้อมูลเมือง (ครบ 76 จังหวัดไทย) ----------
const ALL_CITIES = [
  // กรุงเทพมหานคร (ถือเป็นจังหวัดพิเศษ)
  { name: "Bangkok, TH", lat: 13.7563, lon: 100.5018 },

  // 🏙️ ภาคกลาง
  { name: "Nakhon Pathom, TH", lat: 13.8196, lon: 100.0621 },
  { name: "Pathum Thani, TH", lat: 14.0170, lon: 100.5300 },
  { name: "Nonthaburi, TH", lat: 13.8591, lon: 100.5217 },
  { name: "Samut Prakan, TH", lat: 13.5991, lon: 100.5996 },
  { name: "Samut Sakhon, TH", lat: 13.5477, lon: 100.2745 },
  { name: "Samut Songkhram, TH", lat: 13.4149, lon: 100.0023 },
  { name: "Suphan Buri, TH", lat: 14.4745, lon: 100.1176 },
  { name: "Ang Thong, TH", lat: 14.5896, lon: 100.4550 },
  { name: "Ayutthaya, TH", lat: 14.3532, lon: 100.5689 },
  { name: "Sing Buri, TH", lat: 14.8870, lon: 100.4045 },
  { name: "Lopburi, TH", lat: 14.7995, lon: 100.6534 },
  { name: "Saraburi, TH", lat: 14.5289, lon: 100.9101 },
  { name: "Chai Nat, TH", lat: 15.1855, lon: 100.1239 },

  // 🌾 ภาคเหนือ
  { name: "Chiang Mai, TH", lat: 18.7883, lon: 98.9853 },
  { name: "Chiang Rai, TH", lat: 19.9105, lon: 99.8406 },
  { name: "Lamphun, TH", lat: 18.5804, lon: 99.0092 },
  { name: "Lampang, TH", lat: 18.2888, lon: 99.4909 },
  { name: "Phayao, TH", lat: 19.1667, lon: 99.9000 },
  { name: "Nan, TH", lat: 18.7837, lon: 100.7790 },
  { name: "Phrae, TH", lat: 18.1446, lon: 100.1403 },
  { name: "Mae Hong Son, TH", lat: 19.3013, lon: 97.9675 },
  { name: "Tak, TH", lat: 16.8710, lon: 99.1290 },
  { name: "Uttaradit, TH", lat: 17.6256, lon: 100.0993 },
  { name: "Phitsanulok, TH", lat: 16.8213, lon: 100.2659 },
  { name: "Sukhothai, TH", lat: 17.0078, lon: 99.8236 },
  { name: "Kamphaeng Phet, TH", lat: 16.4827, lon: 99.5228 },
  { name: "Nakhon Sawan, TH", lat: 15.7047, lon: 100.1372 },
  { name: "Phetchabun, TH", lat: 16.4189, lon: 101.1561 },

  // 🌾 ภาคอีสาน
  { name: "Khon Kaen, TH", lat: 16.4419, lon: 102.8350 },
  { name: "Udon Thani, TH", lat: 17.4138, lon: 102.7870 },
  { name: "Nakhon Ratchasima, TH", lat: 14.9799, lon: 102.0977 },
  { name: "Ubon Ratchathani, TH", lat: 15.2287, lon: 104.8564 },
  { name: "Sisaket, TH", lat: 15.1185, lon: 104.3220 },
  { name: "Surin, TH", lat: 14.8810, lon: 103.4937 },
  { name: "Buriram, TH", lat: 14.9945, lon: 103.1039 },
  { name: "Roi Et, TH", lat: 16.0567, lon: 103.6520 },
  { name: "Kalasin, TH", lat: 16.4322, lon: 103.5061 },
  { name: "Maha Sarakham, TH", lat: 16.1850, lon: 103.3029 },
  { name: "Chaiyaphum, TH", lat: 15.8048, lon: 102.0310 },
  { name: "Loei, TH", lat: 17.4892, lon: 101.7223 },
  { name: "Nong Khai, TH", lat: 17.8792, lon: 102.7414 },
  { name: "Nong Bua Lam Phu, TH", lat: 17.2045, lon: 102.4407 },
  { name: "Sakon Nakhon, TH", lat: 17.1664, lon: 104.1473 },
  { name: "Nakhon Phanom, TH", lat: 17.4103, lon: 104.7786 },
  { name: "Mukdahan, TH", lat: 16.5453, lon: 104.7204 },
  { name: "Yasothon, TH", lat: 15.7940, lon: 104.1450 },
  { name: "Amnat Charoen, TH", lat: 15.8585, lon: 104.6288 },

  // 🏖️ ภาคใต้
  { name: "Chumphon, TH", lat: 10.4930, lon: 99.1800 },
  { name: "Ranong, TH", lat: 9.9658, lon: 98.6384 },
  { name: "Surat Thani, TH", lat: 9.1401, lon: 99.3331 },
  { name: "Nakhon Si Thammarat, TH", lat: 8.4310, lon: 99.9631 },
  { name: "Phang Nga, TH", lat: 8.4500, lon: 98.5330 },
  { name: "Phuket, TH", lat: 7.8804, lon: 98.3923 },
  { name: "Krabi, TH", lat: 8.0863, lon: 98.9063 },
  { name: "Trang, TH", lat: 7.5635, lon: 99.6089 },
  { name: "Phatthalung, TH", lat: 7.6168, lon: 100.0740 },
  { name: "Songkhla, TH", lat: 7.1988, lon: 100.5951 },
  { name: "Satun, TH", lat: 6.6231, lon: 100.0668 },
  { name: "Pattani, TH", lat: 6.8681, lon: 101.2501 },
  { name: "Yala, TH", lat: 6.5412, lon: 101.2813 },
  { name: "Narathiwat, TH", lat: 6.4264, lon: 101.8231 },

  // 🌊 ภาคตะวันออก
  { name: "Chachoengsao, TH", lat: 13.6885, lon: 101.0712 },
  { name: "Chonburi, TH", lat: 13.3611, lon: 100.9847 },
  { name: "Rayong, TH", lat: 12.6810, lon: 101.2780 },
  { name: "Chanthaburi, TH", lat: 12.6096, lon: 102.1044 },
  { name: "Trat, TH", lat: 12.2425, lon: 102.5176 },
  { name: "Sa Kaeo, TH", lat: 13.8140, lon: 102.0722 },
  { name: "Prachin Buri, TH", lat: 14.0495, lon: 101.3726 },

  // 🌄 ภาคตะวันตก
  { name: "Kanchanaburi, TH", lat: 14.0209, lon: 99.5328 },
  { name: "Ratchaburi, TH", lat: 13.5402, lon: 99.8211 },
  { name: "Phetchaburi, TH", lat: 13.1111, lon: 99.9405 },
  { name: "Prachuap Khiri Khan, TH", lat: 11.8123, lon: 99.7977 },
  { name: "Tak, TH", lat: 16.8710, lon: 99.1290 },
  // 👉 เพิ่มเมืองอื่น ๆ ได้ตามต้องการ
];


// ปุ่ม quick ใช้ subset จากฐานข้อมูล
const QUICK_CITIES = ALL_CITIES.slice(0, 5);

// ---------- Utils ----------
const fmtTime = (iso) =>
  new Date(iso).toLocaleString("th-TH", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

const AQI_CAT = [
  {
    max: 50,
    label: "ดีมาก",
    className: "bg-emerald-600",
    text: "คุณภาพอากาศดีมาก ออกกำลังกายกลางแจ้งได้ตามปกติ",
  },
  {
    max: 100,
    label: "ปานกลาง",
    className: "bg-yellow-500",
    text: "พอใช้ได้ ผู้ที่ไวต่อมลพิษควรสังเกตอาการตัวเอง",
  },
  {
    max: 150,
    label: "เริ่มมีผลกระทบ",
    className: "bg-orange-500",
    text: "กลุ่มเปราะบางควรลดกิจกรรมกลางแจ้งระยะยาว",
  },
  {
    max: 200,
    label: "ไม่ดีต่อสุขภาพ",
    className: "bg-red-500",
    text: "ทุกคนควรลดการตากอากาศกลางแจ้ง ควรสวมหน้ากาก",
  },
  {
    max: 300,
    label: "แย่มาก",
    className: "bg-purple-600",
    text: "เลี่ยงกิจกรรมกลางแจ้ง เปิดฟอกอากาศในอาคาร",
  },
  {
    max: Infinity,
    label: "อันตราย",
    className: "bg-rose-700",
    text: "อยู่ในอาคารให้มากที่สุด ควรสวมหน้ากากที่ซีลแนบสนิท",
  },
];

const categorizeAQI = (aqi) =>
  AQI_CAT.find((c) => aqi <= c.max) ?? AQI_CAT[AQI_CAT.length - 1];

// map สี box KPI ตามระดับ (Light/Dark)
const getKpiBoxClass = (cat, themeDark, active) => {
  const ring = active ? " ring-2 ring-sky-400 ring-offset-1" : "";

  // ถ้าไม่มีข้อมูล -> กล่องพื้นฐาน
  if (!cat) {
    return (
      (themeDark
        ? "bg-slate-800/80 border border-slate-600 text-slate-100"
        : "bg-white border border-slate-200 text-slate-900") + ring
    );
  }

  if (cat.className === "bg-emerald-600") {
    return (
      (themeDark
        ? "bg-emerald-900/40 border border-emerald-500 text-emerald-100"
        : "bg-emerald-50 border border-emerald-400 text-emerald-900") + ring
    );
  }

  if (cat.className === "bg-yellow-500") {
    return (
      (themeDark
        ? "bg-yellow-900/40 border border-yellow-500 text-yellow-100"
        : "bg-yellow-50 border border-yellow-400 text-yellow-900") + ring
    );
  }

  if (cat.className === "bg-orange-500") {
    return (
      (themeDark
        ? "bg-orange-900/40 border border-orange-500 text-orange-100"
        : "bg-orange-50 border border-orange-400 text-orange-900") + ring
    );
  }

  if (cat.className === "bg-red-500") {
    return (
      (themeDark
        ? "bg-red-900/40 border border-red-500 text-red-100"
        : "bg-red-50 border border-red-400 text-red-900") + ring
    );
  }

  if (cat.className === "bg-purple-600") {
    return (
      (themeDark
        ? "bg-purple-900/40 border border-purple-500 text-purple-100"
        : "bg-purple-50 border border-purple-400 text-purple-900") + ring
    );
  }

  if (cat.className === "bg-rose-700") {
    return (
      (themeDark
        ? "bg-rose-900/40 border border-rose-500 text-rose-100"
        : "bg-rose-50 border border-rose-400 text-rose-900") + ring
    );
  }

  // fallback
  return (
    (themeDark
      ? "bg-slate-800/80 border border-slate-600 text-slate-100"
      : "bg-white border border-slate-200 text-slate-900") + ring
  );
};




function useDebouncedValue(value, delay = 350) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

function useFetch(url, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!url) return;
    let alive = true;
    setLoading(true);
    setError(null);

    fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((j) => alive && setData(j))
      .catch((e) => alive && setError(e))
      .finally(() => alive && setLoading(false));

    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { data, loading, error };
}

// ดึง KPI (ข้อมูลจริงล่าสุด) สำหรับทุกเมืองใน ALL_CITIES
// KPI หลายเมือง: ดึงข้อมูลจริงล่าสุดของแต่ละเมือง
function useCityKpis(cities) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    if (!cities || cities.length === 0) {
      setItems([]);
      return;
    }

    let alive = true;
    const now = new Date();

    async function fetchAll() {
      try {
        const results = await Promise.all(
          cities.map(async (c) => {
            const params = new URLSearchParams({
              latitude: String(c.lat),
              longitude: String(c.lon),
              hourly: "pm2_5,us_aqi",
              past_days: "2",
              timezone: "auto",
            }).toString();

            const url = `https://air-quality-api.open-meteo.com/v1/air-quality?${params}`;
            const r = await fetch(url);
            if (!r.ok) throw new Error("HTTP " + r.status);
            const j = await r.json();

            const t = j?.hourly?.time || [];
            const p = j?.hourly?.pm2_5 || [];
            const a = j?.hourly?.us_aqi || [];
            const n = Math.min(t.length, p.length, a.length);

            let idx = -1;
            for (let i = 0; i < n; i++) {
              const dt = new Date(t[i]);
              if (dt <= now) idx = i; // ล่าสุดที่ไม่เกินตอนนี้
            }

            if (idx === -1) {
              return { ...c, hasData: false };
            }

            const pm = p[idx];
            const us = a[idx];
            const cat = categorizeAQI(us || 0);

            return {
              ...c,
              hasData: true,
              pm2_5: pm,
              us_aqi: us,
              cat,
              time: t[idx],
            };
          })
        );

        if (alive) setItems(results);
      } catch (e) {
        if (alive) setItems([]);
      }
    }

    fetchAll();

    return () => {
      alive = false;
    };
  }, [cities]);

  return items;
}


// ---------- UI primitive ----------
const Pill = ({ active, children, onClick, className = "" }) => (
  <button
    onClick={onClick}
    className={`px-3 py-1.5 rounded-full text-sm border transition-all ${
      active
        ? "bg-slate-900 text-white border-slate-900 shadow"
        : "bg-white/80 hover:bg-white border-slate-200"
    } ${className}`}
  >
    {children}
  </button>
);

// ---------- App ----------
export default function App() {
  const [themeDark, setThemeDark] = useState(false);
  const [query, setQuery] = useState("");
  const qDebounced = useDebouncedValue(query, 300);

  const [selected, setSelected] = useState(ALL_CITIES[0]); // default = เมืองแรก
  const [results, setResults] = useState([]);
  const [hours, setHours] = useState(72);
  const [geoBusy, setGeoBusy] = useState(false);

  // KPI สำหรับทุกเมืองในฐานข้อมูล
  const cityKpis = useCityKpis(ALL_CITIES);

  // ----- Geocoding (search เมืองอื่นเพิ่ม) -----
  useEffect(() => {
    const controller = new AbortController();
    const run = async () => {
      if (!qDebounced || qDebounced.length < 2) {
        setResults([]);
        return;
      }
      const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
        qDebounced
      )}&count=6&language=th&format=json`;

      try {
        const r = await fetch(url, { signal: controller.signal });
        if (!r.ok) throw new Error("geocoding error");
        const j = await r.json();
        const items = (j?.results || []).map((v) => ({
          name: `${v.name}${
            v.admin1 ? ", " + v.admin1 : ""
          }${v.country ? ", " + v.country : ""}`,
          lat: v.latitude,
          lon: v.longitude,
        }));
        setResults(items);
      } catch {
        // ignore
      }
    };
    run();
    return () => controller.abort();
  }, [qDebounced]);

  // ----- Air quality ของเมืองที่เลือก (ใช้กับกราฟ + การ์ดบน) -----
  const params = new URLSearchParams({
    latitude: String(selected.lat),
    longitude: String(selected.lon),
    hourly: "pm2_5,us_aqi",
    past_days: "3",
    timezone: "auto",
  }).toString();
  const aqUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?${params}`;
  const { data: aq } = useFetch(aqUrl, [aqUrl]);

  // รวมทั้งหมด + flag isFuture
  const allData = useMemo(() => {
    const t = aq?.hourly?.time || [];
    const p = aq?.hourly?.pm2_5 || [];
    const a = aq?.hourly?.us_aqi || [];
    const n = Math.min(t.length, p.length, a.length);
    if (!n) return [];
    const now = new Date();
    const out = [];
    for (let i = 0; i < n; i++) {
      const timeStr = t[i];
      const dt = new Date(timeStr);
      out.push({
        time: timeStr,
        pm2_5: p[i],
        us_aqi: a[i],
        isFuture: dt > now,
      });
    }
    return out;
  }, [aq]);

  // ข้อมูลจริงล่าสุด
  const latestActual = useMemo(() => {
    let last = null;
    for (let i = 0; i < allData.length; i++) {
      if (!allData[i].isFuture) last = allData[i];
    }
    return last;
  }, [allData]);

  // Chart data: รอบปัจจุบัน ±hours
  const chartData = useMemo(() => {
    if (!allData.length) return [];
    const now = new Date();
    const from = new Date(now.getTime() - hours * 60 * 60 * 1000);
    const to = new Date(now.getTime() + hours * 60 * 60 * 1000);
    return allData.filter((row) => {
      const dt = new Date(row.time);
      return dt >= from && dt <= to;
    });
  }, [allData, hours]);

  // จุดท้ายสุดในกราฟ (สุดท้ายของช่วง รวม forecast)
  const latestAny = useMemo(
    () => (chartData.length ? chartData[chartData.length - 1] : null),
    [chartData]
  );

  const cat = latestActual
    ? categorizeAQI(latestActual.us_aqi ?? 0)
    : null;

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      alert("เบราว์เซอร์ไม่รองรับการระบุตำแหน่ง");
      return;
    }
    setGeoBusy(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setSelected({
          name: "ตำแหน่งของฉัน",
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        });
        setGeoBusy(false);
      },
      () => {
        alert("ไม่สามารถอ่านตำแหน่งได้");
        setGeoBusy(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // ---------- Render ----------
  return (
    <div
      className={`${
        themeDark
          ? "bg-slate-900 text-slate-100"
          : "bg-gradient-to-b from-slate-50 via-white to-slate-50 text-slate-900"
      } min-h-screen`}
    >
      {/* Header */}
      <header
        className={`sticky top-0 z-40 backdrop-blur border-b ${
          themeDark
            ? "bg-slate-900/80 border-slate-800"
            : "bg-white/70 border-slate-200"
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 py-3 flex items-center justify-between">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-emerald-600 to-cyan-600">
            PM2.5 Tracker
          </h1>
          <button
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-sm ${
              themeDark
                ? "bg-slate-800 border-slate-700"
                : "bg-white border-slate-200 hover:bg-slate-50"
            }`}
            onClick={() => setThemeDark((v) => !v)}
          >
            {themeDark ? <SunMedium size={16} /> : <Moon size={16} />}
            {themeDark ? "Light" : "Dark"}
          </button>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-7xl mx-auto px-5 py-6 space-y-6">
        {/* Search & Quick */}
        <section className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_auto]">
          <div className="relative">
            <div
              className={`flex items-center gap-2 rounded-xl border px-3 ${
                themeDark
                  ? "bg-slate-800 border-slate-700"
                  : "bg-white border-slate-200 shadow-sm"
              }`}
            >
              <Search size={16} className="opacity-60" />
              <input
                className={`h-11 flex-1 bg-transparent outline-none ${
                  themeDark
                    ? "placeholder-slate-400"
                    : "placeholder-slate-500"
                }`}
                placeholder="ค้นหาเมือง (เช่น Bangkok, Chiang Mai, Sapporo)"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            {results.length > 0 && (
              <div
                className={`absolute z-20 mt-1 w-full rounded-xl border overflow-hidden ${
                  themeDark
                    ? "bg-slate-800 border-slate-700"
                    : "bg-white border-slate-200 shadow-lg"
                }`}
              >
                {results.map((r, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setSelected(r);
                      setQuery("");
                      setResults([]);
                    }}
                    className={`w-full text-left px-3 py-2 ${
                      themeDark
                        ? "hover:bg-slate-700"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    <div className="font-medium">{r.name}</div>
                    <div className="text-xs opacity-60">
                      lat {r.lat.toFixed(3)}, lon {r.lon.toFixed(3)}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2 items-center">
            <Pill onClick={useMyLocation} className="pr-3">
              <LocateFixed
                size={14}
                className="inline mr-1 opacity-70"
              />
              {geoBusy ? "กำลังอ่านตำแหน่ง…" : "ใช้ตำแหน่งของฉัน"}
            </Pill>
            {QUICK_CITIES.map((c) => (
              <Pill
                key={c.name}
                active={selected.name === c.name}
                onClick={() => setSelected(c)}
              >
                <MapPin
                  size={14}
                  className="inline mr-1 opacity-70"
                />{" "}
                {c.name}
              </Pill>
            ))}
          </div>
        </section>

        {/* KPI cards (เมืองที่เลือก) */}
        <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Location */}
          <div
            className={`rounded-2xl border p-5 ${
              themeDark
                ? "bg-slate-800/70 border-slate-700"
                : "bg-white border-slate-200 shadow-sm"
            }`}
          >
            <div className="text-sm text-slate-500">ตำแหน่ง</div>
            <div className="mt-1 text-2xl font-extrabold tracking-tight">
              {selected.name}
            </div>
            {latestActual && (
              <div className="mt-1 text-xs text-slate-500">
                อัปเดต (ข้อมูลจริง): {fmtTime(latestActual.time)}
              </div>
            )}
            {latestAny && (
              <div className="text-[10px] text-slate-400">
                กราฟ (รวมพยากรณ์) ถึง: {fmtTime(latestAny.time)}
              </div>
            )}
          </div>

          {/* PM2.5 */}
          <div
            className={`rounded-2xl border p-5 ${
              themeDark
                ? "bg-slate-800/70 border-slate-700"
                : "bg-white border-slate-200 shadow-sm"
            }`}
          >
            <div className="text-sm text-slate-500">
              PM2.5 (µg/m³)
            </div>
            <div className="mt-1 text-4xl font-extrabold">
              {latestActual?.pm2_5?.toFixed?.(1) ?? "–"}
            </div>
          </div>

          {/* US AQI */}
          <div
            className={`rounded-2xl border p-5 ${
              themeDark
                ? "bg-slate-800/70 border-slate-700"
                : "bg-white border-slate-200 shadow-sm"
            }`}
          >
            <div className="text-sm text-slate-500">US AQI</div>
            <div className="mt-1 text-4xl font-extrabold">
              {latestActual?.us_aqi ?? "–"}
            </div>
          </div>

          {/* Health status */}
          <div
            className={`rounded-2xl border p-5 flex items-center justify-between ${
              themeDark
                ? "bg-slate-800/70 border-slate-700"
                : "bg-white border-slate-200 shadow-sm"
            }`}
          >
            <div>
              <div className="text-sm text-slate-500">
                สถานะสุขภาพ (ข้อมูลจริงล่าสุด)
              </div>
              <div className="mt-1">
                {latestActual && cat ? (
                  <span
                    className={`text-white text-sm px-3 py-1 rounded-xl ${cat.className}`}
                  >
                    {cat.label}
                  </span>
                ) : (
                  "–"
                )}
              </div>
            </div>
            <Pill
              onClick={() =>
                setHours((h) => (h === 24 ? 48 : h === 48 ? 72 : 24))
              }
            >
              กราฟ ±{hours} ชม.
            </Pill>
          </div>
        </section>

        {/* Advisory */}
        <section
          className={`rounded-2xl border p-5 ${
            themeDark
              ? "bg-slate-800/70 border-slate-700"
              : "bg-white/70 border-slate-200 shadow-sm"
          }`}
        >
          <div className="flex items-start gap-3">
            <AlertTriangle
              className={`${
                latestActual && cat
                  ? cat.className
                  : "bg-slate-300"
              } text-white rounded-md p-1`}
              size={28}
            />
            <div>
              <div className="font-semibold mb-1">
                คำแนะนำสุขภาพ
              </div>
              <p className="text-sm opacity-80">
                {latestActual && cat
                  ? cat.text
                  : "เลือกเมืองหรือใช้ตำแหน่งของฉันเพื่อดูคำแนะนำตามคุณภาพอากาศปัจจุบัน"}
              </p>
            </div>
          </div>
        </section>

        {/* Chart */}
        <section
          className={`rounded-2xl border p-5 ${
            themeDark
              ? "bg-slate-800/70 border-slate-700"
              : "bg-white/70 border-slate-200 shadow-sm"
          }`}
        >
          <div className="flex items-end justify-between mb-3">
            <div>
              <h2 className="text-lg font-semibold">
                กราฟ PM2.5 ±{hours} ชั่วโมงของ {selected.name}{" "}
                (รวมพยากรณ์)
              </h2>
              <p className="text-sm opacity-60">
                เส้นทึบ = PM2.5, จุด = US AQI
              </p>
            </div>
            <div className="flex gap-2">
              {[24, 48, 72].map((h) => (
                <Pill
                  key={h}
                  active={hours === h}
                  onClick={() => setHours(h)}
                >
                  ±{h} ชม.
                </Pill>
              ))}
            </div>
          </div>

          <div className="w-full">
            <ResponsiveContainer width="100%" height={320}>
              <LineChart
                data={chartData}
                margin={{ left: 16, right: 16, top: 10, bottom: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="time"
                  tickFormatter={(v) =>
                    new Date(v).toLocaleTimeString("th-TH", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  }
                  minTickGap={32}
                />
                <YAxis
                  yAxisId="pm"
                  label={{
                    value: "µg/m³",
                    angle: -90,
                    position: "insideLeft",
                  }}
                />
                <YAxis
                  yAxisId="aqi"
                  orientation="right"
                  label={{
                    value: "US AQI",
                    angle: 90,
                    position: "insideRight",
                  }}
                />
                <Tooltip
                  formatter={(value, name) => [
                    name === "pm2_5"
                      ? `${Number(value).toFixed(1)} µg/m³`
                      : value,
                    name === "pm2_5" ? "PM2.5" : "US AQI",
                  ]}
                  labelFormatter={(l) =>
                    new Date(l).toLocaleString("th-TH")
                  }
                />
                <Line
                  type="monotone"
                  dataKey="pm2_5"
                  yAxisId="pm"
                  dot={false}
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="us_aqi"
                  yAxisId="aqi"
                  dot
                  strokeWidth={1.5}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <p className="mt-3 text-xs opacity-60 flex items-center gap-1">
            <Info size={14} />
            ข้อมูลจริงล่าสุดของ {selected.name} ณ{" "}
            {latestActual ? fmtTime(latestActual.time) : "-"} • กราฟช่วงนี้รวม
            forecast ถึง {latestAny ? fmtTime(latestAny.time) : "-"} •
            แหล่งข้อมูล: Open-Meteo Air Quality API
          </p>
        </section>

        {/* KPI Overview: ทุกเมืองในฐานข้อมูล */}
        <section
          className={`rounded-2xl border p-5 space-y-3 ${
            themeDark
              ? "bg-slate-900/70 border-slate-800"
              : "bg-white border-slate-200 shadow-sm"
          }`}
        >
          <h2 className="text-lg font-semibold">
            ภาพรวมคุณภาพอากาศทุกเมืองในฐานข้อมูล
          </h2>
          <p className="text-xs opacity-60">
            คลิกที่กล่องเมืองเพื่อดูกราฟและรายละเอียดของเมืองนั้นด้านบน
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {cityKpis.map((c) => {
              const active = c.name === selected.name;

              // กำหนดสีพื้นหลัง / ขอบ แบบชัด ๆ ตามระดับสุขภาพ
              let bg = themeDark ? "#111827" : "#ffffff";   // default
              let border = themeDark ? "#4b5563" : "#e5e7eb";
              let color = themeDark ? "#e5e7eb" : "#111827";

              if (c.cat) {
                switch (c.cat.className) {
                  case "bg-emerald-600": // ดีมาก
                    bg = themeDark ? "#064e3b" : "#d1fae5";
                    border = themeDark ? "#34d399" : "#10b981";
                    color = themeDark ? "#bbf7d0" : "#065f46";
                    break;
                  case "bg-yellow-500": // ปานกลาง
                    bg = themeDark ? "#78350f" : "#fef9c3";
                    border = themeDark ? "#facc15" : "#f59e0b";
                    color = themeDark ? "#fef9c3" : "#92400e";
                    break;
                  case "bg-orange-500": // เริ่มมีผล
                    bg = themeDark ? "#7c2d12" : "#ffedd5";
                    border = themeDark ? "#fb923c" : "#f97316";
                    color = themeDark ? "#fed7aa" : "#9a3412";
                    break;
                  case "bg-red-500": // ไม่ดี
                    bg = themeDark ? "#7f1d1d" : "#fee2e2";
                    border = themeDark ? "#f87171" : "#ef4444";
                    color = themeDark ? "#fecaca" : "#991b1b";
                    break;
                  case "bg-purple-600": // แย่มาก
                    bg = themeDark ? "#3b0764" : "#f3e8ff";
                    border = themeDark ? "#a855f7" : "#8b5cf6";
                    color = themeDark ? "#e9d5ff" : "#4c1d95";
                    break;
                  case "bg-rose-700": // อันตราย
                    bg = themeDark ? "#7f1d3a" : "#ffe4e6";
                    border = themeDark ? "#fb7185" : "#f43f5e";
                    color = themeDark ? "#fecdd3" : "#881337";
                    break;
                  default:
                    break;
                }
              }

              return (
                <button
                  key={c.name}
                  onClick={() =>
                    setSelected({ name: c.name, lat: c.lat, lon: c.lon })
                  }
                  className={`text-left rounded-2xl p-4 flex flex-col gap-1 transition-transform hover:scale-[1.02] ${
                    active ? "ring-2 ring-sky-400 ring-offset-1" : ""
                  }`}
                  style={{ backgroundColor: bg, border: `1px solid ${border}`, color }}
                >
                  {/* แถบสีด้านบนตามระดับสุขภาพ */}
                  <div
                    className="h-1 w-full rounded-full mb-2"
                    style={{ backgroundColor: border }}
                  />
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="font-semibold text-sm">{c.name}</div>
                    <div className="text-[10px] opacity-75">
                      {c.hasData && c.time ? fmtTime(c.time) : "ไม่มีข้อมูล"}
                    </div>
                  </div>
                  <div className="text-sm">
                    PM2.5:{" "}
                    <span className="font-semibold">
                      {c.hasData && c.pm2_5 != null
                        ? `${c.pm2_5.toFixed(1)} µg/m³`
                        : "-"}
                    </span>
                  </div>
                  <div className="text-sm">
                    US AQI:{" "}
                    <span className="font-semibold">
                      {c.hasData && c.us_aqi != null ? c.us_aqi : "-"}
                    </span>
                  </div>
                  <div className="text-[11px]">
                    {c.hasData && c.cat
                      ? `${c.cat.label} – ${c.cat.text}`
                      : "ไม่สามารถดึงข้อมูลได้"}
                  </div>
                  {active && (
                    <div className="text-[10px] mt-1" style={{ color: "#38bdf8" }}>
                      แสดงกราฟเมืองนี้ด้านบน
                    </div>
                  )}
                </button>
              );
            })}

          </div>
        </section>

        {/* Footer */}
        <footer className="text-center text-xs opacity-60 py-4">
          React + Tailwind + Recharts • ข้อมูลจาก Open-Meteo Air Quality API
        </footer>
      </main>
    </div>
  );
}
