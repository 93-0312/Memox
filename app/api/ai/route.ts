import Groq from "groq-sdk";
import { NextRequest, NextResponse } from "next/server";

const groqClient = new Groq({
  apiKey: process.env.GROQ_API_KEY!,
});

export async function POST(request: NextRequest) {
  const { content, title, mode } = await request.json();

  const prompts: Record<string, string> = {
    summarize: `다음 메모를 2~3문장으로 간결하게 요약해주세요. 요약 결과 텍스트만 출력하세요. 부연설명, 인사말, 안내문구는 절대 포함하지 마세요.\n\n메모:\n${content}`,
    tags: `다음 메모의 내용을 분석해서 관련 태그를 5개 이내로 추출해주세요. JSON 배열 형식으로만 응답하세요. 다른 텍스트는 절대 포함하지 마세요. 예: ["태그1","태그2"]\n\n메모:\n${content}`,
    continue: `다음 메모를 자연스럽게 이어서 2~3문장 추가로 작성해주세요. 이어쓴 텍스트만 출력하세요. 부연설명, 인사말, 안내문구는 절대 포함하지 마세요.\n\n메모:\n${content || title}`,
    refine: `다음 메모를 더 명확하고 자연스럽게 다듬어주세요. 다듬어진 텍스트만 출력하세요. 부연설명, 인사말, 안내문구는 절대 포함하지 마세요.\n\n메모:\n${content}`,
    auto: `다음 메모를 핵심만 남기고 명확하게 다듬어주세요. 다듬어진 텍스트만 출력하세요. 부연설명, 인사말, 안내문구는 절대 포함하지 마세요.\n\n메모 제목: ${title}\n메모 내용:\n${content}`,
    category: `다음 메모를 읽고 가장 적합한 카테고리 1개를 선택하세요. 반드시 아래 목록 중 하나만 정확히 출력하세요. 다른 텍스트는 절대 포함하지 마세요.\n\n카테고리 목록: 업무, 개인, 아이디어, 학습, 기타\n\n메모 제목: ${title}\n메모 내용:\n${content}`,
  };

  try {
    const response = await groqClient.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [{ role: "user", content: prompts[mode] }],
      max_tokens: 1000,
    });

    const responseText = response.choices[0].message.content ?? "";
    return NextResponse.json({ result: responseText });
  } catch (error) {
    console.error("Groq 오류 상세:", error);
    return NextResponse.json(
      { error: "AI 요청 실패", detail: String(error) },
      { status: 500 },
    );
  }
}
