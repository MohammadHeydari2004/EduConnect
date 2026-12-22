import { TOAST_MESSAGES } from "#/configs/constants";
import { useAuth } from "#/contexts/AuthContext.ts";
import { useAssignmentLookups } from "#/hooks/useAssignmentLookups.ts";
import { useCrudPage } from "#/hooks/useCrudPage.ts";
import { useToast } from "#/hooks/useToast.ts";
import {
  assignmentFilterConfigs,
  initialAssignmentFilters,
} from "#/pages/assignments/assignmentFilters.ts";
import { assignmentService } from "#/services/assignment.ts";
import type {
  Assignment,
  AssignmentFilters,
  CreateAssignmentPayload,
  ID,
  UpdateAssignmentPayload,
} from "#/types";
import {
  getClassNameFromMap,
  getUserNameFromMap,
  isAdmin,
  isTeacher,
} from "#/utils";
import { useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";

export function useTeacherAssignmentsPage() {
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const { addToast } = useToast();
  const {
    classes,
    userMap,
    classMap,
    gradingStatsMap,
    loading: lookupsLoading,
    error: lookupsError,
    refreshLookups,
  } = useAssignmentLookups();
  const isAdminUser = isAdmin(currentUser);
  const isTeacherUser = isTeacher(currentUser);

  const myClasses = useMemo(() => {
    if (!currentUser) return [];
    if (isAdminUser) return classes;
    if (isTeacherUser)
      return classes.filter((c) => c.teacherId === currentUser.id);
    return [];
  }, [classes, currentUser, isAdminUser, isTeacherUser]);

  const getTeacherName = useCallback(
    (userId: ID) => getUserNameFromMap(userMap, userId),
    [userMap],
  );
  
  const getClassName = useCallback(
    (id: ID) => getClassNameFromMap(classMap, id),
    [classMap],
  );

  const extraPredicate = useCallback(
    (assignment: Assignment) => {
      if (isTeacherUser) {
        const cls = classMap.get(assignment.classId);
        if (!cls || cls.teacherId !== currentUser?.id) return false;
      }
      return true;
    },
    [isTeacherUser, classMap, currentUser],
  );

  const crud = useCrudPage<
    Assignment,
    CreateAssignmentPayload,
    UpdateAssignmentPayload,
    AssignmentFilters
  >({
    service: {
      getAll: assignmentService.getAll,
      getById: assignmentService.getById,
      create: assignmentService.create,
      update: assignmentService.update,
      delete: assignmentService.delete,
    },
    initialFilters: initialAssignmentFilters,
    filterConfigs: assignmentFilterConfigs,
    extraPredicate,
    fallbackError: TOAST_MESSAGES.FETCH_ERROR,
    onDeleteSuccess: () => {
      addToast(TOAST_MESSAGES.ASSIGNMENT_DELETE_SUCCESS, "success");
    },
  });

  const handleViewSubmissions = useCallback(
    (assignmentId: ID) => navigate(`/assignments/${assignmentId}/submissions`),
    [navigate],
  );

  const handleAssignmentFormClose = useCallback(() => {
    crud.actions.modal.close();
  }, [crud.actions.modal]);

  const handleAssignmentSuccess = useCallback(() => {
    handleAssignmentFormClose();
    crud.state.refresh();
  }, [handleAssignmentFormClose, crud.state]);

  return {
    currentUser,
    isAdmin: isAdminUser,
    isTeacher: isTeacherUser,
    myClasses,
    userMap,
    classMap,
    gradingStatsMap,
    lookupsLoading,
    lookupsError,
    refreshLookups,
    filters: crud.state.filters,
    setFilters: crud.state.setFilters,
    resetFilters: crud.state.resetFilters,
    filteredAssignments: crud.state.filteredData,
    assignmentsLoading: crud.state.loading,
    assignmentModal: crud.actions.modal,
    isDeleting: crud.actions.isDeleting,
    handleOpenCreate: crud.actions.handleOpenCreate,
    handleOpenEdit: crud.actions.handleOpenEdit,
    handleOpenDelete: crud.actions.handleOpenDelete,
    handleDelete: crud.actions.handleDelete,
    handleViewSubmissions,
    getTeacherName,
    getClassName,
    handleAssignmentFormClose,
    handleAssignmentSuccess,
  };
}
