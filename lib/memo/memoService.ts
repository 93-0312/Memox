import { supabaseBrowserClient } from "@/lib/supabase/client";

export interface Memo {
  id: string;
  title: string;
  content: string;
  original_content: string | null;
  tags: string[];
  category: string;
  created_at: string;
  updated_at: string;
}

export async function fetchAllMemos(): Promise<Memo[]> {
  const { data, error } = await supabaseBrowserClient
    .from("memos")
    .select("*")
    .order("updated_at", { ascending: false });

  if (error) throw error;
  return data;
}

export async function createMemo(): Promise<Memo> {
  const { data, error } = await supabaseBrowserClient
    .from("memos")
    .insert({ title: "", content: "", tags: [], category: "기타" })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateMemo(
  memoId: string,
  fields: Partial<
    Pick<Memo, "title" | "content" | "original_content" | "tags" | "category">
  >,
): Promise<void> {
  const { error } = await supabaseBrowserClient
    .from("memos")
    .update({ ...fields, updated_at: new Date().toISOString() })
    .eq("id", memoId);

  if (error) throw error;
}

export async function deleteMemo(memoId: string): Promise<void> {
  const { error } = await supabaseBrowserClient
    .from("memos")
    .delete()
    .eq("id", memoId);

  if (error) throw error;
}
