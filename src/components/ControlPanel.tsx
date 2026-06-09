import { useGameStore } from '../hooks/useGameStore';
import { Shuffle, Lightbulb, Play, RefreshCw } from 'lucide-react';

export function ControlPanel() {
  const { isSubmitted, showOptimalHint, actions } = useGameStore();

  return (
    <div className="flex flex-wrap gap-3">
      <button
        onClick={actions.generateOrders}
        className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-sauce-500 font-bold border-2 border-pancake-200 hover:bg-pancake-50 hover:border-pancake-300 active:scale-95 transition-all shadow-sm"
      >
        <Shuffle size={18} />
        换一批订单
      </button>

      <button
        onClick={actions.toggleOptimalHint}
        className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl font-bold border-2 active:scale-95 transition-all shadow-sm ${
          showOptimalHint
            ? 'bg-fresh-500 text-white border-fresh-500 animate-pulse-glow'
            : 'bg-white text-sauce-500 border-pancake-200 hover:bg-pancake-50 hover:border-fresh-400'
        }`}
      >
        <Lightbulb size={18} />
        {showOptimalHint ? '隐藏最优解' : '提示最优解'}
      </button>

      {isSubmitted && (
        <button
          onClick={actions.resetGame}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-sauce-500 font-bold border-2 border-pancake-200 hover:bg-pancake-50 active:scale-95 transition-all shadow-sm"
        >
          <RefreshCw size={18} />
          重新排列
        </button>
      )}

      {!isSubmitted && (
        <button
          onClick={actions.submitSchedule}
          className="inline-flex items-center gap-2 px-8 py-3 rounded-xl bg-pancake-500 text-white font-bold shadow-lg hover:bg-pancake-600 active:scale-95 transition-all ml-auto"
        >
          <Play size={18} />
          提交排单
        </button>
      )}
    </div>
  );
}
