package com.hotel.employee.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.hotel.employee.entity.Employee;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * 员工Mapper
 */
@Mapper
public interface EmployeeMapper extends BaseMapper<Employee> {

    /**
     * 根据员工编号查询
     */
    @Select("SELECT * FROM employees WHERE employee_number = #{employeeNumber} AND deleted = 0 LIMIT 1")
    Employee selectByEmployeeNumber(@Param("employeeNumber") String employeeNumber);

    /**
     * 统计员工总数
     */
    @Select("SELECT COUNT(*) FROM employees WHERE deleted = 0")
    int countTotal();

    /**
     * 统计在职员工数
     */
    @Select("SELECT COUNT(*) FROM employees WHERE work_status = 'ACTIVE' AND deleted = 0")
    int countActive();

    /**
     * 按部门统计员工数
     */
    @Select("SELECT department, COUNT(*) as count FROM employees WHERE deleted = 0 GROUP BY department")
    List<java.util.Map<String, Object>> countByDepartment();
}
