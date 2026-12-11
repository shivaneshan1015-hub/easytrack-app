import { useState } from 'react';
import { notify } from '../../lib/dialogs';

export default function useLeave({ profile, supabase }) {
  const [leaveStartDate, setLeaveStartDate] = useState('');

  const [leaveEndDate, setLeaveEndDate] = useState('');

  const [leaveReason, setLeaveReason] = useState('');

  const [isApplyingLeave, setIsApplyingLeave] = useState(false);

  const [leaveMessage, setLeaveMessage] = useState('');

  const [leaveHistory, setLeaveHistory] = useState([]);

  const [isLoadingLeaves, setIsLoadingLeaves] = useState(false);

  async function loadLeaveHistory() {
      setIsLoadingLeaves(true);
      const { data } = await supabase
        .from('leaves')
        .select('*')
        .eq('agent_id', profile?.id)
        .order('leave_date', { ascending: false });
      if (data) setLeaveHistory(data);
      setIsLoadingLeaves(false);
    }

  const handleApplyLeave = async (e) => {
      e.preventDefault();
      if (!leaveStartDate) return notify('Please select a start date.');
      if (!leaveEndDate) return notify('Please select an end date.');
      if (leaveEndDate < leaveStartDate) return notify('End date must be on or after start date.');
      setIsApplyingLeave(true);
      setLeaveMessage('');

      try {
        // Build list of dates in range
        const dates = [];
        const cur = new Date(leaveStartDate);
        const end = new Date(leaveEndDate);
        while (cur <= end) {
          dates.push(cur.toISOString().slice(0, 10));
          cur.setDate(cur.getDate() + 1);
        }

        // Check for conflicts on any date in range
        const { data: existing } = await supabase
          .from('leaves')
          .select('leave_date')
          .eq('agent_id', profile.id)
          .neq('status', 'rejected')
          .in('leave_date', dates);

        if (existing && existing.length > 0) {
          const conflicts = existing.map(r => new Date(r.leave_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })).join(', ');
          setLeaveMessage(`❌ Leave already applied for: ${conflicts}`);
          setIsApplyingLeave(false);
          return;
        }

        // Insert one row per date
        const reason = leaveReason.trim() || 'Personal leave';
        const rows = dates.map(d => ({
          agent_id: profile.id,
          agent_name: profile.full_name,
          leave_date: d,
          reason,
          status: 'pending'
        }));
        const { error } = await supabase.from('leaves').insert(rows);
        if (error) throw error;

        const isSingleDay = dates.length === 1;
        const rangeLabel = isSingleDay
          ? new Date(leaveStartDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
          : `${new Date(leaveStartDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })} – ${new Date(leaveEndDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })} (${dates.length} days)`;

        setLeaveMessage(`✅ Leave request submitted for ${rangeLabel}. Waiting on owner approval.`);
        setLeaveStartDate('');
        setLeaveEndDate('');
        setLeaveReason('');
        loadLeaveHistory();
      } catch (err) {
        setLeaveMessage('❌ Failed: ' + err.message);
      } finally {
        setIsApplyingLeave(false);
      }
    };

  return {
    handleApplyLeave,
    isApplyingLeave,
    isLoadingLeaves,
    leaveEndDate,
    leaveHistory,
    leaveMessage,
    leaveReason,
    leaveStartDate,
    loadLeaveHistory,
    setLeaveEndDate,
    setLeaveReason,
    setLeaveStartDate,
  };
}
