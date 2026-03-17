package com.sentinel.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.sentinel.entity.NewsFeed;
import com.sentinel.mapper.NewsFeedMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class NewsService {

    private final NewsFeedMapper newsFeedMapper;

    public List<NewsFeed> getNewsFeed(int limit) {
        return newsFeedMapper.selectList(
                new LambdaQueryWrapper<NewsFeed>()
                        .orderByDesc(NewsFeed::getPublishTime)
                        .last("LIMIT " + limit)
        );
    }
}
