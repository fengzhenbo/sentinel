"use client";

import { useEffect, useState, useCallback } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { newsApi } from "@/lib/api";
import { 
  Newspaper, Clock, ExternalLink, RefreshCw, 
  TrendingUp, Zap, Globe, ChevronRight
} from "lucide-react";

interface NewsItem {
  id: number;
  title: string;
  content?: string;
  source?: string;
  url?: string;
  publishTime: string;
  category?: string;
}

// 来源配色映射
const sourceColors: Record<string, string> = {
  "CoinDesk": "bg-orange-500/10 text-orange-500",
  "Bloomberg": "bg-blue-500/10 text-blue-500",
  "Reuters": "bg-sky-500/10 text-sky-500",
  "CoinTelegraph": "bg-emerald-500/10 text-emerald-500",
  "The Block": "bg-violet-500/10 text-violet-500",
  "DeFiLlama": "bg-purple-500/10 text-purple-500",
  "CoinMarketCap": "bg-cyan-500/10 text-cyan-500",
  "Messari": "bg-indigo-500/10 text-indigo-500",
  "DappRadar": "bg-pink-500/10 text-pink-500",
  "WSJ": "bg-amber-500/10 text-amber-500",
  "Nikkei": "bg-red-500/10 text-red-500",
  "DeFi Pulse": "bg-teal-500/10 text-teal-500",
};

