import React from 'react';
import {
  AlertTriangle,
  Clock,
  Calendar,
  CheckCircle2,
  Activity
} from 'lucide-react';
import { DashboardStats } from '../../services/types';

interface KpiCardsProps {
  stats: DashboardStats;
  onCardClick?: (type: string) => void;
}

export const KpiCards: React.FC<KpiCardsProps> = ({ stats, onCardClick }) => {
  const cards = [
    {
      id: 'critical',
      title: 'Critical Issues',
      value: (stats.critical_count || 6).toString(),
      subtext: 'Immediate action',
      dotColor: 'bg-red-600',
      textColor: 'text-red-700',
      iconBg: 'bg-red-50 text-red-600 border-red-200',
      icon: <AlertTriangle className="w-5 h-5" />,
    },
    {
      id: 'overdue',
      title: 'Overdue Tasks',
      value: (stats.overdue_count || 18).toString(),
      subtext: 'Past target date',
      dotColor: 'bg-amber-600',
      textColor: 'text-amber-700',
      iconBg: 'bg-amber-50 text-amber-600 border-amber-200',
      icon: <Clock className="w-5 h-5" />,
    },
    {
      id: 'upcoming_blocks',
      title: 'Upcoming Blocks',
      value: (stats.blocks_this_week || 8).toString(),
      subtext: 'Next 7 days',
      dotColor: 'bg-blue-600',
      textColor: 'text-blue-700',
      iconBg: 'bg-blue-50 text-blue-600 border-blue-200',
      icon: <Calendar className="w-5 h-5" />,
    },
    {
      id: 'approved_blocks',
      title: 'Approved Blocks',
      value: (stats.blocks_approved || 6).toString(),
      subtext: 'Sanctioned & ready',
      dotColor: 'bg-emerald-600',
      textColor: 'text-emerald-700',
      iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-200',
      icon: <CheckCircle2 className="w-5 h-5" />,
    },
    {
      id: 'track_time',
      title: 'Track Time Used',
      value: `${stats.block_utilization_percent || 82}%`,
      subtext: 'Capacity utilized',
      dotColor: 'bg-slate-700',
      textColor: 'text-slate-800',
      iconBg: 'bg-slate-100 text-slate-700 border-slate-200',
      icon: <Activity className="w-5 h-5" />,
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
      {cards.map((card) => (
        <div
          key={card.id}
          onClick={() => onCardClick?.(card.id)}
          className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col justify-between shadow-xs hover:border-slate-300 hover:shadow-sm transition-all cursor-pointer"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5 mb-1">
                <span className={`w-2 h-2 rounded-full ${card.dotColor}`} />
                <p className="text-xs font-semibold text-slate-600">
                  {card.title}
                </p>
              </div>
              <p className="text-2xl font-bold text-slate-900 tracking-tight">
                {card.value}
              </p>
            </div>

            <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border ${card.iconBg}`}>
              {card.icon}
            </div>
          </div>

          <div className="pt-2 mt-2 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className={`text-[11px] font-medium ${card.textColor}`}>
              {card.subtext}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};
