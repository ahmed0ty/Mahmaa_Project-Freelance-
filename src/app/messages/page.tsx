import type { Metadata } from "next";
import { ChatView } from "@/components/screens/ChatView";
import { ScreenFrame } from "@/components/screens/ScreenFrame";
import s from "@/components/screens/screens.module.css";
import { getThreadMessages, getThreads } from "@/lib/services-app";

export const metadata: Metadata = { title: "الرسائل والمحادثات" };

export default async function MessagesPage() {
  const threads = await getThreads();
  const entries = await Promise.all(
    threads.map(async (t) => [t.id, await getThreadMessages(t.id)] as const),
  );
  const messagesByThread = Object.fromEntries(entries);

  return (
    <ScreenFrame activeIndex={0}>
      <div className={s.head}>
        <div>
          <h1 className={s.h1}>الرسائل والمحادثات</h1>
          <div className={s.sub}>تواصل مع العميل أو المستقل داخل المنصة</div>
        </div>
      </div>
      <ChatView threads={threads} messagesByThread={messagesByThread} initialThreadId={threads[0]?.id ?? ""} />
    </ScreenFrame>
  );
}
