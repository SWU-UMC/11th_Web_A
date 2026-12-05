import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useAuthStore } from "@/stores/auth-store";
import { useBookmarkStore } from "@/stores/bookmark-store";
import { checkNicknameDuplicate } from "@/api/members/check-nickname-duplicate";
import { ProfileAvatar } from "@/components/my-page/profile-avatar";
import type { MemberInfo } from "@/api/members/me";
import { meQueryKey, useMeQuery } from "@/hooks/use-me-query";
import { useUpdateMeMutation } from "@/hooks/use-update-me-mutation";

const labelClass = "mb-2 block text-sm font-bold text-gray-900";
const inputClass =
  "h-11 w-full rounded-lg border bg-white px-4 text-[15px] text-gray-900 outline-none transition-colors focus:border-blue-600";

export function MyPageEdit() {
  const { data: user, isError } = useMeQuery();

  if (!user) {
    return <p role="status">{isError ? "내 정보를 불러오지 못했어요." : "내 정보를 불러오는 중이에요."}</p>;
  }

  return <MyPageEditForm user={user} />;
}

function MyPageEditForm({ user }: { user: MemberInfo }) {
  const setAccessToken = useAuthStore((state) => state.setAccessToken);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const updateMeMutation = useUpdateMeMutation();

  const [nicknameInput, setNicknameInput] = useState(user.nickname);
  const [isChecking, setIsChecking] = useState(false);

  const nickname = nicknameInput.trim();
  const canSubmit = nickname.length >= 2 && nickname.length <= 12;
  const showNicknameError = nicknameInput.length > 0 && !canSubmit;

  const handleCheckDuplicate = async () => {
    if (!canSubmit || isChecking) return;
    if (nickname === user.nickname) {
      alert("현재 사용 중인 닉네임이에요.");
      return;
    }

    setIsChecking(true);
    try {
      const { available } = await checkNicknameDuplicate(nickname);
      alert(
        available ? "사용할 수 있는 닉네임이에요." : "이미 사용 중인 닉네임이에요.",
      );
    } catch {
      alert("중복 확인에 실패했어요. 다시 시도해 주세요.");
    } finally {
      setIsChecking(false);
    }
  };

  const handleSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit || updateMeMutation.isPending) return;

    updateMeMutation.mutate({ nickname });
  };

  const handleWithdraw = () => {
    if (!window.confirm("정말 탈퇴하시겠어요? 이 작업은 되돌릴 수 없어요.")) return;

    // TODO: 회원 탈퇴 API 연결
    useBookmarkStore.setState({ bookmarkedMovieIds: [] });
    setAccessToken(null);
    queryClient.removeQueries({ queryKey: meQueryKey, exact: true });
    navigate({ to: "/" });
  };

  return (
    <div className="flex min-h-[calc(100vh-65px)] flex-col bg-gray-50">
      <main className="mx-auto flex w-full max-w-300 flex-1 flex-col px-6 pt-8 pb-8">
        <form
          id="profile-form"
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-col"
        >
          {/* 제목 + 저장 버튼 */}
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-4xl font-extrabold tracking-tight text-gray-900">
                내 정보 수정
              </h1>
              <p className="mt-3 text-sm text-gray-500">
                닉네임을 변경할 수 있어요.
              </p>
            </div>
            <button
              type="submit"
              disabled={!canSubmit || updateMeMutation.isPending}
              className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {updateMeMutation.isPending ? "저장 중" : "저장"}
            </button>
          </div>

          <div className="mt-10 grid grid-cols-2">
            {/* 왼쪽: 프로필 이미지 */}
            <div className="flex flex-col items-center pt-4">
              <ProfileAvatar src={null} />
              <p className="mt-2 text-base font-bold text-gray-900">프로필 이미지</p>
            </div>

            {/* 오른쪽: 닉네임 / 이메일 */}
            <div className="flex flex-col gap-5">
              <div>
                <label htmlFor="nickname" className={labelClass}>닉네임</label>
                <div className="relative">
                  <input
                    id="nickname"
                    type="text"
                    placeholder="2–12자"
                    value={nicknameInput}
                    disabled={isChecking || updateMeMutation.isPending}
                    onChange={(e) => setNicknameInput(e.target.value)}
                    className={`${inputClass} pr-24 ${
                      showNicknameError ? "border-red-500" : "border-gray-200"
                    }`}
                  />
                  <button
                    type="button"
                    disabled={!canSubmit || isChecking || updateMeMutation.isPending}
                    onClick={handleCheckDuplicate}
                    className="absolute top-1/2 right-4 -translate-y-1/2 text-sm font-bold text-blue-600 hover:text-blue-700 disabled:opacity-50"
                  >
                    {isChecking ? "확인 중" : "중복 확인"}
                  </button>
                </div>
                {showNicknameError && (
                  <p className="mt-1.5 text-xs text-red-500">
                    닉네임은 2~12자로 입력해 주세요
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="email" className={labelClass}>이메일</label>
                <input
                  id="email"
                  type="email"
                  value={user.email}
                  readOnly
                  className={`${inputClass} border-gray-200`}
                />
              </div>
            </div>
          </div>
        </form>

        {/* 회원 탈퇴 영역 (하단 고정) */}
        <section className="mt-auto flex items-center justify-between rounded-xl border border-red-500 bg-red-50 px-6 py-5">
          <div>
            <h2 className="text-base font-bold text-red-600">회원 탈퇴</h2>
            <p className="mt-1 text-xs text-red-600">
              탈퇴하면 작성한 평점, 후기와 즐겨찾기가 모두 삭제되며 복구할 수 없습니다.
            </p>
          </div>
          <button
            type="button"
            disabled={updateMeMutation.isPending}
            onClick={handleWithdraw}
            className="rounded-lg border border-red-500 bg-white px-5 py-3 text-sm font-bold text-red-600 transition-colors hover:bg-red-100"
          >
            회원 탈퇴
          </button>
        </section>
      </main>
    </div>
  );
}
