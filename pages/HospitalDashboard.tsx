import React, { useState } from 'react';
import { Card, CardContent, CardHeader, Badge, Button, Avatar } from '../components/Common';
import { 
  Users, Bed, Activity, DollarSign, AlertTriangle, Clock, Plus, Pill, 
  TrendingUp, TrendingDown, Stethoscope, HeartPulse, ShieldAlert,
  ArrowRight, FileText, CheckCircle, ChevronDown, List, History, UserPlus, Zap
} from 'lucide-react';
import { 
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    BarChart, Bar, Cell, Legend
} from 'recharts';
import { useHospital } from '../contexts/HospitalContext';
import { Page } from '../types';

const admissionData = [
  { time: 'Mon', admissions: 24, discharges: 18 },
  { time: 'Tue', admissions: 30, discharges: 22 },
  { time: 'Wed', admissions: 45, discharges: 35 },
  { time: 'Thu', admissions: 32, discharges: 28 },
  { time: 'Fri', admissions: 50, discharges: 42 },
  { time: 'Sat', admissions: 38, discharges: 30 },
  { time: 'Sun', admissions: 20, discharges: 15 },
];

interface HospitalDashboardProps {
  onNavigate?: (page: Page) => void;
}

export const HospitalDashboard: React.FC<HospitalDashboardProps> = ({ onNavigate }) => {
  const { staff, beds, inventory, appointments, alerts, resolveAlert } = useHospital();
  const [isReportsOpen, setIsReportsOpen] = useState(false);

  // --- Computed Stats ---
  const doctorsOnDuty = staff.filter(s => s.role === 'Doctor' && s.status === 'On Duty').length;
  const nursesOnDuty = staff.filter(s => s.role === 'Nurse' && s.status === 'On Duty').length;
  const bedsAvailable = beds.filter(b => b.status === 'Available').length;
  const totalBeds = beds.length;
  const occupancyRate = Math.round(((totalBeds - bedsAvailable) / totalBeds) * 100);
  const criticalAlerts = alerts.filter(a => a.severity === 'critical').length;
  const revenue = 42500; 

  // Department Stats
  const departments = ['ICU', 'Emergency', 'General'];
  const deptStats = departments.map(dept => {
      const deptBeds = beds.filter(b => b.ward === dept);
      const occupied = deptBeds.filter(b => b.status === 'Occupied').length;
      return {
          name: dept,
          total: deptBeds.length,
          occupied: occupied,
          percent: deptBeds.length ? Math.round((occupied / deptBeds.length) * 100) : 0
      };
  });

  const handleReportAction = (action: string) => {
    setIsReportsOpen(false);
    if (!onNavigate) return;

    switch (action) {
        case 'Admit Patient':
            onNavigate(Page.BED_ALLOCATION);
            break;
        case 'View Full Roster':
            onNavigate(Page.STAFF_MANAGEMENT);
            break;
        case 'Current Patients':
            onNavigate(Page.BED_ALLOCATION);
            break;
        case 'View History':
            // Just scroll to logs for now or handle via modal
            const element = document.getElementById('activity-log');
            if (element) element.scrollIntoView({ behavior: 'smooth' });
            break;
        case 'Medications':
            onNavigate(Page.PHARMACY);
            break;
        default:
            break;
    }
  };

  return (
    <div className="space-y-8" onClick={() => setIsReportsOpen(false)}>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
           <h1 className="text-3xl font-bold text-slate-800 dark:text-white tracking-tight">Admin Overview</h1>
           <p className="text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-2">
               <Clock className="w-4 h-4" /> Real-time operational status
           </p>
        </div>
        <div className="flex items-center gap-3 relative">
           <div className="relative">
                <Button 
                    variant="secondary" 
                    icon={FileText} 
                    onClick={(e) => { e.stopPropagation(); setIsReportsOpen(!isReportsOpen); }}
                    className="flex items-center gap-2"
                >
                    Reports
                    <ChevronDown className={`w-3 h-3 transition-transform ${isReportsOpen ? 'rotate-180' : ''}`} />
                </Button>
                
                {isReportsOpen && (
                    <div className="absolute right-0 top-full mt-2 w-56 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-100 dark:border-slate-700 py-1 z-50 animate-in fade-in slide-in-from-top-2">
                         {[
                             { label: 'Admit Patient', icon: UserPlus },
                             { label: 'View Full Roster', icon: Users },
                             { label: 'Current Patients', icon: Bed },
                             { label: 'View History', icon: History },
                             { label: 'Medications', icon: Pill },
                         ].map((item) => (
                             <button
                                key={item.label}
                                onClick={() => handleReportAction(item.label)}
                                className="w-full text-left px-4 py-3 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-3 transition-colors"
                             >
                                 <item.icon className="w-4 h-4 text-slate-400" />
                                 {item.label}
                             </button>
                         ))}
                    </div>
                )}
           </div>
           
           <Button icon={Plus} className="bg-slate-900 text-white dark:bg-white dark:text-slate-900" onClick={() => onNavigate && onNavigate(Page.BED_ALLOCATION)}>
               Admit Patient
           </Button>
        </div>
      </div>

      {/* Hero Stats Grid - Modern Gradient Style */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
         {/* Occupancy Card */}
         <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-6 text-white shadow-lg shadow-blue-500/20 relative overflow-hidden group cursor-pointer" onClick={() => onNavigate && onNavigate(Page.BED_ALLOCATION)}>
            <div className="absolute top-0 right-0 -mt-8 -mr-8 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500"></div>
            <div className="relative z-10">
                <div className="flex justify-between items-start mb-4">
                    <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                        <Bed className="w-6 h-6 text-white" />
                    </div>
                    <Badge className="bg-white/20 text-white border-0 backdrop-blur-sm">{occupancyRate}% Full</Badge>
                </div>
                <h3 className="text-3xl font-bold mb-1">{totalBeds - bedsAvailable} <span className="text-lg font-normal opacity-70">/ {totalBeds}</span></h3>
                <p className="text-blue-100 text-sm font-medium">In-Patient Occupancy</p>
            </div>
         </div>

         {/* Staff Card */}
         <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700 shadow-sm relative overflow-hidden group cursor-pointer" onClick={() => onNavigate && onNavigate(Page.STAFF_MANAGEMENT)}>
             <div className="absolute top-0 right-0 w-1 bg-emerald-500 h-full"></div>
             <div className="flex justify-between items-start mb-4">
                 <div className="p-2 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg text-emerald-600 dark:text-emerald-400">
                     <Users className="w-6 h-6" />
                 </div>
                 <div className="flex -space-x-2">
                     {staff.slice(0, 3).map(s => <Avatar key={s.id} name={s.name} size="sm" className="border-2 border-white dark:border-slate-800" />)}
                     <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700 border-2 border-white dark:border-slate-800 flex items-center justify-center text-xs font-bold text-slate-500">+{staff.length-3}</div>
                 </div>
             </div>
             <h3 className="text-3xl font-bold text-slate-800 dark:text-white mb-1">{doctorsOnDuty + nursesOnDuty}</h3>
             <p className="text-slate-500 dark:text-slate-400 text-sm">Staff Active Now</p>
         </div>

         {/* Revenue Card */}
         <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700 shadow-sm relative group">
             <div className="flex justify-between items-start mb-4">
                 <div className="p-2 bg-violet-50 dark:bg-violet-900/20 rounded-lg text-violet-600 dark:text-violet-400">
                     <DollarSign className="w-6 h-6" />
                 </div>
                 <span className="flex items-center text-xs font-bold text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 px-2 py-1 rounded-full">
                     <TrendingUp className="w-3 h-3 mr-1" /> +12%
                 </span>
             </div>
             <h3 className="text-3xl font-bold text-slate-800 dark:text-white mb-1">${(revenue/1000).toFixed(1)}k</h3>
             <p className="text-slate-500 dark:text-slate-400 text-sm">Total Revenue (Today)</p>
         </div>

         {/* Alerts Card */}
         <div className="bg-gradient-to-br from-rose-500 to-orange-600 rounded-2xl p-6 text-white shadow-lg shadow-rose-500/20 relative overflow-hidden cursor-pointer">
            <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
            <div className="relative z-10">
                <div className="flex justify-between items-start mb-4">
                    <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm animate-pulse">
                        <AlertTriangle className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-xs font-bold bg-white text-rose-600 px-2 py-1 rounded-full">{criticalAlerts} Critical</span>
                </div>
                <h3 className="text-3xl font-bold mb-1">{alerts.length}</h3>
                <p className="text-rose-100 text-sm font-medium">Active Incidents</p>
            </div>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Chart Section */}
          <Card className="lg:col-span-2 shadow-md">
              <CardHeader 
                  title="Hospital Activity" 
                  subtitle="Admissions vs Discharges (Last 7 Days)" 
                  icon={<Activity className="w-5 h-5 text-brand-500" />}
              />
              <div className="h-80 w-full p-4">
                 <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={admissionData}>
                        <defs>
                            <linearGradient id="colorAdm" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                            </linearGradient>
                            <linearGradient id="colorDis" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" strokeOpacity={0.5} />
                        <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                        <Tooltip 
                            contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)'}} 
                            cursor={{stroke: '#cbd5e1', strokeWidth: 1, strokeDasharray: '4 4'}}
                        />
                        <Legend iconType="circle" wrapperStyle={{paddingTop: '20px'}} />
                        <Area type="monotone" name="Admissions" dataKey="admissions" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorAdm)" animationDuration={1500} />
                        <Area type="monotone" name="Discharges" dataKey="discharges" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorDis)" animationDuration={1500} />
                    </AreaChart>
                 </ResponsiveContainer>
              </div>
          </Card>

          {/* Department Capacity & Quick Actions */}
          <div className="space-y-6">
              <Card>
                  <CardHeader title="Department Capacity" />
                  <CardContent className="space-y-6">
                      {deptStats.map(dept => (
                          <div key={dept.name}>
                              <div className="flex justify-between items-end mb-2">
                                  <div>
                                      <h4 className="font-bold text-slate-700 dark:text-slate-200">{dept.name}</h4>
                                      <p className="text-xs text-slate-400">{dept.occupied} / {dept.total} Beds</p>
                                  </div>
                                  <span className={`text-sm font-bold ${dept.percent > 85 ? 'text-red-500' : 'text-slate-600 dark:text-slate-300'}`}>{dept.percent}%</span>
                              </div>
                              <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                                  <div 
                                    className={`h-full rounded-full transition-all duration-1000 ${
                                        dept.percent > 85 ? 'bg-red-500' : dept.percent > 50 ? 'bg-amber-500' : 'bg-emerald-500'
                                    }`} 
                                    style={{width: `${dept.percent}%`}}
                                  ></div>
                              </div>
                          </div>
                      ))}
                  </CardContent>
              </Card>

              <div className="grid grid-cols-2 gap-4">
                  <button onClick={() => onNavigate && onNavigate(Page.STAFF_MANAGEMENT)} className="p-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-brand-500 dark:hover:border-brand-500 transition-colors flex flex-col items-center gap-2 text-center group shadow-sm">
                      <div className="p-3 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-xl group-hover:scale-110 transition-transform">
                          <Stethoscope className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Staff Roster</span>
                  </button>
                  <button onClick={() => onNavigate && onNavigate(Page.PHARMACY)} className="p-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-brand-500 dark:hover:border-brand-500 transition-colors flex flex-col items-center gap-2 text-center group shadow-sm">
                      <div className="p-3 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-xl group-hover:scale-110 transition-transform">
                          <Pill className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Inventory</span>
                  </button>
              </div>
          </div>
      </div>

      {/* Activity Feed & Appointments Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
           <Card className="lg:col-span-2" id="activity-log">
                <CardHeader title="Recent Hospital Activity" action={<Button variant="ghost" size="sm" className="text-xs">View Log</Button>} />
                <div className="p-0">
                    {[
                        { icon: Plus, bg: 'bg-blue-100 text-blue-600', title: 'New Admission: Rahul V.', desc: 'Admitted to ICU Bed 04 via Emergency.', time: '10 mins ago' },
                        { icon: AlertTriangle, bg: 'bg-amber-100 text-amber-600', title: 'Low Stock Alert', desc: 'Pan-D stock running low in Pharmacy Unit B.', time: '45 mins ago' },
                        { icon: CheckCircle, bg: 'bg-emerald-100 text-emerald-600', title: 'Surgery Completed', desc: 'Dr. Sharma completed Appendectomy successfully.', time: '1 hr ago' },
                        { icon: ShieldAlert, bg: 'bg-red-100 text-red-600', title: 'Emergency Alert Resolved', desc: 'Cardiac team responded to Ward A.', time: '2 hrs ago' },
                    ].map((item, i) => (
                        <div key={i} className="flex gap-4 p-4 border-b border-slate-50 dark:border-slate-700/50 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${item.bg} bg-opacity-20`}>
                                <item.icon className="w-5 h-5" />
                            </div>
                            <div className="flex-1">
                                <div className="flex justify-between">
                                    <h4 className="text-sm font-bold text-slate-800 dark:text-white">{item.title}</h4>
                                    <span className="text-xs text-slate-400">{item.time}</span>
                                </div>
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{item.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
           </Card>

           <Card>
               <CardHeader title="Today's Shifts" subtitle="Morning Shift (08:00 - 16:00)" />
               <CardContent className="space-y-4">
                   {staff.filter(s => s.shift === 'Morning' && s.status === 'On Duty').slice(0, 5).map(s => (
                       <div key={s.id} className="flex items-center gap-3 p-2 hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-lg transition-colors cursor-pointer">
                           <Avatar name={s.name} size="sm" />
                           <div className="flex-1 min-w-0">
                               <p className="text-sm font-bold text-slate-800 dark:text-white truncate">{s.name}</p>
                               <p className="text-xs text-slate-500">{s.role} • {s.department}</p>
                           </div>
                           <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                       </div>
                   ))}
                   <Button variant="secondary" className="w-full text-xs" onClick={() => onNavigate && onNavigate(Page.STAFF_MANAGEMENT)}>View Full Roster</Button>
               </CardContent>
           </Card>
      </div>
    </div>
  );
};