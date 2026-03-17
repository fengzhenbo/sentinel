package com.sentinel.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.sentinel.entity.NewsFeed;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface NewsFeedMapper extends BaseMapper<NewsFeed> {
}
