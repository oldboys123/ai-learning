package com.hotel.ai.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import java.util.Map;

/**
 * 财务服务Feign客户端
 */
@FeignClient(name = "finance-service", path = "/api/finance")
public interface FinanceClient {

    @GetMapping("/stats")
    Map<String, Object> getStats(@RequestParam("startDate") String startDate, 
                                  @RequestParam("endDate") String endDate);
}
