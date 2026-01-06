import { useProgressList, useProgressStats } from "@/hooks/use-progress";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Loader2, Trophy, Flame, Target } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { format } from "date-fns";

export default function ProgressPage() {
  const { data: stats, isLoading: statsLoading } = useProgressStats();
  const { data: history, isLoading: historyLoading } = useProgressList();

  if (statsLoading || historyLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  // Transform history for chart
  const chartData = history?.slice(0, 7).reverse().map(item => ({
    date: format(new Date(item.completedAt!), 'MMM d'),
    score: item.score
  }));

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Your Progress</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-none shadow-lg shadow-blue-500/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-medium opacity-90 flex items-center gap-2">
              <Trophy size={18} /> Total Practiced
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">{stats?.totalPracticed || 0}</div>
            <p className="text-sm opacity-80 mt-1">Exercises completed</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white border-none shadow-lg shadow-orange-500/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-medium opacity-90 flex items-center gap-2">
              <Flame size={18} /> Day Streak
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">{stats?.streakDays || 0}</div>
            <p className="text-sm opacity-80 mt-1">Consistency is key!</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-none shadow-lg shadow-green-500/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-medium opacity-90 flex items-center gap-2">
              <Target size={18} /> Average Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">{Math.round(stats?.averageScore || 0)}%</div>
            <p className="text-sm opacity-80 mt-1">Keep improving</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-border p-6 shadow-sm">
          <h3 className="text-lg font-bold mb-6">Performance History</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#888', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#888', fontSize: 12}} />
                <Tooltip 
                  cursor={{fill: '#f4f4f5'}}
                  contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}} 
                />
                <Bar dataKey="score" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent History */}
        <div className="bg-white rounded-2xl border border-border p-6 shadow-sm h-fit">
          <h3 className="text-lg font-bold mb-6">Recent Activity</h3>
          <div className="space-y-4">
            {history?.slice(0, 5).map((item) => (
              <div key={item.id} className="flex justify-between items-center p-3 rounded-lg hover:bg-muted/50 transition-colors">
                <div>
                  <p className="font-medium">{item.exercise?.title || "Exercise"}</p>
                  <p className="text-xs text-muted-foreground">
                    {format(new Date(item.completedAt!), 'MMM d, h:mm a')}
                  </p>
                </div>
                <div className={`
                  font-bold text-sm px-2 py-1 rounded
                  ${item.score >= 90 ? 'bg-green-100 text-green-700' : 
                    item.score >= 70 ? 'bg-yellow-100 text-yellow-700' : 
                    'bg-red-100 text-red-700'}
                `}>
                  {item.score}%
                </div>
              </div>
            ))}
            {!history?.length && (
              <p className="text-center text-muted-foreground py-4">No exercises yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
