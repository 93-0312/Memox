"use client";

import { useState } from "react";
import { Memo, createMemo, deleteMemo } from "@/lib/memo/memoService";

interface MemoSidebarProps {
  memoList: Memo[];
  selectedMemoId: string | null;
  onSelectMemo: (memo: Memo) => void;
  onMemoCreated: (newMemo: Memo) => void;
  onMemoDeleted: (deletedMemoId: string) => void;
}

const CATEGORY_OPTIONS = ["전체", "업무", "개인", "아이디어", "학습", "기타"];

export default function MemoSidebar({
  memoList,
  selectedMemoId,
  onSelectMemo,
  onMemoCreated,
  onMemoDeleted,
}: MemoSidebarProps) {
  const [selectedCategory, setSelectedCategory] = useState("전체");

  const filteredMemoList =
    selectedCategory === "전체"
      ? memoList
      : memoList.filter((memo) => memo.category === selectedCategory);

  async function handleCreateMemo() {
    const newMemo = await createMemo();
    onMemoCreated(newMemo);
  }

  async function handleDeleteMemo(e: React.MouseEvent, memoId: string) {
    e.stopPropagation();
    await deleteMemo(memoId);
    onMemoDeleted(memoId);
  }

  function formatDate(dateString: string) {
    return new Date(dateString).toLocaleDateString("ko-KR", {
      month: "short",
      day: "numeric",
    });
  }

  return (
    <div className="w-64 border-r border-gray-100 flex flex-col bg-gray-50">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <span className="text-sm font-medium">메모</span>
        <button
          onClick={handleCreateMemo}
          className="w-7 h-7 flex items-center justify-center rounded-md border border-gray-200 bg-white text-gray-500 hover:bg-gray-100 transition-colors text-lg"
        >
          +
        </button>
      </div>

      <div className="flex gap-1 px-3 py-2 flex-wrap border-b border-gray-100">
        {CATEGORY_OPTIONS.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`text-xs px-2 py-1 rounded-full transition-colors ${
              selectedCategory === cat
                ? "bg-blue-100 text-blue-700"
                : "text-gray-400 hover:text-gray-600"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {filteredMemoList.length === 0 && (
          <p className="text-xs text-gray-300 text-center mt-6">
            메모가 없어요
          </p>
        )}
        {filteredMemoList.map((memo) => (
          <div
            key={memo.id}
            onClick={() => onSelectMemo(memo)}
            className={`group px-3 py-2.5 rounded-md cursor-pointer mb-1 transition-colors ${
              memo.id === selectedMemoId
                ? "bg-white border border-gray-200"
                : "hover:bg-white"
            }`}
          >
            <div className="flex items-start justify-between gap-1">
              <p className="text-sm font-medium truncate">
                {memo.title || "제목 없음"}
              </p>
              <button
                onClick={(e) => handleDeleteMemo(e, memo.id)}
                className="opacity-0 group-hover:opacity-100 text-xs text-gray-400 hover:text-red-400 transition-all shrink-0"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-gray-400 truncate mt-0.5">
              {memo.content || "내용 없음"}
            </p>
            <div className="flex items-center gap-1 mt-1.5 flex-wrap">
              <span className="text-xs px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-500">
                {memo.category || "기타"}
              </span>
              {memo.tags?.map((tag) => (
                <span
                  key={tag}
                  className="text-xs px-1.5 py-0.5 rounded-full bg-blue-50 text-blue-600"
                >
                  {tag}
                </span>
              ))}
            </div>
            <p className="text-xs text-gray-300 mt-1">
              {formatDate(memo.updated_at)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
