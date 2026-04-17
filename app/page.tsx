"use client";

import { useState, useEffect } from "react";
import { Memo, fetchAllMemos } from "@/lib/memo/memoService";
import MemoSidebar from "@/components/MemoSidebar";
import MemoEditor from "@/components/MemoEditor";

export default function HomePage() {
  const [memoList, setMemoList] = useState<Memo[]>([]);
  const [selectedMemo, setSelectedMemo] = useState<Memo | null>(null);

  useEffect(() => {
    fetchAllMemos().then(setMemoList);
  }, []);

  function handleSelectMemo(memo: Memo) {
    setSelectedMemo(memo);
  }

  function handleMemoCreated(newMemo: Memo) {
    setMemoList((prev) => [newMemo, ...prev]);
    setSelectedMemo(newMemo);
  }

  function handleMemoDeleted(deletedMemoId: string) {
    setMemoList((prev) => prev.filter((memo) => memo.id !== deletedMemoId));
    if (selectedMemo?.id === deletedMemoId) setSelectedMemo(null);
  }

  function handleMemoUpdated(updatedMemo: Memo) {
    setMemoList((prev) =>
      prev.map((memo) => (memo.id === updatedMemo.id ? updatedMemo : memo)),
    );
    setSelectedMemo(updatedMemo);
  }

  return (
    <div className="h-screen flex flex-col">
      <header className="px-6 py-3 border-b border-gray-100 flex items-center">
        <h1 className="text-sm font-medium text-gray-700">AI 메모</h1>
      </header>
      <div className="flex flex-1 overflow-hidden">
        <MemoSidebar
          memoList={memoList}
          selectedMemoId={selectedMemo?.id ?? null}
          onSelectMemo={handleSelectMemo}
          onMemoCreated={handleMemoCreated}
          onMemoDeleted={handleMemoDeleted}
        />
        <MemoEditor
          selectedMemo={selectedMemo}
          onMemoUpdated={handleMemoUpdated}
        />
      </div>
    </div>
  );
}
