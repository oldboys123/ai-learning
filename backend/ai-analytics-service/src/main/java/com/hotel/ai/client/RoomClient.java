package com.hotel.ai.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import java.util.Map;

/**
 * 房间服务Feign客户端
 */
@FeignClient(name = "room-service", path = "/api/rooms")
public interface RoomClient {

    @GetMapping("/stats")
    Map<String, Object> getStats(@RequestParam("startDate") String startDate, 
                                  @RequestParam("endDate") String endDate);
}
