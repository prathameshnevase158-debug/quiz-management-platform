import { useEffect, useState } from "react";
import {
  Users,
  BookOpen,
  ClipboardList,
  PlayCircle,
  CheckCircle,
  XCircle,
  TrendingUp,
  Loader2,
} from "lucide-react";
import toast from "react-hot-toast";
import { ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, Legend } from "recharts";

import { getAnalytics } from "../../services/analyticsService";

const Analytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  //////////////////////////////////////////////////////
  // Load Analytics
  //////////////////////////////////////////////////////

  const loadAnalytics = async () => {
    try {
      setLoading(true);

      const response = await getAnalytics();

      console.log("ANALYTICS RESPONSE:", response);

      setAnalytics(response.analytics || null);
    } catch (error) {
      console.error("ANALYTICS ERROR:", error);

      toast.error(
        error?.response?.data?.message ||
          "Failed to load analytics"
      );
    } finally {
      setLoading(false);
    }
  };

  //////////////////////////////////////////////////////
  // Initial Load
  //////////////////////////////////////////////////////

  useEffect(() => {
    loadAnalytics();
  }, []);

  //////////////////////////////////////////////////////
  // Loading
  //////////////////////////////////////////////////////

  if (loading) {
    return (
      <div className="flex justify-center items-center py-24">
        <Loader2
          size={40}
          className="animate-spin text-indigo-600"
        />
      </div>
    );
  }

  //////////////////////////////////////////////////////
  // No Data
  //////////////////////////////////////////////////////

  if (!analytics) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
        <p className="text-slate-500">
          No analytics data available.
        </p>
      </div>
    );
  }

  //////////////////////////////////////////////////////
  // Stats
  //////////////////////////////////////////////////////

  const stats = [
    {
      title: "Total Users",
      value: analytics.totalUsers,
      icon: Users,
      bg: "bg-blue-100",
      text: "text-blue-600",
    },
    {
      title: "Total Quizzes",
      value: analytics.totalQuizzes,
      icon: BookOpen,
      bg: "bg-indigo-100",
      text: "text-indigo-600",
    },
    {
      title: "Total Questions",
      value: analytics.totalQuestions,
      icon: ClipboardList,
      bg: "bg-purple-100",
      text: "text-purple-600",
    },
    {
      title: "Total Attempts",
      value: analytics.totalAttempts,
      icon: PlayCircle,
      bg: "bg-orange-100",
      text: "text-orange-600",
    },
    {
      title: "Completed Attempts",
      value: analytics.completedAttempts,
      icon: CheckCircle,
      bg: "bg-emerald-100",
      text: "text-emerald-600",
    },
    {
      title: "Average Percentage",
      value: `${analytics.averagePercentage}%`,
      icon: TrendingUp,
      bg: "bg-cyan-100",
      text: "text-cyan-600",
    },
  ];

  //////////////////////////////////////////////////////
  // UI
  //////////////////////////////////////////////////////

  return (
    <div className="space-y-8">

      {/* Header */}

      <div>
        <h1 className="text-3xl font-bold text-slate-800">
          Analytics
        </h1>

        <p className="text-slate-500 mt-2">
          Monitor platform performance and quiz activity
        </p>
      </div>

      {/* Statistics */}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6"
            >
              <div className="flex items-center justify-between">

                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {stat.title}
                  </p>

                  <p className="text-3xl font-bold text-slate-800 mt-3">
                    {stat.value}
                  </p>
                </div>

                <div
                  className={`w-14 h-14 rounded-2xl ${stat.bg} flex items-center justify-center`}
                >
                  <Icon
                    size={26}
                    className={stat.text}
                  />
                </div>

              </div>
            </div>
          );
        })}

      </div>

      {/* Activity Analytics */}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="font-bold text-slate-800 mb-5">Quiz Attempts Over Time</h2>
          <div className="h-64"><ResponsiveContainer width="100%" height="100%"><LineChart data={analytics.attemptsOverTime || []}><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="date"/><YAxis allowDecimals={false}/><Tooltip/><Line type="monotone" dataKey="count" stroke="#4f46e5" strokeWidth={3}/></LineChart></ResponsiveContainer></div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="font-bold text-slate-800 mb-5">Student Registrations</h2>
          <div className="h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={analytics.registrationsOverTime || []}><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="date"/><YAxis allowDecimals={false}/><Tooltip/><Bar dataKey="count" fill="#0d9488" radius={[6,6,0,0]}/></BarChart></ResponsiveContainer></div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="font-bold text-slate-800 mb-5">Most Popular Quizzes</h2>
          <div className="h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={analytics.popularQuizzes || []} layout="vertical"><CartesianGrid strokeDasharray="3 3"/><XAxis type="number"/><YAxis type="category" dataKey="title" width={110}/><Tooltip/><Bar dataKey="attempts" fill="#7c3aed" radius={[0,6,6,0]}/></BarChart></ResponsiveContainer></div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="font-bold text-slate-800 mb-5">Average Score by Quiz</h2>
          <div className="h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={analytics.averageScores || []}><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="quiz"/><YAxis domain={[0,100]}/><Tooltip/><Bar dataKey="score" fill="#0891b2" radius={[6,6,0,0]}/></BarChart></ResponsiveContainer></div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="font-bold text-slate-800 mb-5">Pass / Fail Ratio</h2>
          <div className="h-64"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={analytics.passFailRatio || []} dataKey="count" nameKey="status" cx="50%" cy="50%" outerRadius={85} label>{(analytics.passFailRatio || []).map((entry,index)=><Cell key={entry.status} fill={index===0?"#059669":"#dc2626"}/>)}</Pie><Tooltip/><Legend/></PieChart></ResponsiveContainer></div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="font-bold text-slate-800 mb-5">Popular Categories</h2>
          <div className="space-y-3">{(analytics.popularCategories || []).map(item => <div key={item.category} className="flex justify-between border-b pb-2"><span className="text-slate-600">{item.category}</span><b>{item.attempts} attempts</b></div>)}</div>
        </div>
      </div>

      {/* Performance Overview */}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Passed */}

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">

          <div className="flex items-center gap-4">

            <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center">
              <CheckCircle
                size={24}
                className="text-emerald-600"
              />
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Passed Results
              </p>

              <p className="text-3xl font-bold text-emerald-600">
                {analytics.passedResults}
              </p>
            </div>

          </div>

        </div>

        {/* Failed */}

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">

          <div className="flex items-center gap-4">

            <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center">
              <XCircle
                size={24}
                className="text-red-600"
              />
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Failed Results
              </p>

              <p className="text-3xl font-bold text-red-600">
                {analytics.failedResults}
              </p>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};

export default Analytics;
