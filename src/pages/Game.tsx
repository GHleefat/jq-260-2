import { useGameStore } from '../hooks/useGameStore';
import { OrderList } from '../components/OrderList';
import { Timeline } from '../components/Timeline';
import { StatsPanel } from '../components/StatsPanel';
import { RatingResult } from '../components/RatingResult';
import { ControlPanel } from '../components/ControlPanel';
import { HelpModal } from '../components/HelpModal';

export default function Game() {
  const { isSubmitted, showOptimalHint } = useGameStore();

  return (
    <div className="min-h-screen py-6 px-4">
      <div className="max-w-5xl mx-auto">
        <header className="text-center mb-8">
          <div className="relative inline-block">
            <div className="absolute -top-2 left-1/2 -translate-x-1/2 text-4xl opacity-60 animate-steam" style={{ animationDelay: '0s' }}>💨</div>
            <div className="absolute -top-2 left-1/4 text-3xl opacity-50 animate-steam" style={{ animationDelay: '0.5s' }}>💨</div>
            <div className="absolute -top-2 right-1/4 text-3xl opacity-50 animate-steam" style={{ animationDelay: '1s' }}>💨</div>
            <h1 className="font-display text-5xl md:text-6xl text-sauce-500 relative">
              🥞 煎饼果子调度大师
            </h1>
          </div>
          <p className="mt-3 text-sauce-500/70 text-lg">
            合理安排制作顺序，让每位顾客少等一会儿！
          </p>
          <div className="mt-3 flex justify-center">
            <HelpModal />
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3 space-y-5">
            <div className="bg-white/50 backdrop-blur rounded-3xl p-5 border-2 border-pancake-200 shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-2xl text-sauce-500">
                  📋 订单列表
                  <span className="ml-2 text-sm font-body text-sauce-500/60">
                    （拖拽右侧手柄调整顺序）
                  </span>
                </h2>
              </div>
              <OrderList disabled={isSubmitted} />
            </div>

            {showOptimalHint && !isSubmitted && (
              <div className="bg-fresh-400/10 backdrop-blur rounded-3xl p-5 border-2 border-fresh-400/40 shadow-lg animate-float-up">
                <h2 className="font-display text-2xl text-fresh-500 mb-4">
                  💡 最优排列参考
                </h2>
                <OrderList disabled highlightOptimal />
              </div>
            )}

            <div>
              <Timeline showOptimal={false} />
            </div>

            {showOptimalHint && (
              <div className="animate-float-up">
                <Timeline showOptimal />
              </div>
            )}
          </div>

          <div className="lg:col-span-2 space-y-5">
            <div className="sticky top-4 space-y-5">
              <div className="bg-white/80 backdrop-blur rounded-3xl p-5 border-2 border-pancake-200 shadow-lg">
                <h2 className="font-display text-xl text-sauce-500 mb-4">📊 实时统计</h2>
                <StatsPanel />
              </div>

              <div className="bg-white/80 backdrop-blur rounded-3xl p-5 border-2 border-pancake-200 shadow-lg">
                <h2 className="font-display text-xl text-sauce-500 mb-4">🎮 游戏控制</h2>
                <ControlPanel />
              </div>

              <div className="bg-gradient-to-br from-pancake-100 to-pancake-200 rounded-3xl p-5 border-2 border-pancake-300 shadow-md">
                <h3 className="font-display text-lg text-sauce-500 mb-2">🧠 调度小知识</h3>
                <p className="text-sm text-sauce-500/80 leading-relaxed">
                  这个游戏对应计算机科学中的
                  <strong className="text-pancake-600"> 短作业优先（SJF）</strong>
                  调度算法。核心思想是：
                  <em className="text-sauce-600">优先处理耗时最短的任务</em>
                  ，可以使所有任务的平均等待时间最小化。
                </p>
              </div>
            </div>
          </div>
        </div>

        <footer className="mt-10 text-center text-sm text-sauce-500/50">
          煎饼果子调度大师 · 用游戏理解算法 🥞
        </footer>
      </div>

      <RatingResult />
    </div>
  );
}
