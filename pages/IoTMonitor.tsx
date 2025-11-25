import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, Badge, Button } from '../components/Common';
import { 
  LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';
import { Activity, Zap, AlertCircle, Wifi, Clock, Filter, BrainCircuit } from 'lucide-react';

type TimeRange = 'Live' | '1h' | '6h' | '24h';

const getVitalStatus = (value: number, type: 'hr' | 'spo2' | 'glucose') => {
  if (type === 'hr') {
    if (value > 120 || value < 50) return { color: 'text-red-600 dark:text-red-400', bg: 'bg-red-50 dark:bg-red-900/20', border: 'border-red-200 dark:border-red-800', label: 'Critical' };
    if (value > 100 || value < 60) return { color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-900/20', border: 'border-amber-200 dark:border-amber-800', label: 'Caution' };
    return { color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-900/20', border: 'border-emerald-200 dark:border-emerald-800', label: 'Normal' };
  }
  if (type === 'spo2') {
    if (value < 90) return { color: 'text-red-600 dark:text-red-400', bg: 'bg-red-50 dark:bg-red-900/20', border: 'border-red-200 dark:border-red-800', label: 'Critical' };
    if (value < 95) return { color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-900/20', border: 'border-amber-200 dark:border-amber-800', label: 'Low' };
    return { color: 'text-sky-600 dark:text-sky-400', bg: 'bg-sky-50 dark:bg-sky-900/20', border: 'border-sky-200 dark:border-sky-800', label: 'Normal' };
  }
  if (type === 'glucose') {
     if (value > 180 || value < 70) return { color: 'text-red-600 dark:text-red-400', bg: 'bg-red-50 dark:bg-red-900/20', border: 'border-red-200 dark:border-red-800', label: 'Critical' };
     if (value > 140 || value < 80) return { color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-900/20', border: 'border-amber-200 dark:border-amber-800', label: 'Check' };
     return { color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-900/20', border: 'border-emerald-200 dark:border-emerald-800', label: 'Normal' };
  }
  return { color: 'text-slate-600', bg: 'bg-slate-100', border: 'border-slate-200', label: 'Unknown' };
};

// Generate mock historical data based on range
const generateData = (range: TimeRange) => {
    const now = new Date();
    const points = range === 'Live' ? 20 : range === '1h' ? 60 : range === '6h' ? 72 : 48;
    const intervalMinutes = range === 'Live' ? 0 : range === '1h' ? 1 : range === '6h' ? 5 : 30;
    
    return Array.from({ length: points }, (_, i) => {
        const time = new Date(now.getTime() - (points - 1 - i) * (range === 'Live' ? 1000 : intervalMinutes * 60000));
        return {
            time: range === 'Live' ? time.toLocaleTimeString([], { second: '2-digit', minute: '2-digit' }) : time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            heartRate: 70 + Math.sin(i * 0.2) * 5 + Math.random() * 10 + (Math.random() > 0.95 ? 20 : 0),
            spo2: 96 + Math.random() * 3 - (Math.random() > 0.9 ? 2 : 0),
            glucose: 95 + Math.sin(i * 0.1) * 10 + Math.random() * 5
        };
    });
};

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white/90 dark:bg-slate-800/90 backdrop-blur-md p-4 border border-slate-100 dark:border-slate-700 shadow-xl rounded-2xl">
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-3 font-medium flex items-center gap-1 border-b border-slate-100 dark:border-slate-700 pb-2">
              <Clock className="w-3 h-3" /> {label}
          </p>
          <div className="space-y-2">
              {payload.map((entry: any, index: number) => (
                <div key={index} className="flex items-center justify-between gap-6 min-w-[120px]">
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full ring-2 ring-white dark:ring-slate-800 shadow-sm" style={{ backgroundColor: entry.color }}></div>
                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 capitalize">{entry.name}</span>
                    </div>
                    <span className="text-sm font-bold font-mono text-slate-800 dark:text-white">
                        {Math.round(entry.value)} <span className="text-[10px] text-slate-400 font-normal">{entry.name === 'heartRate' ? 'bpm' : entry.name === 'spo2' ? '%' : 'mg/dL'}</span>
                    </span>
                </div>
              ))}
          </div>
        </div>
      );
    }
    return null;
};

export const IoTMonitor: React.FC = () => {
  const [timeRange, setTimeRange] = useState<TimeRange>('Live');
  const [data, setData] = useState(generateData('Live'));
  const [isConnected, setIsConnected] = useState(true);

  // Handle Live Updates
  useEffect(() => {
    if (timeRange !== 'Live') {
        setData(generateData(timeRange));
        return;
    }

    // Reset to initial live data when switching back to live
    setData(generateData('Live'));

    const interval = setInterval(() => {
      setData(prev => {
        const lastTime = new Date();
        const newDataPoint = {
          time: lastTime.toLocaleTimeString([], { second: '2-digit', minute: '2-digit' }),
          heartRate: 70 + Math.random() * 10 + (Math.random() > 0.9 ? 15 : 0), 
          spo2: 96 + Math.random() * 3,
          glucose: 95 + Math.random() * 5
        };
        // Keep only last 20 points
        const newArray = [...prev, newDataPoint];
        if (newArray.length > 20) newArray.shift();
        return newArray;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [timeRange]);

  const currentData = data[data.length - 1];
  const hrStatus = getVitalStatus(currentData.heartRate, 'hr');
  const spo2Status = getVitalStatus(currentData.spo2, 'spo2');
  const glucoseStatus = getVitalStatus(currentData.glucose, 'glucose');

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
           <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Live IoT Vitals Monitor</h1>
           <p className="text-slate-500 dark:text-slate-400 flex items-center gap-2">
               <span className="relative flex h-2 w-2">
                  <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isConnected ? 'bg-emerald-400' : 'bg-red-400'}`}></span>
                  <span className={`relative inline-flex rounded-full h-2 w-2 ${isConnected ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
               </span>
               {isConnected ? 'Receiving real-time data from wearable sensors.' : 'Connection lost. Showing last known values.'}
            </p>
        </div>
        
        <div className="flex items-center gap-3">
            <div className="flex bg-white dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
                {(['Live', '1h', '6h', '24h'] as TimeRange[]).map((range) => (
                    <button
                        key={range}
                        onClick={() => setTimeRange(range)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                            timeRange === range 
                            ? 'bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300 shadow-sm' 
                            : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'
                        }`}
                    >
                        {range === 'Live' ? 'LIVE' : range}
                    </button>
                ))}
            </div>
            <button 
                onClick={() => setIsConnected(!isConnected)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all ${isConnected ? 'bg-emerald-50 dark:bg-emerald-900/10 border-emerald-200 dark:border-emerald-900/30 text-emerald-700 dark:text-emerald-400' : 'bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-900/30 text-red-700 dark:text-red-400'}`}
            >
                <Wifi className="w-3 h-3" />
                <span className="text-xs font-bold">{isConnected ? 'ONLINE' : 'OFFLINE'}</span>
            </button>
        </div>
      </div>

      {/* Live Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Heart Rate Card */}
        <Card className={`border transition-all duration-300 ${hrStatus.bg} ${hrStatus.border} transform hover:scale-[1.01]`}>
            <CardContent className="flex items-center justify-between relative overflow-hidden">
                <div className="relative z-10">
                    <p className={`font-medium mb-1 flex items-center gap-2 ${hrStatus.color}`}><Activity className="w-4 h-4" /> Heart Rate</p>
                    <h2 className={`text-4xl font-bold ${hrStatus.color} transition-all`}>{Math.round(currentData.heartRate)} <span className="text-lg font-normal opacity-70">bpm</span></h2>
                    <Badge className={`mt-2 ${hrStatus.color} bg-white/50 dark:bg-black/20 border-0`}>{hrStatus.label}</Badge>
                </div>
                {/* Micro Chart */}
                <div className="h-16 w-24 flex items-end justify-between gap-1 opacity-60 relative z-10">
                   {data.slice(-10).map((d, i) => (
                      <div key={i} className={`w-2 rounded-t-sm transition-all duration-300 ${hrStatus.color.replace('text-', 'bg-')}`} style={{ height: `${(d.heartRate / 140) * 100}%` }}></div>
                   ))}
                </div>
                <div className="absolute right-0 top-0 h-full w-32 bg-gradient-to-l from-white/20 to-transparent"></div>
            </CardContent>
        </Card>
        
        {/* SpO2 Card */}
        <Card className={`border transition-all duration-300 ${spo2Status.bg} ${spo2Status.border} transform hover:scale-[1.01]`}>
            <CardContent className="flex items-center justify-between relative overflow-hidden">
                <div className="relative z-10">
                    <p className={`font-medium mb-1 flex items-center gap-2 ${spo2Status.color}`}><Zap className="w-4 h-4" /> SpO2</p>
                    <h2 className={`text-4xl font-bold ${spo2Status.color} transition-all`}>{Math.round(currentData.spo2)} <span className="text-lg font-normal opacity-70">%</span></h2>
                    <Badge className={`mt-2 ${spo2Status.color} bg-white/50 dark:bg-black/20 border-0`}>{spo2Status.label}</Badge>
                </div>
                 <div className="h-16 w-24 flex items-end justify-between gap-1 opacity-60 relative z-10">
                      {data.slice(-10).map((d, i) => (
                          <div key={i} className={`w-2 rounded-t-sm transition-all duration-300 ${spo2Status.color.replace('text-', 'bg-')}`} style={{ height: `${(d.spo2 / 100) * 100}%` }}></div>
                      ))}
                   </div>
                   <div className="absolute right-0 top-0 h-full w-32 bg-gradient-to-l from-white/20 to-transparent"></div>
            </CardContent>
        </Card>

        {/* Glucose Card */}
        <Card className={`border transition-all duration-300 ${glucoseStatus.bg} ${glucoseStatus.border} transform hover:scale-[1.01]`}>
            <CardContent className="flex items-center justify-between relative overflow-hidden">
                <div className="relative z-10">
                     <p className={`font-medium mb-1 flex items-center gap-2 ${glucoseStatus.color}`}><Activity className="w-4 h-4" /> Glucose</p>
                     <h2 className={`text-4xl font-bold ${glucoseStatus.color} transition-all`}>{Math.round(currentData.glucose)} <span className="text-lg font-normal opacity-70">mg/dL</span></h2>
                     <Badge className={`mt-2 ${glucoseStatus.color} bg-white/50 dark:bg-black/20 border-0`}>{glucoseStatus.label}</Badge>
                </div>
                 <div className="h-16 w-24 flex items-end justify-between gap-1 opacity-60 relative z-10">
                      {data.slice(-10).map((d, i) => (
                          <div key={i} className={`w-2 rounded-t-sm transition-all duration-300 ${glucoseStatus.color.replace('text-', 'bg-')}`} style={{ height: `${(d.glucose / 200) * 100}%` }}></div>
                      ))}
                   </div>
                   <div className="absolute right-0 top-0 h-full w-32 bg-gradient-to-l from-white/20 to-transparent"></div>
            </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Heart Rate Area Chart */}
        <Card>
          <CardHeader 
            title="Heart Rate Trend" 
            subtitle={`Real-time biometric feed`} 
            icon={<Activity className="w-5 h-5 text-rose-500" />}
          />
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorHr" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} strokeOpacity={0.5} />
                <XAxis dataKey="time" tick={{fontSize: 10, fill: '#94a3b8'}} minTickGap={30} axisLine={false} tickLine={false} />
                <YAxis domain={['auto', 'auto']} tick={{fontSize: 12, fill: '#94a3b8'}} width={30} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#f43f5e', strokeWidth: 1, strokeDasharray: '4 4' }} />
                <Area 
                    type="monotone" 
                    dataKey="heartRate" 
                    stroke="#f43f5e" 
                    strokeWidth={3} 
                    fillOpacity={1} 
                    fill="url(#colorHr)" 
                    isAnimationActive={true}
                    animationDuration={1000}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* SpO2 & Glucose Line Chart */}
        <Card>
          <CardHeader 
            title="SpO2 & Glucose Levels" 
            subtitle={`Dual-metric correlation analysis`} 
            icon={<Zap className="w-5 h-5 text-sky-500" />}
          />
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} strokeOpacity={0.5} />
                <XAxis dataKey="time" tick={{fontSize: 10, fill: '#94a3b8'}} minTickGap={30} axisLine={false} tickLine={false} />
                <YAxis yAxisId="left" domain={[90, 100]} tick={{fontSize: 12, fill: '#0ea5e9'}} width={30} axisLine={false} tickLine={false} />
                <YAxis yAxisId="right" orientation="right" domain={['auto', 'auto']} tick={{fontSize: 12, fill: '#10b981'}} width={30} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#cbd5e1', strokeWidth: 1 }} />
                <Line 
                    yAxisId="left"
                    type="monotone" 
                    dataKey="spo2" 
                    stroke="#0ea5e9" 
                    strokeWidth={3} 
                    dot={false} 
                    activeDot={{r: 6, strokeWidth: 0, fill: '#0ea5e9'}} 
                    isAnimationActive={true}
                    animationDuration={1000}
                />
                <Line 
                    yAxisId="right"
                    type="monotone" 
                    dataKey="glucose" 
                    stroke="#10b981" 
                    strokeWidth={3} 
                    dot={false} 
                    activeDot={{r: 6, strokeWidth: 0, fill: '#10b981'}} 
                    strokeDasharray="5 5"
                    isAnimationActive={true}
                    animationDuration={1000}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
      
      {/* AI Analysis Footer */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 shadow-xl shadow-indigo-500/20">
         <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full -mr-16 -mt-16 blur-3xl"></div>
         <div className="absolute bottom-0 left-0 w-40 h-40 bg-purple-400 opacity-20 rounded-full -ml-10 -mb-10 blur-2xl"></div>
         
         <div className="relative z-10 p-6 flex flex-col md:flex-row items-start md:items-center gap-6">
            <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center shrink-0 border border-white/20">
               <BrainCircuit className="w-6 h-6 text-white" />
            </div>
            
            <div className="flex-1">
               <div className="flex items-center gap-2 mb-2">
                   <span className="px-2 py-0.5 rounded-lg bg-white/20 text-white text-[10px] font-bold uppercase tracking-wider border border-white/10">AI Health Insight</span>
                   <span className="text-indigo-200 text-xs">Updated just now</span>
               </div>
               <h3 className="text-xl font-bold text-white mb-1">
                   {timeRange === 'Live' ? "Vitals Stable, Minor Fluctuation Detected" : "Historical Trend Analysis Complete"}
               </h3>
               <p className="text-indigo-100 text-sm leading-relaxed opacity-90 max-w-2xl">
                   {timeRange === 'Live' 
                     ? "Current Heart Rate variability is within normal range (60-100 bpm). SpO2 levels are excellent at >96%. A slight spike in glucose was detected 2 minutes ago, likely post-prandial."
                     : "Over the selected period, biometric data shows consistent stability. No arrhythmias or hypoxic events were recorded. Sleep quality inference based on nightly HR dips suggests 85% efficiency."
                   }
               </p>
            </div>
            
            <button className="px-6 py-3 bg-white text-indigo-600 rounded-xl font-bold text-sm hover:bg-indigo-50 transition-colors shadow-lg whitespace-nowrap">
                View Full Report
            </button>
         </div>
      </div>
    </div>
  );
};