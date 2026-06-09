## 1. 架构设计

纯前端单页应用，无需后端服务。

```mermaid
graph TD
    A["浏览器"] --> B["React 应用层"]
    B --> C["组件层 (订单卡片、时间轴、统计面板)"]
    B --> D["状态管理层 (Zustand)"]
    B --> E["工具函数层 (调度算法、评级计算)"]
    E --> F["核心算法 (SJF最优解计算、等待时间计算)"]
```

## 2. 技术说明

- **前端**：React@18 + TypeScript + Tailwind CSS@3 + Vite
- **状态管理**：Zustand
- **拖拽库**：@dnd-kit/core + @dnd-kit/sortable（轻量且支持React 18）
- **图标**：lucide-react
- **初始化工具**：vite-init

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 游戏主页面 |

## 4. 数据模型

### 4.1 类型定义

```typescript
// 配料类型
interface Topping {
  id: string;
  name: string;
  emoji: string;
  extraTime: number; // 额外制作时间（秒）
}

// 订单类型
interface Order {
  id: string;
  customerName: string;
  customerEmoji: string;
  toppings: Topping[];
  baseTime: number; // 基础制作时间
  totalTime: number; // 总制作时间
}

// 计算结果
interface ScheduleResult {
  orderId: string;
  startTime: number;
  endTime: number;
  waitTime: number; // 顾客等待时间 = 结束时间
}

// 评级结果
interface Rating {
  grade: 'A' | 'B' | 'C' | 'D' | 'E';
  averageWaitTime: number;
  optimalAverageWaitTime: number;
  difference: number; // 与最优解的差距百分比
}
```

### 4.2 状态管理

使用 Zustand 管理全局状态：

```typescript
interface GameState {
  orders: Order[];
  currentOrder: Order[]; // 当前排序后的订单
  isSubmitted: boolean;
  rating: Rating | null;
  optimalOrder: Order[]; // 最优排列
  actions: {
    generateOrders: () => void;
    reorderOrders: (newOrder: Order[]) => void;
    submitSchedule: () => void;
    showOptimal: () => void;
    resetGame: () => void;
  };
}
```

## 5. 核心算法

### 5.1 等待时间计算

- 每个顾客的等待时间 = 该订单开始制作前所有前置订单的制作时间之和 + 该订单自身制作时间
- 平均等待时间 = 所有顾客等待时间之和 / 订单数

### 5.2 最优解计算（短作业优先 SJF）

- 将所有订单按制作时间从小到大排序即为最优解
- 贪心算法：每次选择当前耗时最短的作业

### 5.3 评级规则

| 评级 | 条件（与最优解的差距） |
|------|----------------------|
| A | = 最优解（差距0%） |
| B | 差距 < 10% |
| C | 差距 < 25% |
| D | 差距 < 50% |
| E | 差距 ≥ 50% |

## 6. 项目结构

```
src/
├── components/
│   ├── OrderCard.tsx        # 可拖拽订单卡片
│   ├── OrderList.tsx        # 可排序列表容器
│   ├── Timeline.tsx         # 制作时间轴
│   ├── StatsPanel.tsx       # 实时统计面板
│   ├── RatingResult.tsx     # 评级结果展示
│   └── ControlPanel.tsx     # 游戏控制面板
├── hooks/
│   └── useGameStore.ts      # Zustand 状态管理
├── utils/
│   ├── orderGenerator.ts    # 订单生成器
│   ├── scheduler.ts         # 调度算法（等待时间、最优解）
│   └── rating.ts            # 评级计算
├── types/
│   └── index.ts             # 类型定义
├── pages/
│   └── Game.tsx             # 游戏主页面
├── App.tsx
├── main.tsx
└── index.css
```
