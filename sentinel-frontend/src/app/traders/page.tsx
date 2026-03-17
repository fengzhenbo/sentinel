"use client";

import { useEffect, useState } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { ModelProviderGrid } from "@/components/ui/model-provider-grid";
import { ExchangeGrid } from "@/components/ui/exchange-grid";
import { traderApi, strategyApi } from "@/lib/api";
import {
  Plus,
  Bot,
  Building2,
  Play,
  Square,
  Trash2,
  Brain,
  X,
  Sparkles,
  Pencil,
  ChevronDown,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  Settings,
  Zap,
} from "lucide-react";

export default function TradersPage() {
  const [traders, setTraders] = useState<any[]>([]);
  const [aiModels, setAiModels] = useState<any[]>([]);
  const [exchanges, setExchanges] = useState<any[]>([]);
  const [strategies, setStrategies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [showModelDialog, setShowModelDialog] = useState(false);
  const [showExchangeDialog, setShowExchangeDialog] = useState(false);
  const [showTraderDialog, setShowTraderDialog] = useState(false);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [selectedTrader, setSelectedTrader] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  
  // Collapsed sections
  const [modelsExpanded, setModelsExpanded] = useState(true);
  const [exchangesExpanded, setExchangesExpanded] = useState(true);

  const [editTrader, setEditTrader] = useState({
    traderName: "",
    aiModelId: "",
    exchangeAccountId: "",
    tradingPairs: "BTCUSDT",
    strategyId: "",
    marginMode: "cross",
    scanInterval: "3",
  });

  // Edit Model/Exchange states
  const [showEditModelDialog, setShowEditModelDialog] = useState(false);
  const [selectedModel, setSelectedModel] = useState<any>(null);
  const [editModel, setEditModel] = useState({ modelProvider: "", modelName: "", apiKey: "" });
  
  const [showEditExchangeDialog, setShowEditExchangeDialog] = useState(false);
  const [selectedExchange, setSelectedExchange] = useState<any>(null);
  const [editExchange, setEditExchange] = useState({ exchangeName: "", accountName: "", apiKey: "", apiSecret: "" });

  // Form states
  const [newModel, setNewModel] = useState({ modelProvider: "", modelName: "", apiKey: "" });
  const [newExchange, setNewExchange] = useState({ exchangeName: "", accountName: "", apiKey: "", apiSecret: "" });
  const [newTrader, setNewTrader] = useState({
    traderName: "",
    aiModelId: "",
    exchangeAccountId: "",
    tradingPairs: "BTCUSDT",
    strategyId: "",
    marginMode: "cross",
    scanInterval: "3",
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setLoadError("");
      const [tradersRes, modelsRes, exchangesRes, strategiesRes] = await Promise.all([
        traderApi.getTraders(),
        traderApi.getAiModels(),
        traderApi.getExchanges(),
        strategyApi.getStrategies(),
      ]);
      if (tradersRes.code === 200) setTraders(tradersRes.data || []);
      if (modelsRes.code === 200) setAiModels(modelsRes.data || []);
      if (exchangesRes.code === 200) setExchanges(exchangesRes.data || []);
      if (strategiesRes.code === 200) setStrategies(strategiesRes.data || []);
    } catch (error: any) {
      console.error(error);
      setLoadError("数据加载失败，请刷新重试");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateModel = async () => {
    try {
      await traderApi.createAiModel(newModel);
      setShowModelDialog(false);
      setNewModel({ modelProvider: "", modelName: "", apiKey: "" });
      loadData();
    } catch (error) {
      console.error(error);
    }
  };

  const handleCreateExchange = async () => {
    try {
      await traderApi.createExchange(newExchange);
      setShowExchangeDialog(false);
      setNewExchange({ exchangeName: "", accountName: "", apiKey: "", apiSecret: "" });
      loadData();
    } catch (error) {
      console.error(error);
    }
  };

  const handleCreateTrader = async () => {
    try {
      await traderApi.createTrader({
        ...newTrader,
        aiModelId: parseInt(newTrader.aiModelId),
        strategyId: newTrader.strategyId ? parseInt(newTrader.strategyId) : null,
        exchangeAccountId: parseInt(newTrader.exchangeAccountId),
        scanInterval: parseInt(newTrader.scanInterval),
      });
      setShowTraderDialog(false);
      setNewTrader({
        traderName: "",
        aiModelId: "",
        exchangeAccountId: "",
        tradingPairs: "BTCUSDT",
        strategyId: "",
        marginMode: "cross",
        scanInterval: "3",
      });
      loadData();
    } catch (error) {
      console.error(error);
    }
  };

  const handleToggleTrader = async (id: number, running: boolean) => {
    try {
      if (running) {
        await traderApi.stopTrader(id);
      } else {
        await traderApi.startTrader(id);
      }
      loadData();
    } catch (error) {
      console.error(error);
    }
  };

  const handleOpenDetail = (trader: any) => {
    setSelectedTrader(trader);
    setEditTrader({
      traderName: trader.traderName || "",
      aiModelId: String(trader.aiModelId || ""),
      exchangeAccountId: String(trader.exchangeAccountId || ""),
      tradingPairs: trader.tradingPairs || "BTCUSDT",
      strategyId: trader.strategyId ? String(trader.strategyId) : "",
      marginMode: trader.marginMode || "cross",
      scanInterval: String(trader.scanInterval || "3"),
    });
    setIsEditing(false);
    setShowDetailDialog(true);
  };

  const handleUpdateTrader = async () => {
    if (!selectedTrader) return;
    try {
      await traderApi.updateTrader(selectedTrader.id, {
        ...editTrader,
        aiModelId: parseInt(editTrader.aiModelId),
        strategyId: editTrader.strategyId ? parseInt(editTrader.strategyId) : null,
        exchangeAccountId: parseInt(editTrader.exchangeAccountId),
        scanInterval: parseInt(editTrader.scanInterval),
      });
      setShowDetailDialog(false);
      setIsEditing(false);
      loadData();
    } catch (error) {
      console.error(error);
    }
  };

  const handleOpenEditModel = (model: any) => {
    setSelectedModel(model);
    setEditModel({
      modelProvider: model.modelProvider || "",
      modelName: model.modelName || "",
      apiKey: "",
    });
    setShowEditModelDialog(true);
  };

  const handleUpdateModel = async () => {
    if (!selectedModel) return;
    try {
      await traderApi.updateAiModel(selectedModel.id, editModel);
      setShowEditModelDialog(false);
      loadData();
    } catch (error) {
      console.error(error);
    }
  };

  const handleOpenEditExchange = (exchange: any) => {
    setSelectedExchange(exchange);
    setEditExchange({
      exchangeName: exchange.exchangeName || "",
      accountName: exchange.accountName || "",
      apiKey: "",
      apiSecret: "",
    });
    setShowEditExchangeDialog(true);
  };

  const handleUpdateExchange = async () => {
    if (!selectedExchange) return;
    try {
      await traderApi.updateExchange(selectedExchange.id, editExchange);
      setShowEditExchangeDialog(false);
      loadData();
    } catch (error) {
      console.error(error);
    }
  };

  const modelProviders = [
    { value: "deepseek", label: "DeepSeek" },
    { value: "qwen", label: "Qwen" },
    { value: "openai", label: "OpenAI" },
    { value: "claude", label: "Claude" },
    { value: "gemini", label: "Google Gemini" },
    { value: "grok", label: "Grok (xAI)" },
    { value: "kimi", label: "Kimi" },
  ];

  const exchangeOptions = [
    { value: "binance", label: "币安 (Binance)" },
    { value: "bybit", label: "Bybit" },
    { value: "okx", label: "欧易 (OKX)" },
    { value: "bitget", label: "Bitget" },
    { value: "gate", label: "Gate.io" },
    { value: "kucoin", label: "库币 (KuCoin)" },
    { value: "hyperliquid", label: "Hyperliquid" },
    { value: "aster", label: "Aster" },
    { value: "lighter", label: "Lighter" },
  ];

  // Stats
  const runningCount = traders.filter(t => t.runningStatus === 1).length;
  const totalPnl = traders.reduce((sum, t) => sum + (t.totalPnl || 0), 0);

  return (
    <div className="flex min-h-screen bg-transparent" style={{ position: "relative", zIndex: 10 }}>
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <div className="p-8 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">AI 交易员</h1>
              <p className="text-muted-foreground mt-1">管理和监控您的自动化交易</p>
            </div>
            <Button onClick={() => setShowTraderDialog(true)}>
              <Plus className="h-4 w-4 mr-2" />
              创建交易员
            </Button>
          </div>

          {/* 错误提示 */}
          {loadError && (
            <div className="rounded-xl border border-destructive/20 bg-destructive/8 px-4 py-3 text-sm text-destructive flex items-center gap-2">
              <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {loadError}
              <button onClick={loadData} className="ml-auto underline hover:no-underline">重新加载</button>
            </div>
          )}

          {/* Quick Stats */}
          <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
            <Card className="bg-muted/30">
              <CardContent className="pt-4 pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">交易员总数</p>
                    <p className="text-2xl font-bold">{traders.length}</p>
                  </div>
                  <Bot className="h-5 w-5 text-primary" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-muted/30">
              <CardContent className="pt-4 pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">运行中</p>
                    <p className="text-2xl font-bold text-success">{runningCount}</p>
                  </div>
                  <Zap className="h-5 w-5 text-success" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-muted/30">
              <CardContent className="pt-4 pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">AI 模型</p>
                    <p className="text-2xl font-bold">{aiModels.length}</p>
                  </div>
                  <Brain className="h-5 w-5 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-muted/30">
              <CardContent className="pt-4 pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">交易所</p>
                    <p className="text-2xl font-bold">{exchanges.length}</p>
                  </div>
                  <Building2 className="h-5 w-5 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content - Two Column Layout */}
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left: Traders List (Main) */}
            <div className="lg:col-span-8 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">交易员列表</h2>
                <span className="text-sm text-muted-foreground">{traders.length} 个交易员</span>
              </div>
              
              {loading ? (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <svg className="animate-spin h-8 w-8 text-primary mb-3" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    <p className="text-sm text-muted-foreground">加载中...</p>
                  </CardContent>
                </Card>
              ) : traders.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {traders.map((trader) => {
                    const isRunning = trader.runningStatus === 1;
                    const model = aiModels.find(m => m.id === trader.aiModelId);
                    const exchange = exchanges.find(e => e.id === trader.exchangeAccountId);
                    const strategy = strategies.find(s => s.id === trader.strategyId);
                    
                    return (
                      <Card key={trader.id} className={`transition-all ${isRunning ? "border-success/50" : ""}`}>
                        <CardContent className="pt-4 space-y-4">
                          {/* Header */}
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3">
                              <div className={`p-2 rounded-lg ${isRunning ? "bg-success/10" : "bg-muted"}`}>
                                <Bot className={`h-5 w-5 ${isRunning ? "text-success" : "text-muted-foreground"}`} />
                              </div>
                              <div>
                                <p className="font-semibold">{trader.traderName}</p>
                                <div className="flex items-center gap-2 mt-0.5">
                                  {isRunning ? (
                                    <span className="flex items-center gap-1 text-xs text-success">
                                      <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                                      运行中
                                    </span>
                                  ) : (
                                    <span className="text-xs text-muted-foreground">已停止</span>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-1">
                              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleOpenDetail(trader)}>
                                <Pencil className="h-4 w-4 text-muted-foreground" />
                              </Button>
                              <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-destructive" onClick={() => traderApi.deleteTrader(trader.id).then(loadData)}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>

                          {/* Info Tags */}
                          <div className="flex flex-wrap gap-1.5">
                            {model && (
                              <span className="px-2 py-0.5 rounded-md bg-primary/10 text-xs text-primary">
                                {model.modelProvider}
                              </span>
                            )}
                            {exchange && (
                              <span className="px-2 py-0.5 rounded-md bg-muted text-xs">
                                {exchange.exchangeName}
                              </span>
                            )}
                            {strategy && (
                              <span className="px-2 py-0.5 rounded-md bg-cyan-500/10 text-xs text-cyan-400">
                                {strategy.strategyName}
                              </span>
                            )}
                            <span className="px-2 py-0.5 rounded-md bg-muted text-xs">
                              {trader.tradingPairs || "BTCUSDT"}
                            </span>
                          </div>

                          {/* Stats */}
                          <div className="flex items-center justify-between pt-2 border-t border-border/50">
                            <div>
                              <p className="text-xs text-muted-foreground">累计盈亏</p>
                              <p className={`text-lg font-semibold ${(trader.totalPnl || 0) >= 0 ? "text-success" : "text-destructive"}`}>
                                {(trader.totalPnl || 0) >= 0 ? "+" : ""}{(trader.totalPnl || 0).toFixed(2)}%
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-xs text-muted-foreground">交易次数</p>
                              <p className="text-lg font-semibold">{trader.tradeCount || 0}</p>
                            </div>
                          </div>

                          {/* Action */}
                          <Button
                            className="w-full"
                            variant={isRunning ? "outline" : "default"}
                            onClick={() => handleToggleTrader(trader.id, isRunning)}
                          >
                            {isRunning ? (
                              <>
                                <Square className="h-4 w-4 mr-2" />
                                停止运行
                              </>
                            ) : (
                              <>
                                <Play className="h-4 w-4 mr-2" />
                                启动交易
                              </>
                            )}
                          </Button>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              ) : (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <div className="p-4 rounded-full bg-muted/50 mb-4">
                      <Bot className="h-10 w-10 text-muted-foreground" />
                    </div>
                    <p className="text-lg font-medium">暂无交易员</p>
                    <p className="text-sm text-muted-foreground mt-1">点击右上角创建您的第一个 AI 交易员</p>
                    <Button className="mt-4" onClick={() => setShowTraderDialog(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      创建交易员
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Right: Config Sidebar */}
            <div className="lg:col-span-4 space-y-4">
              {/* AI Models Section */}
              <Card>
                <CardHeader 
                  className="pb-3 cursor-pointer" 
                  onClick={() => setModelsExpanded(!modelsExpanded)}
                >
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Brain className="h-4 w-4 text-primary" />
                      AI 模型 ({aiModels.length})
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="h-7 px-2"
                        onClick={(e) => { e.stopPropagation(); setShowModelDialog(true); }}
                      >
                        <Plus className="h-3 w-3 mr-1" />
                        添加
                      </Button>
                      {modelsExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    </div>
                  </div>
                </CardHeader>
                {modelsExpanded && (
                  <CardContent className="pt-0 space-y-2">
                    {aiModels.length > 0 ? (
                      aiModels.map((model) => (
                        <div 
                          key={model.id} 
                          className="flex items-center justify-between p-2.5 rounded-lg bg-muted/30 hover:bg-muted/50 cursor-pointer transition-colors"
                          onClick={() => handleOpenEditModel(model)}
                        >
                          <div className="flex items-center gap-2">
                            <Brain className="h-4 w-4 text-primary" />
                            <div>
                              <p className="text-sm font-medium">{model.modelProvider}</p>
                              <p className="text-xs text-muted-foreground">{model.modelName || "默认模型"}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); handleOpenEditModel(model); }}>
                              <Pencil className="h-3 w-3" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7 hover:text-destructive" onClick={(e) => { e.stopPropagation(); traderApi.deleteAiModel(model.id).then(loadData); }}>
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground text-center py-4">点击添加绑定 AI 模型</p>
                    )}
                  </CardContent>
                )}
              </Card>

              {/* Exchanges Section */}
              <Card>
                <CardHeader 
                  className="pb-3 cursor-pointer" 
                  onClick={() => setExchangesExpanded(!exchangesExpanded)}
                >
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-primary" />
                      交易所 ({exchanges.length})
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="h-7 px-2"
                        onClick={(e) => { e.stopPropagation(); setShowExchangeDialog(true); }}
                      >
                        <Plus className="h-3 w-3 mr-1" />
                        添加
                      </Button>
                      {exchangesExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    </div>
                  </div>
                </CardHeader>
                {exchangesExpanded && (
                  <CardContent className="pt-0 space-y-2">
                    {exchanges.length > 0 ? (
                      exchanges.map((exchange) => (
                        <div 
                          key={exchange.id} 
                          className="flex items-center justify-between p-2.5 rounded-lg bg-muted/30 hover:bg-muted/50 cursor-pointer transition-colors"
                          onClick={() => handleOpenEditExchange(exchange)}
                        >
                          <div className="flex items-center gap-2">
                            <Building2 className="h-4 w-4 text-primary" />
                            <div>
                              <p className="text-sm font-medium">{exchange.exchangeName}</p>
                              <p className="text-xs text-muted-foreground">{exchange.accountName}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); handleOpenEditExchange(exchange); }}>
                              <Pencil className="h-3 w-3" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7 hover:text-destructive" onClick={(e) => { e.stopPropagation(); traderApi.deleteExchange(exchange.id).then(loadData); }}>
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground text-center py-4">点击添加绑定交易所</p>
                    )}
                  </CardContent>
                )}
              </Card>

              {/* Quick Tips */}
              <Card className="bg-primary/5 border-primary/20">
                <CardContent className="pt-4">
                  <h4 className="text-sm font-medium flex items-center gap-2 mb-2">
                    <Sparkles className="h-4 w-4 text-primary" />
                    快速开始
                  </h4>
                  <ol className="text-xs text-muted-foreground space-y-1.5 list-decimal list-inside">
                    <li>添加 AI 模型（如 DeepSeek）</li>
                    <li>绑定交易所 API 密钥</li>
                    <li>创建交易员并选择策略</li>
                    <li>点击「启动交易」开始自动化</li>
                  </ol>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        {/* Model Dialog */}
        {showModelDialog && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <Card className="w-full max-w-2xl max-h-[90vh] overflow-auto">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>选择 AI 模型提供商</CardTitle>
                <Button variant="ghost" size="icon" onClick={() => setShowModelDialog(false)}>
                  <X className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-3">
                  <Label>模型提供商</Label>
                  <ModelProviderGrid
                    providers={modelProviders}
                    selected={newModel.modelProvider}
                    onSelect={(value) => setNewModel({ ...newModel, modelProvider: value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>模型名称</Label>
                  <Input
                    placeholder="如: gpt-4, deepseek-chat"
                    value={newModel.modelName}
                    onChange={(e) => setNewModel({ ...newModel, modelName: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>API Key</Label>
                  <Input
                    type="password"
                    placeholder="输入API密钥"
                    value={newModel.apiKey}
                    onChange={(e) => setNewModel({ ...newModel, apiKey: e.target.value })}
                  />
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <Button variant="outline" onClick={() => setShowModelDialog(false)}>
                    取消
                  </Button>
                  <Button onClick={handleCreateModel} disabled={!newModel.modelProvider}>
                    确认绑定
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Exchange Dialog */}
        {showExchangeDialog && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <Card className="w-full max-w-3xl max-h-[90vh] overflow-auto">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>选择您的交易所</CardTitle>
                <Button variant="ghost" size="icon" onClick={() => setShowExchangeDialog(false)}>
                  <X className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent className="space-y-6">
                <ExchangeGrid
                  exchanges={exchangeOptions}
                  selected={newExchange.exchangeName}
                  onSelect={(value) => setNewExchange({ ...newExchange, exchangeName: value })}
                />
                <div className="space-y-2">
                  <Label>账户名称</Label>
                  <Input
                    placeholder="给账户取个名字"
                    value={newExchange.accountName}
                    onChange={(e) => setNewExchange({ ...newExchange, accountName: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>API Key</Label>
                  <Input
                    type="password"
                    placeholder="输入API Key"
                    value={newExchange.apiKey}
                    onChange={(e) => setNewExchange({ ...newExchange, apiKey: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>API Secret</Label>
                  <Input
                    type="password"
                    placeholder="输入API Secret"
                    value={newExchange.apiSecret}
                    onChange={(e) => setNewExchange({ ...newExchange, apiSecret: e.target.value })}
                  />
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <Button variant="outline" onClick={() => setShowExchangeDialog(false)}>
                    取消
                  </Button>
                  <Button onClick={handleCreateExchange} disabled={!newExchange.exchangeName}>
                    确认绑定
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Trader Dialog */}
        {showTraderDialog && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-2xl max-h-[90vh] overflow-auto">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>创建交易员</CardTitle>
                  <CardDescription>配置您的 AI 交易员参数</CardDescription>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setShowTraderDialog(false)}>
                  <X className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Section 1: 基础配置 */}
                <div className="rounded-xl border border-border p-4 space-y-4">
                  <h3 className="flex items-center gap-2 text-base font-semibold">
                    <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-sm">1</span>
                    基础配置
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>交易员名称</Label>
                      <Input
                        placeholder="给交易员取个名字"
                        value={newTrader.traderName}
                        onChange={(e) => setNewTrader({ ...newTrader, traderName: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>交易对</Label>
                      <Input
                        placeholder="如: BTCUSDT"
                        value={newTrader.tradingPairs}
                        onChange={(e) => setNewTrader({ ...newTrader, tradingPairs: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>AI模型</Label>
                      <Select
                        value={newTrader.aiModelId}
                        onChange={(value) => setNewTrader({ ...newTrader, aiModelId: value })}
                        placeholder="选择AI模型"
                        options={aiModels.map((m) => ({ value: String(m.id), label: `${m.modelProvider} - ${m.modelName || "默认"}` }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>交易所账户</Label>
                      <Select
                        value={newTrader.exchangeAccountId}
                        onChange={(value) => setNewTrader({ ...newTrader, exchangeAccountId: value })}
                        placeholder="选择交易所账户"
                        options={exchanges.map((ex) => ({ value: String(ex.id), label: `${ex.exchangeName} - ${ex.accountName}` }))}
                      />
                    </div>
                  </div>
                </div>

                {/* Section 2: 选择交易策略 */}
                <div className="rounded-xl border border-border p-4 space-y-4">
                  <h3 className="flex items-center gap-2 text-base font-semibold">
                    <span className="flex items-center justify-center w-6 h-6 rounded-full bg-cyan-500 text-white text-sm">2</span>
                    <span>选择交易策略</span>
                    <Sparkles className="h-4 w-4 text-cyan-400" />
                  </h3>
                  <div className="space-y-2">
                    <Label>使用策略</Label>
                    <Select
                      value={newTrader.strategyId}
                      onChange={(value) => setNewTrader({ ...newTrader, strategyId: value })}
                      placeholder="选择策略"
                      options={[
                        { value: "", label: "不使用策略" },
                        ...strategies.map((s) => ({ value: String(s.id), label: s.strategyName }))
                      ]}
                    />
                  </div>
                  {newTrader.strategyId && (
                    <div className="rounded-lg border border-border/50 p-3 bg-muted/30 space-y-2">
                      <h4 className="text-sm font-medium text-cyan-400">策略详情</h4>
                      {(() => {
                        const selectedStrategy = strategies.find(s => String(s.id) === newTrader.strategyId);
                        return selectedStrategy ? (
                          <p className="text-sm text-muted-foreground">{selectedStrategy.description || "无描述"}</p>
                        ) : null;
                      })()}
                    </div>
                  )}
                </div>

                {/* Section 3: 交易参数 */}
                <div className="rounded-xl border border-border p-4 space-y-4">
                  <h3 className="flex items-center gap-2 text-base font-semibold">
                    <span className="flex items-center justify-center w-6 h-6 rounded-full bg-cyan-500 text-white text-sm">3</span>
                    交易参数
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>保证金模式</Label>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant={newTrader.marginMode === "cross" ? "default" : "outline"}
                          className="flex-1"
                          onClick={() => setNewTrader({ ...newTrader, marginMode: "cross" })}
                        >
                          全仓
                        </Button>
                        <Button
                          type="button"
                          variant={newTrader.marginMode === "isolated" ? "default" : "outline"}
                          className="flex-1"
                          onClick={() => setNewTrader({ ...newTrader, marginMode: "isolated" })}
                        >
                          逐仓
                        </Button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>AI 扫描间隔 (分钟)</Label>
                      <Input
                        type="number"
                        placeholder="3"
                        value={newTrader.scanInterval}
                        onChange={(e) => setNewTrader({ ...newTrader, scanInterval: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-3 pt-2">
                  <Button variant="outline" onClick={() => setShowTraderDialog(false)}>
                    取消
                  </Button>
                  <Button 
                    onClick={handleCreateTrader}
                    disabled={!newTrader.traderName || !newTrader.aiModelId || !newTrader.exchangeAccountId}
                  >
                    创建交易员
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Detail/Edit Dialog */}
        {showDetailDialog && selectedTrader && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-2xl max-h-[90vh] overflow-auto">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>{isEditing ? "编辑交易员" : "交易员详情"}</CardTitle>
                  <CardDescription>{isEditing ? "修改交易员配置" : selectedTrader.traderName}</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  {!isEditing && (
                    <Button variant="outline" size="icon" onClick={() => setIsEditing(true)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                  )}
                  <Button variant="ghost" size="icon" onClick={() => { setShowDetailDialog(false); setIsEditing(false); }}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {isEditing ? (
                  <>
                    {/* Edit Form - Same structure as Create */}
                    <div className="rounded-xl border border-border p-4 space-y-4">
                      <h3 className="flex items-center gap-2 text-base font-semibold">
                        <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-sm">1</span>
                        基础配置
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>交易员名称</Label>
                          <Input
                            value={editTrader.traderName}
                            onChange={(e) => setEditTrader({ ...editTrader, traderName: e.target.value })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>交易对</Label>
                          <Input
                            value={editTrader.tradingPairs}
                            onChange={(e) => setEditTrader({ ...editTrader, tradingPairs: e.target.value })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>AI模型</Label>
                          <Select
                            value={editTrader.aiModelId}
                            onChange={(value) => setEditTrader({ ...editTrader, aiModelId: value })}
                            placeholder="选择AI模型"
                            options={aiModels.map((m) => ({ value: String(m.id), label: `${m.modelProvider} - ${m.modelName || "默认"}` }))}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>交易所账户</Label>
                          <Select
                            value={editTrader.exchangeAccountId}
                            onChange={(value) => setEditTrader({ ...editTrader, exchangeAccountId: value })}
                            placeholder="选择交易所账户"
                            options={exchanges.map((ex) => ({ value: String(ex.id), label: `${ex.exchangeName} - ${ex.accountName}` }))}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="rounded-xl border border-border p-4 space-y-4">
                      <h3 className="flex items-center gap-2 text-base font-semibold">
                        <span className="flex items-center justify-center w-6 h-6 rounded-full bg-cyan-500 text-white text-sm">2</span>
                        交易策略
                      </h3>
                      <Select
                        value={editTrader.strategyId}
                        onChange={(value) => setEditTrader({ ...editTrader, strategyId: value })}
                        placeholder="选择策略"
                        options={[
                          { value: "", label: "不使用策略" },
                          ...strategies.map((s) => ({ value: String(s.id), label: s.strategyName }))
                        ]}
                      />
                    </div>

                    <div className="rounded-xl border border-border p-4 space-y-4">
                      <h3 className="flex items-center gap-2 text-base font-semibold">
                        <span className="flex items-center justify-center w-6 h-6 rounded-full bg-cyan-500 text-white text-sm">3</span>
                        交易参数
                      </h3>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>保证金模式</Label>
                          <div className="flex gap-2">
                            <Button
                              type="button"
                              variant={editTrader.marginMode === "cross" ? "default" : "outline"}
                              className="flex-1"
                              onClick={() => setEditTrader({ ...editTrader, marginMode: "cross" })}
                            >
                              全仓
                            </Button>
                            <Button
                              type="button"
                              variant={editTrader.marginMode === "isolated" ? "default" : "outline"}
                              className="flex-1"
                              onClick={() => setEditTrader({ ...editTrader, marginMode: "isolated" })}
                            >
                              逐仓
                            </Button>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>扫描间隔 (分钟)</Label>
                          <Input
                            type="number"
                            value={editTrader.scanInterval}
                            onChange={(e) => setEditTrader({ ...editTrader, scanInterval: e.target.value })}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                      <Button variant="outline" onClick={() => setIsEditing(false)}>取消</Button>
                      <Button onClick={handleUpdateTrader}>保存修改</Button>
                    </div>
                  </>
                ) : (
                  <>
                    {/* View Mode */}
                    <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-muted/30">
                      <div>
                        <p className="text-xs text-muted-foreground">状态</p>
                        <p className={`font-medium ${selectedTrader.runningStatus === 1 ? "text-success" : "text-muted-foreground"}`}>
                          {selectedTrader.runningStatus === 1 ? "运行中" : "已停止"}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">累计盈亏</p>
                        <p className={`font-medium ${(selectedTrader.totalPnl || 0) >= 0 ? "text-success" : "text-destructive"}`}>
                          {(selectedTrader.totalPnl || 0) >= 0 ? "+" : ""}{(selectedTrader.totalPnl || 0).toFixed(2)}%
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">交易次数</p>
                        <p className="font-medium">{selectedTrader.tradeCount || 0} 笔</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">创建时间</p>
                        <p className="font-medium">{selectedTrader.createdAt ? new Date(selectedTrader.createdAt).toLocaleDateString() : "-"}</p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h4 className="text-sm font-medium">配置信息</h4>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-3 rounded-lg bg-muted/30">
                          <p className="text-xs text-muted-foreground">AI 模型</p>
                          <p className="font-medium text-sm">
                            {(() => {
                              const model = aiModels.find(m => m.id === selectedTrader.aiModelId);
                              return model ? model.modelProvider : "-";
                            })()}
                          </p>
                        </div>
                        <div className="p-3 rounded-lg bg-muted/30">
                          <p className="text-xs text-muted-foreground">交易所</p>
                          <p className="font-medium text-sm">
                            {(() => {
                              const ex = exchanges.find(e => e.id === selectedTrader.exchangeAccountId);
                              return ex ? ex.exchangeName : "-";
                            })()}
                          </p>
                        </div>
                        <div className="p-3 rounded-lg bg-muted/30">
                          <p className="text-xs text-muted-foreground">交易对</p>
                          <p className="font-medium text-sm">{selectedTrader.tradingPairs || "-"}</p>
                        </div>
                        <div className="p-3 rounded-lg bg-muted/30">
                          <p className="text-xs text-muted-foreground">策略</p>
                          <p className="font-medium text-sm">
                            {(() => {
                              const strategy = strategies.find(s => s.id === selectedTrader.strategyId);
                              return strategy ? strategy.strategyName : "无策略";
                            })()}
                          </p>
                        </div>
                        <div className="p-3 rounded-lg bg-muted/30">
                          <p className="text-xs text-muted-foreground">保证金模式</p>
                          <p className="font-medium text-sm">{selectedTrader.marginMode === "cross" ? "全仓" : "逐仓"}</p>
                        </div>
                        <div className="p-3 rounded-lg bg-muted/30">
                          <p className="text-xs text-muted-foreground">扫描间隔</p>
                          <p className="font-medium text-sm">{selectedTrader.scanInterval || 3} 分钟</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                      <Button variant="outline" onClick={() => setShowDetailDialog(false)}>关闭</Button>
                      <Button onClick={() => setIsEditing(true)}>
                        <Pencil className="h-4 w-4 mr-2" />
                        编辑
                      </Button>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Edit Model Dialog */}
        {showEditModelDialog && selectedModel && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <Card className="w-full max-w-2xl max-h-[90vh] overflow-auto">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>编辑 AI 模型</CardTitle>
                <Button variant="ghost" size="icon" onClick={() => setShowEditModelDialog(false)}>
                  <X className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-3">
                  <Label>模型提供商</Label>
                  <ModelProviderGrid
                    providers={modelProviders}
                    selected={editModel.modelProvider}
                    onSelect={(value) => setEditModel({ ...editModel, modelProvider: value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>模型名称</Label>
                  <Input
                    placeholder="如: gpt-4, deepseek-chat"
                    value={editModel.modelName}
                    onChange={(e) => setEditModel({ ...editModel, modelName: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>API Key</Label>
                  <Input
                    type="password"
                    placeholder="输入新的API密钥（留空则不修改）"
                    value={editModel.apiKey}
                    onChange={(e) => setEditModel({ ...editModel, apiKey: e.target.value })}
                  />
                  <p className="text-xs text-muted-foreground">为安全起见，原密钥不会显示</p>
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <Button variant="outline" onClick={() => setShowEditModelDialog(false)}>取消</Button>
                  <Button onClick={handleUpdateModel}>保存修改</Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Edit Exchange Dialog */}
        {showEditExchangeDialog && selectedExchange && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <Card className="w-full max-w-3xl max-h-[90vh] overflow-auto">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>编辑交易所账户</CardTitle>
                <Button variant="ghost" size="icon" onClick={() => setShowEditExchangeDialog(false)}>
                  <X className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent className="space-y-6">
                <ExchangeGrid
                  exchanges={exchangeOptions}
                  selected={editExchange.exchangeName}
                  onSelect={(value) => setEditExchange({ ...editExchange, exchangeName: value })}
                />
                <div className="space-y-2">
                  <Label>账户名称</Label>
                  <Input
                    value={editExchange.accountName}
                    onChange={(e) => setEditExchange({ ...editExchange, accountName: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>API Key</Label>
                  <Input
                    type="password"
                    placeholder="输入新的API Key（留空则不修改）"
                    value={editExchange.apiKey}
                    onChange={(e) => setEditExchange({ ...editExchange, apiKey: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>API Secret</Label>
                  <Input
                    type="password"
                    placeholder="输入新的API Secret（留空则不修改）"
                    value={editExchange.apiSecret}
                    onChange={(e) => setEditExchange({ ...editExchange, apiSecret: e.target.value })}
                  />
                  <p className="text-xs text-muted-foreground">为安全起见，原密钥不会显示</p>
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <Button variant="outline" onClick={() => setShowEditExchangeDialog(false)}>取消</Button>
                  <Button onClick={handleUpdateExchange}>保存修改</Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}
