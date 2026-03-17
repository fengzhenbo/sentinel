"use client";

import { useEffect, useState } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { strategyApi } from "@/lib/api";
import { Plus, Save, Lightbulb, Settings, FileText, Target, Brain, X, Trash2, AlertTriangle, Coins, TrendingUp, Shield, ChevronRight, ChevronDown } from "lucide-react";

export default function StrategiesPage() {
  const [strategies, setStrategies] = useState<any[]>([]);
  const [selectedStrategy, setSelectedStrategy] = useState<any>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newStrategyName, setNewStrategyName] = useState("");
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [strategyToDelete, setStrategyToDelete] = useState<any>(null);
  
  // 折叠状态
  const [expandedSections, setExpandedSections] = useState({
    dataSources: false,
    indicators: false,
    riskParams: false,
    prompt: false,
  });

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const formatJson = (jsonString: string | null | undefined) => {
    if (!jsonString) return "暂未配置";
    try {
      const parsed = typeof jsonString === 'string' ? JSON.parse(jsonString) : jsonString;
      return JSON.stringify(parsed, null, 2);
    } catch {
      return jsonString;
    }
  };

  useEffect(() => {
    loadStrategies();
  }, []);

  const loadStrategies = async () => {
    try {
      const res = await strategyApi.getStrategies();
      if (res.code === 200) {
        setStrategies(res.data || []);
        if (res.data?.length > 0 && !selectedStrategy) {
          setSelectedStrategy(res.data[0]);
        }
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleCreateStrategy = async () => {
    try {
      const res = await strategyApi.createStrategy({ strategyName: newStrategyName });
      if (res.code === 200) {
        setShowCreateDialog(false);
        setNewStrategyName("");
        loadStrategies();
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleSaveStrategy = async () => {
    if (!selectedStrategy) return;
    try {
      await strategyApi.updateStrategy(selectedStrategy.id, selectedStrategy);
      loadStrategies();
    } catch (error) {
      console.error(error);
    }
  };

  const handlePublish = async () => {
    if (!selectedStrategy) return;
    try {
      await strategyApi.publishStrategy(selectedStrategy.id);
      loadStrategies();
    } catch (error) {
      console.error(error);
    }
  };

  const handleDeleteClick = (e: React.MouseEvent, strategy: any) => {
    e.stopPropagation();
    setStrategyToDelete(strategy);
    setShowDeleteDialog(true);
  };

  const handleConfirmDelete = async () => {
    if (!strategyToDelete) return;
    try {
      await strategyApi.deleteStrategy(strategyToDelete.id);
      setShowDeleteDialog(false);
      setStrategyToDelete(null);
      // 如果删除的是当前选中的策略，清空选中状态
      if (selectedStrategy?.id === strategyToDelete.id) {
        setSelectedStrategy(null);
      }
      loadStrategies();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="flex min-h-screen bg-transparent" style={{ position: "relative", zIndex: 10 }}>
      <Sidebar />
      <main className="flex-1 flex overflow-hidden">
        {/* Strategy List Sidebar */}
        <div className="w-64 border-r border-border p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">我的策略</h2>
            <Button variant="ghost" size="icon" onClick={() => setShowCreateDialog(true)}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <div className="space-y-2">
            {strategies.map((strategy) => (
              <div
                key={strategy.id}
                className={`p-3 rounded-xl cursor-pointer transition-colors ${
                  selectedStrategy?.id === strategy.id
                    ? "bg-primary/10 border border-primary"
                    : "bg-muted/50 hover:bg-muted"
                }`}
                onClick={() => setSelectedStrategy(strategy)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <Lightbulb className="h-4 w-4 text-primary flex-shrink-0" />
                    <span className="font-medium text-sm truncate">{strategy.strategyName}</span>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-7 w-7 flex-shrink-0"
                    onClick={(e) => handleDeleteClick(e, strategy)}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
                  </Button>
                </div>
                {strategy.description && (
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2 pl-6">
                    {strategy.description}
                  </p>
                )}
                <div className="flex items-center gap-2 mt-1 pl-6">
                  <span className={`text-xs px-2 py-0.5 rounded ${
                    strategy.status === 1 ? "bg-success/10 text-success" : "bg-muted text-muted-foreground"
                  }`}>
                    {strategy.status === 1 ? "已发布" : "草稿"}
                  </span>
                </div>
              </div>
            ))}
            {strategies.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">暂无策略</p>
            )}
          </div>
        </div>

        {/* Strategy Editor */}
        <div className="flex-1 overflow-auto p-6 space-y-6">
          {selectedStrategy ? (
            <>
              <div className="flex items-center justify-between">
                <div className="flex-1 mr-4">
                  <h1 className="text-2xl font-bold">{selectedStrategy.strategyName}</h1>
                  <textarea
                    className="w-full mt-2 rounded-lg border-0 bg-transparent px-0 py-1 text-sm text-muted-foreground resize-none focus:outline-none placeholder:text-muted-foreground/50"
                    placeholder="添加策略描述..."
                    rows={2}
                    value={selectedStrategy.description || ""}
                    onChange={(e) => setSelectedStrategy({
                      ...selectedStrategy,
                      description: e.target.value
                    })}
                  />
                </div>
                <div className="flex gap-2">
                  <Button 
                    variant="ghost" 
                    onClick={() => handleDeleteClick(new MouseEvent('click') as any, selectedStrategy)}
                    className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                  >
                    删除
                  </Button>
                  <Button variant="outline" onClick={handleSaveStrategy}>
                    <Save className="h-4 w-4 mr-2" />
                    保存配置
                  </Button>
                  <Button onClick={handlePublish}>
                    发布策略
                  </Button>
                </div>
              </div>

              {/* Collapsible Config Sections */}
              <div className="space-y-3">
                {/* 币种来源 */}
                <div 
                  className="rounded-xl border border-border bg-card overflow-hidden cursor-pointer"
                  onClick={() => toggleSection('dataSources')}
                >
                  <div className="flex items-center justify-between p-4 hover:bg-muted/30 transition-colors">
                    <div className="flex items-center gap-3">
                      <Coins className="h-5 w-5 text-amber-400" />
                      <span className="font-medium">币种来源</span>
                    </div>
                    {expandedSections.dataSources ? (
                      <ChevronDown className="h-5 w-5 text-muted-foreground" />
                    ) : (
                      <ChevronRight className="h-5 w-5 text-muted-foreground" />
                    )}
                  </div>
                  {expandedSections.dataSources && (
                    <div className="px-4 pb-4" onClick={(e) => e.stopPropagation()}>
                      <textarea
                        className="w-full h-40 rounded-lg border border-border bg-muted/30 px-3 py-2 text-sm font-mono resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                        placeholder='{"exchanges": ["binance", "okx"], "pairs": ["BTCUSDT", "ETHUSDT"]}'
                        value={selectedStrategy.dataSources || ""}
                        onChange={(e) => setSelectedStrategy({
                          ...selectedStrategy,
                          dataSources: e.target.value
                        })}
                      />
                    </div>
                  )}
                </div>

                {/* 技术指标 */}
                <div 
                  className="rounded-xl border border-border bg-card overflow-hidden cursor-pointer"
                  onClick={() => toggleSection('indicators')}
                >
                  <div className="flex items-center justify-between p-4 hover:bg-muted/30 transition-colors">
                    <div className="flex items-center gap-3">
                      <TrendingUp className="h-5 w-5 text-emerald-400" />
                      <span className="font-medium">技术指标</span>
                    </div>
                    {expandedSections.indicators ? (
                      <ChevronDown className="h-5 w-5 text-muted-foreground" />
                    ) : (
                      <ChevronRight className="h-5 w-5 text-muted-foreground" />
                    )}
                  </div>
                  {expandedSections.indicators && (
                    <div className="px-4 pb-4" onClick={(e) => e.stopPropagation()}>
                      <textarea
                        className="w-full h-40 rounded-lg border border-border bg-muted/30 px-3 py-2 text-sm font-mono resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                        placeholder='{"rsi": {"period": 14}, "macd": {"fast": 12, "slow": 26, "signal": 9}}'
                        value={selectedStrategy.indicators || ""}
                        onChange={(e) => setSelectedStrategy({
                          ...selectedStrategy,
                          indicators: e.target.value
                        })}
                      />
                    </div>
                  )}
                </div>

                {/* 风控参数 */}
                <div 
                  className="rounded-xl border border-border bg-card overflow-hidden cursor-pointer"
                  onClick={() => toggleSection('riskParams')}
                >
                  <div className="flex items-center justify-between p-4 hover:bg-muted/30 transition-colors">
                    <div className="flex items-center gap-3">
                      <Shield className="h-5 w-5 text-rose-400" />
                      <span className="font-medium">风控参数</span>
                    </div>
                    {expandedSections.riskParams ? (
                      <ChevronDown className="h-5 w-5 text-muted-foreground" />
                    ) : (
                      <ChevronRight className="h-5 w-5 text-muted-foreground" />
                    )}
                  </div>
                  {expandedSections.riskParams && (
                    <div className="px-4 pb-4" onClick={(e) => e.stopPropagation()}>
                      <textarea
                        className="w-full h-40 rounded-lg border border-border bg-muted/30 px-3 py-2 text-sm font-mono resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                        placeholder='{"maxDrawdown": 10, "dailyLossLimit": 5, "positionLimit": 3}'
                        value={selectedStrategy.riskParams || ""}
                        onChange={(e) => setSelectedStrategy({
                          ...selectedStrategy,
                          riskParams: e.target.value
                        })}
                      />
                    </div>
                  )}
                </div>

                {/* Prompt 编辑 */}
                <div 
                  className="rounded-xl border border-border bg-card overflow-hidden cursor-pointer"
                  onClick={() => toggleSection('prompt')}
                >
                  <div className="flex items-center justify-between p-4 hover:bg-muted/30 transition-colors">
                    <div className="flex items-center gap-3">
                      <Brain className="h-5 w-5 text-violet-400" />
                      <span className="font-medium">Prompt 编辑</span>
                    </div>
                    {expandedSections.prompt ? (
                      <ChevronDown className="h-5 w-5 text-muted-foreground" />
                    ) : (
                      <ChevronRight className="h-5 w-5 text-muted-foreground" />
                    )}
                  </div>
                  {expandedSections.prompt && (
                    <div className="px-4 pb-4 space-y-4" onClick={(e) => e.stopPropagation()}>
                      <div className="space-y-2">
                        <Label className="flex items-center gap-2">
                          <FileText className="h-4 w-4" />
                          System Prompt
                        </Label>
                        <textarea
                          className="w-full h-32 rounded-lg border border-border bg-muted/30 px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                          placeholder="定义AI的核心角色和基础指令..."
                          value={selectedStrategy.systemPrompt || ""}
                          onChange={(e) => setSelectedStrategy({
                            ...selectedStrategy,
                            systemPrompt: e.target.value
                          })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="flex items-center gap-2">
                          <Target className="h-4 w-4" />
                          角色定义
                        </Label>
                        <textarea
                          className="w-full h-24 rounded-lg border border-border bg-muted/30 px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                          placeholder="如: 你是一个谨慎的趋势交易员，专注于中长期趋势..."
                          value={selectedStrategy.roleDefinition || ""}
                          onChange={(e) => setSelectedStrategy({
                            ...selectedStrategy,
                            roleDefinition: e.target.value
                          })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>交易纲领</Label>
                        <textarea
                          className="w-full h-24 rounded-lg border border-border bg-muted/30 px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                          placeholder="设定宏观的交易原则和市场偏好..."
                          value={selectedStrategy.tradingPrinciples || ""}
                          onChange={(e) => setSelectedStrategy({
                            ...selectedStrategy,
                            tradingPrinciples: e.target.value
                          })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>开仓依据</Label>
                        <textarea
                          className="w-full h-24 rounded-lg border border-border bg-muted/30 px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                          placeholder="详细描述开仓需要满足的条件组合..."
                          value={selectedStrategy.entryConditions || ""}
                          onChange={(e) => setSelectedStrategy({
                            ...selectedStrategy,
                            entryConditions: e.target.value
                          })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>决策流程</Label>
                        <textarea
                          className="w-full h-24 rounded-lg border border-border bg-muted/30 px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                          placeholder="定义AI从分析到下单的完整思考路径..."
                          value={selectedStrategy.decisionProcess || ""}
                          onChange={(e) => setSelectedStrategy({
                            ...selectedStrategy,
                            decisionProcess: e.target.value
                          })}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <Lightbulb className="h-16 w-16 text-muted-foreground mb-4" />
              <h2 className="text-xl font-semibold">选择或创建策略</h2>
              <p className="text-muted-foreground mt-2">从左侧列表选择一个策略进行编辑</p>
              <Button className="mt-4" onClick={() => setShowCreateDialog(true)}>
                <Plus className="h-4 w-4 mr-2" />
                创建新策略
              </Button>
            </div>
          )}
        </div>

        {/* Create Dialog */}
        {showCreateDialog && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <Card className="w-full max-w-md">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>创建新策略</CardTitle>
                <Button variant="ghost" size="icon" onClick={() => setShowCreateDialog(false)}>
                  <X className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>策略名称</Label>
                  <Input
                    placeholder="输入策略名称"
                    value={newStrategyName}
                    onChange={(e) => setNewStrategyName(e.target.value)}
                  />
                </div>
                <Button className="w-full" onClick={handleCreateStrategy}>
                  创建策略
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Delete Confirm Dialog */}
        {showDeleteDialog && strategyToDelete && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <Card className="w-full max-w-md">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-full bg-destructive/10">
                    <AlertTriangle className="h-5 w-5 text-destructive" />
                  </div>
                  <CardTitle>确认删除</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground">
                  确定要删除策略 「<span className="text-foreground font-medium">{strategyToDelete.strategyName}</span>」 吗？此操作不可撤销。
                </p>
                <div className="flex justify-end gap-3">
                  <Button variant="outline" onClick={() => { setShowDeleteDialog(false); setStrategyToDelete(null); }}>
                    取消
                  </Button>
                  <Button variant="destructive" onClick={handleConfirmDelete}>
                    确认删除
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}
