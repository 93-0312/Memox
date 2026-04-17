"use client";

interface AiToolbarProps {
  onAiRequest: (mode: "summarize" | "tags" | "continue" | "refine") => void;
  isLoading: boolean;
}

export default function AiToolbar({ onAiRequest, isLoading }: AiToolbarProps) {
  const aiButtons = [
    { mode: "summarize" as const, label: "요약" },
    { mode: "tags" as const, label: "태그 생성" },
    { mode: "continue" as const, label: "이어쓰기" },
    { mode: "refine" as const, label: "다듬기" },
  ];

  return (
    <div className="flex gap-2 flex-wrap">
      {aiButtons.map(({ mode, label }) => (
        <button
          key={mode}
          onClick={() => onAiRequest(mode)}
          disabled={isLoading}
          className="px-3 py-1.5 text-sm rounded-md bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? "처리 중..." : label}
        </button>
      ))}
    </div>
  );
}
