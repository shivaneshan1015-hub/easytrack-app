import { Fragment } from 'react';

export default function TeamSettings({
  PERMISSION_OPTIONS,
  agentPerf,
  agentPerfMonth,
  agentPerfView,
  agentTargets,
  agentsList,
  allLeaveRequests,
  attendance,
  attendanceDate,
  attendanceLeaves,
  calcDistance,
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
  isSavingPermissions,
  leaveAgentFilter,
  leaveStatusFilter,
  loadAgentProfile,
  loadAttendance,
  loadShopVisits,
  newAgentEmail,
  newAgentName,
  newDispatcherEmail,
  newDispatcherName,
  newDispatcherPermissions,
  setAgentPerfView,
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
  setTargetModal,
  shopVisits,
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>

                            {/* 1. Invite New Agent */}
                            <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '30px' }}>
                              <h3 style={{ margin: '0 0 6px 0', fontSize: '18px' }}>Invite New Agent</h3>
                              <p style={{ margin: '0 0 20px 0', fontSize: '13px', color: '#64748b' }}>Agent receives email invitation to set password and log in.</p>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '500px' }}>
                                <input type="text" placeholder="Agent Full Name" value={newAgentName} onChange={(e) => setNewAgentName(e.target.value)}
                                  style={{ padding: '12px', border: '2px solid #cbd5e1', borderRadius: '6px', fontSize: '15px' }} />
                                <input type="email" placeholder="Agent Email" value={newAgentEmail} onChange={(e) => setNewAgentEmail(e.target.value)}
                                  style={{ padding: '12px', border: '2px solid #cbd5e1', borderRadius: '6px', fontSize: '15px' }} />
                                <button onClick={handleInviteAgent} disabled={isAddingAgent}
                                  style={{ padding: '12px 24px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', opacity: isAddingAgent ? 0.7 : 1 }}>
                                  {isAddingAgent ? 'Sending...' : '✉️ Send Invitation'}
                                </button>
                                {inviteMessage && <p style={{ margin: '0', fontSize: '13px', color: inviteMessage.includes('✅') ? '#16a34a' : '#dc2626', fontWeight: '500' }}>{inviteMessage}</p>}
                              </div>
                            </div>

                            {/* 1b. Invite Dispatcher */}
                            <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '30px' }}>
                              <h3 style={{ margin: '0 0 6px 0', fontSize: '18px' }}>Invite Dispatcher</h3>
                              <p style={{ margin: '0 0 20px 0', fontSize: '13px', color: '#64748b' }}>Pick exactly what this dispatcher can access below — you can change it anytime after inviting them.</p>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '500px' }}>
                                <input type="text" placeholder="Dispatcher Full Name" value={newDispatcherName} onChange={(e) => setNewDispatcherName(e.target.value)}
                                  style={{ padding: '12px', border: '2px solid #cbd5e1', borderRadius: '6px', fontSize: '15px' }} />
                                <input type="email" placeholder="Dispatcher Email" value={newDispatcherEmail} onChange={(e) => setNewDispatcherEmail(e.target.value)}
                                  style={{ padding: '12px', border: '2px solid #cbd5e1', borderRadius: '6px', fontSize: '15px' }} />
                                <div>
                                  <p style={{ margin: '0 0 8px 0', fontSize: '13px', fontWeight: 'bold', color: '#475569' }}>Access</p>
                                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                                    {PERMISSION_OPTIONS.map(opt => (
                                      <label key={opt.key} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', cursor: 'pointer' }}>
                                        <input type="checkbox" checked={newDispatcherPermissions.includes(opt.key)}
                                          onChange={(e) => setNewDispatcherPermissions(prev => e.target.checked ? [...prev, opt.key] : prev.filter(p => p !== opt.key))} />
                                        {opt.label}
                                      </label>
                                    ))}
                                  </div>
                                </div>
                                <button onClick={handleInviteDispatcher} disabled={isAddingDispatcher}
                                  style={{ padding: '12px 24px', backgroundColor: '#7c3aed', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', opacity: isAddingDispatcher ? 0.7 : 1 }}>
                                  {isAddingDispatcher ? 'Sending...' : '✉️ Send Invitation'}
                                </button>
                                {dispatcherInviteMessage && <p style={{ margin: '0', fontSize: '13px', color: dispatcherInviteMessage.includes('✅') ? '#16a34a' : '#dc2626', fontWeight: '500' }}>{dispatcherInviteMessage}</p>}
                              </div>
                            </div>

                            {/* 2. Leave Requests */}
                            {(() => {
                              // Bucket by agent+reason+status first, then merge consecutive dates within each bucket —
                              // this stops an unrelated leave row that happens to land on an in-between date (different
                              // reason/status) from splitting one real multi-day request into two groups.
                              const buckets = new Map();
                              for (const leave of allLeaveRequests) {
                                const key = `${leave.agent_id}||${leave.reason}||${leave.status}`;
                                if (!buckets.has(key)) buckets.set(key, []);
                                buckets.get(key).push(leave);
                              }
                              const groups = [];
                              for (const bucket of buckets.values()) {
                                const sortedBucket = [...bucket].sort((a, b) => a.leave_date.localeCompare(b.leave_date));
                                let current = null;
                                for (const leave of sortedBucket) {
                                  const isConsecutive = current && (new Date(leave.leave_date) - new Date(current.endDate)) === 86400000;
                                  if (current && isConsecutive) {
                                    current.endDate = leave.leave_date;
                                    current.days++;
                                    current.ids.push(leave.id);
                                    current.leaves.push(leave);
                                  } else {
                                    current = { agent_id: leave.agent_id, agent_name: leave.agent_name, reason: leave.reason, status: leave.status, startDate: leave.leave_date, endDate: leave.leave_date, days: 1, ids: [leave.id], leaves: [leave] };
                                    groups.push(current);
                                  }
                                }
                              }
                              groups.sort((a, b) => b.startDate.localeCompare(a.startDate));

                              const agentNames = [...new Set(allLeaveRequests.map(l => l.agent_name))].sort();
                              const filteredGroups = groups.filter(g =>
                                (leaveAgentFilter === 'all' || g.agent_name === leaveAgentFilter) &&
                                (leaveStatusFilter === 'all' || g.status === leaveStatusFilter)
                              );
                              const pendingCount = groups.filter(g => g.status === 'pending').length;
                              const approvedCount = groups.filter(g => g.status === 'approved').length;

                              return (
                                <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '24px' }}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
                                    <h3 style={{ margin: 0, fontSize: '18px' }}>🏖️ Leave Requests</h3>
                                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                      <select value={leaveAgentFilter} onChange={e => setLeaveAgentFilter(e.target.value)}
                                        style={{ padding: '6px 10px', border: '1.5px solid #cbd5e1', borderRadius: '6px', fontSize: '13px' }}>
                                        <option value="all">All Agents</option>
                                        {agentNames.map(n => <option key={n} value={n}>{n}</option>)}
                                      </select>
                                      <select value={leaveStatusFilter} onChange={e => setLeaveStatusFilter(e.target.value)}
                                        style={{ padding: '6px 10px', border: '1.5px solid #cbd5e1', borderRadius: '6px', fontSize: '13px' }}>
                                        <option value="all">All Status</option>
                                        <option value="pending">Pending</option>
                                        <option value="approved">Approved</option>
                                        <option value="rejected">Rejected</option>
                                      </select>
                                    </div>
                                  </div>
                                  <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', flexWrap: 'wrap' }}>
                                    {[
                                      { label: '⏳ Pending', value: pendingCount, color: '#ca8a04', bg: '#fef9c3' },
                                      { label: '✓ Approved', value: approvedCount, color: '#16a34a', bg: '#dcfce7' },
                                      { label: '📦 Total Requests', value: groups.length, color: '#64748b', bg: '#f1f5f9' },
                                    ].map(item => (
                                      <div key={item.label} style={{ flex: 1, minWidth: '120px', padding: '14px', backgroundColor: item.bg, borderRadius: '8px' }}>
                                        <span style={{ fontSize: '12px', color: '#64748b' }}>{item.label}</span>
                                        <strong style={{ display: 'block', fontSize: '18px', color: item.color, marginTop: '4px' }}>{item.value}</strong>
                                      </div>
                                    ))}
                                  </div>
                                  {filteredGroups.length === 0 ? (
                                    <p style={{ color: '#64748b', fontSize: '13px', textAlign: 'center', padding: '20px' }}>No leave requests found.</p>
                                  ) : (
                                    <div style={{ overflowX: 'auto' }}>
                                      <table style={{ width: '100%', minWidth: '700px', borderCollapse: 'collapse', fontSize: '13px' }}>
                                        <thead><tr style={{ backgroundColor: '#f1f5f9', borderBottom: '1px solid #e2e8f0' }}>
                                          <th style={{ padding: '10px 12px', textAlign: 'left', color: '#475569' }}>Dates</th>
                                          <th style={{ padding: '10px 12px', textAlign: 'left', color: '#475569' }}>Agent</th>
                                          <th style={{ padding: '10px 12px', textAlign: 'left', color: '#475569' }}>Reason</th>
                                          <th style={{ padding: '10px 12px', textAlign: 'center', color: '#475569' }}>Status</th>
                                          <th style={{ padding: '10px 12px', textAlign: 'center', color: '#475569' }}>Action</th>
                                        </tr></thead>
                                        <tbody>{filteredGroups.map(group => {
                                          const isPending = group.status === 'pending';
                                          const isApproved = group.status === 'approved';
                                          const isSingle = group.startDate === group.endDate;
                                          const dateLabel = isSingle
                                            ? new Date(group.startDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
                                            : `${new Date(group.startDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })} – ${new Date(group.endDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}`;
                                          return (
                                            <Fragment key={group.ids[0]}>
                                            <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                                              <td style={{ padding: '10px 12px', color: '#0f172a' }}>
                                                {dateLabel}{!isSingle && <span style={{ marginLeft: '8px', fontSize: '12px', color: '#7c3aed', fontWeight: '600' }}>{group.days} days</span>}
                                              </td>
                                              <td style={{ padding: '10px 12px', fontWeight: '500' }}>{group.agent_name}</td>
                                              <td style={{ padding: '10px 12px', color: '#64748b', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{group.reason || '—'}</td>
                                              <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                                                <span style={{ padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 'bold', backgroundColor: isApproved ? '#dcfce7' : isPending ? '#fef9c3' : '#fee2e2', color: isApproved ? '#16a34a' : isPending ? '#ca8a04' : '#dc2626' }}>
                                                  {isApproved ? '✓ Approved' : isPending ? '⏳ Pending' : '✕ Rejected'}
                                                </span>
                                              </td>
                                              <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                                                {isPending && (
                                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'center' }}>
                                                    <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                                                      <button onClick={() => handleLeaveAction(group, 'approved')}
                                                        style={{ padding: '5px 12px', backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer', fontSize: '12px' }}>✓ Approve</button>
                                                      <button onClick={() => handleLeaveAction(group, 'rejected')}
                                                        style={{ padding: '5px 12px', backgroundColor: '#dc2626', color: '#fff', border: 'none', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer', fontSize: '12px' }}>✕ Reject</button>
                                                    </div>
                                                    {group.days > 1 && (
                                                      <button onClick={() => setExpandedLeaveGroups(prev => ({ ...prev, [group.ids[0]]: !prev[group.ids[0]] }))}
                                                        style={{ padding: '2px 6px', background: 'none', border: 'none', color: '#7c3aed', fontSize: '11px', cursor: 'pointer', textDecoration: 'underline' }}>
                                                        {expandedLeaveGroups[group.ids[0]] ? '▴ Hide days' : '▾ Approve/reject individual days'}
                                                      </button>
                                                    )}
                                                  </div>
                                                )}
                                                {!isPending && (
                                                  <button onClick={() => handleLeaveAction(group, 'pending')}
                                                    style={{ padding: '5px 12px', backgroundColor: '#f1f5f9', color: '#475569', border: '1px solid #e2e8f0', borderRadius: '4px', fontSize: '11px', cursor: 'pointer' }}>Undo</button>
                                                )}
                                              </td>
                                            </tr>
                                            {isPending && group.days > 1 && expandedLeaveGroups[group.ids[0]] && (
                                              <tr style={{ backgroundColor: '#faf5ff', borderBottom: '1px solid #f1f5f9' }}>
                                                <td colSpan={5} style={{ padding: '10px 12px 14px 28px' }}>
                                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                                    {group.leaves.map(leave => (
                                                      <div key={leave.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', fontSize: '12px', padding: '6px 10px', backgroundColor: '#fff', border: '1px solid #e9d5ff', borderRadius: '6px' }}>
                                                        <span style={{ color: '#0f172a' }}>{new Date(leave.leave_date).toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })}</span>
                                                        <div style={{ display: 'flex', gap: '6px' }}>
                                                          <button onClick={() => handleLeaveAction({ agent_id: group.agent_id, agent_name: group.agent_name, reason: group.reason, startDate: leave.leave_date, endDate: leave.leave_date, days: 1, ids: [leave.id] }, 'approved')}
                                                            style={{ padding: '3px 10px', backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer', fontSize: '11px' }}>✓ Approve</button>
                                                          <button onClick={() => handleLeaveAction({ agent_id: group.agent_id, agent_name: group.agent_name, reason: group.reason, startDate: leave.leave_date, endDate: leave.leave_date, days: 1, ids: [leave.id] }, 'rejected')}
                                                            style={{ padding: '3px 10px', backgroundColor: '#dc2626', color: '#fff', border: 'none', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer', fontSize: '11px' }}>✕ Reject</button>
                                                        </div>
                                                      </div>
                                                    ))}
                                                  </div>
                                                </td>
                                              </tr>
                                            )}
                                            </Fragment>
                                          );
                                        })}</tbody>
                                      </table>
                                    </div>
                                  )}
                                </div>
                              );
                            })()}

                            {/* ── ATTENDANCE ── */}
                            {(() => {
                              const presentSet = new Set(attendance.map(a => a.agent_name));
                              const leaveSet = new Set(attendanceLeaves.map(l => l.agent_name));
                              const presentCount = agentsList.filter(a => presentSet.has(a.full_name)).length;
                              const leaveCount = agentsList.filter(a => leaveSet.has(a.full_name)).length;
                              const absentCount = agentsList.length - presentCount - leaveCount;
                              const isToday = attendanceDate === new Date().toISOString().slice(0, 10);
                              return (
                                <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '24px' }}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
                                    <div>
                                      <h3 style={{ margin: '0 0 4px', fontSize: '18px' }}>📋 Attendance</h3>
                                      <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>{presentCount} of {agentsList.length} present{leaveCount > 0 ? ` · ${leaveCount} on leave` : ''}</p>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                      <input type="date" value={attendanceDate} max={new Date().toISOString().slice(0,10)}
                                        onChange={e => { setAttendanceDate(e.target.value); loadAttendance(e.target.value); }}
                                        style={{ padding: '7px 10px', border: '1.5px solid #cbd5e1', borderRadius: '6px', fontSize: '13px' }} />
                                      {isToday && <span style={{ fontSize: '11px', backgroundColor: '#eff6ff', color: '#2563eb', padding: '3px 8px', borderRadius: '10px', fontWeight: 'bold' }}>Today</span>}
                                    </div>
                                  </div>
                                  <div style={{ display: 'flex', gap: '10px', marginBottom: '16px', flexWrap: 'wrap' }}>
                                    {[
                                      { label: '✅ Present', value: presentCount, color: '#16a34a', bg: '#dcfce7' },
                                      { label: '🏖️ On Leave', value: leaveCount, color: '#d97706', bg: '#fef9c3' },
                                      { label: '✗ Absent', value: absentCount, color: '#dc2626', bg: '#fee2e2' },
                                    ].map(s => (
                                      <div key={s.label} style={{ flex: 1, minWidth: '90px', padding: '12px', backgroundColor: s.bg, borderRadius: '8px', textAlign: 'center' }}>
                                        <p style={{ margin: '0 0 2px', fontSize: '11px', color: '#64748b' }}>{s.label}</p>
                                        <strong style={{ fontSize: '22px', color: s.color }}>{s.value}</strong>
                                      </div>
                                    ))}
                                  </div>
                                  {agentsList.length === 0 ? (
                                    <p style={{ color: '#64748b', fontSize: '13px' }}>No agents found.</p>
                                  ) : (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                      {agentsList.map(agent => {
                                        const rec = attendance.find(a => a.agent_name === agent.full_name);
                                        const onLeave = leaveSet.has(agent.full_name);
                                        const isPresent = !!rec;
                                        return (
                                          <div key={agent.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', borderRadius: '8px', backgroundColor: isPresent ? '#f0fdf4' : onLeave ? '#fefce8' : '#fef2f2', border: `1px solid ${isPresent ? '#bbf7d0' : onLeave ? '#fde68a' : '#fecaca'}` }}>
                                            <span style={{ fontWeight: '600', fontSize: '14px' }}>{agent.full_name}</span>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                              {rec && <span style={{ fontSize: '12px', color: '#64748b' }}>{new Date(rec.marked_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>}
                                              <span style={{ padding: '3px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold', backgroundColor: isPresent ? '#dcfce7' : onLeave ? '#fef9c3' : '#fee2e2', color: isPresent ? '#15803d' : onLeave ? '#92400e' : '#dc2626' }}>
                                                {isPresent ? '✅ Present' : onLeave ? '🏖️ On Leave' : '✗ Absent'}
                                              </span>
                                            </div>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  )}
                                </div>
                              );
                            })()}

                            {/* Agent Performance Summary */}
                            <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '24px' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
                                <div>
                                  <h3 style={{ margin: '0 0 4px', fontSize: '18px' }}>📊 Agent Performance</h3>
                                  <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>Deliveries and collections by agent.</p>
                                </div>
                                <div style={{ display: 'flex', border: '1px solid #e2e8f0', borderRadius: '6px', overflow: 'hidden' }}>
                                  <button onClick={() => setAgentPerfView('today')} style={{ padding: '7px 16px', fontSize: '13px', fontWeight: 'bold', border: 'none', cursor: 'pointer', backgroundColor: agentPerfView === 'today' ? '#0f172a' : '#f8fafc', color: agentPerfView === 'today' ? '#ffffff' : '#475569' }}>Today</button>
                                  <button onClick={() => setAgentPerfView('week')} style={{ padding: '7px 16px', fontSize: '13px', fontWeight: 'bold', border: 'none', cursor: 'pointer', backgroundColor: agentPerfView === 'week' ? '#0f172a' : '#f8fafc', color: agentPerfView === 'week' ? '#ffffff' : '#475569', borderLeft: '1px solid #e2e8f0' }}>This Week</button>
                                </div>
                              </div>
                              {agentsList.length === 0 ? (
                                <p style={{ color: '#64748b', fontSize: '13px' }}>No agents found.</p>
                              ) : (
                                <div style={{ overflowX: 'auto' }}>
                                  <table style={{ width: '100%', minWidth: '500px', borderCollapse: 'collapse', fontSize: '13px' }}>
                                    <thead>
                                      <tr style={{ backgroundColor: '#f1f5f9', borderBottom: '1px solid #e2e8f0' }}>
                                        <th style={{ padding: '10px 14px', textAlign: 'left', color: '#475569' }}>Agent</th>
                                        <th style={{ padding: '10px 14px', textAlign: 'right', color: '#475569' }}>Bills Delivered</th>
                                        <th style={{ padding: '10px 14px', textAlign: 'right', color: '#475569' }}>Sales</th>
                                        <th style={{ padding: '10px 14px', textAlign: 'right', color: '#475569' }}>Collected</th>
                                        <th style={{ padding: '10px 14px', textAlign: 'right', color: '#475569' }}>Efficiency</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {agentsList
                                        .map(agent => {
                                          const d = (agentPerfView === 'today' ? agentPerf.today : agentPerf.week)[agent.full_name] || { bills: 0, sales: 0, collected: 0 };
                                          return { agent, d, eff: d.sales > 0 ? Math.round((d.collected / d.sales) * 100) : 0 };
                                        })
                                        .sort((a, b) => b.d.sales - a.d.sales)
                                        .map(({ agent, d, eff }, i) => (
                                          <tr key={i} style={{ borderBottom: '1px solid #f1f5f9', opacity: d.bills === 0 ? 0.45 : 1 }}>
                                            <td style={{ padding: '11px 14px', fontWeight: 'bold' }}>{agent.full_name}</td>
                                            <td style={{ padding: '11px 14px', textAlign: 'right' }}>
                                              {d.bills > 0
                                                ? <span style={{ backgroundColor: '#eff6ff', color: '#2563eb', padding: '2px 10px', borderRadius: '12px', fontWeight: 'bold' }}>{d.bills}</span>
                                                : <span style={{ color: '#cbd5e1' }}>0</span>}
                                            </td>
                                            <td style={{ padding: '11px 14px', textAlign: 'right', color: d.sales > 0 ? '#2563eb' : '#cbd5e1', fontWeight: d.sales > 0 ? 'bold' : 'normal' }}>₹{d.sales.toLocaleString('en-IN')}</td>
                                            <td style={{ padding: '11px 14px', textAlign: 'right', color: d.collected > 0 ? '#16a34a' : '#cbd5e1', fontWeight: d.collected > 0 ? 'bold' : 'normal' }}>₹{d.collected.toLocaleString('en-IN')}</td>
                                            <td style={{ padding: '11px 14px', textAlign: 'right' }}>
                                              {d.bills > 0
                                                ? <span style={{ backgroundColor: eff >= 80 ? '#dcfce7' : '#fef9c3', color: eff >= 80 ? '#15803d' : '#854d0e', padding: '3px 10px', borderRadius: '20px', fontWeight: 'bold', fontSize: '12px' }}>{eff}%</span>
                                                : <span style={{ color: '#cbd5e1' }}>—</span>}
                                            </td>
                                          </tr>
                                        ))}
                                    </tbody>
                                  </table>
                                </div>
                              )}
                            </div>

                            {/* ── TARGET VS ACHIEVEMENT ── */}
                            {agentTargets.length > 0 && (() => {
                              const month = new Date().toISOString().slice(0, 7);
                              const monthLabel = new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
                              const rows = agentsList.map(agent => {
                                const tgt = agentTargets.find(t => t.agent_name === agent.full_name);
                                const actual = agentPerfMonth[agent.full_name] || { sales: 0, collected: 0, bills: 0 };
                                return { name: agent.full_name, tgt, actual };
                              }).filter(r => r.tgt);
                              if (rows.length === 0) return null;
                              return (
                                <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '24px' }}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px', flexWrap: 'wrap', gap: '8px' }}>
                                    <div>
                                      <h3 style={{ margin: '0 0 4px', fontSize: '18px' }}>🎯 Target vs Achievement</h3>
                                      <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>{monthLabel} · month-to-date</p>
                                    </div>
                                  </div>
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    {rows.sort((a, b) => {
                                      const aPct = a.tgt?.sales_target > 0 ? a.actual.sales / a.tgt.sales_target : 0;
                                      const bPct = b.tgt?.sales_target > 0 ? b.actual.sales / b.tgt.sales_target : 0;
                                      return bPct - aPct;
                                    }).map(({ name, tgt, actual }, i) => {
                                      const salesPct = tgt.sales_target > 0 ? Math.min(100, Math.round(actual.sales / tgt.sales_target * 100)) : null;
                                      const collPct = tgt.collection_target > 0 ? Math.min(100, Math.round(actual.collected / tgt.collection_target * 100)) : null;
                                      const statusColor = salesPct === null ? '#94a3b8' : salesPct >= 100 ? '#16a34a' : salesPct >= 70 ? '#d97706' : '#dc2626';
                                      const statusLabel = salesPct === null ? '—' : salesPct >= 100 ? '✅ On Target' : salesPct >= 70 ? '⚡ On Track' : '⚠️ Behind';
                                      return (
                                        <div key={name} style={{ padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                                            <span style={{ fontWeight: 'bold', fontSize: '14px', color: '#0f172a' }}>{name}</span>
                                            <span style={{ fontSize: '12px', fontWeight: 'bold', color: statusColor }}>{statusLabel}</span>
                                          </div>
                                          {salesPct !== null && (
                                            <div style={{ marginBottom: '10px' }}>
                                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                                                <span style={{ color: '#475569' }}>Sales · ₹{actual.sales.toLocaleString('en-IN')} / ₹{Number(tgt.sales_target).toLocaleString('en-IN')}</span>
                                                <span style={{ fontWeight: 'bold', color: salesPct >= 100 ? '#16a34a' : salesPct >= 70 ? '#d97706' : '#dc2626' }}>{salesPct}%</span>
                                              </div>
                                              <div style={{ height: '8px', backgroundColor: '#e2e8f0', borderRadius: '4px' }}>
                                                <div style={{ height: '100%', width: `${salesPct}%`, backgroundColor: salesPct >= 100 ? '#16a34a' : salesPct >= 70 ? '#d97706' : '#dc2626', borderRadius: '4px', transition: 'width 0.4s' }} />
                                              </div>
                                            </div>
                                          )}
                                          {collPct !== null && (
                                            <div>
                                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                                                <span style={{ color: '#475569' }}>Collection · ₹{actual.collected.toLocaleString('en-IN')} / ₹{Number(tgt.collection_target).toLocaleString('en-IN')}</span>
                                                <span style={{ fontWeight: 'bold', color: collPct >= 100 ? '#16a34a' : collPct >= 70 ? '#d97706' : '#dc2626' }}>{collPct}%</span>
                                              </div>
                                              <div style={{ height: '8px', backgroundColor: '#e2e8f0', borderRadius: '4px' }}>
                                                <div style={{ height: '100%', width: `${collPct}%`, backgroundColor: collPct >= 100 ? '#16a34a' : collPct >= 70 ? '#d97706' : '#dc2626', borderRadius: '4px', transition: 'width 0.4s' }} />
                                              </div>
                                            </div>
                                          )}
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              );
                            })()}

                            {/* ── TODAY'S SHOP VISITS ── */}
                            <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '24px' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
                                <div>
                                  <h3 style={{ margin: '0 0 4px', fontSize: '18px' }}>📍 Today's Shop Visits</h3>
                                  <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>{shopVisits.length} check-in{shopVisits.length !== 1 ? 's' : ''} recorded today</p>
                                </div>
                                <button onClick={loadShopVisits} style={{ padding: '6px 14px', border: '1.5px solid #e2e8f0', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer', backgroundColor: '#f8fafc', color: '#475569' }}>↺ Refresh</button>
                              </div>
                              {shopVisits.length === 0 ? (
                                <p style={{ color: '#64748b', fontSize: '13px', textAlign: 'center', padding: '20px' }}>No check-ins today yet.</p>
                              ) : (
                                <div style={{ overflowX: 'auto' }}>
                                  <table style={{ width: '100%', minWidth: '600px', borderCollapse: 'collapse', fontSize: '13px' }}>
                                    <thead><tr style={{ backgroundColor: '#f1f5f9', borderBottom: '1px solid #e2e8f0' }}>
                                      <th style={{ padding: '10px 12px', textAlign: 'left', color: '#475569' }}>Time</th>
                                      <th style={{ padding: '10px 12px', textAlign: 'left', color: '#475569' }}>Agent</th>
                                      <th style={{ padding: '10px 12px', textAlign: 'left', color: '#475569' }}>Shop</th>
                                      <th style={{ padding: '10px 12px', textAlign: 'center', color: '#475569' }}>Outcome</th>
                                      <th style={{ padding: '10px 12px', textAlign: 'center', color: '#475569' }}>GPS Distance</th>
                                      <th style={{ padding: '10px 12px', textAlign: 'left', color: '#475569' }}>Note</th>
                                    </tr></thead>
                                    <tbody>{shopVisits.map(v => {
                                      const shopLat = v.shops?.latitude; const shopLng = v.shops?.longitude;
                                      const distM = (v.latitude && shopLat)
                                        ? Math.round(calcDistance(parseFloat(v.latitude), parseFloat(v.longitude), parseFloat(shopLat), parseFloat(shopLng)) * 1000)
                                        : null;
                                      const isVisited = v.outcome === 'visited'; const isClosed = v.outcome === 'closed';
                                      return (
                                        <tr key={v.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                          <td style={{ padding: '10px 12px', color: '#64748b' }}>{new Date(v.visited_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</td>
                                          <td style={{ padding: '10px 12px', fontWeight: '500' }}>{v.agent_name}</td>
                                          <td style={{ padding: '10px 12px' }}>{v.shop_name}</td>
                                          <td style={{ padding: '10px 12px', textAlign: 'center' }}>
                                            <span style={{ padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 'bold', backgroundColor: isVisited ? '#dcfce7' : isClosed ? '#fee2e2' : '#fef9c3', color: isVisited ? '#15803d' : isClosed ? '#dc2626' : '#854d0e' }}>
                                              {isVisited ? '✅ Visited' : isClosed ? '🔒 Closed' : '🚫 No Answer'}
                                            </span>
                                          </td>
                                          <td style={{ padding: '10px 12px', textAlign: 'center', fontSize: '12px', color: distM === null ? '#94a3b8' : distM <= 200 ? '#16a34a' : distM <= 500 ? '#d97706' : '#dc2626', fontWeight: distM !== null ? 'bold' : 'normal' }}>
                                            {distM === null ? '—' : distM < 1000 ? `${distM}m` : `${(distM/1000).toFixed(1)}km`}
                                          </td>
                                          <td style={{ padding: '10px 12px', color: '#64748b', maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v.note || '—'}</td>
                                        </tr>
                                      );
                                    })}</tbody>
                                  </table>
                                </div>
                              )}
                            </div>

                            {/* 2. Field Agents List */}
                            <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '30px' }}>
                              <h3 style={{ margin: '0 0 6px 0', fontSize: '18px' }}>Field Agents</h3>
                              <p style={{ margin: '0 0 20px 0', fontSize: '13px', color: '#64748b' }}>Manage active field agents. Removing an agent revokes login access but preserves all their past bills.</p>
                              {agentsList.length === 0 ? (
                                <p style={{ color: '#64748b', fontSize: '14px' }}>No agents found.</p>
                              ) : (
                                <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', minWidth: '560px', borderCollapse: 'collapse', textAlign: 'left' }}>
                                  <thead><tr style={{ backgroundColor: '#f1f5f9', borderBottom: '1px solid #e2e8f0' }}>
                                    <th style={{ padding: '14px 16px', color: '#475569', fontSize: '13px' }}>Name</th>
                                    <th style={{ padding: '14px 16px', color: '#475569', fontSize: '13px' }}>Email</th>
                                    <th style={{ padding: '14px 16px', color: '#475569', fontSize: '13px' }}>Bills Handled</th>
                                    <th style={{ padding: '14px 16px', color: '#475569', fontSize: '13px' }}>Joined</th>
                                    <th style={{ padding: '14px 16px', color: '#475569', fontSize: '13px' }}>Action</th>
                                  </tr></thead>
                                  <tbody>{agentsList.map((agent) => (
                                    <tr key={agent.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                      <td style={{ padding: '14px 16px' }}>
                                        <button onClick={() => loadAgentProfile(agent)}
                                          style={{ background: 'none', border: 'none', fontWeight: 'bold', fontSize: '14px', color: '#2563eb', cursor: 'pointer', padding: 0, textDecoration: 'underline' }}>
                                          {agent.full_name}
                                        </button>
                                      </td>
                                      <td style={{ padding: '14px 16px', color: '#475569', fontSize: '13px' }}>{agent.email}</td>
                                      <td style={{ padding: '14px 16px' }}>
                                        <span style={{ backgroundColor: '#f0fdf4', color: '#16a34a', padding: '4px 10px', borderRadius: '20px', fontSize: '13px', fontWeight: 'bold' }}>{agent.billCount} bills</span>
                                      </td>
                                      <td style={{ padding: '14px 16px', fontSize: '13px', color: '#64748b' }}>{new Date(agent.created_at).toLocaleDateString('en-IN')}</td>
                                      <td style={{ padding: '14px 16px', display: 'flex', gap: '8px', alignItems: 'center' }}>
                                        <button
                                          onClick={() => { const currentMonth = new Date().toISOString().slice(0, 7); const tgt = agentTargets.find(t => t.agent_name === agent.full_name); setTargetModal({ agentName: agent.full_name, month: currentMonth, salesTarget: tgt?.sales_target ?? '', collectionTarget: tgt?.collection_target ?? '' }); }}
                                          style={{ padding: '8px 14px', backgroundColor: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '12px' }}
                                        >🎯 Target</button>
                                        <button
                                          onClick={() => handleDeleteAgent(agent)}
                                          disabled={isDeletingAgent === agent.id}
                                          style={{ padding: '8px 14px', backgroundColor: isDeletingAgent === agent.id ? '#e2e8f0' : '#fee2e2', color: isDeletingAgent === agent.id ? '#94a3b8' : '#dc2626', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '12px' }}
                                        >{isDeletingAgent === agent.id ? 'Removing...' : '🗑 Remove Agent'}</button>
                                      </td>
                                    </tr>
                                  ))}</tbody>
                                </table>
                                </div>
                              )}
                            </div>

                            {/* 2b. Dispatchers List */}
                            <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '30px' }}>
                              <h3 style={{ margin: '0 0 6px 0', fontSize: '18px' }}>Dispatchers</h3>
                              <p style={{ margin: '0 0 20px 0', fontSize: '13px', color: '#64748b' }}>Removing a dispatcher revokes login access.</p>
                              {dispatchersList.length === 0 ? (
                                <p style={{ color: '#64748b', fontSize: '14px' }}>No dispatchers found.</p>
                              ) : (
                                <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', minWidth: '460px', borderCollapse: 'collapse', textAlign: 'left' }}>
                                  <thead><tr style={{ backgroundColor: '#f1f5f9', borderBottom: '1px solid #e2e8f0' }}>
                                    <th style={{ padding: '14px 16px', color: '#475569', fontSize: '13px' }}>Name</th>
                                    <th style={{ padding: '14px 16px', color: '#475569', fontSize: '13px' }}>Email</th>
                                    <th style={{ padding: '14px 16px', color: '#475569', fontSize: '13px' }}>Joined</th>
                                    <th style={{ padding: '14px 16px', color: '#475569', fontSize: '13px' }}>Action</th>
                                  </tr></thead>
                                  <tbody>{dispatchersList.map((dispatcher) => (
                                    <Fragment key={dispatcher.id}>
                                    <tr style={{ borderBottom: editingPermissionsFor === dispatcher.id ? 'none' : '1px solid #f1f5f9' }}>
                                      <td style={{ padding: '14px 16px', fontWeight: 'bold', fontSize: '14px' }}>{dispatcher.full_name}</td>
                                      <td style={{ padding: '14px 16px', color: '#475569', fontSize: '13px' }}>{dispatcher.email}</td>
                                      <td style={{ padding: '14px 16px', fontSize: '13px', color: '#64748b' }}>{new Date(dispatcher.created_at).toLocaleDateString('en-IN')}</td>
                                      <td style={{ padding: '14px 16px', display: 'flex', gap: '8px' }}>
                                        <button
                                          onClick={() => { setEditingPermissionsFor(dispatcher.id); setEditPermissionsDraft(dispatcher.permissions || []); }}
                                          style={{ padding: '8px 14px', backgroundColor: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '12px' }}
                                        >Edit Access</button>
                                        <button
                                          onClick={() => handleDeleteDispatcher(dispatcher)}
                                          disabled={isDeletingDispatcher === dispatcher.id}
                                          style={{ padding: '8px 14px', backgroundColor: isDeletingDispatcher === dispatcher.id ? '#e2e8f0' : '#fee2e2', color: isDeletingDispatcher === dispatcher.id ? '#94a3b8' : '#dc2626', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '12px' }}
                                        >{isDeletingDispatcher === dispatcher.id ? 'Removing...' : '🗑 Remove Dispatcher'}</button>
                                      </td>
                                    </tr>
                                    {editingPermissionsFor === dispatcher.id && (
                                      <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                                        <td colSpan={4} style={{ padding: '4px 16px 18px', backgroundColor: '#f8fafc' }}>
                                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '10px' }}>
                                            {PERMISSION_OPTIONS.map(opt => (
                                              <label key={opt.key} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', cursor: 'pointer' }}>
                                                <input type="checkbox" checked={editPermissionsDraft.includes(opt.key)}
                                                  onChange={(e) => setEditPermissionsDraft(prev => e.target.checked ? [...prev, opt.key] : prev.filter(p => p !== opt.key))} />
                                                {opt.label}
                                              </label>
                                            ))}
                                          </div>
                                          <div style={{ display: 'flex', gap: '8px' }}>
                                            <button onClick={() => handleUpdatePermissions(dispatcher.id)} disabled={isSavingPermissions}
                                              style={{ padding: '8px 16px', backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '12px', opacity: isSavingPermissions ? 0.7 : 1 }}
                                            >{isSavingPermissions ? 'Saving...' : 'Save'}</button>
                                            <button onClick={() => setEditingPermissionsFor(null)} disabled={isSavingPermissions}
                                              style={{ padding: '8px 16px', backgroundColor: '#e2e8f0', color: '#475569', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '12px' }}
                                            >Cancel</button>
                                          </div>
                                        </td>
                                      </tr>
                                    )}
                                    </Fragment>
                                  ))}</tbody>
                                </table>
                                </div>
                              )}
                            </div>
                          </div>
  );
}
