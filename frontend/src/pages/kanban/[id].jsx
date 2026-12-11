"use client";
import React, { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import Swal from "sweetalert2";
import Header from "@/components/header/Header";

// ==================== FetchData ====================
import { fetchKanbanColumns, fetchTasksWithFilters } from "@/utils/api"; // Updated import

// ==================== SUB COMPONENTS ====================
import TaskModal from "@/components/kanban/modal/TaskModal";
import TaskList from "@/components/kanban/TaskList";
import BoardControls from "@/components/kanban/BoardControls";
import FilterSection from "@/components/kanban/FilterSection";
import NavigationTabs from "@/components/kanban/NavigationTabs";
import KanbanBoardView from "@/components/kanban/KanbanBoardView";
import KanbanSidebar from "@/components/kanban/KanbanSidebar";
import { navItems, priorityColors } from "@/components/kanban/TaskConfig";

// ==================== MAIN COMPONENT ====================

const KanbanDashboard = () => {
  const router = useRouter();
  const { id } = router.query;

  // State Management
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [columns, setColumns] = useState([]);
  const [activeView, setActiveView] = useState("Board");
  const [filterOpen, setFilterOpen] = useState(false);
  const [groupBy, setGroupBy] = useState("Status");
  const [draggedTask, setDraggedTask] = useState(null);
  const [activeMenu, setActiveMenu] = useState(null);
  const [hoveredColumn, setHoveredColumn] = useState(null);
  const [isAddingTask, setIsAddingTask] = useState(null);
  const [editingColumn, setEditingColumn] = useState(null);
  const [taskModal, setTaskModal] = useState(null);
  const [isAddColumnOpen, setIsAddColumnOpen] = useState(false);


  // filter Section
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedAssignee, setSelectedAssignee] = useState(null);
  const [selectedPriority, setSelectedPriority] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [selectedWorkType, setSelectedWorkType] = useState(null);
  const [selectedLabel, setSelectedLabel] = useState(null);
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;
  const menuRef = useRef(null);
  const modalRef = useRef(null);
  const filterRef = useRef(null);

  // New state to hold available filters (assignees, labels, etc.)
  const [availableFilters, setAvailableFilters] = useState({
    assignees: ["Ankit Mishra", "Priya Sharma", "Ravi Verma", "Unassigned"],
    priorities: ["high", "medium", "low"],
    statuses: [],
    workTypes: ["Bug", "Feature", "Improvement"],
    labels: ["Frontend", "Backend", "DevOps", "Research"],
  });


  // Load data including columns and tasks with filters
  const loadData = useCallback(async () => {
    if (!id || !token) return;

    const filters = {
      assignee: selectedAssignee !== "All" ? selectedAssignee : null,
      priority: selectedPriority !== "All" ? selectedPriority : null,
      status: selectedStatus !== "All" ? selectedStatus : null,
      search: searchTerm.trim() !== "" ? searchTerm : null,
    };

    try {
      const columnsData = await fetchKanbanColumns(token, id);
      const tasksData = await fetchTasksWithFilters(token, id, filters);
      console.log("tasksData ==<<<>>>>", tasksData);

      // Sort columns by position
      const sortedColumns = columnsData.columns
        .slice()
        .sort((a, b) => a.position - b.position);

      // Populate available statuses
      setAvailableFilters((prev) => ({
        ...prev,
        statuses: sortedColumns.map((col) => col.column_name),
      }));

      // Create columns structure with empty tasks array
      const columnsWithTasks = sortedColumns.map((col) => ({
        id: col.id,
        name: col.column_name,
        tasks: [],
      }));

      // A set to get unique assignees for the filter dropdown
      const uniqueAssignees = new Set();

      // Assign tasks to their respective columns
      if (tasksData && tasksData.length > 0) {
        tasksData.forEach((task) => {
          const column = columnsWithTasks.find(
            (col) => col.id === task.column_id
          );
          if (column) {
            column.tasks.push({
              id: task.id,
              title: task.title,
              status: column.name,
              assignee: task.assignee,
              priority: task.priority,
              // ... other task properties
            });
            if (task.assignee) {
              uniqueAssignees.add(task.assignee);
            }
          }
        });
      }

      setAvailableFilters((prev) => ({
        ...prev,
        assignees: ["All", ...Array.from(uniqueAssignees)],
      }));

      setColumns(columnsWithTasks);
    } catch (error) {
      console.error("Failed to fetch data:", error);
      Swal.fire("Error", "Failed to load board data", "error");
    }
  }, [
    id,
    token,
    selectedAssignee,
    selectedPriority,
    selectedStatus,
    searchTerm,
  ]); 

  useEffect(() => {
    if (!id || !token) return;
    loadData();
  }, [id, token, loadData]); // The loadData function is memoized with useCallback

  // ==================== Old/Existing Logic (Keeping for context) ====================

  // Column Management
  const handleAddColumn = async (name) => {
    try {
      const response = await fetch(
        `http://localhost:8000/api/create/kanban-columns/${id}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ column_name: name }),
        }
      );

      if (!response.ok) {
        const error = await response.json();
        console.error("Error creating column:", error);
        return;
      }

      const data = await response.json();
      setColumns((prev) => [
        ...prev,
        {
          id: data.id || Date.now(),
          name: data.column_name || name,
          tasks: [],
        },
      ]);
      window.location.reload();
      setIsAddColumnOpen(false);
    } catch (error) {
      console.error("Request failed:", error);
    }
  };

  // function to handle click outside to close menus
  const updateColumn = async (columnId, newName) => {
    try {
      const response = await fetch(
        `http://localhost:8000/api/update/kanban-columns/${columnId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ column_name: newName }),
        }
      );

      if (!response.ok) {
        const error = await response.json();
        console.error("Error updating column:", error);
        return;
      }

      setColumns((prev) =>
        prev.map((col) =>
          col.id === columnId ? { ...col, name: newName } : col
        )
      );
      setEditingColumn(null);
    } catch (error) {
      console.error("Update failed:", error);
    }
  };

  // function for delete column
  const deleteColumn = async (columnId, columnName) => {
    const availableOptions = columns.filter((col) => col.id !== columnId);

    if (availableOptions.length === 0) {
      Swal.fire("Error", "No available columns to move tasks into!", "error");
      return;
    }

    const { value: targetColumnId } = await Swal.fire({
      icon: "warning",
      title: `Move work from ${columnName} column`,
      html: `
        <style>
          .custom-select {
            width: 100%;
            padding: 10px;
            border: 1px solid #ccc;
            border-radius: 6px;
            background-color: #f9f9f9;
            font-size: 14px;
            appearance: none;
            background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath fill='none' stroke='%23444' stroke-width='2' d='M1 1l4 4 4-4'/%3E%3C/svg%3E");
            background-repeat: no-repeat;
            background-position: right 10px center;
            background-size: 10px 6px;
          }
          .swal2-actions {
            justify-content: flex-end !important;
            gap: 10px;
            margin-top: 30px;
          }
          .swal2-cancel {
            order: 1;
            background-color: #e0e0e0 !important;
            color: #333 !important;
          }
          .swal2-confirm {
            order: 2;
          }
        </style>
  
        <p>Select a new home for any work with the <b>${columnName}</b> status, including work in the backlog.</p>
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-top: 20px; gap: 20px;">
          <div>
            <p style="margin: 0 0 6px 0; font-weight: 500; font-size: 14px;">This status will be deleted:</p>
            <div style="border: 1px solid #ccc; padding: 6px 12px; border-radius: 4px; font-weight: bold; background: #f3f3f3;">
              ${columnName}
            </div>
          </div>
          <div>
            <label for="target-column" style="font-weight: 500; font-size: 14px;">Move existing work items to:</label>
            <select id="target-column" class="custom-select" style="margin-top: 6px;">
              ${availableOptions
                .map((col) => `<option value="${col.id}">${col.name}</option>`)
                .join("")}
            </select>
          </div>
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      showCloseButton: false,
      confirmButtonText: "Delete",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#d33",
      cancelButtonColor: "#999",
      preConfirm: () => {
        const select = document.getElementById("target-column");
        return select ? select.value : null;
      },
    });

    if (!targetColumnId) return;

    try {
      const response = await fetch(
        `http://localhost:8000/api/delete/kanban-columns/${columnId}?move_to_column=${targetColumnId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        const error = await response.json();
        Swal.fire("Error", error.detail || "Failed to delete column", "error");
        return;
      }

      setActiveMenu(null);
      await loadData();

      Swal.fire({
        toast: true,
        icon: "success",
        title: "Column deleted and tasks moved.",
        timer: 1500,
        position: "top-end",
        showConfirmButton: false,
      });
    } catch (error) {
      console.error("Delete failed:", error);
      Swal.fire("Error", "Something went wrong while deleting!", "error");
    }
  };

  // function to move columns left or right
  const moveColumn = async (columnId, direction) => {
    setColumns((prevColumns) => {
      const currentIndex = prevColumns.findIndex((col) => col.id === columnId);
      const newIndex = currentIndex + direction;

      // Do nothing if index out of bounds
      if (newIndex < 0 || newIndex >= prevColumns.length) return prevColumns;

      // Swap columns locally
      const updatedColumns = [...prevColumns];
      const temp = updatedColumns[newIndex];
      updatedColumns[newIndex] = updatedColumns[currentIndex];
      updatedColumns[currentIndex] = temp;

      // Send updated positions to backend
      const reorderedPayload = updatedColumns.map((col, index) => ({
        id: col.id,
        position: index,
      }));

      fetch("http://localhost:8000/api/update/kanban/column-positions", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ columns: reorderedPayload }),
      })
        .then((res) => {
          if (!res.ok) throw new Error("Failed to update column positions");
          return res.json();
        })
        .then(() => {
          Swal.fire({
            toast: true,
            icon: "success",
            title: "Column possition updated successfully",
            timer: 1500,
            position: "top-end",
            showConfirmButton: false,
          });
          loadData();
        })
        .catch((err) => {
          console.error("Error updating column positions:", err);
          Swal.fire("Error", "Failed to update column order", "error");
        });

      return updatedColumns;
    });
  };

  // function for adding a new  task
  const addTask = async (columnId, taskData) => {
    if (!taskData.title || taskData.title.trim() === "") return;

    try {
      const response = await fetch(`http://localhost:8000/api/create/task`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: taskData.title.trim(),
          column_id: columnId,
          project_id: id,
          description: taskData.description || "",
          priority: taskData.priority || "medium",
          due_date: taskData.dueDate || null,
          assignee: taskData.assignee || "",
          tags: taskData.tags || [],
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        console.error("Error creating task:", error);
        return null;
      }

      const data = await response.json();
      const newTask = {
        id: data.id,
        title: data.title,
        code: data.code || `KAN-${data.id.toString().slice(-3)}`,
        description: data.description || "",
        priority: data.priority || "medium",
        due_date: data.due_date || "",
        assignee: data.assignee || "",
        avatar: "",
        tags: data.tags || [],
        status: columns.find((col) => col.id === columnId)?.name || "To Do",
      };

      setColumns((prevColumns) =>
        prevColumns.map((col) =>
          col.id === columnId ? { ...col, tasks: [...col.tasks, newTask] } : col
        )
      );

      setIsAddingTask(null);
      Swal.fire({
        toast: true,
        icon: "success",
        title: "Task  Added successfully",
        timer: 1500,
        position: "top-end",
        showConfirmButton: false,
      });
      return newTask;
    } catch (error) {
      console.error("Request failed:", error);
      return null;
    }
  };

  //  function to delete a task
  const deleteTask = async (taskId, onSuccess = () => {}) => {
    let inputConfirmed = false;

    await Swal.fire({
      icon: "warning",
      title: `Delete or archive ?`,
      html: `
      <style>
        .swal2-actions {
          justify-content: flex-end;
          gap: 10px;
        }
        .swal2-confirm[disabled] {
          background-color: #ccc !important;
          color: #888 !important;
          cursor: not-allowed;
        }
      </style>
      <p>You can choose to delete or archive this work item.<br>
         <b>Deleting is irreversible.</b> It permanently removes the work item, comments and attachments.</p>
      <p style="margin-top: 1em;">Type <b>delete</b> to continue</p>
      <input id="confirm-delete-input" class="swal2-input" placeholder="Type here..." />
    `,
      showCancelButton: true,
      // showDenyButton: true,
      cancelButtonText: "Cancel",
      confirmButtonText: "Delete",
      confirmButtonColor: "#d33",
      cancelButtonColor: "#aaa",
      focusConfirm: false,
      preConfirm: () => {
        const input = document.getElementById("confirm-delete-input");
        if (input && input.value.toLowerCase() === "delete") {
          inputConfirmed = true;
          return true;
        } else {
          Swal.showValidationMessage("Please type 'delete' to confirm.");
          return false;
        }
      },
      didOpen: () => {
        const input = document.getElementById("confirm-delete-input");
        const confirmBtn = Swal.getConfirmButton();
        confirmBtn.disabled = true;

        input.addEventListener("input", () => {
          confirmBtn.disabled = input.value.toLowerCase() !== "delete";
        });
      },
    }).then(async (result) => {
      if (result.isDenied) {
        Swal.fire("Archived", "Task was archived instead of deleted.", "info");
        return;
      }

      if (result.isConfirmed && inputConfirmed) {
        try {
          const response = await fetch(
            `http://localhost:8000/api/delete/task/${taskId}`,
            {
              method: "DELETE",
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );

          if (!response.ok) {
            const error = await response.json();
            Swal.fire(
              "Error",
              error.detail || "Failed to delete task",
              "error"
            );
            return;
          }

          // ✅ Update local task state
          setColumns((prevColumns) =>
            prevColumns.map((col) => ({
              ...col,
              tasks: col.tasks.filter((task) => task.id !== taskId),
            }))
          );

          onSuccess();

          Swal.fire({
            toast: true,
            icon: "success",
            title: "Task deleted successfully",
            timer: 1500,
            position: "top-end",
            showConfirmButton: false,
          });
        } catch (error) {
          console.error("Delete failed:", error);
          Swal.fire("Error", "Something went wrong while deleting!", "error");
        }
      }
    });
  };

  // Drag and Drop
  const handleTaskDragStart = (e, task, fromColumnId) => {
    setDraggedTask({ task, fromColumnId });
    e.dataTransfer.effectAllowed = "move";
  };

  const handleTaskDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  // function to handle task drop
  const handleTaskDrop = (e, toColumnId) => {
    e.preventDefault();
    if (!draggedTask) return;

    const { task, fromColumnId } = draggedTask;
    updateTaskStatusAndColumn(task, fromColumnId, toColumnId);
    setDraggedTask(null);
  };

  // function to update task status and column
  const updateTaskStatusAndColumn = async (task, fromColumnId, toColumnId) => {
    if (fromColumnId === toColumnId) return;

    const targetColumn = columns.find((col) => col.id === toColumnId);
    if (!targetColumn) {
      console.warn("No matching column found for column ID:", toColumnId);
      return;
    }

    try {
      // ✅ Update backend with status + column_id
      const response = await fetch(
        `http://localhost:8000/api/update/task/status/${task.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status: targetColumn.name,
            column_id: targetColumn.id,
          }),
        }
      );

      if (!response.ok) {
        const error = await response.json();
        console.error("Failed to update task:", error);
        Swal.fire("Error", "Failed to update task status.", "error");
        return;
      }

      const updatedTask = await response.json();

      // ✅ Update frontend
      setColumns((prevColumns) =>
        prevColumns.map((col) => {
          if (col.id === fromColumnId) {
            return {
              ...col,
              tasks: col.tasks.filter((t) => t.id !== task.id),
            };
          } else if (col.id === toColumnId) {
            return {
              ...col,
              tasks: [...col.tasks, { ...task, status: targetColumn.name }],
            };
          }
          return col;
        })
      );

      Swal.fire({
        toast: true,
        icon: "success",
        title: "Task  updated successfully",
        timer: 1500,
        position: "top-end",
        showConfirmButton: false,
      });
    } catch (error) {
      console.error("Error updating task:", error);
      Swal.fire("Error", "Something went wrong while updating task.", "error");
    }
  };

  // Event Listeners
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setActiveMenu(null);
      }
      if (modalRef.current && !modalRef.current.contains(e.target)) {
        setTaskModal(null);
      }
      if (filterRef.current && !filterRef.current.contains(e.target)) {
        setFilterOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="w-full min-h-screen bg-gray-50">
      <KanbanSidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      <div className="flex-1 flex flex-col lg:ml-64">
        <header className="fixed top-0 right-0 left-0 lg:left-64 z-20 bg-white shadow h-16">
          <Header
            title={<span className="hidden sm:inline">Kanban Board</span>}
          />
        </header>

        <main className="flex-1 overflow-x-auto pt-16 lg:pt-20 px-1 sm:px-6 lg:px-8">
          <NavigationTabs
            activeView={activeView}
            setActiveView={setActiveView}
            navItems={navItems}
          />

          {/* View Renderer */}
          {activeView === "List" && (
            <TaskList
              addTask={addTask}
              setIsAddingTask={setIsAddingTask}
              column={columns.map((col) => ({
                ...col,
                tasks: col.tasks,
              }))}
              deleteTask={deleteTask}
            />
          )}
        </main>

        {/* Kanban Board Container */}
        {activeView === "Board" && (
          <main className=" flex-1 overflow-x-auto pt-4 px-4 sm:px-6 lg:px-8">
            <div className="min-h-screen bg-gray-50">
              {/* Header */}
              <div className="bg-white border-b border-gray-200">
                <div>
                  {/* Controls */}
                  <div className="px-6 py-4 bg-gray-50 border-t border-gray-100">
                    <div className="flex items-center justify-between">
                      <FilterSection
                        searchTerm={searchTerm}
                        setSearchTerm={setSearchTerm}
                        selectedAssignee={selectedAssignee}
                        setSelectedAssignee={setSelectedAssignee}
                        selectedPriority={selectedPriority}
                        setSelectedPriority={setSelectedPriority}
                        selectedStatus={selectedStatus}
                        setSelectedStatus={setSelectedStatus}
                        selectedWorkType={selectedWorkType}
                        setSelectedWorkType={setSelectedWorkType}
                        selectedLabel={selectedLabel}
                        setSelectedLabel={setSelectedLabel}
                        availableFilters={availableFilters}
                      />

                      <BoardControls
                        groupBy={groupBy}
                        setGroupBy={setGroupBy}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Kanban Board */}
              <KanbanBoardView
                columns={columns}
                id={id}
                editingColumn={editingColumn}
                setEditingColumn={setEditingColumn}
                hoveredColumn={hoveredColumn}
                setHoveredColumn={setHoveredColumn}
                activeMenu={activeMenu}
                setActiveMenu={setActiveMenu}
                updateColumn={updateColumn}
                moveColumn={moveColumn}
                deleteColumn={deleteColumn}
                menuRef={menuRef}
                handleTaskDragOver={handleTaskDragOver}
                handleTaskDrop={handleTaskDrop}
                handleTaskDragStart={handleTaskDragStart}
                setTaskModal={setTaskModal}
                priorityColors={priorityColors}
                updateTaskStatusAndColumn={updateTaskStatusAndColumn}
                isAddingTask={isAddingTask}
                setIsAddingTask={setIsAddingTask}
                addTask={addTask}
                isAddColumnOpen={isAddColumnOpen}
                setIsAddColumnOpen={setIsAddColumnOpen}
                handleAddColumn={handleAddColumn}
                deleteTask={deleteTask}
              />

              {/* Task Modal */}
              {taskModal && (
                <TaskModal
                  task={taskModal}
                  projectId={id}
                  modalRef={modalRef}
                />
              )}
            </div>
          </main>
        )}
      </div>
    </div>
  );
};

export default KanbanDashboard;
