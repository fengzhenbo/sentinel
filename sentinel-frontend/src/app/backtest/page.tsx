"use client";

import { useEffect, useState } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { backtestApi, strategyApi, traderApi } from "@/lib/api";
import { 
  Play, LineChart, TrendingUp, TrendingDown, Target, BarChart3, 
  Calendar, Wallet, Percent, Activity, ChevronRight, Clock
} from "lucide-react";

export default function BacktestPage() {
  const [strategies, setStrategies] = useState<any[]>([]);
  const [aiModels, setAiModels] = useState<any[]>([]);
  const [backtestTasks, setBacktestTasks] = useState<any[]>([]);
  const [selectedResult, setSelectedResult] = useState<any>(null);
  const [isRunning, setIsRunning] = useState(false);

  const [formData, setFormData] = useState({
    strategyId: "",
    aiModelId: "",
    symbol: "BTCUSDT",
    startDate: "2024-01-01",
    endDate: "2024-12-01",
    initialCapital: "10000",
    feeRate: "0.0004",
    slippage: "0.001",
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [strategiesRes, modelsRes, tasksRes] = await Promise.all([
        strategyApi.getStrategies(),
        traderApi.getAiModels(),
        backtestApi.getBacktestTasks(),
      ]);
      if (strategiesRes.code === 200) setStrategies(strategiesRes.data || []);
      if (modelsRes.code === 200) setAiModels(modelsRes.data || []);
      if (tasksRes.code === 200) {
        setBacktestTasks(tasksRes.data || []);
        if (tasksRes.data?.length > 0) {
          setSelectedResult(tasksRes.data[0]);
        }
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleRunBacktest = async () => {
    setIsRunning(true);
    try {
      const task = {
        strategyId: parseInt(formData.strategyId),
        aiModelId: parseInt(formData.aiModelId),
        symbol: formData.symbol,
        startDate: formData.startDate,
        endDate: formData.endDate,
        initialCapital: parseFloat(formData.initialCapital),
        feeRate: parseFloat(formData.feeRate),
        slippage: parseFloat(formData.slippage),
      };
      const res = await backtestApi.runBacktest(task);
      if (res.code === 200) {
        loadData();
        setSelectedResult(res.data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsRunning(false);
    }
  };

  const formatNumber = (num: number, decimals = 2) => {
    if (num === null || num === undefined) return "-";
    return new Intl.NumberFormat("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(num);
  };

  const getStrategyName = (id: number) => {
    const strategy = strategies.find(s => s.id === id);
    return strategy?.strategyName || "未知策略";
  };

  const getModelName = (id: number) => {
    const model = aiModels.find(m => m.id === id);
    return model?.modelProvider || "未知模型";
  };

  return (
    <div className="flex min-h-screen bg-transparent" style={{ position: "relative", zIndex: 10 }}>
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <div className="p-8 space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-3xl font-bold">策略回测</h1>
            <p className="text-muted-foreground mt-1">使用历史数据验证您的交易策略表现</p>
          </div>

          {/* Main Content - 3 Column Layout */}
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left: Backtest Config - Compact */}
            <div className="lg:col-span-3 space-y-4">
              <Card>
                <CardHeader className="pb-4">
                  <CardTitle className="text-base flex items-center gap-2">
                    <LineChart className="h-4 w-4 text-primary" />
                    回测配置
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Strategy & Model */}
                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <Label className="text-xs text-muted-foreground">策略</Label>
                      <Select
                        value={formData.strategyId}
                        onChange={(value) => setFormData({ ...formData, strategyId: value })}
                        placeholder="选择策略"
                        options={strategies.map((s) => ({ value: String(s.id), label: s.strategyName }))}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs text-muted-foreground">AI 模型</Label>
                      <Select
                        value={formData.aiModelId}
                        onChange={(value) => setFormData({ ...formData, aiModelId: value })}
                        placeholder="选择模型"
                        options={aiModels.map((m) => ({ value: String(m.id), label: m.modelProvider }))}
                      />
                    </div>
                  </div>

                  <div className="h-px bg-border" />

                  {/* Trading Params */}
                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <Label className="text-xs text-muted-foreground">交易对</Label>
                      <Input
                        value={formData.symbol}
                        onChange={(e) => setFormData({ ...formData, symbol: e.target.value })}
                        placeholder="BTCUSDT"
                        className="h-9"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1.5">
                        <Label className="text-xs text-muted-foreground">开始</Label>
                        <Input
                          type="date"
                          value={formData.startDate}
                          onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                          className="h-9 text-xs"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs text-muted-foreground">结束</Label>
                        <Input
                          type="date"
                          value={formData.endDate}
                          onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                          className="h-9 text-xs"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="h-px bg-border" />

                  {/* Capital & Fees */}
                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <Label className="text-xs text-muted-foreground">初始资金 (USDT)</Label>
                      <Input
                        type="number"
                        value={formData.initialCapital}
                        onChange={(e) => setFormData({ ...formData, initialCapital: e.target.value })}
                        className="h-9"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1.5">
                        <Label className="text-xs text-muted-foreground">手续费率</Label>
                        <Input
                          type="number"
                          step="0.0001"
                          value={formData.feeRate}
                          onChange={(e) => setFormData({ ...formData, feeRate: e.target.value })}
                          className="h-9 text-xs"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs text-muted-foreground">滑点</Label>
                        <Input
                          type="number"
                          step="0.001"
                          value={formData.slippage}
                          onChange={(e) => setFormData({ ...formData, slippage: e.target.value })}
                          className="h-9 text-xs"
                        />
                      </div>
                    </div>
                  </div>

                  <Button 
                    className="w-full" 
                    onClick={handleRunBacktest}
                    disabled={isRunning || !formData.strategyId}
                  >
                    {isRunning ? (
                      <>
                        <Activity className="h-4 w-4 mr-2 animate-pulse" />
                        运行中...
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 mr-2" />
                        开始回测
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Middle: Results Display */}
            <div className="lg:col-span-5 space-y-4">
              {selectedResult ? (
                <>
                  {/* Header Info */}
                  <Card>
                    <CardContent className="pt-4 pb-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">当前查看</p>
                          <p className="font-semibold">{selectedResult.symbol}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {selectedResult.startDate} ~ {selectedResult.endDate}
                          </p>
                        </div>
                        <div className={`px-3 py-1.5 rounded-full text-xs font-medium ${
                          selectedResult.status === 'COMPLETED' 
                            ? 'bg-success/10 text-success' 
                            : selectedResult.status === 'RUNNING'
                            ? 'bg-primary/10 text-primary'
                            : 'bg-muted text-muted-foreground'
                        }`}>
                          {selectedResult.status}
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Core Metrics - Hero Cards */}
                  <div className="grid gap-4 grid-cols-2">
                    <Card className="bg-card border-border">
                      <CardContent className="pt-5 pb-4">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">总收益率</p>
                            <p className={`text-3xl font-bold ${
                              selectedResult.totalPnl >= 0 ? "text-success" : "text-destructive"
                            }`}>
                              {selectedResult.totalPnl >= 0 ? "+" : ""}{formatNumber(selectedResult.totalPnlPercent)}%
                            </p>
                          </div>
                          <div className={`p-2 rounded-lg ${
                            selectedResult.totalPnl >= 0 ? "bg-success/10" : "bg-destructive/10"
                          }`}>
                            {selectedResult.totalPnl >= 0 ? (
                              <TrendingUp className="h-5 w-5 text-success" />
                            ) : (
                              <TrendingDown className="h-5 w-5 text-destructive" />
                            )}
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground mt-2">
                          净利润 ${formatNumber(selectedResult.totalPnl)}
                        </p>
                      </CardContent>
                    </Card>

                    <Card className="bg-card border-border">
                      <CardContent className="pt-5 pb-4">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">最终权益</p>
                            <p className="text-3xl font-bold">
                              ${formatNumber(selectedResult.finalEquity, 0)}
                            </p>
                          </div>
                          <div className="p-2 rounded-lg bg-primary/10">
                            <Wallet className="h-5 w-5 text-primary" />
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground mt-2">
                          初始 ${formatNumber(selectedResult.initialCapital || 10000, 0)}
                        </p>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Detailed Metrics Grid */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">详细指标</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid gap-3 grid-cols-2">
                        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                          <div className="flex items-center gap-2">
                            <Activity className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground">夏普比率</span>
                          </div>
                          <span className="font-semibold">{formatNumber(selectedResult.sharpeRatio)}</span>
                        </div>
                        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                          <div className="flex items-center gap-2">
                            <TrendingDown className="h-4 w-4 text-destructive" />
                            <span className="text-sm text-muted-foreground">最大回撤</span>
                          </div>
                          <span className="font-semibold text-destructive">{formatNumber(selectedResult.maxDrawdown)}%</span>
                        </div>
                        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                          <div className="flex items-center gap-2">
                            <Target className="h-4 w-4 text-success" />
                            <span className="text-sm text-muted-foreground">胜率</span>
                          </div>
                          <span className="font-semibold text-success">{formatNumber(selectedResult.winRate)}%</span>
                        </div>
                        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                          <div className="flex items-center gap-2">
                            <BarChart3 className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground">交易次数</span>
                          </div>
                          <span className="font-semibold">{selectedResult.totalTrades}</span>
                        </div>
                        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30 col-span-2">
                          <div className="flex items-center gap-2">
                            <Percent className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground">盈亏比</span>
                          </div>
                          <span className="font-semibold">{formatNumber(selectedResult.profitFactor)}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </>
              ) : (
                <Card className="h-full min-h-[400px]">
                  <CardContent className="flex flex-col items-center justify-center h-full py-12">
                    <div className="p-4 rounded-full bg-muted/50 mb-4">
                      <LineChart className="h-10 w-10 text-muted-foreground" />
                    </div>
                    <p className="text-lg font-medium">暂无回测结果</p>
                    <p className="text-sm text-muted-foreground mt-1">配置参数并运行回测查看结果</p>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Right: History List */}
            <div className="lg:col-span-4">
              <Card className="h-full">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      回测历史
                    </CardTitle>
                    <span className="text-xs text-muted-foreground">{backtestTasks.length} 条记录</span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2 max-h-[600px] overflow-y-auto">
                  {backtestTasks.length > 0 ? (
                    backtestTasks.map((task) => (
                      <div
                        key={task.id}
                        className={`p-3 rounded-xl cursor-pointer transition-all ${
                          selectedResult?.id === task.id 
                            ? "bg-primary/10 border border-primary ring-1 ring-primary/20" 
                            : "bg-muted/30 hover:bg-muted/50 border border-transparent"
                        }`}
                        onClick={() => setSelectedResult(task)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className={`p-1.5 rounded-lg ${
                              task.totalPnl >= 0 ? "bg-success/10" : "bg-destructive/10"
                            }`}>
                              {task.totalPnl >= 0 ? (
                                <TrendingUp className="h-4 w-4 text-success" />
                              ) : (
                                <TrendingDown className="h-4 w-4 text-destructive" />
                              )}
                            </div>
                            <div>
                              <p className="font-medium text-sm">{task.symbol}</p>
                              <p className="text-xs text-muted-foreground">
                                {task.startDate} ~ {task.endDate}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className={`font-bold text-sm ${
                              task.totalPnl >= 0 ? "text-success" : "text-destructive"
                            }`}>
                              {task.totalPnl >= 0 ? "+" : ""}{formatNumber(task.totalPnlPercent)}%
                            </p>
                            <p className="text-xs text-muted-foreground">{task.status}</p>
                          </div>
                        </div>
                        {selectedResult?.id === task.id && (
                          <div className="mt-2 pt-2 border-t border-border/50 grid grid-cols-3 gap-2 text-xs">
                            <div>
                              <p className="text-muted-foreground">胜率</p>
                              <p className="font-medium text-success">{formatNumber(task.winRate)}%</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">回撤</p>
                              <p className="font-medium text-destructive">{formatNumber(task.maxDrawdown)}%</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">交易</p>
                              <p className="font-medium">{task.totalTrades}次</p>
                            </div>
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                      <Clock className="h-8 w-8 text-muted-foreground mb-3" />
                      <p className="text-sm text-muted-foreground">暂无回测记录</p>
                      <p className="text-xs text-muted-foreground mt-1">运行回测后将在此显示</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