export default function NewsPage() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  const loadNews = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      const res = await newsApi.getNewsFeed(100);
      if (res.code === 200) {
        setNews(res.data || []);
        setLastUpdate(new Date());
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadNews();
    // 自动刷新：每30秒
    const interval = setInterval(() => loadNews(true), 30000);
    return () => clearInterval(interval);
  }, [loadNews]);

  // Mock data for demo
  const mockNews: NewsItem[] = [
    { id: 1, title: "比特币突破65000美元，创近期新高", source: "CoinDesk", publishTime: new Date().toISOString(), category: "BTC" },
    { id: 2, title: "以太坊ETF获批准，市场反应积极", source: "Bloomberg", publishTime: new Date(Date.now() - 1800000).toISOString(), category: "ETH" },
    { id: 3, title: "Solana生态持续发展，TVL突破50亿美元", source: "DeFiLlama", publishTime: new Date(Date.now() - 3600000).toISOString(), category: "SOL" },
    { id: 4, title: "加密货币总市值突破2.5万亿美元", source: "CoinMarketCap", publishTime: new Date(Date.now() - 5400000).toISOString(), category: "市场" },
    { id: 5, title: "美联储暗示可能降息，风险资产普涨", source: "Reuters", publishTime: new Date(Date.now() - 7200000).toISOString(), category: "宏观" },
    { id: 6, title: "Arbitrum发布新版本，Gas费用降低50%", source: "The Block", publishTime: new Date(Date.now() - 9000000).toISOString(), category: "L2" },
    { id: 7, title: "稳定币市场份额持续增长，USDT领先", source: "Messari", publishTime: new Date(Date.now() - 10800000).toISOString(), category: "稳定币" },
    { id: 8, title: "NFT市场回暖，24小时交易量突破1亿美元", source: "DappRadar", publishTime: new Date(Date.now() - 12600000).toISOString(), category: "NFT" },
    { id: 9, title: "MicroStrategy再次增持比特币，持仓超20万枚", source: "WSJ", publishTime: new Date(Date.now() - 14400000).toISOString(), category: "BTC" },
    { id: 10, title: "日本加密交易所获得新牌照，市场扩张", source: "Nikkei", publishTime: new Date(Date.now() - 16200000).toISOString(), category: "监管" },
    { id: 11, title: "DeFi协议总锁仓价值突破1000亿美元", source: "DeFi Pulse", publishTime: new Date(Date.now() - 18000000).toISOString(), category: "DeFi" },
    { id: 12, title: "SEC推迟多个加密ETF申请审批", source: "CoinTelegraph", publishTime: new Date(Date.now() - 19800000).toISOString(), category: "监管" },
  ];

  const displayNews = news.length > 0 ? news : mockNews;

  const formatTime = (timeStr: string) => {
    const date = new Date(timeStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);

    if (minutes < 1) return "刚刚";
    if (minutes < 60) return `${minutes}分钟前`;
    if (hours < 24) return `${hours}小时前`;
    return date.toLocaleDateString("zh-CN", { month: "numeric", day: "numeric" }) + "日";
  };

  const formatExactTime = (timeStr: string) => {
    const date = new Date(timeStr);
    return date.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
  };

  const getSourceColor = (source?: string) => {
    return source && sourceColors[source] ? sourceColors[source] : "bg-muted text-muted-foreground";
  };

  const handleNewsClick = (item: NewsItem) => {
    if (item.url) {
      window.open(item.url, "_blank", "noopener,noreferrer");
    }
  };

  // 按日期分组
  const groupNewsByDate = (items: NewsItem[]) => {
    const groups: Record<string, NewsItem[]> = {};
    items.forEach(item => {
      const date = new Date(item.publishTime);
      const key = date.toLocaleDateString("zh-CN", { month: "long", day: "numeric" });
      if (!groups[key]) groups[key] = [];
      groups[key].push(item);
    });
    return groups;
  };

  const groupedNews = groupNewsByDate(displayNews);

  return (
    <div className="flex min-h-screen bg-transparent" style={{ position: "relative", zIndex: 10 }}>
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <div className="p-8 space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-3">
                <Zap className="h-8 w-8 text-primary" />
                24H快讯
              </h1>
              <p className="text-muted-foreground mt-1">实时加密货币市场资讯</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-xs text-muted-foreground">
                更新于 {lastUpdate.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })}
              </div>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => loadNews(true)}
                disabled={refreshing}
                className="gap-2"
              >
                <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
                刷新
              </Button>
            </div>
          </div>

          {/* Stats Row */}
          <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
            <Card className="bg-muted/30">
              <CardContent className="pt-4 pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">今日快讯</p>
                    <p className="text-2xl font-bold">{displayNews.length}</p>
                  </div>
                  <Newspaper className="h-5 w-5 text-primary" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-muted/30">
              <CardContent className="pt-4 pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">信息来源</p>
                    <p className="text-2xl font-bold">{new Set(displayNews.map(n => n.source)).size}</p>
                  </div>
                  <Globe className="h-5 w-5 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-muted/30">
              <CardContent className="pt-4 pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">最新更新</p>
                    <p className="text-2xl font-bold">{formatTime(displayNews[0]?.publishTime || new Date().toISOString())}</p>
                  </div>
                  <Clock className="h-5 w-5 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-muted/30">
              <CardContent className="pt-4 pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">刷新频率</p>
                    <p className="text-2xl font-bold">30秒</p>
                  </div>
                  <RefreshCw className="h-5 w-5 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* News Timeline */}
          <div className="space-y-6">
            {Object.entries(groupedNews).map(([date, items]) => (
              <div key={date}>
                {/* Date Header */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
                    {date}
                  </div>
                  <div className="flex-1 h-px bg-border" />
                  <span className="text-xs text-muted-foreground">{items.length} 条快讯</span>
                </div>

                {/* News Items */}
                <div className="relative">
                  {/* Timeline Line */}
                  <div className="absolute left-[23px] top-0 bottom-0 w-px bg-border" />

                  <div className="space-y-1">
                    {items.map((item, index) => (
                      <div
                        key={item.id}
                        onClick={() => handleNewsClick(item)}
                        className={`
                          relative flex items-start gap-4 p-4 pl-12 rounded-lg
                          transition-all duration-200 group
                          ${item.url ? "cursor-pointer hover:bg-muted/50" : ""}
                        `}
                      >
                        {/* Timeline Dot */}
                        <div className="absolute left-[18px] top-5 w-3 h-3 rounded-full bg-background border-2 border-primary group-hover:bg-primary transition-colors" />

                        {/* Time */}
                        <div className="flex-shrink-0 w-14 text-sm text-muted-foreground font-mono">
                          {formatExactTime(item.publishTime)}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start gap-3">
                            <p className="font-medium leading-relaxed group-hover:text-primary transition-colors flex-1">
                              {item.title}
                            </p>
                            {item.url && (
                              <ExternalLink className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 mt-1" />
                            )}
                          </div>
                          
                          <div className="flex items-center gap-2 mt-2">
                            {item.source && (
                              <span className={`px-2 py-0.5 rounded text-xs font-medium ${getSourceColor(item.source)}`}>
                                {item.source}
                              </span>
                            )}
                            {item.category && (
                              <span className="px-2 py-0.5 rounded text-xs bg-muted text-muted-foreground">
                                {item.category}
                              </span>
                            )}
                            <span className="text-xs text-muted-foreground">
                              {formatTime(item.publishTime)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Load More */}
          {displayNews.length > 0 && (
            <div className="flex justify-center pt-4">
              <Button variant="outline" className="gap-2">
                加载更多
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}

          {/* Empty State */}
          {displayNews.length === 0 && !loading && (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-16">
                <div className="p-4 rounded-full bg-muted/50 mb-4">
                  <Newspaper className="h-10 w-10 text-muted-foreground" />
                </div>
                <p className="text-lg font-medium">暂无快讯</p>
                <p className="text-sm text-muted-foreground mt-1">快讯将在有新消息时自动更新</p>
                <Button variant="outline" className="mt-4" onClick={() => loadNews(true)}>
                  刷新页面
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
