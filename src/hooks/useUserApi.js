import { useCallback, useState } from "react";
import {
  getUsers,
  createUser,
  editUser,
  deleteUser,
  verifyUser,
  bulkUpdateUserStatus
} from "../API/index";
import { notification } from "../utils/notification";

const useUserApi = () => {
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortField, setSortField] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("ASC");
  const [selectedUser, setSelectedUser] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);
  const [selectedRows, setSelectedRows] = useState([]);
  const [isBulkStatusUpdate, setIsBulkStatusUpdate] = useState(false);
  const [currentRowsPerPage, setCurrentRowsPerPage] = useState(10);

  const fetchUsers = async (page = 1, search = "", rowsPerPage) => {
    setLoading(true);
    try {
      const effectiveRowsPerPage = rowsPerPage || currentRowsPerPage;

      // Call API with parameters matching your API function
      const response = await getUsers(
        search || "", // search parameter - empty string on first load
        page || 1, // page parameter
        effectiveRowsPerPage || 10, // limit parameter
        sortField || "createdAt" // sort parameter
      );

      if (response.data.status === 200) {
        const users = response?.data?.users || [];
        setUsers(users);
        setPreviewImage(users?.profileImage || null);

        // Use the paginationInfo from your backend response
        setTotalPages(response?.data?.paginationInfo?.pages || 0);
        setTotalCount(response?.data?.paginationInfo?.count || 0);

        if (rowsPerPage) {
          setCurrentRowsPerPage(rowsPerPage);
        }
      } else {
        setUsers([]);
        setTotalPages(0);
        setTotalCount(0);
        notification(
          "Error",
          response?.data?.message || "Failed to fetch users. Please try again.",
          "red"
        );
      }
    } catch (error) {
      setUsers([]);
      setTotalPages(0);
      setTotalCount(0);

      if (error.response?.status !== 404) {
        notification(
          "Error",
          error.response?.data?.message || "Unexpected error occurred while fetching users.",
          "red"
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteConfirm = async (userIds = []) => {
    try {
      setLoading(true);
      const idsToDelete = Array.isArray(userIds) && userIds.length > 0
        ? userIds
        : selectedUser?.id ? [selectedUser.id] : [];

      if (idsToDelete.length === 0) {
        notification("Error", "No users selected for deletion.", "red");
        return;
      }
      await deleteUser(idsToDelete);
      await fetchUsers(currentPage, "", currentRowsPerPage);
      notification(
        "Success",
        idsToDelete.length > 1
          ? "Users deleted successfully"
          : "User deleted successfully",
        "green"
      );
    } catch (error) {
      console.error("Error deleting users:", error);
      notification("Error", "Failed to delete users. Please try again.", "red");
    } finally {
      setDeleteModalOpen(false);
      setSelectedUser(null);
      setLoading(false);
    }
  };

  const createNewUser = async (userData) => {
    setLoading(true);
    try {
      const response = await createUser(userData);
      if (response?.data?.status === 201) { // Changed to 201 to match your backend
        await fetchUsers(currentPage, "", currentRowsPerPage);
        notification(
          "Success",
          response?.data?.message || "User created successfully!",
          "green"
        );
        return response.data.data; // Changed to match your backend response structure
      } else {
        notification(
          "Error",
          response?.data?.message || "Something went wrong.",
          "red"
        );
      }
    } catch (error) {
      if (error.response && error.response.status === 409) {
        notification("Error", error.response.data.message, "red");
      } else {
        notification(
          "Error",
          "Failed to create user. Please try again.",
          "red"
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const updateUser = async (userId, userData) => {
    setLoading(true);
    try {
      const response = await editUser(userId, userData);
      if (response?.data?.status === 200) {
        await fetchUsers(currentPage, "", currentRowsPerPage);
        notification(
          "Success",
          response?.data?.message || "User updated successfully!",
          "green"
        );
        return response.data.data; // Changed to match your backend response structure
      } else {
        notification(
          "Error",
          response?.data?.message || "Failed to update user",
          "red"
        );
      }
    } catch (error) {
      console.error("Error updating user:", error);
      notification(
        "Error",
        "An error occurred while updating the user.",
        "red"
      );
    } finally {
      setLoading(false);
    }
    return null;
  };

  const handleBulkStatusUpdate = async (userIds, active) => {
    try {
      const response = await bulkUpdateUserStatus({
        userIds: userIds,
        active: active
      });

      if (response.data.status === 200) {
        fetchUsers(currentPage, "", currentRowsPerPage);
        notification('Success', response?.data?.message || 'Users status updated successfully', 'green');
        setStatusModalOpen(false);
      } else {
        notification('Error', response?.data?.message || 'Something went wrong', 'red');
      }
    } catch (err) {
      console.error('Error updating users status:', err);
      notification('Error', err?.response?.data?.message || 'Something went wrong', 'red');
      setStatusModalOpen(false);
    }
  };

  const handleSingleUserStatusToggle = async (userId, currentStatus) => {
    try {
      const newStatus = !currentStatus;
      const response = await bulkUpdateUserStatus({
        userIds: [userId],
        active: newStatus
      });

      if (response.data.status === 200) {
        fetchUsers(currentPage, "", currentRowsPerPage);
        notification('Success', response?.data?.message || 'User status updated successfully', 'green');
      } else {
        notification('Error', response?.data?.message || 'Something went wrong', 'red');
      }
    } catch (err) {
      console.error('Error updating user status:', err);
      notification('Error', err?.response?.data?.message || 'Something went wrong', 'red');
    }
  };

  const handleStatusChange = async (isBulkUpdate = false, selectedRows = [], newStatus = null) => {
    try {
      if (isBulkStatusUpdate) {
        await handleBulkStatusUpdate(selectedRows, newStatus === "true");
      } else {
        const toggledStatus = !currentUser?.active;
        await handleSingleUserStatusToggle(currentUser?.id, currentUser?.active);
        setStatusModalOpen(false);
      }
    } catch (err) {
      console.error('Error updating status:', err);
      notification('Error', err?.response?.data?.message || 'Something went wrong', 'red');
      setStatusModalOpen(false);
    }
  };

  return {
    users,
    totalPages,
    totalCount,
    currentPage,
    loading,
    fetchUsers,
    createNewUser,
    updateUser,
    handleDeleteConfirm,
    setCurrentPage,
    deleteModalOpen,
    setDeleteModalOpen,
    setSelectedUser,
    sortField,
    setSortField,
    sortOrder,
    setSortOrder,
    handleStatusChange,
    currentUser,
    setCurrentUser,
    statusModalOpen,
    setStatusModalOpen,
    previewImage,
    setPreviewImage,
    handleBulkStatusUpdate,
    handleSingleUserStatusToggle,
    currentRowsPerPage,
    setCurrentRowsPerPage,
  };
};

export default useUserApi;