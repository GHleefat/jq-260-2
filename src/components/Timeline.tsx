import { calculateFullSchedule, getTotalTime } from "../utils/scheduler";
import { useGameStore } from "../hooks/useGameStore";
import { cn } from "../lib/utils";

const blockColors = [
  "bg-pancake-400",
  "bg-orange-400",
  "bg-amber-400",
  "bg-yellow-400",
  "bg-lime-400",
];

interface TimelineProps {
  showOptimal?: boolean;
}

export function Timeline({ showOptimal = false }: TimelineProps) {
  const { currentTasks, optimalOrder, inventory } = useGameStore();
  const tasks = showOptimal ? optimalOrder : currentTasks;
  const schedule = calculateFullSchedule(tasks, inventory);
  const total = Math.max(1, getTotalTime(tasks));

  return (
    <div className="bg-white/80 backdrop-blur rounded-2xl p-5 shadow-inner border border-pancake-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display text-lg text-sauce-500">
          {showOptimal ? "📊 最优制作时间线" : "📊 当前制作时间线"}
        </h3>
        <span className="text-sm text-sauce-500/70">
          总耗时{" "}
          <span className="font-bold text-pancake-600">
            {schedule.totalTime}秒
          </span>
          {schedule.restockEvents.length > 0 && (
            <span className="ml-2 text-blue-500">
              · 补货 {schedule.restockEvents.length} 次
            </span>
          )}
          {schedule.failedOrders > 0 && (
            <span className="ml-2 text-red-500">
              · ⚠️ 失败 {schedule.failedOrders} 单
            </span>
          )}
        </span>
      </div>

      <div className="relative h-16 rounded-xl overflow-hidden bg-pancake-50 border border-pancake-200">
        {schedule.restockEvents.map((ev, idx) => {
          const leftPercent = total > 0 ? (ev.startTime / total) * 100 : 0;
          const widthPercent =
            total > 0 ? ((ev.endTime - ev.startTime) / total) * 100 : 0;
          return (
            <div
              key={`restock-${idx}`}
              className="absolute top-0 h-full bg-blue-400 border-x-2 border-blue-500 transition-all duration-500 ease-out group cursor-pointer"
              style={{
                left: `${leftPercent}%`,
                width: `${widthPercent}%`,
              }}
            >
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="text-xs text-white font-bold px-1 truncate">
                  📦 {ev.emoji} 补货
                </span>
              </div>
              <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                <div className="bg-blue-500 text-white text-xs rounded-lg px-3 py-2 whitespace-nowrap shadow-lg">
                  <div className="font-bold">
                    📦 补货：{ev.emoji} {ev.name}
                  </div>
                  <div>开始: {ev.startTime}秒</div>
                  <div>完成: {ev.endTime}秒</div>
                </div>
                <div className="w-2 h-2 bg-blue-500 rotate-45 absolute -top-1 left-1/2 -translate-x-1/2"></div>
              </div>
            </div>
          );
        })}

        {schedule.results.map((r, index) => {
          const leftPercent = total > 0 ? (r.startTime / total) * 100 : 0;
          const widthPercent =
            total > 0 ? ((r.endTime - r.startTime) / total) * 100 : 0;
          return (
            <div
              key={r.orderId}
              className={cn(
                "absolute top-0 h-full transition-all duration-500 ease-out group cursor-pointer",
                r.isFailed
                  ? "bg-red-400 border-2 border-red-500"
                  : blockColors[index % blockColors.length],
              )}
              style={{
                left: `${leftPercent}%`,
                width: `${widthPercent}%`,
              }}
            >
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="text-xs text-white font-bold px-1 truncate">
                  {r.isFailed ? "❌ " : ""}
                  {r.order.customerEmoji} {r.endTime - r.startTime}秒
                </span>
              </div>

              <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                <div
                  className={cn(
                    "text-white text-xs rounded-lg px-3 py-2 whitespace-nowrap shadow-lg",
                    r.isFailed ? "bg-red-500" : "bg-sauce-500",
                  )}
                >
                  <div className="font-bold">
                    {r.order.customerEmoji} {r.order.customerName}
                    {r.isFailed && (
                      <span className="ml-1">
                        ❌ {r.failReason === "patience" ? "超时" : "缺货"}
                      </span>
                    )}
                  </div>
                  <div>开始: {r.startTime}秒</div>
                  <div>完成: {r.endTime}秒</div>
                  <div>
                    等待:{" "}
                    <span
                      className={cn(
                        "font-bold",
                        r.isFailed ? "text-red-200" : "text-pancake-300",
                      )}
                    >
                      {r.waitTime}秒
                    </span>
                    {" / 耐心 "}
                    {r.order.patience}秒
                  </div>
                </div>
                <div
                  className={cn(
                    "w-2 h-2 rotate-45 absolute -top-1 left-1/2 -translate-x-1/2",
                    r.isFailed ? "bg-red-500" : "bg-sauce-500",
                  )}
                ></div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex justify-between mt-8 text-xs text-sauce-500/60 font-mono">
        <span>0秒</span>
        <span>{Math.round(total / 2)}秒</span>
        <span>{total}秒</span>
      </div>

      <div className="mt-4 pt-4 border-t border-pancake-100">
        <div className="text-xs font-bold text-sauce-500/70 mb-2">
          各顾客等待时间：
        </div>
        <div className="flex flex-wrap gap-2">
          {schedule.results.map((r, index) => (
            <div
              key={r.orderId}
              className={cn(
                "inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs text-white/95",
                r.isFailed
                  ? "bg-red-500 line-through"
                  : blockColors[index % blockColors.length],
              )}
            >
              <span>{r.order.customerEmoji}</span>
              <span className="font-bold">
                {r.waitTime}秒 / {r.order.patience}秒
              </span>
              {r.isFailed && <span className="ml-0.5">❌</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
