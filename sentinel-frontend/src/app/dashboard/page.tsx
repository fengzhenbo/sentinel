"use client";

import { useEffect, useState } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { dashboardApi, traderApi } from "@/lib/api";
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  Activity,
  BarChart3,
  Clock,
  CheckCircle2,
  Bot,
  Play,
  Pause,
  ChevronRight,
  Zap,
  Target,
  AlertCircle,
} from "lucide-react";

interface Trader {
  id: number;
  traderName: string;
  aiModelId: number;
  exchangeAccountId: number;
  strategyId: number;
  tradingPairs: string;
  runningStatus: number;
  totalPnl: number;
  tradeCount: number;
  leverage: number;
  marginMode: string;
}

interface TraderStats {
  totalAssets: number;
  dailyPnl: number;
  dailyPnlPercent: number;
  availableBalance: number;
  positionStatus: string;
  marginUsageRate: number;
  totalTrades: number;
  winRate: number;
  profitFactor: number;
  totalPnl: number;
}

interface Trade {
  id: number;
  symbol: string;
  side: string;
  entryPrice: number;
  exitPrice: number;
  quantity: number;
  pnl: number;
  fee: number;
  status: string;
  closeTime: string;
  tradeTime?: string;
}

interface AiDecision {
  id: number;
  symbol: string;
  action: string;
  reasoning: string;
  status: string;
  createdAt: string;
}

