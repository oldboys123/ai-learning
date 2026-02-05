package com.hotel.ai.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import java.util.Map;

/**
 * 客户服务Feign客户端
 */
@FeignClient(name = "customer-service", path = "/api/customers")
public interface CustomerClient {

    @GetMapping("/stats")
    Map<String, Object> getStats(@RequestParam("startDate") String startDate, 
                                  @RequestParam("endDate") String endDate);
}
