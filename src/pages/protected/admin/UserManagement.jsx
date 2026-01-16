import React, { useState, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Checkbox } from "@mantine/core";
import {
  useQueryParams,
  StringParam,
  NumberParam,
  withDefault,
} from "use-query-params";
import CustomPagination from "../../../components/superAdmin/CustomPagination";
import UserCard from "../../../components/superAdmin/UserCard";
import UserFilterBar from "../../../components/superAdmin/UserFilterBar";
import AddUserModal from "../../../components/modal/AddUserModal";
import DeleteUsersModal from "../../../components/modal/DeleteUsersModal";
import ActivateUsersModal from "../../../components/modal/ActivateUsersModal";
import useSuperAdmin from "../../../hooks/useSuperAdmin";
import { sendInvitation } from "../../../API";
import { notification } from "../../../utils/notification";

const UserManagement = () => {
  const navigate = useNavigate();
  const [selectedUsers, setSelectedUsers] = useState(new Set());
  const [addUserModalOpen, setAddUserModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [activateModalOpen, setActivateModalOpen] = useState(false);
  const [activationAction, setActivationAction] = useState("activate");
  const [sendingCredentialsUserId, setSendingCredentialsUserId] = useState(null);

  // URL Query Parameters - only set non-default values
  const [query, setQuery] = useQueryParams({
    search: StringParam,
    role: StringParam,
    page: NumberParam,
  });

  const { useGetUsers, useDeleteUsers, useUpdateUserStatus } = useSuperAdmin();

  // Use defaults when query params are undefined
  const search = query.search || "";
  const role = query.role || "all";
  const page = query.page || 1;
  const perPage = 10; // Static default, not in URL

  const { data, isLoading, isFetching, refetch } = useGetUsers(
    search,
    page,
    perPage,
    role
  );

  const deleteUsersMutation = useDeleteUsers();
  const updateStatusMutation = useUpdateUserStatus();

  const paginationInfo = data?.paginationInfo || {
    count: 0,
    pages: 0,
    currentPage: 1,
  };

  // Use cached data if available, even while fetching
  const displayUsers = data?.users || [];
  const displayPaginationInfo = data?.paginationInfo || {
    count: 0,
    pages: 0,
    currentPage: 1,
  };

  // Clear selected users when page or filters change
  useEffect(() => {
    setSelectedUsers(new Set());
  }, [page, search, role]);

  const handleSelectUser = useCallback((userId) => {
    setSelectedUsers((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(userId)) {
        newSet.delete(userId);
      } else {
        newSet.add(userId);
      }
      return newSet;
    });
  }, []);

  const handleSelectAll = useCallback(() => {
    if (selectedUsers.size === displayUsers.length && displayUsers.length > 0) {
      setSelectedUsers(new Set());
    } else {
      const allUserIds = displayUsers.map((user) => user.id);
      setSelectedUsers(new Set(allUserIds));
    }
  }, [selectedUsers, displayUsers]);

  const handleSelectionAction = useCallback(
    (action) => {
      if (action === "delete") {
        setDeleteModalOpen(true);
      } else if (action === "activate") {
        setActivationAction("activate");
        setActivateModalOpen(true);
      } else if (action === "deactivate") {
        setActivationAction("deactivate");
        setActivateModalOpen(true);
      } else if (action === "email") {
        const selectedUserIds = Array.from(selectedUsers);
        if (selectedUserIds.length > 0) {
          // Navigate to Email Management page with compose tab active and users pre-selected
          const userIdsParam = selectedUserIds.join(",");
          navigate(
            `/superadmin/email-users?tab=compose&userId=${userIdsParam}`
          );
        }
      }
    },
    [selectedUsers, navigate]
  );

  const handleUserAction = useCallback(
    (userId, action) => {
      const sendCredentials = async () => {
        setSendingCredentialsUserId(userId);
        // Show loading notification
        notification(
          "Sending Credentials",
          "Please wait while credentials are being sent...",
          "blue",
          null,
          0,
          true
        );
        try {
          const result = await sendInvitation(userId);
          refetch();
          console.log("Invitation sent successfully:", result);
          // Show success toast notification
          notification(
            "Success",
            "Credentials sent successfully!",
            "green"
          );
        } catch (error) {
          console.error("Error sending credentials:", error);
          // Show error toast notification
          notification(
            "Error",
            error?.response?.data?.message || "Failed to send credentials. Please try again.",
            "red"
          );
        } finally {
          setSendingCredentialsUserId(null);
        }
      };

      if (action === "edit") {
        // Navigate to edit profile page instead of opening modal
        navigate(`/superadmin/users/${userId}/edit-profile`);
      } else if (action === "delete") {
        setSelectedUsers(new Set([userId]));
        setDeleteModalOpen(true);
      } else if (action === "activate" || action === "deactivate") {
        setSelectedUsers(new Set([userId]));
        setActivationAction(action);
        setActivateModalOpen(true);
      } else if (action === "listings") {
        // Navigate to create listing page for this user
        navigate(`/superadmin/users/${userId}/create-listing`);
      } else if (action === "projects") {
        // Navigate to upload project page for this user
        navigate(`/superadmin/users/${userId}/upload-project`);
      } else if (action === "send") {
        // Navigate to Email Management page with compose tab active and user pre-selected
        navigate(`/superadmin/email-users?tab=compose&userId=${userId}`);
      } else if (action === "sendCredentials") {
        // Send credentials via API
        sendCredentials();
      }
    },
    [navigate, refetch]
  );

  const handleAddUser = useCallback(() => {
    setAddUserModalOpen(true);
  }, []);

  const handleDeleteConfirm = async () => {
    try {
      const userIds = Array.from(selectedUsers);
      await deleteUsersMutation.mutateAsync(userIds);
      setSelectedUsers(new Set());
      setDeleteModalOpen(false);
      refetch();
    } catch (error) {
      console.error("Error deleting users:", error);
    }
  };

  const handleActivateConfirm = async (status) => {
    try {
      const userIds = Array.from(selectedUsers);
      await updateStatusMutation.mutateAsync({ userIds, active: status });
      setSelectedUsers(new Set());
      setActivateModalOpen(false);
      refetch();
    } catch (error) {
      console.error("Error updating user status:", error);
    }
  };

  const handleFilterChange = useCallback(
    (newFilters) => {
      // Only set non-default values in URL
      setQuery({
        search: newFilters.search || undefined,
        role: newFilters.role !== "all" ? newFilters.role : undefined,
        page: undefined, // Reset to page 1 (default)
      });
    },
    [setQuery]
  );

  const handlePageChange = useCallback(
    (newPage) => {
      // Only add page to URL if it's not page 1
      setQuery({
        page: newPage > 1 ? newPage : undefined,
      });
    },
    [setQuery]
  );

  const isAllSelected =
    displayUsers.length > 0 &&
    displayUsers.every((user) => selectedUsers.has(user.id));
  const isPartiallySelected =
    displayUsers.some((user) => selectedUsers.has(user.id)) && !isAllSelected;

  // Check if selected users are active
  const selectedUsersData = displayUsers.filter((user) =>
    selectedUsers.has(user.id)
  );
  const areSelectedUsersActive =
    selectedUsersData.length > 0 &&
    selectedUsersData.every((user) => user.active === true);
  const areSelectedUsersInactive =
    selectedUsersData.length > 0 &&
    selectedUsersData.every((user) => user.active === false);

  return (
    <div className="bg-[#F1F5F94D] p-4">
      <div className="mx-auto space-y-4">
        {/* Filter Bar */}
        <UserFilterBar
          totalUsers={paginationInfo.count}
          selectedCount={selectedUsers.size}
          onSelectionAction={handleSelectionAction}
          onAddUser={handleAddUser}
          onFilterChange={handleFilterChange}
          currentFilters={{
            search,
            role,
            page,
            perPage,
          }}
          roleCounts={data?.roleCounts || {}}
          areSelectedUsersActive={areSelectedUsersActive}
          areSelectedUsersInactive={areSelectedUsersInactive}
        />

        {/* Users List */}
        <div className="bg-white rounded-xl drop-shadow-sm border border-[#E5E7EB]">
          {/* Table Header */}
          <div className="flex items-center rounded-t-xl p-3 border-b border-[#E5E7EB] bg-[#F1F5F94D]">
            <div className="flex items-center rtl:ml-6 ltr:mr-0">
              <Checkbox
                checked={isAllSelected}
                indeterminate={isPartiallySelected}
                onChange={handleSelectAll}
                color="#00D4FF"
                radius="sm"
                styles={{
                  input: {
                    cursor: "pointer",
                    borderColor: "#d1d5db",
                    "&:checked": {
                      backgroundColor: "#06b6d4",
                      borderColor: "#06b6d4",
                    },
                    "&:indeterminate": {
                      backgroundColor: "#06b6d4",
                      borderColor: "#06b6d4",
                    },
                  },
                }}
              />
            </div>
            <div className="flex-1 grid grid-cols-3 gap-4 ml-6">
              <div className="col-span-1 text-[14px] font-[400] text-[#334155]">
                Users
              </div>
              <div className="col-span-1 text-[14px] font-[400] text-[#334155]">
                Performance Metrics
              </div>
              <div className="col-span-1 text-center pl-4 text-[14px] font-[400] text-[#334155]">
                Quick Action
              </div>
            </div>
          </div>

          {/* User Cards */}
          <div className="relative min-h-[200px]">
            {/* Loading Overlay - Only show when fetching and no cached data */}
            {isFetching && !data && (
              <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center z-10 rounded-b-xl">
                <div className="text-center">
                  <div className="w-12 h-12 border-4 border-[#10D1FC] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <div className="text-lg text-gray-600">Loading ...</div>
                </div>
              </div>
            )}

            {/* Subtle loading indicator when fetching with cached data */}
            {/* {isFetching && data && (
              <div className="absolute top-0 left-0 right-0 h-1 bg-gray-100 z-10">
                <div
                  className="h-full bg-[#10D1FC] animate-pulse"
                  style={{ width: "30%" }}
                ></div>
              </div>
            )} */}
            {displayUsers.length > 0 ? (
              displayUsers.map((user) => (
                <UserCard
                  key={user.id}
                  user={user}
                  isSelected={selectedUsers.has(user.id)}
                  onSelect={handleSelectUser}
                  onAction={handleUserAction}
                  isSendingCredentials={sendingCredentialsUserId === user.id}
                />
              ))
            ) : !isFetching ? (
              <div className="flex flex-col items-center justify-center py-16">
                <div className="text-gray-400 mb-4">
                  <svg
                    className="w-16 h-16"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-1">
                  No users found
                </h3>
                <p className="text-sm text-gray-500">
                  Try adjusting your search or filter to find what you're
                  looking for.
                </p>
              </div>
            ) : null}
          </div>

          {/* Pagination */}
          {displayPaginationInfo.count > 0 && (
            <CustomPagination
              currentPage={displayPaginationInfo.currentPage}
              totalPages={displayPaginationInfo.pages}
              totalItems={displayPaginationInfo.count}
              itemsPerPage={perPage}
              onPageChange={handlePageChange}
              itemLabel="Users"
            />
          )}
        </div>
      </div>

      <AddUserModal
        opened={addUserModalOpen}
        onClose={() => setAddUserModalOpen(false)}
        onSuccess={() => {
          setAddUserModalOpen(false);
          refetch();
        }}
      />

      <DeleteUsersModal
        opened={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDeleteConfirm}
        usersCount={selectedUsers.size}
        isLoading={deleteUsersMutation.isLoading}
      />

      <ActivateUsersModal
        opened={activateModalOpen}
        onClose={() => setActivateModalOpen(false)}
        onConfirm={handleActivateConfirm}
        usersCount={selectedUsers.size}
        action={activationAction}
        isLoading={updateStatusMutation.isLoading}
      />
    </div>
  );
};

export default UserManagement;