export default function DashboardPage() {
  const [traders, setTraders] = useState<Trader[]>([]);
  const [selectedTraderId, setSelectedTraderId] = useState<number | null>(null);
  const [traderStats, setTraderStats] = useState<TraderStats | null>(null);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [decisions, setDecisions] = useState<AiDecision[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTraders();
  }, []);

  useEffect(() => {
    if (selectedTraderId) {
      loadTraderData(selectedTraderId);
    }
  }, [selectedTraderId]);

  const loadTraders = async () => {
    try {
      const res = await traderApi.getTraders();
      if (res.code === 200 && res.data?.length > 0) {
        setTraders(res.data);
        setSelectedTraderId(res.data[0].id);
      } else {
        // Mock data for demo
        const mockTraders: Trader[] = [
          { id: 1, traderName: "BTC趋势跟踪", aiModelId: 1, exchangeAccountId: 1, strategyId: 1, tradingPairs: '["BTCUSDT"]', runningStatus: 1, totalPnl: 2580.45, tradeCount: 156, leverage: 5, marginMode: "cross" },
          { id: 2, traderName: "ETH网格交易", aiModelId: 1, exchangeAccountId: 1, strategyId: 2, tradingPairs: '["ETHUSDT"]', runningStatus: 1, totalPnl: 1250.32, tradeCount: 89, leverage: 3, marginMode: "isolated" },
          { id: 3, traderName: "多币种动量", aiModelId: 2, exchangeAccountId: 1, strategyId: 3, tradingPairs: '["BTCUSDT","ETHUSDT","SOLUSDT"]', runningStatus: 0, totalPnl: -320.18, tradeCount: 45, leverage: 2, marginMode: "cross" },
        ];
        setTraders(mockTraders);
        setSelectedTraderId(mockTraders[0].id);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const loadTraderData = async (traderId: number) => {
    try {
      const [tradesRes, decisionsRes] = await Promise.all([
        dashboardApi.getTrades(20),
        dashboardApi.getAiDecisions(10),
      ]);
      
      if (tradesRes.code === 200) setTrades(tradesRes.data || []);
      if (decisionsRes.code === 200) setDecisions(decisionsRes.data || []);
      
      // Generate mock stats based on trader
      const trader = traders.find(t => t.id === traderId);
      if (trader) {
        setTraderStats({
          totalAssets: 10000 + trader.totalPnl,
          dailyPnl: trader.totalPnl * 0.05,
          dailyPnlPercent: (trader.totalPnl * 0.05 / 10000) * 100,
          availableBalance: 10000 + trader.totalPnl - 2000,
          positionStatus: trader.runningStatus === 1 ? "Active" : "Inactive",
          marginUsageRate: trader.runningStatus === 1 ? 32.5 : 0,
          totalTrades: trader.tradeCount,
          winRate: trader.totalPnl > 0 ? 62.5 : 45.2,
          profitFactor: trader.totalPnl > 0 ? 1.85 : 0.82,
          totalPnl: trader.totalPnl,
        });
      }
    } catch (error) {
      console.error(error);
    }
  };

  const selectedTrader = traders.find(t => t.id === selectedTraderId);

  const formatNumber = (num: number, decimals = 2) => {
    if (num === null || num === undefined) return "-";
    return new Intl.NumberFormat("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(num);
  };

  const getTradingPairs = (pairsJson: string) => {
    try {
      const pairs = JSON.parse(pairsJson);
      return Array.isArray(pairs) ? pairs : [];
    } catch {
      return [];
    }
  };

  // Mock decisions for selected trader
  const mockDecisions = [
    { id: 1, symbol: "BTCUSDT", action: "HOLD", status: "SUCCESS", reasoning: "市场处于整理阶段，等待突破信号", createdAt: new Date().toISOString() },
    { id: 2, symbol: "ETHUSDT", action: "BUY", status: "SUCCESS", reasoning: "RSI超卖，MACD金叉形成", createdAt: new Date(Date.now() - 3600000).toISOString() },
    { id: 3, symbol: "BTCUSDT", action: "SELL", status: "SUCCESS", reasoning: "达到止盈目标，锁定利润", createdAt: new Date(Date.now() - 7200000).toISOString() },
  ];

  const mockTrades = [
    { id: 1, symbol: "BTCUSDT", side: "LONG", entryPrice: 83420.50, exitPrice: 84210.80, pnl: 125.32, status: "CLOSED", tradeTime: "2026-03-12 09:32" },
    { id: 2, symbol: "ETHUSDT", side: "SHORT", entryPrice: 1980.00, exitPrice: 2002.30, pnl: -45.18, status: "CLOSED", tradeTime: "2026-03-12 10:15" },
    { id: 3, symbol: "SOLUSDT", side: "LONG", entryPrice: 124.60, exitPrice: 126.90, pnl: 89.65, status: "CLOSED", tradeTime: "2026-03-12 11:04" },
  ];

  const displayDecisions = decisions.length > 0 ? decisions : mockDecisions;
  const displayTrades = trades.length > 0 ? trades : mockTrades;

  // Calculate global stats
  const globalStats = {
    totalAssets: traders.reduce((sum, t) => sum + 10000 + t.totalPnl, 0),
    totalPnl: traders.reduce((sum, t) => sum + t.totalPnl, 0),
    activeTraders: traders.filter(t => t.runningStatus === 1).length,
    totalTraders: traders.length,
  };

  return (
    <div className="flex min-h-screen bg-transparent" style={{ position: "relative", zIndex: 10 }}>
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <div className="p-8 space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-3xl font-bold">仪表盘</h1>
            <p className="text-muted-foreground mt-1">监控您的 AI 交易员表现</p>
          </div>

          {/* Global Overview - Compact */}
          <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
            <Card className="bg-muted/30">
              <CardContent className="pt-4 pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">总资产</p>
                    <p className="text-xl font-bold">${formatNumber(globalStats.totalAssets, 0)}</p>
                  </div>
                  <Wallet className="h-5 w-5 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-muted/30">
              <CardContent className="pt-4 pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">累计盈亏</p>
                    <p className={`text-xl font-bold ${globalStats.totalPnl >= 0 ? "text-success" : "text-destructive"}`}>
                      {globalStats.totalPnl >= 0 ? "+" : ""}${formatNumber(globalStats.totalPnl, 0)}
                    </p>
                  </div>
                  {globalStats.totalPnl >= 0 ? (
                    <TrendingUp className="h-5 w-5 text-success" />
                  ) : (
                    <TrendingDown className="h-5 w-5 text-destructive" />
                  )}
                </div>
              </CardContent>
            </Card>
            <Card className="bg-muted/30">
              <CardContent className="pt-4 pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">运行中</p>
                    <p className="text-xl font-bold">{globalStats.activeTraders}/{globalStats.totalTraders}</p>
                  </div>
                  <Bot className="h-5 w-5 text-primary" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-muted/30">
              <CardContent className="pt-4 pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">总交易数</p>
                    <p className="text-xl font-bold">{traders.reduce((sum, t) => sum + t.tradeCount, 0)}</p>
                  </div>
                  <Activity className="h-5 w-5 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content - Trader-centric Layout */}
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left: Trader List */}
            <div className="lg:col-span-3 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-medium text-muted-foreground">AI 交易员</h2>
                <span className="text-xs text-muted-foreground">{traders.length} 个</span>
              </div>
              <div className="space-y-2">
                {traders.map((trader) => (
                  <div
                    key={trader.id}
                    className={`p-3 rounded-xl cursor-pointer transition-all ${
                      selectedTraderId === trader.id
                        ? "bg-primary/10 border border-primary ring-1 ring-primary/20"
                        : "bg-card border border-border hover:bg-muted/50"
                    }`}
                    onClick={() => setSelectedTraderId(trader.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`p-1.5 rounded-lg ${trader.runningStatus === 1 ? "bg-success/10" : "bg-muted"}`}>
                          <Bot className={`h-4 w-4 ${trader.runningStatus === 1 ? "text-success" : "text-muted-foreground"}`} />
                        </div>
                        <div>
                          <p className="font-medium text-sm">{trader.traderName}</p>
                          <div className="flex items-center gap-1 mt-0.5">
                            {trader.runningStatus === 1 ? (
                              <span className="flex items-center gap-1 text-xs text-success">
                                <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                                运行中
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground" />
                                已停止
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`text-sm font-semibold ${trader.totalPnl >= 0 ? "text-success" : "text-destructive"}`}>
                          {trader.totalPnl >= 0 ? "+" : ""}{formatNumber(trader.totalPnl, 0)}
                        </p>
                        <p className="text-xs text-muted-foreground">{trader.tradeCount}笔</p>
                      </div>
                    </div>
                    {selectedTraderId === trader.id && (
                      <div className="mt-3 pt-3 border-t border-border/50 flex flex-wrap gap-1">
                        {getTradingPairs(trader.tradingPairs).map((pair: string) => (
                          <span key={pair} className="px-2 py-0.5 rounded-md bg-muted text-xs">
                            {pair}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Selected Trader Details */}
            <div className="lg:col-span-9 space-y-4">
              {selectedTrader && traderStats ? (
                <>
                  {/* Trader Header */}
                  <Card>
                    <CardContent className="pt-4 pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-xl ${selectedTrader.runningStatus === 1 ? "bg-success/10" : "bg-muted"}`}>
                            <Bot className={`h-6 w-6 ${selectedTrader.runningStatus === 1 ? "text-success" : "text-muted-foreground"}`} />
                          </div>
                          <div>
                            <h2 className="text-lg font-semibold">{selectedTrader.traderName}</h2>
                            <div className="flex items-center gap-3 text-sm text-muted-foreground mt-0.5">
                              <span>{selectedTrader.leverage}x 杠杆</span>
                              <span>{selectedTrader.marginMode === "cross" ? "全仓" : "逐仓"}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {selectedTrader.runningStatus === 1 ? (
                            <Button variant="outline" size="sm">
                              <Pause className="h-4 w-4 mr-1" />
                              暂停
                            </Button>
                          ) : (
                            <Button size="sm">
                              <Play className="h-4 w-4 mr-1" />
                              启动
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Trader Stats Grid */}
                  <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
                    <Card>
                      <CardContent className="pt-4 pb-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs text-muted-foreground">账户权益</p>
                            <p className="text-2xl font-bold">${formatNumber(traderStats.totalAssets, 0)}</p>
                          </div>
                          <Wallet className="h-5 w-5 text-primary" />
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="pt-4 pb-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs text-muted-foreground">累计盈亏</p>
                            <p className={`text-2xl font-bold ${traderStats.totalPnl >= 0 ? "text-success" : "text-destructive"}`}>
                              {traderStats.totalPnl >= 0 ? "+" : ""}${formatNumber(traderStats.totalPnl, 0)}
                            </p>
                          </div>
                          {traderStats.totalPnl >= 0 ? (
                            <TrendingUp className="h-5 w-5 text-success" />
                          ) : (
                            <TrendingDown className="h-5 w-5 text-destructive" />
                          )}
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="pt-4 pb-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs text-muted-foreground">胜率</p>
                            <p className={`text-2xl font-bold ${traderStats.winRate >= 50 ? "text-success" : "text-destructive"}`}>
                              {formatNumber(traderStats.winRate)}%
                            </p>
                          </div>
                          <Target className="h-5 w-5 text-muted-foreground" />
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="pt-4 pb-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs text-muted-foreground">盈亏比</p>
                            <p className={`text-2xl font-bold ${traderStats.profitFactor >= 1 ? "text-success" : "text-destructive"}`}>
                              {formatNumber(traderStats.profitFactor)}
                            </p>
                          </div>
                          <BarChart3 className="h-5 w-5 text-muted-foreground" />
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Secondary Stats */}
                  <div className="grid gap-3 grid-cols-4">
                    <div className="p-3 rounded-xl bg-muted/30 text-center">
                      <p className="text-xs text-muted-foreground">今日盈亏</p>
                      <p className={`text-lg font-semibold mt-1 ${traderStats.dailyPnl >= 0 ? "text-success" : "text-destructive"}`}>
                        {traderStats.dailyPnl >= 0 ? "+" : ""}${formatNumber(traderStats.dailyPnl, 0)}
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-muted/30 text-center">
                      <p className="text-xs text-muted-foreground">可用余额</p>
                      <p className="text-lg font-semibold mt-1">${formatNumber(traderStats.availableBalance, 0)}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-muted/30 text-center">
                      <p className="text-xs text-muted-foreground">保证金占用</p>
                      <p className="text-lg font-semibold mt-1">{formatNumber(traderStats.marginUsageRate)}%</p>
                    </div>
                    <div className="p-3 rounded-xl bg-muted/30 text-center">
                      <p className="text-xs text-muted-foreground">交易次数</p>
                      <p className="text-lg font-semibold mt-1">{traderStats.totalTrades}</p>
                    </div>
                  </div>

                  {/* AI Decisions & Trades */}
                  <div className="grid gap-4 lg:grid-cols-2">
                    {/* AI Decisions */}
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm flex items-center gap-2">
                          <Zap className="h-4 w-4 text-primary" />
                          AI 决策流
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3 max-h-64 overflow-auto">
                          {displayDecisions.map((decision) => (
                            <div key={decision.id} className="flex items-start gap-3 p-2.5 rounded-lg bg-muted/30">
                              <div className={`p-1.5 rounded-lg ${decision.status === "SUCCESS" ? "bg-success/10" : "bg-destructive/10"}`}>
                                <CheckCircle2 className={`h-3.5 w-3.5 ${decision.status === "SUCCESS" ? "text-success" : "text-destructive"}`} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="font-medium text-sm">{decision.symbol}</span>
                                  <span className={`text-xs px-1.5 py-0.5 rounded ${
                                    decision.action === "BUY" ? "bg-success/10 text-success" :
                                    decision.action === "SELL" ? "bg-destructive/10 text-destructive" :
                                    "bg-muted text-muted-foreground"
                                  }`}>
                                    {decision.action}
                                  </span>
                                </div>
                                <p className="text-xs text-muted-foreground mt-1 truncate">{decision.reasoning}</p>
                                <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  {new Date(decision.createdAt).toLocaleString("zh-CN")}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>

                    {/* Recent Trades */}
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm flex items-center gap-2">
                          <BarChart3 className="h-4 w-4 text-muted-foreground" />
                          最近交易
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2 max-h-64 overflow-auto">
                          {displayTrades.map((trade) => (
                            <div key={trade.id} className="flex items-center justify-between p-2.5 rounded-lg bg-muted/30">
                              <div className="flex items-center gap-3">
                                <div className={`p-1.5 rounded-lg ${trade.side === "LONG" ? "bg-success/10" : "bg-destructive/10"}`}>
                                  {trade.side === "LONG" ? (
                                    <TrendingUp className="h-3.5 w-3.5 text-success" />
                                  ) : (
                                    <TrendingDown className="h-3.5 w-3.5 text-destructive" />
                                  )}
                                </div>
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className="font-medium text-sm">{trade.symbol}</span>
                                    <span className={`text-xs ${trade.side === "LONG" ? "text-success" : "text-destructive"}`}>
                                      {trade.side}
                                    </span>
                                  </div>
                                  <p className="text-xs text-muted-foreground">
                                    {trade.entryPrice?.toLocaleString()} → {trade.exitPrice?.toLocaleString()}
                                  </p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className={`font-semibold text-sm ${trade.pnl >= 0 ? "text-success" : "text-destructive"}`}>
                                  {trade.pnl >= 0 ? "+" : ""}{formatNumber(trade.pnl)}
                                </p>
                                <p className="text-xs text-muted-foreground">{trade.tradeTime}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </>
              ) : (
                <Card className="h-full min-h-[400px]">
                  <CardContent className="flex flex-col items-center justify-center h-full py-12">
                    <div className="p-4 rounded-full bg-muted/50 mb-4">
                      <Bot className="h-10 w-10 text-muted-foreground" />
                    </div>
                    <p className="text-lg font-medium">暂无交易员</p>
                    <p className="text-sm text-muted-foreground mt-1">请先创建一个 AI 交易员</p>
                    <Button className="mt-4">
                      创建交易员
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
