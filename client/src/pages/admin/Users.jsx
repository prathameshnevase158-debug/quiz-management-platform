import { useEffect, useState } from "react";
import {
  Search,
  Users,
  Shield,
  UserCheck,
  Loader2,
  Plus, X, Eye, Power, Trash2,
} from "lucide-react";

import toast from "react-hot-toast";

import {
  getUsers, getUser, createStudent, toggleUserStatus, deleteUser,
} from "../../services/userService";

const UsersPage = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);

  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // =====================================================
  // ADD STUDENT MODAL
  // =====================================================

  const [showStudentModal, setShowStudentModal] =
    useState(false);

  const [studentData, setStudentData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [creatingStudent, setCreatingStudent] =
    useState(false);
  const [profileUser, setProfileUser] = useState(null);

  // =====================================================
  // LOAD USERS
  // =====================================================

  const loadUsers = async () => {
    try {
      setLoading(true);

      const response = await getUsers();

      const userList = Array.isArray(response?.users)
        ? response.users
        : [];

      setUsers(userList);
      setFilteredUsers(userList);
    } catch (error) {
      console.error("LOAD USERS ERROR:", error);

      toast.error(
        error?.response?.data?.message ||
          "Failed to load users"
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // INITIAL LOAD
  // =====================================================

  useEffect(() => {
    loadUsers();
  }, []);

  // =====================================================
  // FILTER USERS
  // =====================================================

  useEffect(() => {
    let data = [...users];

    // Search
    if (search.trim()) {
      const searchValue = search.toLowerCase();

      data = data.filter(
        (user) =>
          user.name
            ?.toLowerCase()
            .includes(searchValue) ||
          user.email
            ?.toLowerCase()
            .includes(searchValue)
      );
    }

    // Role Filter
    if (roleFilter !== "ALL") {
      data = data.filter(
        (user) => user.role === roleFilter
      );
    }

    // Status Filter
    if (statusFilter !== "ALL") {
      data = data.filter((user) =>
        statusFilter === "ACTIVE"
          ? user.isActive
          : !user.isActive
      );
    }

    setFilteredUsers(data);
  }, [
    users,
    search,
    roleFilter,
    statusFilter,
  ]);

  // =====================================================
  // STUDENT INPUT CHANGE
  // =====================================================

  const handleStudentChange = (e) => {
    const { name, value } = e.target;

    setStudentData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // =====================================================
  // CREATE STUDENT
  // =====================================================

  const handleCreateStudent = async (e) => {
    e.preventDefault();

    // Frontend validation

    if (!studentData.name.trim()) {
      toast.error("Student name is required");
      return;
    }

    if (!studentData.email.trim()) {
      toast.error("Student email is required");
      return;
    }

    if (studentData.password.length < 8) {
      toast.error(
        "Password must be at least 8 characters"
      );
      return;
    }

    try {
      setCreatingStudent(true);

      await createStudent({
        name: studentData.name.trim(),
        email: studentData.email.trim(),
        password: studentData.password,
      });

      toast.success(
        "Student created successfully"
      );

      // Reset form

      setStudentData({
        name: "",
        email: "",
        password: "",
      });

      // Close modal

      setShowStudentModal(false);

      // Reload users

      await loadUsers();
    } catch (error) {
      console.error(
        "CREATE STUDENT ERROR:",
        error
      );

      toast.error(
        error?.response?.data?.message ||
          "Failed to create student"
      );
    } finally {
      setCreatingStudent(false);
    }
  };

  // =====================================================
  // CLOSE MODAL
  // =====================================================

  const handleCloseStudentModal = () => {
    if (creatingStudent) {
      return;
    }

    setShowStudentModal(false);

    setStudentData({
      name: "",
      email: "",
      password: "",
    });
  };

  const handleToggleStatus = async user => {
    try {
      await toggleUserStatus(user.id);
      toast.success(`Student ${user.isActive ? "deactivated" : "activated"} successfully`);
      await loadUsers();
    } catch (error) { toast.error(error?.response?.data?.message || "Unable to update account status"); }
  };

  const handleDeleteUser = async user => {
    if (!window.confirm(`Delete ${user.name}'s account and associated records? This cannot be undone.`)) return;
    try {
      await deleteUser(user.id);
      toast.success("User deleted successfully");
      await loadUsers();
    } catch (error) { toast.error(error?.response?.data?.message || "Unable to delete user"); }
  };

  const handleViewProfile = async user => {
    try {
      const response = await getUser(user.id);
      setProfileUser(response.user);
    } catch (error) { toast.error(error?.response?.data?.message || "Unable to load student profile"); }
    finally { /* profile request completed */ }
  };

  // =====================================================
  // STATISTICS
  // =====================================================

  const totalUsers = users.length;

  const activeUsers = users.filter(
    (user) => user.isActive
  ).length;

  const adminUsers = users.filter(
    (user) => user.role === "ADMIN"
  ).length;

  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="space-y-8">

      {/* ================================================= */}
      {/* HEADER */}
      {/* ================================================= */}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            Manage Users
          </h1>

          <p className="text-slate-500 mt-2">
            Manage all registered users
          </p>
        </div>

        {/* ADD STUDENT BUTTON */}

        <button
          type="button"
          onClick={() =>
            setShowStudentModal(true)
          }
          className="flex items-center justify-center gap-2 px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold transition shadow-sm"
        >
          <Plus size={18} />

          Add Student
        </button>

      </div>

      {/* ================================================= */}
      {/* STATISTICS */}
      {/* ================================================= */}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* TOTAL USERS */}

        <div className="bg-white rounded-2xl shadow p-6">

          <div className="flex justify-between items-center">

            <div>
              <p className="text-gray-500">
                Total Users
              </p>

              <h2 className="text-3xl font-bold mt-2">
                {totalUsers}
              </h2>
            </div>

            <Users
              size={40}
              className="text-indigo-600"
            />

          </div>

        </div>

        {/* ACTIVE USERS */}

        <div className="bg-white rounded-2xl shadow p-6">

          <div className="flex justify-between items-center">

            <div>
              <p className="text-gray-500">
                Active Users
              </p>

              <h2 className="text-3xl font-bold mt-2">
                {activeUsers}
              </h2>
            </div>

            <UserCheck
              size={40}
              className="text-green-600"
            />

          </div>

        </div>

        {/* ADMINS */}

        <div className="bg-white rounded-2xl shadow p-6">

          <div className="flex justify-between items-center">

            <div>
              <p className="text-gray-500">
                Admins
              </p>

              <h2 className="text-3xl font-bold mt-2">
                {adminUsers}
              </h2>
            </div>

            <Shield
              size={40}
              className="text-orange-600"
            />

          </div>

        </div>

      </div>

      {/* ================================================= */}
      {/* FILTERS */}
      {/* ================================================= */}

      <div className="bg-white rounded-2xl shadow p-5 flex flex-col md:flex-row gap-4">

        {/* SEARCH */}

        <div className="relative flex-1">

          <Search
            size={18}
            className="absolute left-4 top-4 text-gray-400"
          />

          <input
            type="text"
            placeholder="Search users..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
            className="w-full rounded-xl border border-slate-300 pl-12 pr-4 py-3 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
          />

        </div>

        {/* ROLE */}

        <select
          value={roleFilter}
          onChange={(e) =>
            setRoleFilter(e.target.value)
          }
          className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-indigo-600"
        >
          <option value="ALL">
            All Roles
          </option>

          <option value="ADMIN">
            Admin
          </option>

          <option value="STUDENT">
            Student
          </option>
        </select>

        {/* STATUS */}

        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value)
          }
          className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-indigo-600"
        >
          <option value="ALL">
            All Status
          </option>

          <option value="ACTIVE">
            Active
          </option>

          <option value="INACTIVE">
            Inactive
          </option>
        </select>

      </div>

      {/* ================================================= */}
      {/* USERS TABLE */}
      {/* ================================================= */}

      <div className="bg-white rounded-2xl shadow overflow-hidden">

        {loading ? (

          <div className="flex justify-center py-20">

            <Loader2
              className="animate-spin text-indigo-600"
              size={36}
            />

          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full">

              <thead className="bg-slate-100">

                <tr>

                  <th className="p-5 text-left">
                    ID
                  </th>

                  <th className="p-5 text-left">
                    Name
                  </th>

                  <th className="p-5 text-left">
                    Email
                  </th>

                  <th className="p-5 text-left">
                    Role
                  </th>

                  <th className="p-5 text-left">Joined</th>
                  <th className="p-5 text-left">Attempts</th>
                  <th className="p-5 text-left">Average</th>
                  <th className="p-5 text-left">Highest</th>
                  <th className="p-5 text-left">Status</th>
                  <th className="p-5 text-left">Actions</th>

                </tr>

              </thead>

              <tbody>

                {filteredUsers.length === 0 ? (

                  <tr>

                    <td
                      colSpan={10}
                      className="text-center py-20 text-gray-500"
                    >
                      No Users Found
                    </td>

                  </tr>

                ) : (

                  filteredUsers.map((user) => (

                    <tr
                      key={user.id}
                      className="border-t hover:bg-slate-50"
                    >

                      <td className="p-5">
                        #{user.id}
                      </td>

                      <td className="p-5 font-semibold">
                        {user.name}
                      </td>

                      <td className="p-5">{user.email}</td>
                      <td className="p-5">
                        <span className="px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 text-sm">{user.role}</span>
                      </td>
                      <td className="p-5 text-sm">{new Date(user.createdAt).toLocaleDateString()}</td>
                      <td className="p-5">{user.performance?.quizzesAttempted ?? 0}</td>
                      <td className="p-5">{Number(user.performance?.averageScore || 0).toFixed(1)}%</td>
                      <td className="p-5">{Number(user.performance?.highestScore || 0).toFixed(1)}%</td>

                      <td className="p-5">

                        <span
                          className={`px-3 py-1 rounded-full text-sm ${
                            user.isActive
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {user.isActive
                            ? "Active"
                            : "Inactive"}
                        </span>

                      </td>
                      <td className="p-5">
                        <div className="flex items-center gap-2">
                          {user.role === "STUDENT" && <>
                          <button title="View student profile and quiz history" onClick={()=>handleViewProfile(user)} className="p-2 rounded-lg text-indigo-600 hover:bg-indigo-50"><Eye size={17}/></button>
                          <button title={user.isActive ? "Deactivate" : "Activate"} onClick={()=>handleToggleStatus(user)} className="p-2 rounded-lg text-amber-600 hover:bg-amber-50"><Power size={17}/></button>
                          <button title="Delete user" onClick={()=>handleDeleteUser(user)} className="p-2 rounded-lg text-red-600 hover:bg-red-50"><Trash2 size={17}/></button>
                          </>}
                        </div>
                      </td>

                    </tr>

                  ))

                )}

              </tbody>

            </table>

          </div>

        )}

      </div>

      {profileUser && (
        <div className="fixed inset-0 z-50 bg-black/50 p-4 flex items-center justify-center">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between"><h2 className="text-2xl font-bold">Student Profile</h2><button onClick={()=>setProfileUser(null)}><X/></button></div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 my-5">
              {[["Name",profileUser.name],["Email",profileUser.email],["Status",profileUser.isActive?"Active":"Inactive"],["Joined",new Date(profileUser.createdAt).toLocaleDateString()],["Attempts",profileUser.performance?.quizzesAttempted || 0],["Average",`${Number(profileUser.performance?.averageScore || 0).toFixed(1)}%`],["Highest",`${Number(profileUser.performance?.highestScore || 0).toFixed(1)}%`]].map(([label,value])=><div key={label} className="bg-slate-50 rounded-xl p-3"><p className="text-xs text-slate-500">{label}</p><p className="font-semibold mt-1">{value}</p></div>)}
            </div>
            <h3 className="font-bold text-lg mb-3">Quiz History</h3>
            {profileUser.attempts?.length ? <div className="overflow-x-auto"><table className="w-full text-left"><thead><tr className="bg-slate-50"><th className="p-3">Quiz</th><th className="p-3">Date</th><th className="p-3">Score</th><th className="p-3">Status</th></tr></thead><tbody>{profileUser.attempts.map(a=><tr key={a.id} className="border-t"><td className="p-3">{a.quiz?.title}</td><td className="p-3">{a.submittedAt?new Date(a.submittedAt).toLocaleDateString():"—"}</td><td className="p-3">{Number(a.percentage||0).toFixed(1)}%</td><td className="p-3">{a.result?.isPassed?"Passed":"Failed"}</td></tr>)}</tbody></table></div> : <p className="text-slate-500 py-6">No completed attempts.</p>}
          </div>
        </div>
      )}

      {/* ================================================= */}
      {/* ADD STUDENT MODAL */}
      {/* ================================================= */}

      {showStudentModal && (

        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">

          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl">

            {/* MODAL HEADER */}

            <div className="flex items-center justify-between p-6 border-b border-slate-200">

              <div>

                <h2 className="text-2xl font-bold text-slate-800">
                  Add Student
                </h2>

                <p className="text-sm text-slate-500 mt-1">
                  Create a new student account
                </p>

              </div>

              <button
                type="button"
                onClick={handleCloseStudentModal}
                disabled={creatingStudent}
                className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-slate-100 transition disabled:opacity-50"
              >
                <X size={22} />
              </button>

            </div>

            {/* FORM */}

            <form
              onSubmit={handleCreateStudent}
              className="p-6 space-y-5"
            >

              {/* NAME */}

              <div>

                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Student Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={studentData.name}
                  onChange={handleStudentChange}
                  placeholder="Enter student name"
                  required
                  className="w-full border border-slate-300 rounded-xl px-4 py-3 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
                />

              </div>

              {/* EMAIL */}

              <div>

                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Email
                </label>

                <input
                  type="email"
                  name="email"
                  value={studentData.email}
                  onChange={handleStudentChange}
                  placeholder="Enter student email"
                  required
                  className="w-full border border-slate-300 rounded-xl px-4 py-3 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
                />

              </div>

              {/* PASSWORD */}

              <div>

                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Password
                </label>

                <input
                  type="password"
                  name="password"
                  value={studentData.password}
                  onChange={handleStudentChange}
                  placeholder="Enter password"
                  minLength={6}
                  required
                  className="w-full border border-slate-300 rounded-xl px-4 py-3 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
                />

                <p className="text-xs text-slate-500 mt-1">
                  Password must be at least 8 characters.
                </p>

              </div>

              {/* ROLE */}

              <div>

                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Role
                </label>

                <div className="w-full border border-slate-200 bg-slate-50 rounded-xl px-4 py-3 text-slate-600 font-medium">
                  Student
                </div>

              </div>

              {/* BUTTONS */}

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">

                <button
                  type="button"
                  onClick={handleCloseStudentModal}
                  disabled={creatingStudent}
                  className="px-5 py-3 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 transition disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={creatingStudent}
                  className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {creatingStudent
                    ? "Creating..."
                    : "Create Student"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
};

export default UsersPage;
