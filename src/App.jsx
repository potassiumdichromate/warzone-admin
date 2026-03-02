import { useState } from 'react'
import './App.css'

const API_BASE = 'https://api.warzonewarriors.xyz/warzone/'

const GUNS = [
  { name: 'Shotgun',      id: 4 },
  { name: 'Bullpup',      id: 6 },
  { name: 'ScarH',        id: 2 },
  { name: 'Sniper Rifle', id: 7 },
  { name: 'Tesla Mini',   id: 8 },
  { name: 'AWP',          id: 3 },
]

function makeGunEntry(id) {
  return { id, level: 1, ammo: 100000, isNew: false }
}

export default function App() {
  const [wallet, setWallet]         = useState('')
  const [selectedGun, setSelectedGun] = useState(GUNS[0])
  const [status, setStatus]         = useState(null)  // { type: 'success'|'error', msg }
  const [loading, setLoading]       = useState(false)

  function showStatus(type, msg) {
    setStatus({ type, msg })
    setTimeout(() => setStatus(null), 5000)
  }

  async function fetchPlayer() {
    if (!wallet.trim()) throw new Error('Wallet address is required')
    const res = await fetch(`${API_BASE}?walletAddress=${encodeURIComponent(wallet.trim())}`)
    if (!res.ok) throw new Error(`Failed to fetch player (${res.status})`)
    return res.json()
  }

  async function savePlayer(data) {
    const res = await fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!res.ok) throw new Error(`Failed to save player (${res.status})`)
    return res.json()
  }

  // Fix Shooting: reset every owned gun's level back to 1
  async function handleFixShooting() {
    if (!wallet.trim()) return showStatus('error', 'Enter a wallet address first.')
    setLoading(true)
    try {
      const player = await fetchPlayer()
      const guns = player.PlayerGuns ?? {}
      const fixed = {}
      for (const key of Object.keys(guns)) {
        fixed[key] = { ...guns[key], level: 1 }
      }
      await savePlayer({ walletAddress: wallet.trim(), PlayerGuns: fixed })
      showStatus('success', `Shooting fixed! Reset ${Object.keys(fixed).length} gun(s) to level 1.`)
    } catch (e) {
      showStatus('error', e.message)
    } finally {
      setLoading(false)
    }
  }

  // Give Gun: add/update the selected gun in PlayerGuns
  async function handleGiveGun() {
    if (!wallet.trim()) return showStatus('error', 'Enter a wallet address first.')
    setLoading(true)
    try {
      const player = await fetchPlayer()
      const guns = player.PlayerGuns ?? {}
      const key = String(selectedGun.id)
      const updated = { ...guns, [key]: makeGunEntry(selectedGun.id) }
      await savePlayer({ walletAddress: wallet.trim(), PlayerGuns: updated })
      showStatus('success', `${selectedGun.name} (ID ${selectedGun.id}) given successfully.`)
    } catch (e) {
      showStatus('error', e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page">
      <div className="card">
        <h1 className="title">Warzone Admin Panel</h1>

        {/* Wallet Address */}
        <div className="field">
          <label className="label">Wallet Address</label>
          <input
            className="input"
            type="text"
            placeholder="0x..."
            value={wallet}
            onChange={e => setWallet(e.target.value)}
            spellCheck={false}
          />
        </div>

        {/* Gun Selector */}
        <div className="field">
          <label className="label">Select Gun</label>
          <div className="gun-list">
            {GUNS.map(gun => (
              <div
                key={gun.id}
                className={`gun-item ${selectedGun.id === gun.id ? 'selected' : ''}`}
                onClick={() => setSelectedGun(gun)}
              >
                <span className="gun-name">{gun.name}</span>
                <span className="gun-id">ID: {gun.id}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Divider */}
        <div className="divider" />

        {/* Actions */}
        <div className="actions">
          <button
            className="btn btn-warn"
            onClick={handleFixShooting}
            disabled={loading}
          >
            Fix Shooting
          </button>

          <button
            className="btn btn-primary"
            onClick={handleGiveGun}
            disabled={loading}
          >
            Give {selectedGun.name}
          </button>
        </div>

        {/* Status */}
        {status && (
          <div className={`status ${status.type}`}>
            {status.msg}
          </div>
        )}

        {loading && <div className="loader">Working...</div>}
      </div>
    </div>
  )
}
