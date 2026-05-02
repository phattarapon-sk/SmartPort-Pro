'use client';

import { useNotificationStore } from '@/store/useNotificationStore';
import { Bell, CheckCircle2, AlertCircle, Info, AlertTriangle, Check, Trash2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { th } from 'date-fns/locale';

export default function NotificationsPage() {
  const { notifications, markAsRead, markAllAsRead, clearAll } = useNotificationStore();

  const getIcon = (type: string) => {
    switch (type) {
      case 'success': return <CheckCircle2 className="text-[var(--accent-green)]" size={20} />;
      case 'error': return <AlertCircle className="text-[var(--accent-red)]" size={20} />;
      case 'warning': return <AlertTriangle className="text-[var(--accent-gold)]" size={20} />;
      default: return <Info className="text-[var(--accent-blue)]" size={20} />;
    }
  };

  const getBgColor = (type: string, isRead: boolean) => {
    if (isRead) return 'bg-[var(--bg-secondary)] hover:bg-[var(--bg-tertiary)]';
    switch (type) {
      case 'success': return 'bg-[var(--accent-green)]/10 hover:bg-[var(--accent-green)]/20';
      case 'error': return 'bg-[var(--accent-red)]/10 hover:bg-[var(--accent-red)]/20';
      case 'warning': return 'bg-[var(--accent-gold)]/10 hover:bg-[var(--accent-gold)]/20';
      default: return 'bg-[var(--accent-blue)]/10 hover:bg-[var(--accent-blue)]/20';
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-4xl mx-auto pb-12 w-full">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-[var(--bg-tertiary)] rounded-xl">
            <Bell size={24} className="text-[var(--accent-blue)]" />
          </div>
          <div>
            <h1 className="text-3xl font-display font-bold text-[var(--text-primary)] mb-1">แจ้งเตือน</h1>
            <p className="text-[var(--text-muted)]">ประวัติการแจ้งเตือนทั้งหมดในระบบของคุณ</p>
          </div>
        </div>
        
        <div className="flex gap-2">
          {notifications.some(n => !n.isRead) && (
            <button 
              onClick={markAllAsRead}
              className="btn btn-secondary flex items-center gap-2"
            >
              <Check size={16} /> อ่านทั้งหมด
            </button>
          )}
          {notifications.length > 0 && (
            <button 
              onClick={clearAll}
              className="btn-icon danger flex items-center gap-2 px-3 py-2 w-auto"
            >
              <Trash2 size={16} /> ล้างทั้งหมด
            </button>
          )}
        </div>
      </div>

      <div className="card p-0 overflow-hidden flex flex-col">
        {notifications.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-[var(--bg-tertiary)] flex items-center justify-center mb-4">
              <Bell size={24} className="text-[var(--text-muted)]" />
            </div>
            <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">ไม่มีการแจ้งเตือนใหม่</h3>
            <p className="text-[var(--text-muted)] text-sm">คุณอ่านการแจ้งเตือนครบหมดแล้ว</p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--border)]">
            {notifications.map((notif) => (
              <div 
                key={notif.id}
                onClick={() => !notif.isRead && markAsRead(notif.id)}
                className={`p-5 flex items-start gap-4 transition-colors cursor-pointer ${getBgColor(notif.type, notif.isRead)}`}
              >
                <div className="shrink-0 mt-1">
                  {getIcon(notif.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-4 mb-1">
                    <h4 className={`font-bold text-[var(--text-primary)] ${!notif.isRead ? 'font-black' : ''}`}>
                      {notif.title}
                    </h4>
                    <span className="text-xs text-[var(--text-muted)] shrink-0 whitespace-nowrap">
                      {formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true, locale: th })}
                    </span>
                  </div>
                  {notif.description && (
                    <p className={`text-sm text-[var(--text-muted)] ${!notif.isRead ? 'text-[var(--text-primary)]' : ''}`}>
                      {notif.description}
                    </p>
                  )}
                </div>
                {!notif.isRead && (
                  <div className="shrink-0 flex items-center h-full pt-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-[var(--accent-blue)]" />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
