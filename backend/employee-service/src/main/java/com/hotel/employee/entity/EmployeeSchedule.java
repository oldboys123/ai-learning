package com.hotel.employee.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 员工排班实体类
 */
@Data
@TableName("employee_schedules")
public class EmployeeSchedule {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long employeeId;

    private LocalDate scheduleDate;

    private String shiftType;

    private String startTime;

    private String endTime;

    private String status;

    private String notes;

    private Integer deleted;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
