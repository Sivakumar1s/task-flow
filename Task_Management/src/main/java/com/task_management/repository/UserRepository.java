
package com.task_management.repository;

import com.task_management.entity.User;
import com.task_management.enums.Role;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    // Find user using email
    Optional<User> findByEmail(String email);

    // Check whether email already exists
    boolean existsByEmail(String email);

    // Check whether a particular role exists
    boolean existsByRole(Role role);

    // Find all users with a specific role
    List<User> findByRole(Role role);

    // Find all users belonging to a department
    List<User> findByDepartment_Id(Long departmentId);

    // Find users by department and role
    List<User> findByDepartment_IdAndRole(
            Long departmentId, Role role);

    // Check whether a department already has a particular role
    boolean existsByDepartment_IdAndRole(
            Long departmentId, Role role);
    
    long countByDepartment_IdAndRole(Long departmentId, Role role);
}
