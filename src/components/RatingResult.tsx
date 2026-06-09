import { useGameStore } from "../hooks/useGameStore";
import { getGradeColor, getGradeBg } from "../utils/rating";
import { cn } from "../lib/utils";

export function RatingResult() {
  const { rating, actions } = useGameStore();

  if (!rating) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-sauce-500/50 backdrop-blur-sm">
      <div
        className={cn(
          "w-full max-w-md rounded-3xl p-8 border-4 shadow-2xl animate-bounce-in",
          getGradeBg(rating.grade),
        )}
      >
        <div className="text-center">
          <div className="text-6xl mb-2">
            {rating.grade === "A"
              ? "🏆"
              : rating.grade === "B"
                ? "🥇"
                : rating.grade === "C"
                  ? "🥈"
                  : rating.grade === "D"
                    ? "🥉"
                    : "💪"}
          </div>

          <div
            className={cn(
              "text-8xl font-display mb-3",
              getGradeColor(rating.grade),
            )}
          >
            {rating.grade}
          </div>

          <div className="text-xl font-bold text-sauce-500 mb-5">
            {rating.message}
          </div>

          <div className="bg-white/70 rounded-2xl p-4 mb-5 text-left space-y-2">
            <div className="flex justify-between">
              <span className="text-sauce-500/70">你的平均等待时间：</span>
              <span className="font-bold text-sauce-500">
                {rating.averageWaitTime.toFixed(1)}秒
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sauce-500/70">最优平均等待时间：</span>
              <span className="font-bold text-fresh-500">
                {rating.optimalAverageWaitTime.toFixed(1)}秒
              </span>
            </div>
            <div className="flex justify-between border-t border-sauce-500/10 pt-2">
              <span className="text-sauce-500/70">差距：</span>
              <span
                className={cn(
                  "font-bold",
                  rating.difference <= 0.01
                    ? "text-fresh-500"
                    : "text-orange-500",
                )}
              >
                {rating.difference <= 0.01
                  ? "完美匹配！"
                  : `+${rating.difference.toFixed(1)}%`}
              </span>
            </div>
            {rating.failedOrders > 0 && (
              <div className="flex justify-between">
                <span className="text-red-500/70">失败订单：</span>
                <span className="font-bold text-red-500">
                  {rating.failedOrders} 单
                </span>
              </div>
            )}
            {rating.totalPenalty > 0 && (
              <div className="flex justify-between">
                <span className="text-red-500/70">扣分：</span>
                <span className="font-bold text-red-500">
                  -{rating.totalPenalty} 分
                </span>
              </div>
            )}
            <div className="flex justify-between border-t border-sauce-500/10 pt-2">
              <span className="text-sauce-500/70 font-bold">最终得分：</span>
              <span
                className={cn(
                  "font-bold text-xl",
                  rating.finalScore >= 80
                    ? "text-fresh-500"
                    : rating.finalScore >= 50
                      ? "text-pancake-600"
                      : "text-red-500",
                )}
              >
                {rating.finalScore.toFixed(0)} 分
              </span>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={actions.resetGame}
              className="flex-1 py-3 px-4 rounded-xl bg-white text-sauce-500 font-bold border-2 border-sauce-500/20 hover:bg-sauce-500/5 transition-colors"
            >
              🔄 重新排
            </button>
            <button
              onClick={actions.generateOrders}
              className="flex-1 py-3 px-4 rounded-xl bg-pancake-500 text-white font-bold shadow-md hover:bg-pancake-600 active:scale-95 transition-all"
            >
              🎲 换一批
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
