

export default function ExpensesTab({
  EXPENSE_CATEGORIES,
  approvedThisMonth,
  claimedThisMonth,
  expenseAmount,
  expenseCategory,
  expenseDate,
  expenseFilter,
  expenseNote,
  filteredExpenses,
  handleReceiptSelect,
  handleSubmitExpense,
  isSubmittingExpense,
  receiptPreview,
  setExpenseAmount,
  setExpenseCategory,
  setExpenseDate,
  setExpenseFilter,
  setExpenseNote,
}) {
  return (
    <div>
                {/* Monthly summary */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
                  <div style={{ padding: '16px', borderRadius: '12px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0' }}>
                    <p style={{ margin: '0 0 4px', fontSize: '12px', color: '#64748b', fontWeight: '500' }}>Claimed this month</p>
                    <p style={{ margin: 0, fontSize: '22px', fontWeight: 'bold', color: '#0f172a' }}>₹{claimedThisMonth.toLocaleString('en-IN')}</p>
                  </div>
                  <div style={{ padding: '16px', borderRadius: '12px', backgroundColor: '#EAF3DE', border: '1px solid #EAF3DE' }}>
                    <p style={{ margin: '0 0 4px', fontSize: '12px', color: '#3f6212', fontWeight: '500' }}>Approved</p>
                    <p style={{ margin: 0, fontSize: '22px', fontWeight: 'bold', color: '#3f6212' }}>₹{approvedThisMonth.toLocaleString('en-IN')}</p>
                  </div>
                </div>

                {/* Submit Expense */}
                <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '24px', marginBottom: '20px' }}>
                  <h3 style={{ margin: '0 0 4px', fontSize: '18px', fontWeight: 'bold' }}>💰 Log an Expense</h3>
                  <p style={{ margin: '0 0 20px', fontSize: '13px', color: '#64748b' }}>Submit field expenses for owner approval.</p>
                  <form onSubmit={handleSubmitExpense} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div>
                      <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '6px', fontSize: '14px' }}>Category</label>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                        {EXPENSE_CATEGORIES.map(cat => (
                          <button key={cat.name} type="button" onClick={() => setExpenseCategory(cat.name)}
                            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 10px', borderRadius: '10px', border: `2px solid ${expenseCategory === cat.name ? '#2563eb' : '#e2e8f0'}`, backgroundColor: expenseCategory === cat.name ? '#eff6ff' : '#f8fafc', color: expenseCategory === cat.name ? '#2563eb' : '#475569', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', textAlign: 'left' }}>
                            <span style={{ fontSize: '18px' }}>{cat.icon}</span> {cat.name}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div>
                        <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '6px', fontSize: '14px' }} htmlFor="fld-agent-3">Amount (₹)</label>
                        <input id="fld-agent-3" type="number" min="1" step="0.01" placeholder="0.00" value={expenseAmount} onChange={e => setExpenseAmount(e.target.value)}
                          style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '2px solid #cbd5e1', fontSize: '15px', boxSizing: 'border-box', color: '#0f172a' }} />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '6px', fontSize: '14px' }} htmlFor="fld-agent-4">Date</label>
                        <input id="fld-agent-4" type="date" value={expenseDate} onChange={e => setExpenseDate(e.target.value)}
                          max={new Date().toISOString().slice(0, 10)}
                          style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '2px solid #cbd5e1', fontSize: '15px', boxSizing: 'border-box', color: '#0f172a' }} />
                      </div>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '6px', fontSize: '14px' }} htmlFor="fld-agent-5">Note (optional)</label>
                      <input id="fld-agent-5" type="text" placeholder="e.g. Petrol for route, Client lunch" value={expenseNote} onChange={e => setExpenseNote(e.target.value)}
                        style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '2px solid #cbd5e1', fontSize: '15px', boxSizing: 'border-box', color: '#0f172a' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '6px', fontSize: '14px' }}>Receipt (optional)</label>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 16px', borderRadius: '8px', border: '2px dashed #cbd5e1', backgroundColor: '#f8fafc', color: '#475569', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}>
                          📷 Add receipt photo
                          <input type="file" accept="image/*" capture="camera" onChange={handleReceiptSelect} style={{ display: 'none' }} />
                        </label>
                        {receiptPreview && (
                          <img src={receiptPreview} alt="Receipt preview" style={{ width: '48px', height: '48px', objectFit: 'cover', borderRadius: '8px', border: '1px solid #e2e8f0' }} />
                        )}
                      </div>
                    </div>
                    <button type="submit" disabled={isSubmittingExpense}
                      style={{ padding: '14px', backgroundColor: isSubmittingExpense ? '#94a3b8' : '#2563eb', color: '#ffffff', border: 'none', borderRadius: '8px', fontSize: '16px', fontWeight: 'bold', cursor: isSubmittingExpense ? 'not-allowed' : 'pointer' }}>
                      {isSubmittingExpense ? 'Submitting...' : '✅ Submit Expense'}
                    </button>
                  </form>
                </div>

                {/* My Expense History */}
                <div style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '24px' }}>
                  <h3 style={{ margin: '0 0 12px', fontSize: '16px', fontWeight: 'bold' }}>📋 My Expense History</h3>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
                    {[
                      { key: 'all', label: 'All' },
                      { key: 'pending', label: 'Pending' },
                      { key: 'approved', label: 'Approved' },
                      { key: 'rejected', label: 'Rejected' },
                    ].map(f => (
                      <button key={f.key} type="button" onClick={() => setExpenseFilter(f.key)}
                        style={{ padding: '6px 16px', borderRadius: '999px', fontSize: '13px', fontWeight: 'bold', cursor: 'pointer', border: `1.5px solid ${expenseFilter === f.key ? '#2563eb' : '#cbd5e1'}`, backgroundColor: expenseFilter === f.key ? '#2563eb' : '#ffffff', color: expenseFilter === f.key ? '#ffffff' : '#475569' }}>
                        {f.label}
                      </button>
                    ))}
                  </div>
                  {filteredExpenses.length === 0 ? (
                    <p style={{ color: '#64748b', fontSize: '14px', textAlign: 'center', padding: '20px 0' }}>No expenses found.</p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {filteredExpenses.map(exp => {
                        const isPending = exp.status === 'pending';
                        const isApproved = exp.status === 'approved';
                        const catIcon = EXPENSE_CATEGORIES.find(c => c.name === exp.category)?.icon || '💰';
                        return (
                          <div key={exp.id} style={{ padding: '12px 16px', backgroundColor: '#f8fafc', borderRadius: '8px', border: `1px solid ${isApproved ? '#bbf7d0' : isPending ? '#e2e8f0' : '#fecaca'}` }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <span style={{ fontWeight: 'bold', fontSize: '14px' }}>{catIcon} {exp.category}</span>
                              <span style={{ fontWeight: 'bold', fontSize: '15px', color: '#0f172a' }}>₹{parseFloat(exp.amount).toLocaleString('en-IN')}</span>
                            </div>
                            <p style={{ margin: '3px 0 0', fontSize: '12px', color: '#64748b' }}>
                              {new Date(exp.expense_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}{exp.note ? ` · ${exp.note}` : ''}
                            </p>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '8px' }}>
                              <span style={{ padding: '3px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold', backgroundColor: isApproved ? '#dcfce7' : isPending ? '#fef9c3' : '#fee2e2', color: isApproved ? '#16a34a' : isPending ? '#ca8a04' : '#dc2626' }}>
                                {isApproved ? '✓ Approved' : isPending ? '⏳ Pending' : '✕ Rejected'}
                              </span>
                              {exp.receipt_url && (
                                <a href={exp.receipt_url} target="_blank" rel="noopener noreferrer"
                                  style={{ padding: '3px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold', backgroundColor: '#f1f5f9', color: '#475569', textDecoration: 'none' }}>
                                  📷 Receipt
                                </a>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
  );
}
