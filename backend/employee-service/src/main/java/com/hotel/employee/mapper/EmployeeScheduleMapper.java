package com.hotel.employee.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.hotel.employee.entity.EmployeeSchedule;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDate;
import java.util.List;

/**
 * 员工排班Mapper
 */
@Mapper
public interface EmployeeScheduleMapper extends BaseMapper<EmployeeSchedule> {

    /**
     * 根据员工ID和日期范围查询排班
     */
    @Select("SELECT * FROM employee_schedules WHERE employee_id = #{employeeId} " +
            "AND schedule_date BETWEEN #{startDate} AND #{endDate} AND deleted = 0")
    List<EmployeeSchedule> selectByEmployeeAndDateRange(@Param("employeeId") Long employeeId,
                                                        @Param("startDate") LocalDate startDate,
                                                        @Param("endDate") LocalDate endDate);

    /**
     * 根据日期查询排班
     */
    @Select("SELECT * FROM employee_schedules WHERE schedule_date = #{date} AND deleted = 0")
    List<EmployeeSchedule> selectByDate(@Param("date") LocalDate date);
}
