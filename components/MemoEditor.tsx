"use client";

import { useState, useEffect } from "react";
import { Memo, updateMemo } from "@/lib/memo/memoService";
import AiToolbar from "@/components/AiToolbar";

interface MemoEditorProps {
  selectedMemo: Memo | null;
  onMemoUpdated: (updatedMemo: Memo) => void;
}

type AiMode = "summarize" | "tags" | "continue" | "refine";

const AI_RESULT_LABELS: Record<AiMode, string> = {
  summarize: "AI 요약",
  tags: "AI 태그",
  continue: "AI 이어쓰기",
  refine: "AI 다듬기",
};

const CATEGORY_OPTIONS = ["업무", "개인", "아이디어", "학습", "기타"];

export default function MemoEditor({
  selectedMemo,
  onMemoUpdated,
}: MemoEditorProps) {
  const [title, setTitle] = useState(selectedMemo?.title ?? "");
  const [content, setContent] = useState(selectedMemo?.content ?? "");
  const [category, setCategory] = useState(selectedMemo?.category ?? "기타");
  const [showOriginal, setShowOriginal] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [aiResult, setAiResult] = useState<{
    mode: AiMode;
    text: string;
    tags?: string[];
  } | null>(null);

  useEffect(() => {
    if (selectedMemo) {
      setTitle(selectedMemo.title);
      setContent(selectedMemo.content);
      setCategory(selectedMemo.category ?? "기타");
      setAiResult(null);
      setShowOriginal(false); // 추가
    }
  }, [selectedMemo?.id]);

  if (!selectedMemo) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-400">
        <div className="text-center">
          <p className="text-4xl mb-3">📝</p>
          <p className="text-sm">새 메모를 만들거나 메모를 선택하세요</p>
        </div>
      </div>
    );
  }

  async function callAiApi(mode: string): Promise<string> {
    const response = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, content, mode }),
    });
    const data = await response.json();
    if (data.error) throw new Error(data.error);
    return data.result;
  }

  async function handleSave() {
    setIsSaving(true);
    try {
      const originalContent = content; // 저장 전 원본 보관

      const [refinedContent, autoCategory] = await Promise.all([
        callAiApi("auto"),
        callAiApi("category"),
      ]);

      const cleanCategory = CATEGORY_OPTIONS.includes(autoCategory.trim())
        ? autoCategory.trim()
        : category;

      await updateMemo(selectedMemo!.id, {
        title,
        content: refinedContent,
        original_content: originalContent, // 원본 저장
        category: cleanCategory,
      });

      setContent(refinedContent);
      setCategory(cleanCategory);
      onMemoUpdated({
        ...selectedMemo!,
        title,
        content: refinedContent,
        original_content: originalContent,
        category: cleanCategory,
      });
    } catch (error) {
      alert("저장 중 오류가 발생했어요.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleAiRequest(mode: AiMode) {
    setIsAiLoading(true);
    setAiResult(null);
    try {
      const resultText = await callAiApi(mode);

      if (mode === "tags") {
        const cleanText = resultText.replace(/```json|```/g, "").trim();
        const parsedTags: string[] = JSON.parse(cleanText);
        await updateMemo(selectedMemo!.id, { tags: parsedTags });
        onMemoUpdated({ ...selectedMemo!, tags: parsedTags });
        setAiResult({ mode, text: parsedTags.join(", "), tags: parsedTags });
      } else {
        setAiResult({ mode, text: resultText });
      }
    } catch (error) {
      alert("AI 요청 중 오류가 발생했어요.");
    } finally {
      setIsAiLoading(false);
    }
  }

  function handleApplyAiResult() {
    if (!aiResult) return;
    if (aiResult.mode === "summarize" || aiResult.mode === "refine") {
      setContent(aiResult.text);
    } else if (aiResult.mode === "continue") {
      setContent((prev) => prev + "\n\n" + aiResult.text);
    }
    setAiResult(null);
  }

  return (
    <div className="flex-1 flex flex-col p-6 gap-4">
      <div className="flex items-center justify-between">
        <AiToolbar onAiRequest={handleAiRequest} isLoading={isAiLoading} />
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="px-4 py-1.5 text-sm rounded-md border border-gray-200 hover:bg-gray-50 disabled:opacity-40 transition-colors"
        >
          {isSaving ? "AI 처리 중..." : "저장"}
        </button>
      </div>

      <div className="flex items-center gap-2">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="제목"
          className="flex-1 text-xl font-medium bg-transparent outline-none placeholder-gray-300"
        />

        {selectedMemo.original_content && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowOriginal(false)}
              className={`text-xs px-2.5 py-1 rounded-full transition-colors ${
                !showOriginal
                  ? "bg-blue-100 text-blue-700"
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              AI 다듬기
            </button>
            <button
              onClick={() => setShowOriginal(true)}
              className={`text-xs px-2.5 py-1 rounded-full transition-colors ${
                showOriginal
                  ? "bg-gray-200 text-gray-700"
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              원본
            </button>
          </div>
        )}

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="text-sm border border-gray-200 rounded-md px-2 py-1 outline-none bg-white text-gray-600"
        >
          {CATEGORY_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>

      <textarea
        value={showOriginal ? (selectedMemo.original_content ?? "") : content}
        onChange={(e) => {
          if (!showOriginal) setContent(e.target.value);
        }}
        readOnly={showOriginal}
        placeholder="메모를 작성하세요..."
        className={`flex-1 bg-transparent outline-none resize-none text-sm leading-relaxed placeholder-gray-300 ${
          showOriginal ? "text-gray-400 cursor-default" : ""
        }`}
      />

      {aiResult && (
        <div className="border border-gray-200 rounded-lg p-4 bg-gray-50 text-sm">
          <p className="text-xs font-medium text-blue-600 mb-2">
            {AI_RESULT_LABELS[aiResult.mode]}
          </p>
          <p className="text-gray-700 leading-relaxed">{aiResult.text}</p>
          <div className="flex gap-2 mt-3">
            {aiResult.mode !== "tags" && (
              <button
                onClick={handleApplyAiResult}
                className="px-3 py-1 text-xs rounded-md border border-gray-200 hover:bg-white transition-colors"
              >
                적용
              </button>
            )}
            <button
              onClick={() => setAiResult(null)}
              className="px-3 py-1 text-xs rounded-md border border-gray-200 hover:bg-white transition-colors"
            >
              닫기
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
