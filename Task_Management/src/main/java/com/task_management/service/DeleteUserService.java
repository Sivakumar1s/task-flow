
package com.task_management.service;

import com.task_management.entity.User;
import com.task_management.enums.Role;
import com.task_management.exception.ResourceNotFoundException;
import com.task_management.exception.UnauthorizedOperationException;
import com.task_management.repository.UserRepository;
import com.task_management.repository.ProgressReportRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class DeleteUserService {

    private final UserRepository userRepository;
    private final ProgressReportRepository progressReportRepository;

    @Transactional
    public void deleteUser(Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        if (user.getRole() == Role.ADMIN) {
            throw new UnauthorizedOperationException(
                    "Admin account cannot be deleted through this API");
        }

        // Prevent deleting a Manager who still has employees
        if (user.getRole() == Role.MANAGER
                && user.getDepartment() != null) {

            boolean employeesExist =
                    userRepository.existsByDepartment_IdAndRole(
                            user.getDepartment().getId(),
                            Role.EMPLOYEE);

            if (employeesExist) {
                throw new UnauthorizedOperationException(
                        "Cannot delete this Manager because employees "
                        + "are assigned to this department. "
                        + "Transfer the employees first.");
            }
        }

        // Prevent deleting an Employee who has progress reports
        if (user.getRole() == Role.EMPLOYEE) {

            boolean reportsExist =
                    !progressReportRepository
                            .findByEmployee_Id(userId)
                            .isEmpty();

            if (reportsExist) {
                throw new UnauthorizedOperationException(
                        "Cannot delete this Employee because progress "
                        + "reports are associated with this account.");
            }
        }

        userRepository.delete(user);
    }
}
