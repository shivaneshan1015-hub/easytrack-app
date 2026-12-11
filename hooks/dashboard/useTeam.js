import { useState } from 'react';
import { confirmDialog, notify } from '../../lib/dialogs';

export default function useTeam({ addToast, supabase }) {
  const [activeAgents, setActiveAgents] = useState([]);

  const [newAgentName, setNewAgentName] = useState('');

  const [newAgentEmail, setNewAgentEmail] = useState('');

  const [isAddingAgent, setIsAddingAgent] = useState(false);

  const [inviteMessage, setInviteMessage] = useState('');

  const [agentsList, setAgentsList] = useState([]);

  const [isDeletingAgent, setIsDeletingAgent] = useState(null);

  const [newDispatcherName, setNewDispatcherName] = useState('');

  const [newDispatcherEmail, setNewDispatcherEmail] = useState('');

  const [isAddingDispatcher, setIsAddingDispatcher] = useState(false);

  const [dispatcherInviteMessage, setDispatcherInviteMessage] = useState('');

  const [dispatchersList, setDispatchersList] = useState([]);

  const [isDeletingDispatcher, setIsDeletingDispatcher] = useState(null);

  const [newDispatcherPermissions, setNewDispatcherPermissions] = useState([]);

  const [editingPermissionsFor, setEditingPermissionsFor] = useState(null);

  const [editPermissionsDraft, setEditPermissionsDraft] = useState([]);

  const [isSavingPermissions, setIsSavingPermissions] = useState(false);

  const [pendingLeaveRequests, setPendingLeaveRequests] = useState([]);

  const [allLeaveRequests, setAllLeaveRequests] = useState([]);

  const [leaveAgentFilter, setLeaveAgentFilter] = useState('all');

  const [leaveStatusFilter, setLeaveStatusFilter] = useState('all');

  const [expandedLeaveGroups, setExpandedLeaveGroups] = useState({});

  const [selectedAgentProfile, setSelectedAgentProfile] = useState(null);

  const [agentProfileData, setAgentProfileData] = useState(null);

  const [isLoadingProfile, setIsLoadingProfile] = useState(false);

  const [shopVisits, setShopVisits] = useState([]);

  const [attendance, setAttendance] = useState([]);

  const [attendanceLeaves, setAttendanceLeaves] = useState([]);

  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().slice(0, 10));

  const [agentPerf, setAgentPerf] = useState({ today: {}, week: {} });

  const [agentPerfView, setAgentPerfView] = useState('today');

  const [agentPerfMonth, setAgentPerfMonth] = useState({});

  async function loadActiveAgentsList() {
      const { data } = await supabase.from('employees').select('id, name').order('name', { ascending: true });
      if (data) setActiveAgents(data);
    }

  async function loadAgentsList(role = 'agent') {
      const { data } = await supabase
        .from("profiles")
        .select("id, full_name, email, role, permissions, created_at")
        .eq("role", role)
        .order("full_name", { ascending: true });
      if (!data) return;
      if (role !== 'agent') { setDispatchersList(data); return; }
      // Get bill counts for each agent
      const agentsWithCounts = await Promise.all(data.map(async (agent) => {
        const { count } = await supabase
          .from("transactions")
          .select("id", { count: "exact" })
          .eq("employee_name", agent.full_name);
        return { ...agent, billCount: count || 0 };
      }));
      setAgentsList(agentsWithCounts);
    }

  async function loadAgentPerformance() {
      const now = new Date();
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const weekStart = new Date(now);
      weekStart.setDate(now.getDate() - now.getDay());
      weekStart.setHours(0, 0, 0, 0);
      const todayStart = new Date(now);
      todayStart.setHours(0, 0, 0, 0);
      const { data } = await supabase
        .from('transactions')
        .select('employee_name, bill_amount, amount_received, delivered_at')
        .eq('status', 'delivered')
        .gte('delivered_at', monthStart.toISOString());
      const week = {}, today = {}, month = {};
      (data || []).forEach(t => {
        const n = t.employee_name; if (!n) return;
        if (!month[n]) month[n] = { bills: 0, sales: 0, collected: 0 };
        month[n].bills++;
        month[n].sales += parseFloat(t.bill_amount || 0);
        month[n].collected += parseFloat(t.amount_received || 0);
        const dt = t.delivered_at ? new Date(t.delivered_at) : null;
        if (dt && dt >= weekStart) {
          if (!week[n]) week[n] = { bills: 0, sales: 0, collected: 0 };
          week[n].bills++;
          week[n].sales += parseFloat(t.bill_amount || 0);
          week[n].collected += parseFloat(t.amount_received || 0);
        }
        if (dt && dt >= todayStart) {
          if (!today[n]) today[n] = { bills: 0, sales: 0, collected: 0 };
          today[n].bills++;
          today[n].sales += parseFloat(t.bill_amount || 0);
          today[n].collected += parseFloat(t.amount_received || 0);
        }
      });
      setAgentPerf({ today, week });
      setAgentPerfMonth(month);
    }

  async function handleDeleteAgent(agent) {
      if (!(await confirmDialog(`Remove agent "${agent.full_name}"? They will lose login access but all their past bills will be preserved.`, { danger: true }))) return;
      setIsDeletingAgent(agent.id);
      try {
        const { data: { session } } = await supabase.auth.getSession();
        const res = await fetch("/api/delete-agent", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${session?.access_token}` },
          body: JSON.stringify({ userId: agent.id })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        addToast(`✅ Agent "${agent.full_name}" removed. Their bills are preserved.`);
        loadAgentsList();
      } catch (err) {
        notify("Failed to remove agent: " + err.message);
      } finally {
        setIsDeletingAgent(null);
      }
    }

  async function handleDeleteDispatcher(dispatcher) {
      if (!(await confirmDialog(`Remove dispatcher "${dispatcher.full_name}"? They will lose login access.`, { danger: true }))) return;
      setIsDeletingDispatcher(dispatcher.id);
      try {
        const { data: { session } } = await supabase.auth.getSession();
        const res = await fetch("/api/delete-agent", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${session?.access_token}` },
          body: JSON.stringify({ userId: dispatcher.id })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        addToast(`✅ Dispatcher "${dispatcher.full_name}" removed.`);
        loadAgentsList('dispatcher');
      } catch (err) {
        notify("Failed to remove dispatcher: " + err.message);
      } finally {
        setIsDeletingDispatcher(null);
      }
    }

  async function loadAttendance(date) {
      const [{ data: attData }, { data: leaveData }] = await Promise.all([
        supabase.from('attendance').select('agent_name, marked_at, note').eq('date', date),
        supabase.from('leaves').select('agent_name').eq('leave_date', date).eq('status', 'approved'),
      ]);
      setAttendance(attData || []);
      setAttendanceLeaves(leaveData || []);
    }

  async function loadShopVisits() {
      const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
      const { data } = await supabase.from('shop_visits')
        .select('id, agent_name, shop_id, shop_name, visited_at, outcome, note, latitude, longitude, shops(latitude, longitude)')
        .gte('visited_at', todayStart.toISOString())
        .order('visited_at', { ascending: false });
      if (data) setShopVisits(data);
    }

  const handleInviteAgent = async () => {
      if (!newAgentName.trim() || !newAgentEmail.trim()) return notify('Please enter both name and email.');
      setIsAddingAgent(true); setInviteMessage('');
      try {
        const { data: { session } } = await supabase.auth.getSession();
        const res = await fetch('/api/invite-agent', {
          method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session?.access_token}` },
          body: JSON.stringify({ email: newAgentEmail.trim(), full_name: newAgentName.trim(), role: 'agent' })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        setInviteMessage(`✅ Invitation sent to ${newAgentEmail}`);
        setNewAgentName(''); setNewAgentEmail('');
      } catch (err) { setInviteMessage(`❌ Error: ${err.message}`); }
      finally { setIsAddingAgent(false); }
    };

  const handleInviteDispatcher = async () => {
      if (!newDispatcherName.trim() || !newDispatcherEmail.trim()) return notify('Please enter both name and email.');
      setIsAddingDispatcher(true); setDispatcherInviteMessage('');
      try {
        const { data: { session } } = await supabase.auth.getSession();
        const res = await fetch('/api/invite-agent', {
          method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session?.access_token}` },
          body: JSON.stringify({ email: newDispatcherEmail.trim(), full_name: newDispatcherName.trim(), role: 'dispatcher', permissions: newDispatcherPermissions })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        setDispatcherInviteMessage(`✅ Invitation sent to ${newDispatcherEmail}`);
        setNewDispatcherName(''); setNewDispatcherEmail(''); setNewDispatcherPermissions([]);
        loadAgentsList('dispatcher');
      } catch (err) { setDispatcherInviteMessage(`❌ Error: ${err.message}`); }
      finally { setIsAddingDispatcher(false); }
    };

  const handleUpdatePermissions = async (dispatcherId) => {
      setIsSavingPermissions(true);
      try {
        const { data: { session } } = await supabase.auth.getSession();
        const res = await fetch('/api/update-permissions', {
          method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session?.access_token}` },
          body: JSON.stringify({ userId: dispatcherId, permissions: editPermissionsDraft })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        addToast('✅ Access updated');
        setEditingPermissionsFor(null);
        loadAgentsList('dispatcher');
      } catch (err) { notify('Failed to update access: ' + err.message); }
      finally { setIsSavingPermissions(false); }
    };

  async function loadPendingLeaveRequests() {
      const { data } = await supabase
        .from('leaves')
        .select('*')
        .eq('status', 'pending')
        .order('leave_date', { ascending: true });
      if (data) setPendingLeaveRequests(data);
    }

  async function loadAllLeaveRequests() {
      const { data } = await supabase
        .from('leaves')
        .select('*')
        .order('leave_date', { ascending: false });
      if (data) setAllLeaveRequests(data);
    }

  async function reassignDeliveriesForLeave(agentName, agentId, date) {
      const { data: bills } = await supabase.from('transactions').select('id').eq('employee_name', agentName).eq('status', 'approved');
      if (!bills || bills.length === 0) return 0;
      const { data: allProfiles } = await supabase.from('profiles').select('id, full_name').eq('role', 'agent').neq('id', agentId);
      if (!allProfiles || allProfiles.length === 0) return 0;
      const { data: onLeave } = await supabase.from('leaves').select('agent_name').eq('leave_date', date).eq('status', 'approved');
      const onLeaveNames = new Set((onLeave || []).map(l => l.agent_name));
      const available = allProfiles.filter(a => !onLeaveNames.has(a.full_name));
      if (available.length === 0) return 0;
      const workloads = await Promise.all(available.map(async (agent) => {
        const { count } = await supabase.from('transactions').select('id', { count: 'exact' }).eq('employee_name', agent.full_name).eq('status', 'approved');
        return { ...agent, workload: count || 0 };
      }));
      workloads.sort((a, b) => a.workload - b.workload);
      let reassigned = 0;
      for (let i = 0; i < bills.length; i++) {
        const assignTo = workloads[i % workloads.length];
        await supabase.from('transactions').update({ employee_name: assignTo.full_name }).eq('id', bills[i].id);
        reassigned++;
      }
      return reassigned;
    }

  async function handleLeaveAction(group, newStatus) {
      const { error } = await supabase.from('leaves').update({ status: newStatus }).in('id', group.ids);
      if (error) { addToast('❌ ' + error.message); return; }
      if (newStatus === 'approved') {
        let totalReassigned = 0;
        const cur = new Date(group.startDate), end = new Date(group.endDate);
        while (cur <= end) {
          totalReassigned += await reassignDeliveriesForLeave(group.agent_name, group.agent_id, cur.toISOString().slice(0, 10));
          cur.setDate(cur.getDate() + 1);
        }
        addToast(`✅ Approved ${group.agent_name}'s leave. ${totalReassigned} bill${totalReassigned === 1 ? '' : 's'} reassigned.`);
      }
      loadAllLeaveRequests();
      loadPendingLeaveRequests();
    }

  async function loadAgentProfile(agent) {
      setSelectedAgentProfile(agent);
      setIsLoadingProfile(true);
      const now = new Date();
      const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

      // Get bills this month
      const { data: bills } = await supabase
        .from('transactions')
        .select('bill_amount, amount_received, status, created_at')
        .eq('employee_name', agent.full_name)
        .gte('created_at', firstOfMonth);

      // Get all leaves
      const { data: leaves } = await supabase
        .from('leaves')
        .select('leave_date, reason')
        .eq('agent_name', agent.full_name)
        .eq('status', 'approved')
        .order('leave_date', { ascending: false });

      // Calculate working days this month
      const daysInMonth = now.getDate();
      const leavesThisMonth = (leaves || []).filter(l => {
        const d = new Date(l.leave_date);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      });
      const workingDays = daysInMonth - leavesThisMonth.length;

      // Calculate performance
      const totalSales = (bills || []).reduce((s, b) => s + parseFloat(b.bill_amount || 0), 0);
      const totalCollected = (bills || []).reduce((s, b) => s + parseFloat(b.amount_received || 0), 0);

      setAgentProfileData({
        billsThisMonth: (bills || []).length,
        totalSales,
        totalCollected,
        collectionRate: totalSales > 0 ? Math.round((totalCollected / totalSales) * 100) : 0,
        workingDays,
        leavesThisMonth: leavesThisMonth.length,
        allLeaves: leaves || []
      });
      setIsLoadingProfile(false);
    }

  return {
    activeAgents,
    agentPerf,
    agentPerfMonth,
    agentPerfView,
    agentProfileData,
    agentsList,
    allLeaveRequests,
    attendance,
    attendanceDate,
    attendanceLeaves,
    dispatcherInviteMessage,
    dispatchersList,
    editPermissionsDraft,
    editingPermissionsFor,
    expandedLeaveGroups,
    handleDeleteAgent,
    handleDeleteDispatcher,
    handleInviteAgent,
    handleInviteDispatcher,
    handleLeaveAction,
    handleUpdatePermissions,
    inviteMessage,
    isAddingAgent,
    isAddingDispatcher,
    isDeletingAgent,
    isDeletingDispatcher,
    isLoadingProfile,
    isSavingPermissions,
    leaveAgentFilter,
    leaveStatusFilter,
    loadActiveAgentsList,
    loadAgentPerformance,
    loadAgentProfile,
    loadAgentsList,
    loadAllLeaveRequests,
    loadAttendance,
    loadPendingLeaveRequests,
    loadShopVisits,
    newAgentEmail,
    newAgentName,
    newDispatcherEmail,
    newDispatcherName,
    newDispatcherPermissions,
    pendingLeaveRequests,
    selectedAgentProfile,
    setAgentPerfView,
    setAgentProfileData,
    setAttendanceDate,
    setEditPermissionsDraft,
    setEditingPermissionsFor,
    setExpandedLeaveGroups,
    setLeaveAgentFilter,
    setLeaveStatusFilter,
    setNewAgentEmail,
    setNewAgentName,
    setNewDispatcherEmail,
    setNewDispatcherName,
    setNewDispatcherPermissions,
    setSelectedAgentProfile,
    shopVisits,
  };
}
