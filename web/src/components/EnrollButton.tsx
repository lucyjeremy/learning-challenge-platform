"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { enrollAction } from "@/server/actions";
import { safeAction, TAP_FAIL } from "@/lib/safe-action";

/** 신청 버튼. 서버에 신청을 저장하고, 성공하면 화면을 새로 불러와요. */
export function EnrollButton({ id, startDate, className = "" }: { id: string; startDate: string; className?: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");

  function enroll() {
    setError("");
    start(async () => {
      const r = await safeAction(enrollAction(id), TAP_FAIL);
      if (r.ok) router.refresh();
      else setError(r.message);
    });
  }

  return (
    <div className={className}>
      <button
        type="button"
        onClick={enroll}
        disabled={pending}
        className="inline-flex h-11 w-full items-center justify-center rounded-sm bg-blue-50 px-5 text-[14px] font-bold disabled:opacity-60"
      >
        {pending ? "신청하는 중이에요" : "신청하기"}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-[13px] text-accent-soft">
          {error}
        </p>
      )}
      {/* 정원 마감·모집 끝 안내("…둘러볼까요?")에는 바로 갈 길을 같이 보여 줘요 (AC-02) */}
      {error.endsWith("둘러볼까요?") && <BrowseOthers />}
      <p className="mt-2 text-center text-[12px] text-grey-40">{startDate} 0시에 Day 1이 열려요.</p>
    </div>
  );
}

/** 신청할 수 없을 때 지금 모집 중인 다른 챌린지로 가는 길 */
export function BrowseOthers() {
  return (
    <Link href="/#explore" className="mt-2 inline-flex min-h-11 w-full items-center justify-center text-[13px] font-bold text-grey-20 underline underline-offset-4">
      다른 챌린지 둘러보기
    </Link>
  );
}
