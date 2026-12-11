import TeamSettings from '../settings/TeamSettings';
import ProductsSettings from '../settings/ProductsSettings';
import InvoiceSettings from '../settings/InvoiceSettings';

export default function SettingsTab({
  PERMISSION_OPTIONS,
  activeAgents,
  addToast,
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
  handleLetterheadUpload,
  handleLogoUpload,
  handleSaveInvoiceSettings,
  handleUpdatePermissions,
  inviteMessage,
  invoiceSettings,
  isAddingAgent,
  isAddingDispatcher,
  isDeletingAgent,
  isDeletingDispatcher,
  isMobile,
  isSavingPermissions,
  isSavingSettings,
  isSendingTestEmail,
  isUploadingLetterhead,
  isUploadingLogo,
  leaveAgentFilter,
  leaveStatusFilter,
  letterheadUrl,
  loadAgentProfile,
  loadAttendance,
  loadMasterProducts,
  loadShopVisits,
  newAgentEmail,
  newAgentName,
  newDispatcherEmail,
  newDispatcherName,
  newDispatcherPermissions,
  productsCatalog,
  setAgentPerfView,
  setAttendanceDate,
  setEditPermissionsDraft,
  setEditingPermissionsFor,
  setExpandedLeaveGroups,
  setInvoiceSettings,
  setIsSendingTestEmail,
  setLeaveAgentFilter,
  setLeaveStatusFilter,
  setNewAgentEmail,
  setNewAgentName,
  setNewDispatcherEmail,
  setNewDispatcherName,
  setNewDispatcherPermissions,
  setProductsCatalog,
  setSettingsSubTab,
  setSmtpTestEmail,
  setSmtpTestResult,
  setTargetModal,
  settingsSaved,
  settingsSubTab,
  shopVisits,
  smtpTestEmail,
  smtpTestResult,
  supabase,
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%' }}>

                    {/* ── TEAM / PRODUCTS / INVOICE TOGGLE ── */}
                    <div style={{ display: 'flex', gap: '8px' }}>
                      {[
                        { key: 'team', label: 'Team' },
                        { key: 'products', label: 'Products' },
                        { key: 'invoice', label: 'Invoice' },
                      ].map(t => (
                        <button key={t.key} onClick={() => setSettingsSubTab(t.key)}
                          style={{
                            padding: '8px 20px', borderRadius: '999px', fontSize: '13px', fontWeight: 'bold', cursor: 'pointer',
                            border: '1.5px solid ' + (settingsSubTab === t.key ? '#2563eb' : '#e2e8f0'),
                            backgroundColor: settingsSubTab === t.key ? '#2563eb' : '#ffffff',
                            color: settingsSubTab === t.key ? '#ffffff' : '#475569',
                          }}>
                          {t.label}
                        </button>
                      ))}
                    </div>

                    {settingsSubTab === 'team' && (
                      <TeamSettings
            PERMISSION_OPTIONS={PERMISSION_OPTIONS}
            agentPerf={agentPerf}
            agentPerfMonth={agentPerfMonth}
            agentPerfView={agentPerfView}
            agentTargets={agentTargets}
            agentsList={agentsList}
            allLeaveRequests={allLeaveRequests}
            attendance={attendance}
            attendanceDate={attendanceDate}
            attendanceLeaves={attendanceLeaves}
            calcDistance={calcDistance}
            dispatcherInviteMessage={dispatcherInviteMessage}
            dispatchersList={dispatchersList}
            editPermissionsDraft={editPermissionsDraft}
            editingPermissionsFor={editingPermissionsFor}
            expandedLeaveGroups={expandedLeaveGroups}
            handleDeleteAgent={handleDeleteAgent}
            handleDeleteDispatcher={handleDeleteDispatcher}
            handleInviteAgent={handleInviteAgent}
            handleInviteDispatcher={handleInviteDispatcher}
            handleLeaveAction={handleLeaveAction}
            handleUpdatePermissions={handleUpdatePermissions}
            inviteMessage={inviteMessage}
            isAddingAgent={isAddingAgent}
            isAddingDispatcher={isAddingDispatcher}
            isDeletingAgent={isDeletingAgent}
            isDeletingDispatcher={isDeletingDispatcher}
            isSavingPermissions={isSavingPermissions}
            leaveAgentFilter={leaveAgentFilter}
            leaveStatusFilter={leaveStatusFilter}
            loadAgentProfile={loadAgentProfile}
            loadAttendance={loadAttendance}
            loadShopVisits={loadShopVisits}
            newAgentEmail={newAgentEmail}
            newAgentName={newAgentName}
            newDispatcherEmail={newDispatcherEmail}
            newDispatcherName={newDispatcherName}
            newDispatcherPermissions={newDispatcherPermissions}
            setAgentPerfView={setAgentPerfView}
            setAttendanceDate={setAttendanceDate}
            setEditPermissionsDraft={setEditPermissionsDraft}
            setEditingPermissionsFor={setEditingPermissionsFor}
            setExpandedLeaveGroups={setExpandedLeaveGroups}
            setLeaveAgentFilter={setLeaveAgentFilter}
            setLeaveStatusFilter={setLeaveStatusFilter}
            setNewAgentEmail={setNewAgentEmail}
            setNewAgentName={setNewAgentName}
            setNewDispatcherEmail={setNewDispatcherEmail}
            setNewDispatcherName={setNewDispatcherName}
            setNewDispatcherPermissions={setNewDispatcherPermissions}
            setTargetModal={setTargetModal}
            shopVisits={shopVisits}
          />
                    )}

                    {settingsSubTab === 'products' && (
                      <ProductsSettings
            activeAgents={activeAgents}
            addToast={addToast}
            loadMasterProducts={loadMasterProducts}
            productsCatalog={productsCatalog}
            setProductsCatalog={setProductsCatalog}
            supabase={supabase}
          />
                    )}

                    {settingsSubTab === 'invoice' && (
                      /* ── INVOICE SETTINGS ── */
                      <InvoiceSettings
            handleLetterheadUpload={handleLetterheadUpload}
            handleLogoUpload={handleLogoUpload}
            handleSaveInvoiceSettings={handleSaveInvoiceSettings}
            invoiceSettings={invoiceSettings}
            isMobile={isMobile}
            isSavingSettings={isSavingSettings}
            isSendingTestEmail={isSendingTestEmail}
            isUploadingLetterhead={isUploadingLetterhead}
            isUploadingLogo={isUploadingLogo}
            letterheadUrl={letterheadUrl}
            setInvoiceSettings={setInvoiceSettings}
            setIsSendingTestEmail={setIsSendingTestEmail}
            setSmtpTestEmail={setSmtpTestEmail}
            setSmtpTestResult={setSmtpTestResult}
            settingsSaved={settingsSaved}
            smtpTestEmail={smtpTestEmail}
            smtpTestResult={smtpTestResult}
            supabase={supabase}
          />
                    )}

                  </div>
  );
}
