import { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import {
  Download,
  FileSpreadsheet,
  Printer,
  Loader2,
  BarChart3,
} from 'lucide-react';
import PortalHeader from '../components/layout/PortalHeader.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Alert from '../components/ui/Alert.jsx';
import { adminService } from '../services/api.js';

const CHART_COLORS = ['#C76D4E', '#89977A', '#D5AD61', '#34372F', '#6E6E66'];

const REPORT_TYPES = [
  { type: 'students', label: 'Student Enrollment Report' },
  { type: 'attendance', label: 'Attendance Summary Report' },
  { type: 'results', label: 'Academic Performance Report' },
  { type: 'courses', label: 'Course Directory Report' },
];

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState(null);
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeReport, setActiveReport] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setIsLoading(true);
      try {
        const [statsRes, analyticsRes] = await Promise.all([
          adminService.getStats(),
          adminService.getAnalytics(),
        ]);
        if (mounted) {
          setStats(statsRes.stats);
          setAnalytics(analyticsRes.analytics);
        }
      } catch (err) {
        if (mounted) {
          setError(
            err.response?.data?.message || 'Unable to load analytics data.'
          );
        }
      } finally {
        if (mounted) setIsLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  const handleDownloadCsv = async (type) => {
    try {
      const blob = await adminService.downloadReportCsv(type);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `abes-${type}-report.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to export CSV report.');
    }
  };

  const handlePreviewPdfReport = async (type) => {
    setReportLoading(true);
    try {
      const data = await adminService.getReport(type);
      setActiveReport(data.report);
      setTimeout(() => window.print(), 250);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate printable report.');
    } finally {
      setReportLoading(false);
    }
  };

  const attendancePieData = analytics
    ? [
        { name: 'Present', value: analytics.attendanceStats.present },
        { name: 'Late', value: analytics.attendanceStats.late },
        { name: 'Absent', value: analytics.attendanceStats.absent },
      ].filter((d) => d.value > 0)
    : [];

  return (
    <div className="min-h-screen bg-[#F7F4ED] text-[#252622]">
      <div className="print:hidden">
        <PortalHeader />
      </div>

      <main className="max-w-6xl mx-auto px-6 py-10">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 print:hidden">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#89977A]">
              Institutional Intelligence
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight">
              Analytics &amp; Reports
            </h1>
            <p className="mt-1.5 text-sm text-[#6E6E66]">
              Real-time enrollment, attendance, assignment, and academic performance metrics.
            </p>
          </div>
        </div>

        {error && <Alert variant="error" message={error} className="mb-6" />}

        {isLoading ? (
          <Card className="py-16 flex flex-col items-center justify-center gap-3 text-[#6E6E66]">
            <Loader2 className="h-6 w-6 animate-spin text-[#C76D4E]" />
            <p className="text-sm">Compiling institutional analytics...</p>
          </Card>
        ) : analytics ? (
          <div className="space-y-8 print:hidden">
            {/* Key KPI Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <Card padding="p-5">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#6E6E66]">
                  Total Students
                </span>
                <p className="mt-2 text-2xl font-bold font-[Manrope]">
                  {stats?.totalStudents ?? 0}
                </p>
              </Card>
              <Card padding="p-5">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#6E6E66]">
                  Attendance Rate
                </span>
                <p className="mt-2 text-2xl font-bold font-[Manrope] text-[#49553E]">
                  {analytics.attendanceStats.percentage}%
                </p>
              </Card>
              <Card padding="p-5">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#6E6E66]">
                  Total Submissions
                </span>
                <p className="mt-2 text-2xl font-bold font-[Manrope]">
                  {analytics.assignmentStats.totalSubmissions}
                </p>
              </Card>
              <Card padding="p-5">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#6E6E66]">
                  Pending Grading
                </span>
                <p className="mt-2 text-2xl font-bold font-[Manrope] text-[#C76D4E]">
                  {analytics.assignmentStats.pendingEvaluation}
                </p>
              </Card>
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <div className="flex items-center gap-2 mb-4">
                  <BarChart3 className="h-4 w-4 text-[#C76D4E]" />
                  <h2 className="text-base font-semibold">
                    Department-wise Student Distribution
                  </h2>
                </div>
                {analytics.departmentDistribution.length === 0 ? (
                  <p className="py-12 text-center text-sm text-[#6E6E66]">
                    No student enrollment data available yet.
                  </p>
                ) : (
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analytics.departmentDistribution}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E5E0D5" />
                        <XAxis dataKey="department" tick={{ fontSize: 12, fill: '#6E6E66' }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#6E6E66' }} />
                        <Tooltip />
                        <Bar dataKey="students" fill="#C76D4E" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </Card>

              <Card>
                <h2 className="text-base font-semibold mb-4">
                  Attendance Breakdown
                </h2>
                {attendancePieData.length === 0 ? (
                  <p className="py-12 text-center text-sm text-[#6E6E66]">
                    No attendance records available yet.
                  </p>
                ) : (
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={attendancePieData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={55}
                          outerRadius={85}
                          paddingAngle={3}
                        >
                          {attendancePieData.map((entry, idx) => (
                            <Cell
                              key={entry.name}
                              fill={CHART_COLORS[idx % CHART_COLORS.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </Card>

              <Card>
                <h2 className="text-base font-semibold mb-4">
                  Attendance Trend (Recent Sessions)
                </h2>
                {analytics.attendanceTrend.length === 0 ? (
                  <p className="py-12 text-center text-sm text-[#6E6E66]">
                    No attendance trend data available yet.
                  </p>
                ) : (
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={analytics.attendanceTrend}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E5E0D5" />
                        <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#6E6E66' }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#6E6E66' }} />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="present" stroke="#89977A" strokeWidth={2} />
                        <Line type="monotone" dataKey="late" stroke="#D5AD61" strokeWidth={2} />
                        <Line type="monotone" dataKey="absent" stroke="#C76D4E" strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </Card>

              <Card>
                <h2 className="text-base font-semibold mb-4">
                  Grade Distribution
                </h2>
                {analytics.gradeDistribution.length === 0 ? (
                  <p className="py-12 text-center text-sm text-[#6E6E66]">
                    No examination results recorded yet.
                  </p>
                ) : (
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analytics.gradeDistribution}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E5E0D5" />
                        <XAxis dataKey="grade" tick={{ fontSize: 12, fill: '#6E6E66' }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#6E6E66' }} />
                        <Tooltip />
                        <Bar dataKey="count" fill="#89977A" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </Card>
            </div>

            {/* Exportable Reports */}
            <Card>
              <div className="flex items-center gap-2 mb-4">
                <FileSpreadsheet className="h-4 w-4 text-[#C76D4E]" />
                <h2 className="text-base font-semibold">
                  Export Institutional Reports (CSV &amp; PDF)
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {REPORT_TYPES.map((rep) => (
                  <div
                    key={rep.type}
                    className="p-4 rounded-xl border border-[#E5E0D5] bg-[#F7F4ED]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <span className="text-sm font-medium text-[#252622]">
                      {rep.label}
                    </span>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDownloadCsv(rep.type)}
                      >
                        <Download className="h-3.5 w-3.5" />
                        CSV
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        isLoading={reportLoading}
                        onClick={() => handlePreviewPdfReport(rep.type)}
                      >
                        <Printer className="h-3.5 w-3.5" />
                        PDF
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        ) : null}

        {/* Print-only Report Table */}
        {activeReport && (
          <div className="hidden print:block bg-white p-6">
            <h1 className="text-xl font-bold">{activeReport.title}</h1>
            <p className="text-xs text-gray-500 mb-4">
              Generated: {new Date(activeReport.generatedAt).toLocaleString('en-IN')}
            </p>
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr>
                  {activeReport.headers.map((h) => (
                    <th key={h} className="border border-gray-300 p-2 text-left">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {activeReport.rows.map((row, rIdx) => (
                  <tr key={rIdx}>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="border border-gray-300 p-2">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
