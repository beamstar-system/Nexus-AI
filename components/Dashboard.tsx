import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Lead, LeadStatus } from '../types';
import { Activity, Users, TrendingUp, DollarSign } from 'lucide-react';

interface DashboardProps {
  leads: Lead[];
}

const COLORS = ['#4f46e5', '#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

const Dashboard: React.FC<DashboardProps> = ({ leads }) => {
  const statusCounts = leads.reduce((acc, lead) => {
    acc[lead.status] = (acc[lead.status] || 0) + 1;
    return acc;
  }, {} as Record<LeadStatus, number>);

  const pieData = Object.values(LeadStatus).map(status => ({
    name: status,
    value: statusCounts[status] || 0
  })).filter(d => d.value > 0);

  const totalLeads = leads.length;
  const qualifiedLeads = leads.filter(l => l.status === LeadStatus.QUALIFIED || l.status === LeadStatus.CONVERTED).length;
  const conversionRate = totalLeads ? Math.round((leads.filter(l => l.status === LeadStatus.CONVERTED).length / totalLeads) * 100) : 0;

  // Mock activity data
  const activityData = [
    { name: 'Mon', calls: 4, emails: 10 },
    { name: 'Tue', calls: 3, emails: 15 },
    { name: 'Wed', calls: 6, emails: 8 },
    { name: 'Thu', calls: 8, emails: 20 },
    { name: 'Fri', calls: 5, emails: 12 },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={<Users className="w-6 h-6 text-indigo-600" />} title="Total Leads" value={totalLeads} trend="+12%" />
        <StatCard icon={<Activity className="w-6 h-6 text-blue-500" />} title="Qualified" value={qualifiedLeads} trend="+5%" />
        <StatCard icon={<TrendingUp className="w-6 h-6 text-emerald-500" />} title="Conversion Rate" value={`${conversionRate}%`} trend="+2.4%" />
        <StatCard icon={<DollarSign className="w-6 h-6 text-amber-500" />} title="Pipeline Value" value="$24k" trend="+8%" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Lead Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-4 mt-4">
             {pieData.map((entry, index) => (
               <div key={entry.name} className="flex items-center text-sm text-slate-600">
                 <span className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                 {entry.name} ({entry.value})
               </div>
             ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Weekly Activity</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activityData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{fontSize: 12}} />
                <YAxis tick={{fontSize: 12}} />
                <Tooltip cursor={{fill: '#f1f5f9'}} />
                <Bar dataKey="emails" name="Emails Sent" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="calls" name="Calls Made" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ icon: React.ReactNode; title: string; value: string | number; trend: string }> = ({ icon, title, value, trend }) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-start justify-between">
    <div>
      <p className="text-slate-500 text-sm font-medium">{title}</p>
      <h4 className="text-2xl font-bold text-slate-800 mt-1">{value}</h4>
      <span className="text-emerald-600 text-xs font-medium bg-emerald-50 px-2 py-1 rounded-full mt-2 inline-block">{trend} vs last mo.</span>
    </div>
    <div className="p-3 bg-slate-50 rounded-lg">
      {icon}
    </div>
  </div>
);

export default Dashboard;