package com.hotel.ai.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.hotel.ai.entity.AIReport;
import org.apache.ibatis.annotations.Mapper;

/**
 * AI分析报告Mapper接口
 */
@Mapper
public interface AIReportMapper extends BaseMapper<AIReport> {
}
