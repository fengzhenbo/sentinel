"use client";

import { useEffect, useState } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { marketApi } from "@/lib/api";
import { 
  Store, Search, Users, TrendingUp, Zap, Star, 
  BarChart3, Clock, Shield, ChevronRight, Filter
} from "lucide-react";

export default function MarketPage() {
  const [strategies, setStrategies] = useState<any[]>([]);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [isLoaded, setIsLoaded] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    loadStrategies(undefined, "hot"); // 初始加载按热门排序
  }, []);

  const loadStrategies = async (keyword?: string, sortBy?: string) => {
    try {
      setIsSearching(!!keyword);
      const res = await marketApi.getPublicStrategies(keyword, sortBy || "hot");
      if (res.code === 200) {
        setStrategies(res.data || []);
      }
      setIsLoaded(true);
    } catch (error) {
      console.error(error);
      setIsLoaded(true);
    }
  };

  const handleSearch = () => {
    if (searchKeyword.trim()) {
      setIsSearching(true);
      setActiveFilter("all");
      loadStrategies(searchKeyword.trim(), "hot"); // 搜索时按热门排序
    } else {
      setIsSearching(false);
      loadStrategies(undefined, "hot");
    }
  };

  const handleSubscribe = async (id: number) => {
    try {
      await marketApi.subscribeStrategy(id);
      loadStrategies(searchKeyword);
    } catch (error) {
      console.error(error);
    }
  };

  const handleFilterChange = (filter: string) => {
    setActiveFilter(filter);
    setSearchKeyword("");
    setIsSearching(false);
    if (filter === "all") {
      loadStrategies(undefined, "hot"); // 默认按热门排序
    } else if (filter === "hot") {
      loadStrategies(undefined, "hot"); // 按订阅数排序
    } else if (filter === "new") {
      loadStrategies(undefined, "new"); // 按创建时间排序
    }
  };

  // Mock data for demo
  const mockStrategies = [
    { 
      id: 1, 
      strategyName: "趋势追踪策略", 
      description: "基于EMA和MACD的趋势跟踪策略，适合中长线交易", 
      subscribeCount: 156, 
      winRate: 65.2,
      totalTrades: 1240,
      author: "Sentinel AI",
      riskLevel: "中",
      updatedAt: "2026-03-10"
    },
    { 
      id: 2, 
      strategyName: "网格交易策略", 
      description: "自动化网格交易，适合震荡行情", 
      subscribeCount: 89, 
      winRate: 58.7,
      totalTrades: 3560,
      author: "量化先锋",
      riskLevel: "低",
      updatedAt: "2026-03-08"
    },
    { 
      id: 3, 
      strategyName: "动量突破策略", 
      description: "捕捉强势突破行情的动量策略", 
      subscribeCount: 234, 
      winRate: 62.1,
      totalTrades: 890,
      author: "Alpha团队",
      riskLevel: "高",
      updatedAt: "2026-03-12"
    },
    { 
      id: 4, 
      strategyName: "均值回归策略", 
      description: "", 
      subscribeCount: 45, 
      winRate: 55.8,
      totalTrades: 2100,
      author: "稳健投资",
      riskLevel: "低",
      updatedAt: "2026-03-05"
    },
  ];

  const displayStrategies = isLoaded ? strategies : mockStrategies;

  // Stats
  const totalSubscribers = displayStrategies.reduce((sum, s) => sum + (s.subscribeCount || 0), 0);

  const filters = [
    { id: "all", label: "全部", icon: Store },
    { id: "hot", label: "热门", icon: TrendingUp },
    { id: "new", label: "最新", icon: Clock },
  ];

  const getRiskColor = (level: string) => {
    switch (level) {
      case "低": return "text-success bg-success/10";
      case "中": return "text-yellow-500 bg-yellow-500/10";
      case "高": return "text-destructive bg-destructive/10";
      default: return "text-muted-foreground bg-muted";
    }
  };

  return (
    <div className="flex min-h-screen bg-transparent" style={{ position: "relative", zIndex: 10 }}>
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <div className="p-8 space-y-6">
          {/* Header with Search */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold">策略市场</h1>
              <p className="text-muted-foreground mt-1">发现和订阅优质交易策略</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="搜索策略..."
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  className="pl-10 w-64"
                  onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                />
              </div>
              <Button onClick={handleSearch}>
                <Search className="h-4 w-4 mr-2" />
                搜索
              </Button>
            </div>
          </div>

          {/* Quick Stats Row */}
          <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
            <Card className="bg-muted/30">
              <CardContent className="pt-4 pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">可用策略</p>
                    <p className="text-2xl font-bold">{displayStrategies.length}</p>
                  </div>
                  <Store className="h-5 w-5 text-primary" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-muted/30">
              <CardContent className="pt-4 pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">总订阅数</p>
                    <p className="text-2xl font-bold">{totalSubscribers}</p>
                  </div>
                  <Users className="h-5 w-5 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-muted/30">
              <CardContent className="pt-4 pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">平均胜率</p>
                    <p className="text-2xl font-bold text-success">
                      {(displayStrategies.reduce((sum, s) => sum + (s.winRate || 60), 0) / displayStrategies.length).toFixed(1)}%
                    </p>
                  </div>
                  <TrendingUp className="h-5 w-5 text-success" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-muted/30">
              <CardContent className="pt-4 pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">平台交易额</p>
                    <p className="text-2xl font-bold">$12.5M</p>
                  </div>
                  <BarChart3 className="h-5 w-5 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <div className="flex gap-2">
              {filters.map((filter) => (
                <Button
                  key={filter.id}
                  variant={activeFilter === filter.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleFilterChange(filter.id)}
                  className="gap-1.5"
                >
                  <filter.icon className="h-3.5 w-3.5" />
                  {filter.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Strategy Grid */}
          {displayStrategies.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {displayStrategies.map((strategy) => (
                <Card 
                  key={strategy.id} 
                  className="group hover:border-primary/50 transition-all h-full flex flex-col"
                >
                  <CardContent className="pt-5 pb-4 flex flex-col h-full">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-primary/10">
                          <Zap className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-semibold group-hover:text-primary transition-colors">
                            {strategy.strategyName}
                          </h3>
                          <p className="text-xs text-muted-foreground">
                            by {strategy.author || "Sentinel AI"}
                          </p>
                        </div>
                      </div>
                      {strategy.riskLevel && (
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getRiskColor(strategy.riskLevel)}`}>
                          {strategy.riskLevel}风险
                        </span>
                      )}
                    </div>

                    {/* Description */}
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-2 min-h-[2.5rem] flex-shrink-0">
                      {strategy.description || "暂无策略描述"}
                    </p>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-3 gap-3 mb-4 flex-shrink-0">
                      <div className="text-center p-2 rounded-lg bg-muted/30">
                        <p className="text-lg font-semibold text-success">
                          {strategy.winRate || 60}%
                        </p>
                        <p className="text-xs text-muted-foreground">胜率</p>
                      </div>
                      <div className="text-center p-2 rounded-lg bg-muted/30">
                        <p className="text-lg font-semibold">
                          {strategy.subscribeCount || 0}
                        </p>
                        <p className="text-xs text-muted-foreground">订阅</p>
                      </div>
                      <div className="text-center p-2 rounded-lg bg-muted/30">
                        <p className="text-lg font-semibold">
                          {strategy.totalTrades || "-"}
                        </p>
                        <p className="text-xs text-muted-foreground">交易数</p>
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between mt-auto pt-3 border-t border-border/50">
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        更新于 {strategy.updatedAt || "近期"}
                      </div>
                      <Button 
                        size="sm" 
                        onClick={() => handleSubscribe(strategy.id)}
                        className="gap-1"
                      >
                        订阅
                        <ChevronRight className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-16">
                <div className="p-4 rounded-full bg-muted/50 mb-4">
                  <Search className="h-10 w-10 text-muted-foreground" />
                </div>
                <p className="text-lg font-medium">
                  {isSearching || searchKeyword ? "未找到匹配的策略" : "暂无公开策略"}
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  {isSearching || searchKeyword 
                    ? `没有找到包含 "${searchKeyword}" 的策略，请尝试其他关键词` 
                    : "策略市场暂时没有公开的策略"}
                </p>
                {(isSearching || searchKeyword) && (
                  <Button 
                    variant="outline" 
                    className="mt-4"
                    onClick={() => { setSearchKeyword(""); setIsSearching(false); loadStrategies(undefined, "hot"); setActiveFilter("all"); }}
                  >
                    查看全部策略
                  </Button>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
