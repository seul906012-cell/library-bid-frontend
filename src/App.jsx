"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  BookOpen,
  RefreshCw,
  ExternalLink,
  Building2,
  Calendar,
  Search,
  LayoutGrid,
  Landmark,
  Library,
} from "lucide-react";

const API_URL = "https://library-bid-server2.vercel.app/api/bids";

const getToday = () => {
  const d = new Date();
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(
    2,
    "0"
  )}${String(d.getDate()).padStart(2, "0")}`;
};

const getSafeUrl = (url) => {
  if (!url) return "#";
  let safeUrl = String(url);
  if (safeUrl.includes("g2b.go.kr")) {
    safeUrl = safeUrl
      .replace(/^http:\/\//i, "https://")
      .replace(/:8080|:8081|:8082/g, ":8101")
      .replace(/&amp;/g, "&");
  }
  return safeUrl;
};

const getAgencyMeta = (code) => {
  if (code === "1371029")
    return {
      Icon: Library,
      color: "text-blue-600",
      bg: "bg-blue-100",
      ring: "ring-blue-300",
    };
  if (code === "9720000")
    return {
      Icon: Landmark,
      color: "text-purple-600",
      bg: "bg-purple-100",
      ring: "ring-purple-300",
    };
  return {
    Icon: Building2,
    color: "text-gray-500",
    bg: "bg-gray-100",
    ring: "ring-gray-200",
  };
};

export default function App() {
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortType, setSortType] = useState("latest");

  const today = getToday();

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch(API_URL);
      const data = await res.json();
      setBids(data);
    } catch (e) {
      console.error("데이터 로딩 실패");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filtered = useMemo(() => {
    let result = bids.filter((b) => {
      if (activeTab !== "all" && b.code !== activeTab) return false;

      const q = searchTerm.toLowerCase();
      if (!q) return true;

      return (
        (b.title || "").toLowerCase().includes(q) ||
        (b.instLabel || "").toLowerCase().includes(q)
      );
    });

    result.sort((a, b) =>
      sortType === "latest"
        ? (b.date || "").localeCompare(a.date || "")
        : (a.date || "").localeCompare(b.date || "")
    );

    return result;
  }, [bids, activeTab, searchTerm, sortType]);

  const total = bids.length;
  const nationalCount = bids.filter((b) => b.code === "1371029").length;
  const assemblyCount = bids.filter((b) => b.code === "9720000").length;
  const todayCount = bids.filter((b) => b.date === today).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 font-sans">
      {/* 🔵 헤더 */}
      <header className="bg-blue-600 text-white shadow-lg">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <BookOpen />
            <h1 className="text-xl font-bold">
              국립중앙도서관 · 국회도서관 공고 정보
            </h1>
          </div>

          <div className="flex items-center gap-4">
            {/* 🔥 GitHub Raw 원본 이미지 링크 사용 */}
            <img
              src="https://raw.githubusercontent.com/seul906012-cell/library-bid-server2/main/public/dataclip-logo.png"
              alt="데이터클립 로고"
              className="h-8 w-auto object-contain drop-shadow-sm"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src =
                  "https://placehold.co/180x40/154B9C/FFF?text=DATACLIP&font=Montserrat";
              }}
            />

            <button
              onClick={fetchData}
              className="bg-blue-500 hover:bg-blue-700 p-2 rounded-full transition"
              title="새로고침"
            >
              <RefreshCw className={loading ? "animate-spin" : ""} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-6 space-y-6">
        {/* KPI 카드 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <DashboardCard
            title="전체 공고"
            value={total}
            active={activeTab === "all"}
            onClick={() => setActiveTab("all")}
            theme={{
              bg: "bg-gray-100",
              ring: "ring-gray-300",
              color: "text-black",
            }}
          />

          <DashboardCard
            title="국립중앙도서관"
            value={nationalCount}
            active={activeTab === "1371029"}
            onClick={() => setActiveTab("1371029")}
            theme={getAgencyMeta("1371029")}
          />

          <DashboardCard
            title="국회도서관"
            value={assemblyCount}
            active={activeTab === "9720000"}
            onClick={() => setActiveTab("9720000")}
            theme={getAgencyMeta("9720000")}
          />

          <DashboardCard
            title="오늘 등록"
            value={todayCount}
            theme={{
              bg: "bg-blue-100",
              ring: "ring-blue-300",
              color: "text-blue-600",
            }}
          />
        </div>

        {/* 검색 + 정렬 */}
        <div className="flex flex-col md:flex-row gap-3 justify-between bg-white p-4 rounded-xl shadow-sm">
          <div className="relative w-full md:w-72">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={16}
            />
            <input
              className="w-full pl-9 pr-3 py-2 border rounded-lg"
              placeholder="현재 결과 내 검색"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            value={sortType}
            onChange={(e) => setSortType(e.target.value)}
            className="border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="latest">최신순</option>
            <option value="oldest">오래된순</option>
          </select>
        </div>

        {/* 리스트 */}
        <div className="grid gap-4">
          {filtered.map((b, i) => {
            const isToday = b.date === today;
            const meta = getAgencyMeta(b.code);
            const Icon = meta.Icon;

            return (
              <div
                key={i}
                className="bg-white p-5 rounded-xl shadow hover:shadow-lg border border-blue-100 transition"
              >
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-lg text-black">{b.title}</h3>

                  {isToday && (
                    <span className="bg-red-100 text-red-600 text-xs px-2 py-1 rounded-full font-bold animate-pulse">
                      NEW
                    </span>
                  )}
                </div>

                <div className="mt-3 text-sm flex gap-4">
                  <span
                    className={`flex items-center gap-1 font-semibold ${meta.color}`}
                  >
                    <Icon size={16} className={meta.color} />
                    {b.instLabel}
                  </span>
                  <span className="flex items-center gap-1 text-gray-600">
                    <Calendar size={14} />
                    {b.date}
                  </span>
                </div>

                <div className="mt-4 flex justify-end">
                  <a
                    href={getSafeUrl(b.detailUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-600 font-semibold hover:text-blue-800 flex items-center gap-1"
                  >
                    공고문 보기 <ExternalLink size={14} />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}

function DashboardCard({ title, value, active, onClick, theme }) {
  return (
    <div
      onClick={onClick}
      className={`cursor-pointer rounded-xl p-4 shadow-sm border transition ${
        active
          ? `${theme.bg} ring-2 ${theme.ring}`
          : "bg-white border-blue-100"
      } hover:shadow-md`}
    >
      <div className="text-sm text-gray-600">{title}</div>
      <div className={`text-2xl font-bold ${theme.color}`}>{value}</div>
    </div>
  );
}