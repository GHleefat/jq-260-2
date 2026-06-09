import type { Rating } from '../types';

export interface RatingInput {
  currentAverage: number;
  optimalAverage: number;
  failedOrders: number;
  totalOrders: number;
  totalPenalty: number;
}

export function calculateRating(
  currentAverage: number,
  optimalAverage: number,
  extra?: { failedOrders?: number; totalOrders?: number; totalPenalty?: number },
): Rating {
  const failedOrders = extra?.failedOrders ?? 0;
  const totalOrders = extra?.totalOrders ?? 0;
  const totalPenalty = extra?.totalPenalty ?? 0;

  const baseDifference = optimalAverage === 0
    ? 0
    : ((currentAverage - optimalAverage) / optimalAverage) * 100;

  const failurePenaltyPercent = totalOrders > 0 ? (failedOrders / totalOrders) * 100 : 0;
  const difference = baseDifference + failurePenaltyPercent;

  const baseScore = Math.max(0, 100 - baseDifference);
  const finalScore = Math.max(0, baseScore - totalPenalty);

  let grade: Rating['grade'];
  let message: string;

  if (failedOrders > 0) {
    if (failedOrders >= totalOrders) {
      grade = 'E';
      message = '😢 所有订单都失败了！试试先补货，或者调整顺序？';
    } else if (difference >= 50) {
      grade = 'E';
      message = `😢 有 ${failedOrders} 单失败了，差距也比较大...`;
    } else if (difference >= 25) {
      grade = 'D';
      message = `😅 有 ${failedOrders} 单失败了，继续加油！`;
    } else {
      grade = 'C';
      message = `🤔 有 ${failedOrders} 单失败，但等待时间还不错！`;
    }
  } else if (difference <= 0.01) {
    grade = 'A';
    message = '完美！你是调度大师！🎉';
  } else if (difference < 10) {
    grade = 'B';
    message = '很棒！接近最优解了！👍';
  } else if (difference < 25) {
    grade = 'C';
    message = '不错，还有优化空间哦~ 🤔';
  } else if (difference < 50) {
    grade = 'D';
    message = '一般般，顾客等得有点久了 😅';
  } else {
    grade = 'E';
    message = '需要加油啦！试试短的先做？😢';
  }

  return {
    grade,
    averageWaitTime: currentAverage,
    optimalAverageWaitTime: optimalAverage,
    difference,
    message,
    failedOrders,
    totalPenalty,
    finalScore,
  };
}

export function getGradeColor(grade: Rating['grade']): string {
  const colors: Record<Rating['grade'], string> = {
    A: 'text-green-500',
    B: 'text-pancake-500',
    C: 'text-blue-500',
    D: 'text-orange-500',
    E: 'text-red-500',
  };
  return colors[grade];
}

export function getGradeBg(grade: Rating['grade']): string {
  const colors: Record<Rating['grade'], string> = {
    A: 'bg-green-100 border-green-400',
    B: 'bg-pancake-100 border-pancake-400',
    C: 'bg-blue-100 border-blue-400',
    D: 'bg-orange-100 border-orange-400',
    E: 'bg-red-100 border-red-400',
  };
  return colors[grade];
}
