

export default function LeaveTab({
  handleApplyLeave,
  isApplyingLeave,
  isLoadingLeaves,
  leaveEndDate,
  leaveHistory,
  leaveMessage,
  leaveReason,
  leaveStartDate,
  setLeaveEndDate,
  setLeaveReason,
  setLeaveStartDate,
  todayStr,
}) {
  return (
    <div>
                {/* Apply Leave Form */}
                <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '24px', marginBottom: '20px' }}>
                  <h3 style={{ margin: '0 0 6px', fontSize: '18px', fontWeight: 'bold' }}>🏖️ Apply for Leave</h3>
                  <p style={{ margin: '0 0 20px', fontSize: '13px', color: '#64748b' }}>Your pending deliveries will be automatically reassigned to available agents.</p>

                  <form onSubmit={handleApplyLeave} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ display: 'flex', gap: '12px' }}>
                      <div style={{ flex: 1 }}>
                        <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '6px', fontSize: '14px' }} htmlFor="fld-agent-6">From Date</label>
                        <input id="fld-agent-6" type="date" value={leaveStartDate} onChange={(e) => { setLeaveStartDate(e.target.value); if (leaveEndDate && e.target.value > leaveEndDate) setLeaveEndDate(e.target.value); }}
                          min={todayStr}
                          style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '2px solid #cbd5e1', fontSize: '15px', boxSizing: 'border-box', color: '#0f172a' }} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '6px', fontSize: '14px' }} htmlFor="fld-agent-7">To Date</label>
                        <input id="fld-agent-7" type="date" value={leaveEndDate} onChange={(e) => setLeaveEndDate(e.target.value)}
                          min={leaveStartDate || todayStr}
                          style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '2px solid #cbd5e1', fontSize: '15px', boxSizing: 'border-box', color: '#0f172a' }} />
                      </div>
                    </div>
                    {leaveStartDate && leaveEndDate && leaveStartDate !== leaveEndDate && (() => {
                      const days = Math.round((new Date(leaveEndDate) - new Date(leaveStartDate)) / 86400000) + 1;
                      return <p style={{ margin: '-4px 0 0', fontSize: '13px', color: '#7c3aed', fontWeight: '600' }}>{days} day{days > 1 ? 's' : ''} selected</p>;
                    })()}
                    <div>
                      <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '6px', fontSize: '14px' }} htmlFor="fld-agent-8">Reason (optional)</label>
                      <input id="fld-agent-8" type="text" placeholder="e.g. Personal work, Medical, Family function" value={leaveReason} onChange={(e) => setLeaveReason(e.target.value)}
                        style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '2px solid #cbd5e1', fontSize: '15px', boxSizing: 'border-box', color: '#0f172a' }} />
                    </div>
                    <button type="submit" disabled={isApplyingLeave}
                      style={{ padding: '14px', backgroundColor: '#7c3aed', color: '#ffffff', border: 'none', borderRadius: '8px', fontSize: '16px', fontWeight: 'bold', cursor: isApplyingLeave ? 'not-allowed' : 'pointer', opacity: isApplyingLeave ? 0.7 : 1 }}>
                      {isApplyingLeave ? 'Applying...' : '✅ Apply Leave'}
                    </button>
                    {leaveMessage && (
                      <div style={{ padding: '12px 16px', borderRadius: '8px', backgroundColor: leaveMessage.includes('✅') ? '#f0fdf4' : '#fef2f2', border: `1px solid ${leaveMessage.includes('✅') ? '#bbf7d0' : '#fecaca'}`, fontSize: '13px', color: leaveMessage.includes('✅') ? '#166534' : '#dc2626', fontWeight: '500' }}>
                        {leaveMessage}
                      </div>
                    )}
                  </form>
                </div>

                {/* Leave History */}
                <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '24px' }}>
                  <h3 style={{ margin: '0 0 16px', fontSize: '16px', fontWeight: 'bold' }}>Leave History</h3>
                  {isLoadingLeaves ? (
                    <p style={{ color: '#64748b', textAlign: 'center', padding: '20px' }}>Loading...</p>
                  ) : leaveHistory.length === 0 ? (
                    <p style={{ color: '#64748b', fontSize: '14px', textAlign: 'center', padding: '20px' }}>No leaves taken yet.</p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {(() => {
                        // Bucket by reason+status first, then merge consecutive dates within each bucket —
                        // stops an unrelated leave row on an in-between date from splitting one real
                        // multi-day request into two ranges (mirrors owner-side dashboard grouping).
                        const buckets = new Map();
                        for (const leave of leaveHistory) {
                          const key = `${leave.reason}||${leave.status || 'approved'}`;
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
                            } else {
                              current = { startDate: leave.leave_date, endDate: leave.leave_date, reason: leave.reason, status: leave.status || 'approved', days: 1, id: leave.id };
                              groups.push(current);
                            }
                          }
                        }
                        groups.sort((a, b) => b.startDate.localeCompare(a.startDate));
                        return groups.map((group) => {
                          const st = group.status;
                          const badgeBg = st === 'approved' ? '#dcfce7' : st === 'rejected' ? '#fee2e2' : '#fef9c3';
                          const badgeColor = st === 'approved' ? '#16a34a' : st === 'rejected' ? '#dc2626' : '#ca8a04';
                          const badgeLabel = st === 'approved' ? '✓ Approved' : st === 'rejected' ? '✕ Rejected' : '⏳ Pending';
                          const isSingle = group.startDate === group.endDate;
                          const dateLabel = isSingle
                            ? new Date(group.startDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
                            : `${new Date(group.startDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })} – ${new Date(group.endDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}`;
                          return (
                            <div key={group.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                              <div>
                                <p style={{ margin: '0 0 2px', fontWeight: 'bold', fontSize: '14px' }}>
                                  {dateLabel}{!isSingle && <span style={{ marginLeft: '8px', fontSize: '12px', color: '#7c3aed', fontWeight: '600' }}>{group.days} days</span>}
                                </p>
                                <p style={{ margin: '0', fontSize: '12px', color: '#64748b' }}>{group.reason}</p>
                              </div>
                              <span style={{ backgroundColor: badgeBg, color: badgeColor, padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold' }}>
                                {badgeLabel}
                              </span>
                            </div>
                          );
                        });
                      })()}
                    </div>
                  )}
                </div>
              </div>
  );
}
