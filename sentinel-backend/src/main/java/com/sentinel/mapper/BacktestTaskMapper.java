package com.sentinel.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.sentinel.entity.BacktestTask;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface BacktestTaskMapper extends BaseMapper<BacktestTask> {
}
