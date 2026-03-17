package com.sentinel.controller;

import com.sentinel.dto.ApiResponse;
import com.sentinel.entity.NewsFeed;
import com.sentinel.service.NewsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/news")
@RequiredArgsConstructor
@Tag(name = "快讯", description = "市场快讯接口")
public class NewsController {

    private final NewsService newsService;

    @GetMapping
    @Operation(summary = "获取快讯列表")
    public ApiResponse<List<NewsFeed>> getNewsFeed(@RequestParam(defaultValue = "50") int limit) {
        return ApiResponse.success(newsService.getNewsFeed(limit));
    }
}
