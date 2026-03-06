import { useState } from 'react'
import './index.css'

function App() {
  const [accounts, setAccounts] = useState({})
  const [currentAccount, setCurrentAccount] = useState(null)
  const [currentView, setCurrentView] = useState('side')
  const [status, setStatus] = useState('No data loaded')

  const loadFromFileSystem = async () => {
    try {
      if ('showDirectoryPicker' in window) {
        const dirHandle = await window.showDirectoryPicker({ startIn: 'documents' })
        const newAccounts = { ...accounts }
        await processDirectory(dirHandle, '', newAccounts)
        setAccounts(newAccounts)
        setStatus(`${Object.keys(newAccounts).length} accounts loaded`)
      } else {
        const input = document.createElement('input')
        input.type = 'file'
        input.webkitdirectory = true
        input.multiple = true
        input.addEventListener('change', async (e) => {
          const files = e.target.files
          const newAccounts = { ...accounts }
          const promises = Array.from(files).map(async file => {
            if (!file.name.endsWith('.json')) return
            const text = await file.text()
            try {
              const data = JSON.parse(text)
              categorizeFile(file.webkitRelativePath || file.name, data, newAccounts)
            } catch (err) {
              console.warn(`Skipping invalid JSON: ${file.name}`)
            }
          })
          await Promise.all(promises)
          setAccounts(newAccounts)
          setStatus(`${Object.keys(newAccounts).length} accounts loaded`)
        })
        input.click()
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        console.error('Error loading files:', err)
      }
    }
  }

  const processDirectory = async (dirHandle, basePath = '', newAccounts) => {
    for await (const [name, handle] of dirHandle.entries()) {
      const currentPath = basePath ? `${basePath}/${name}` : name
      if (handle.kind === 'directory') {
        await processDirectory(handle, currentPath, newAccounts)
      } else if (name.endsWith('.json')) {
        const file = await handle.getFile()
        const text = await file.text()
        try {
          const data = JSON.parse(text)
          categorizeFile(currentPath, data, newAccounts)
        } catch (e) {
          console.warn(`Skipping invalid JSON: ${currentPath}`)
        }
      }
    }
  }

  const categorizeFile = (path, data, newAccounts) => {
    // Match the last 3 segments: <accountId>/<v1|v2>/<filename.json>
    const match = path.match(/([^/\\]+)[/\\](v[12])[/\\]([^/\\]+\.json)$/)
    if (!match) return

    const [, accountId, version, filename] = match
    if (!newAccounts[accountId]) {
      newAccounts[accountId] = { id: accountId, v1: {}, v2: {} }
    }

    if (filename === 'account_memo.json') {
      newAccounts[accountId][version].memo = data
    } else if (filename === 'agent_spec.json') {
      newAccounts[accountId][version].spec = data
    } else if (filename === 'changelog.json') {
      newAccounts[accountId].changelog = data
    }
  }

  const renderSideBySide = (v1, v2) => {
    const v1Str = JSON.stringify(v1, null, 2)
    const v2Str = JSON.stringify(v2, null, 2)
    const v1Lines = v1Str ? v1Str.split('\n') : []
    const v2Lines = v2Str ? v2Str.split('\n') : []

    return (
      <div className="diff-side-by-side">
        <div className="diff-panel">
          <h4>v1 — Demo Call</h4>
          {v1Lines.map((line, i) => {
            const v2Line = v2Lines[i] || ''
            const cls = line !== v2Line ? 'removed' : ''
            return <div key={i} className={`diff-line ${cls}`}>{line}</div>
          })}
        </div>
        <div className="diff-panel">
          <h4>v2 — After Onboarding</h4>
          {v2Lines.map((line, i) => {
            const v1Line = v1Lines[i] || ''
            const cls = line !== v1Line ? 'added' : ''
            return <div key={i} className={`diff-line ${cls}`}>{line}</div>
          })}
        </div>
      </div>
    )
  }

  const renderUnified = (v1, v2) => {
    const v1Str = JSON.stringify(v1, null, 2)
    const v2Str = JSON.stringify(v2, null, 2)
    const v1Lines = v1Str ? v1Str.split('\n') : []
    const v2Lines = v2Str ? v2Str.split('\n') : []
    const maxLen = Math.max(v1Lines.length, v2Lines.length)
    const lines = []

    for (let i = 0; i < maxLen; i++) {
      const v1Line = v1Lines[i] || ''
      const v2Line = v2Lines[i] || ''
      if (v1Line === v2Line) {
        lines.push(<div key={`u-${i}`} className="diff-line"> {v1Line}</div>)
      } else {
        if (v1Line) lines.push(<div key={`r-${i}`} className="diff-line removed">- {v1Line}</div>)
        if (v2Line) lines.push(<div key={`a-${i}`} className="diff-line added">+ {v2Line}</div>)
      }
    }

    return (
      <div className="diff-panel">
        <h4>Unified Diff</h4>
        {lines}
      </div>
    )
  }

  const renderChangelog = (changelog) => {
    if (!changelog || !changelog.changes || changelog.changes.length === 0) {
      return <div className="empty-state" style={{ padding: '40px' }}><p>No changelog available</p></div>
    }

    return (
      <div>
        {changelog.changes.map((change, i) => (
          <div key={i} className="changelog-entry">
            <span className="changelog-field">{change.field}</span>
            <span className={`changelog-action ${change.action}`}>{change.action}</span>
            <div className="changelog-values">
              {change.old_value !== null && <div className="old">Old: {JSON.stringify(change.old_value)}</div>}
              <div className="new">New: {JSON.stringify(change.new_value)}</div>
            </div>
          </div>
        ))}
        {changelog.llm_summary && changelog.llm_summary.length > 0 && (
          <div className="changelog-entry">
            <strong>AI Summary:</strong>
            <ul>
              {changelog.llm_summary.map((s, i) => (
                <li key={i} style={{ color: 'var(--text-muted)', fontSize: '13px', marginTop: '4px' }}>{s}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    )
  }

  const accountsList = Object.values(accounts)
  const v1Count = accountsList.filter(a => a.v1.memo).length
  const v2Count = accountsList.filter(a => a.v2.memo).length
  const totalChanges = accountsList.reduce((sum, a) => sum + (a.changelog ? a.changelog.total_changes : 0), 0)

  const account = currentAccount ? accounts[currentAccount] : null

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <div className="logo">
            <div className="logo-icon">C</div>
            <div>
              <h1>Clara Answers</h1>
              <p className="subtitle">Automation Pipeline Dashboard</p>
            </div>
          </div>
          <div className="header-actions">
            <button onClick={loadFromFileSystem} className="btn btn-primary">Load Outputs</button>
            <div className={`status-badge ${accountsList.length > 0 ? 'loaded' : ''}`}>
              {status}
            </div>
          </div>
        </div>
      </header>

      <main className="main">
        <section className="stats-grid">
          <div className="stat-card"><div className="stat-value">{accountsList.length}</div><div className="stat-label">Total Accounts</div></div>
          <div className="stat-card"><div className="stat-value">{v1Count}</div><div className="stat-label">v1 Generated</div></div>
          <div className="stat-card"><div className="stat-value">{v2Count}</div><div className="stat-label">v2 Updated</div></div>
          <div className="stat-card"><div className="stat-value">{totalChanges}</div><div className="stat-label">Total Changes</div></div>
        </section>

        <section className="accounts-section">
          <h2>Accounts</h2>
          <div className="accounts-list">
            {accountsList.length === 0 ? (
              <div className="empty-state">
                <p>📂 Load your output files to see account details</p>
                <p className="hint">Click "Load Outputs" and select files from <code>outputs/accounts/</code></p>
              </div>
            ) : (
              accountsList.map(acc => {
                const name = (acc.v2.memo || acc.v1.memo || {}).company_name || acc.id
                const hasV1 = !!acc.v1.memo
                const hasV2 = !!acc.v2.memo
                const changes = acc.changelog ? acc.changelog.total_changes : 0
                return (
                  <div key={acc.id} className="account-card" onClick={() => { setCurrentAccount(acc.id); setTimeout(() => document.getElementById('diffSection').scrollIntoView({ behavior: 'smooth' }), 50) }}>
                    <div className="account-info">
                      <h3>{name}</h3>
                      <div className="meta">ID: {acc.id}</div>
                      {hasV2 && <div className="changes-count">📝 {changes} fields changed</div>}
                    </div>
                    <div className="version-badges">
                      {hasV1 && <span className="version-badge v1">v1</span>}
                      {hasV2 && <span className="version-badge v2">v2</span>}
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </section>

        {account && (
          <section className="diff-section" id="diffSection">
            <h2>Diff Viewer: <span>{(account.v2.memo || account.v1.memo || {}).company_name || account.id}</span></h2>
            <div className="diff-controls">
              <button className={`btn btn-sm ${currentView === 'side' ? 'active' : ''}`} onClick={() => setCurrentView('side')}>Side by Side</button>
              <button className={`btn btn-sm ${currentView === 'unified' ? 'active' : ''}`} onClick={() => setCurrentView('unified')}>Unified</button>
              <button className={`btn btn-sm ${currentView === 'changelog' ? 'active' : ''}`} onClick={() => setCurrentView('changelog')}>Changelog</button>
            </div>
            <div className="diff-container">
              {currentView === 'side' && renderSideBySide(account.v1.memo || {}, account.v2.memo || account.v1.memo || {})}
              {currentView === 'unified' && renderUnified(account.v1.memo || {}, account.v2.memo || account.v1.memo || {})}
              {currentView === 'changelog' && renderChangelog(account.changelog)}
            </div>
          </section>
        )}
      </main>
    </div>
  )
}

export default App
