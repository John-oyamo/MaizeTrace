import { useState, useEffect } from 'react'
import {
  connectBlockchain,
  connectFarmerWallet,
  connectMetaMask,
  getAllBatches,
  getBatchHistory,
  recordSupplyChainEvent
} from './blockchain'
import './App.css'

function App() {
  const [formData, setFormData] = useState({
    farmer: '',
    product: 'White Maize',
    origin: '',
    harvestDate: '',
    quantity: '',
  })
  const testBlockchain = async () => {
    try {
      const contract = await connectBlockchain()

      const owner = await contract.owner()

      alert(`Blockchain connected successfully!\nContract Owner: ${owner}`)
    } catch (error) {
      console.error(error)
      alert('Blockchain connection failed. Check the terminal.')
    }
  }
  const [activePage, setActivePage] = useState('Dashboard')
  // MetaMask wallet information
  const [walletAddress, setWalletAddress] = useState('')
  const [walletRole, setWalletRole] = useState('Not Connected')
  const [walletLoading, setWalletLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')

  const [batches, setBatches] = useState(() => {
    const savedBatches = localStorage.getItem('maizeTraceBatches')

    if (savedBatches) {
      return JSON.parse(savedBatches)
    }

    return [
      {
        id: 'MZ-001',
        product: 'White Maize',
        farmer: 'John Kamau',
        origin: 'Kitale, Kenya',
        quantity: '500 kg',
        status: 'In Transit',
      },
      {
        id: 'MZ-002',
        product: 'Yellow Maize',
        farmer: 'Mary Wanjiku',
        origin: 'Nakuru, Kenya',
        quantity: '350 kg',
        status: 'At Warehouse',
      },
      {
        id: 'MZ-003',
        product: 'White Maize',
        farmer: 'Peter Otieno',
        origin: 'Eldoret, Kenya',
        quantity: '700 kg',
        status: 'Registered',
      },
    ]
  })
  useEffect(() => {
    localStorage.setItem('maizeTraceBatches', JSON.stringify(batches))
  }, [batches])
  useEffect(() => {
    const loadBlockchainBatches = async () => {
      try {
        const blockchainBatches = await getAllBatches()

        setBatches(blockchainBatches)

        console.log('Batches loaded from blockchain:', blockchainBatches)
      } catch (error) {
        console.error('Failed to load blockchain batches:', error)
      }
    }

    loadBlockchainBatches()
  }, [])
  // Supply-chain event form
  const [eventForm, setEventForm] = useState({
    batchId: '',
    action: 'Collected from Farmer',
    location: '',
    notes: '',
  })

  // Selected batch history
  const [batchHistory, setBatchHistory] = useState([])
  // Consumer traceability
  const [traceabilityBatchId, setTraceabilityBatchId] = useState('')
  const [traceabilityHistory, setTraceabilityHistory] = useState([])
  const [traceabilityLoading, setTraceabilityLoading] = useState(false)
  const [traceabilitySearched, setTraceabilitySearched] = useState(false)
  // History loading status
  const [historyLoading, setHistoryLoading] = useState(false)

  const handleRegister = async (e) => {
    e.preventDefault()

    try {
      // Connect using the authorized farmer wallet
      const contract = await connectFarmerWallet()

      // Get the next blockchain batch ID
      const batchId = await contract.nextBatchId()

      // Submit maize registration to the blockchain
      const transaction = await contract.registerBatch(
        formData.product,
        formData.origin,
        formData.harvestDate,
        BigInt(formData.quantity)
      )

      // Wait for blockchain confirmation
      await transaction.wait()

      // Update the frontend after successful confirmation
      const newBatch = {
        id: `MZ-${String(batchId).padStart(3, '0')}`,
        farmer: formData.farmer,
        product: formData.product,
        origin: formData.origin,
        harvestDate: formData.harvestDate,
        quantity: `${formData.quantity} kg`,
        status: 'Registered',
      }

      setBatches([...batches, newBatch])

      setFormData({
        farmer: '',
        product: 'White Maize',
        origin: '',
        harvestDate: '',
        quantity: '',
      })

      alert(
        `Maize registered successfully on blockchain!\nBatch ID: ${newBatch.id}`
      )

    } catch (error) {
      console.error('Blockchain registration failed:', error)

      alert(
        'Blockchain registration failed. Check the browser console for details.'
      )
    }
  }

  // Record a supply-chain event
  const handleRecordEvent = async (e) => {
    e.preventDefault()

    try {
      const batchNumber = Number(
        eventForm.batchId.split('-')[1]
      )

      const transaction = await recordSupplyChainEvent(
        batchNumber,
        eventForm.action,
        eventForm.location,
        eventForm.notes
      )

      await transaction.wait()

      alert('Supply-chain event recorded successfully on blockchain!')

      await loadBatchHistory(eventForm.batchId)

      setEventForm({
        batchId: eventForm.batchId,
        action: 'Collected from Farmer',
        location: '',
        notes: '',
      })

    } catch (error) {
      console.error('Event recording failed:', error)

      alert('Failed to record event. Check the browser console.')
    }
  }

  // Load the history of a selected batch
  const loadBatchHistory = async (batchId) => {
    if (!batchId) {
      setBatchHistory([])
      return
    }

    try {
      setHistoryLoading(true)

      const batchNumber = Number(batchId.split('-')[1])
      const history = await getBatchHistory(batchNumber)

      setBatchHistory(history)

    } catch (error) {
      console.error('Failed to load batch history:', error)
      setBatchHistory([])

    } finally {
      setHistoryLoading(false)
    }
  }

  // Connect MetaMask and identify the participant's role
  const handleConnectWallet = async () => {
    try {
      setWalletLoading(true)

      const { contract, address } = await connectMetaMask()

      const roleNumber = await contract.userRoles(address)

      const roles = {
        0: 'Not Authorized',
        1: 'Farmer',
        2: 'Transporter',
        3: 'Warehouse',
        4: 'Processor',
        5: 'Retailer',
        6: 'Inspector'
      }

      setWalletAddress(address)
      setWalletRole(roles[Number(roleNumber)] || 'Unknown')

      alert(
        'Wallet connected successfully!\nRole: ' +
        (roles[Number(roleNumber)] || 'Unknown')
      )

    } catch (error) {
      console.error('Wallet connection failed:', error)
      alert(error.message || 'Could not connect wallet.')
    } finally {
      setWalletLoading(false)
    }
  }

  // Search for a maize batch on the blockchain
  const handleTraceabilitySearch = async (e) => {
    e.preventDefault()

    setTraceabilitySearched(true)
    setTraceabilityHistory([])

    if (!traceabilityBatchId.trim()) {
      alert('Please enter a batch ID.')
      return
    } activePage !== 'Supply Chain'

    try {
      setTraceabilityLoading(true)

      const batchNumber = Number(
        traceabilityBatchId.trim().split('-')[1]
      )

      if (!Number.isInteger(batchNumber) || batchNumber <= 0) {
        alert('Invalid batch ID. Example: MZ-001')
        return
      }

      const history = await getBatchHistory(batchNumber)

      setTraceabilityHistory(history)

    } catch (error) {
      console.error('Traceability search failed:', error)
      alert('Batch not found or blockchain connection failed.')
    } finally {
      setTraceabilityLoading(false)
    }
  }

  const totalBatches = batches.length

  const totalQuantity = batches.reduce((total, batch) => {
    return total + Number(batch.quantity.replace(' kg', ''))
  }, 0)

  const batchesInTransit = batches.filter(
    (batch) => batch.status === 'In Transit'
  ).length

  const registeredBatches = batches.filter(
    (batch) => batch.status === 'Registered'
  ).length
  const filteredBatches = batches.filter((batch) =>
    batch.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    batch.product.toLowerCase().includes(searchTerm.toLowerCase()) ||
    batch.farmer.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const menuItems = [
    'Dashboard',
    'Register Maize',
    'Supply Chain',
    'Batch Records',
    'Traceability',
  ]

  return (
    <div className="app-container">

      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">🌽</div>
          <div>
            <h2>MaizeTrace</h2>
            <span>SUPPLY CHAIN SYSTEM</span>
          </div>
        </div>

        <div className="menu-label">MAIN MENU</div>

        <nav>
          {menuItems.map((item, index) => (
            <button
              key={item}
              className={`nav-item ${activePage === item ? 'active' : ''}`}
              onClick={() => setActivePage(item)}
            >
              <span>
                {['▦', '＋', '⇄', '▤', '⌕'][index]}
              </span>
              {item}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="blockchain-status">
            <span className="status-dot"></span>
            <div>
              <strong>Blockchain Network</strong>
              <small>Local development mode</small>
            </div>
          </div>
          <p>MaizeTrace © 2026</p>
          <p>Empowering transparent agriculture.</p>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        <header className="topbar">
          <div>
            <p className="breadcrumb">MaizeTrace / {activePage}</p>
            <h1>{activePage}</h1>
          </div>


          <div className="user-profile">
            <button
              onClick={handleConnectWallet}
              className="submit-button"
              disabled={walletLoading}
            >
              {walletLoading
                ? 'Connecting...'
                : walletAddress
                  ? 'Wallet Connected'
                  : 'Connect MetaMask'}
            </button>

            <div>
              <strong>
                {walletAddress
                  ? walletAddress.slice(0, 6) + '...' + walletAddress.slice(-4)
                  : 'No Wallet Connected'}
              </strong>
              <small>{walletRole}</small>
            </div>
          </div>

        </header>

        {activePage === 'Dashboard' && (
          <>
            <div style={{ marginBottom: '20px' }}>
              <button
                onClick={testBlockchain}
                className="submit-button"
              >
                Test Blockchain Connection
              </button>
            </div>
            <section className="welcome-section">
              <div>
                <p className="welcome-tag">AGRICULTURAL TRANSPARENCY</p>
                <h2>From Farm to Market.</h2>
                <p>
                  Track maize production, monitor its journey
                  and build trust through blockchain technology.
                </p>
              </div>
              <div className="welcome-image">🌾</div>
            </section>

            <section className="stats-grid">
              <div className="stat-card">
                <span className="stat-icon">🌽</span>
                <p>Total Batches</p>
                <h2>{totalBatches}</h2>
                <small>Registered batches</small>
              </div>

              <div className="stat-card">
                <span className="stat-icon">⚖️</span>
                <p>Total Maize</p>
                <h2>{totalQuantity.toLocaleString()} kg</h2>
                <small>Recorded quantity</small>
              </div>

              <div className="stat-card">
                <span className="stat-icon">🚚</span>
                <p>In Transit</p>
                <h2>{batchesInTransit}</h2>
                <small>Active deliveries</small>
              </div>

              <div className="stat-card">
                <span className="stat-icon">📋</span>
                <p>Registered</p>
                <h2>{registeredBatches}</h2>
                <small>Awaiting next supply-chain event</small>
              </div>
            </section>

            <section className="content-section">
              <div className="section-heading">
                <div>
                  <h2>Recent Maize Batches</h2>
                  <p>Overview of registered maize batches</p>
                </div>
                <button
                  className="outline-button"
                  onClick={() => setActivePage('Batch Records')}
                >
                  View All →
                </button>
              </div>

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Batch ID</th>
                      <th>Product</th>
                      <th>Farmer</th>
                      <th>Origin</th>
                      <th>Quantity</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {batches.map((batch) => (
                      <tr key={batch.id}>
                        <td className="batch-id">{batch.id}</td>
                        <td>{batch.product}</td>
                        <td>{batch.farmer}</td>
                        <td>{batch.origin}</td>
                        <td>{batch.quantity}</td>
                        <td>
                          <span className={`status ${batch.status.toLowerCase().replaceAll(' ', '-')}`}>
                            {batch.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="bottom-grid">
              <div className="info-card">
                <h3>Supply Chain Overview</h3>
                <p>Follow maize through its journey.</p>

                <div className="supply-steps">
                  <div>🌱 <span>Farmer</span></div>
                  <span className="step-arrow">→</span>
                  <div>🚚 <span>Transporter</span></div>
                  <span className="step-arrow">→</span>
                  <div>🏬 <span>Warehouse</span></div>
                  <span className="step-arrow">→</span>
                  <div>🛒 <span>Retailer</span></div>
                </div>
              </div>

              <div className="info-card quick-actions">
                <h3>Quick Actions</h3>
                <button onClick={() => setActivePage('Register Maize')}>
                  ＋ Register New Batch
                </button>
                <button onClick={() => setActivePage('Traceability')}>
                  ⌕ Trace a Maize Batch
                </button>
                <button onClick={() => setActivePage('Supply Chain')}>
                  ⇄ Record Supply Chain Event
                </button>
              </div>
            </section>
          </>
        )}

        {activePage === 'Batch Records' && (
          <section className="content-section page-card">
            <div className="section-heading">
              <div>
                <h2>Maize Batch Records</h2>
                <p>Search and review recorded batches.</p>
              </div>
            </div>

            <input
              className="search-input"
              placeholder="Search by batch ID, product or farmer..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Batch ID</th>
                    <th>Product</th>
                    <th>Farmer</th>
                    <th>Origin</th>
                    <th>Quantity</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBatches.map((batch) => (
                    <tr key={batch.id}>
                      <td className="batch-id">{batch.id}</td>
                      <td>{batch.product}</td>
                      <td>{batch.farmer}</td>
                      <td>{batch.origin}</td>
                      <td>{batch.quantity}</td>
                      <td>{batch.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredBatches.length === 0 && (
                <p className="empty-message">No matching batches found.</p>
              )}
            </div>
          </section>
        )}


        {activePage === 'Register Maize' && (
          <section className="page-card registration-card">
            <div className="form-heading">
              <div className="placeholder-icon">🌽</div>
              <h2>Register New Maize Batch</h2>
              <p>Enter the details of maize harvested by the farmer.</p>
            </div>

            <form onSubmit={handleRegister} className="registration-form">

              <div className="form-group">
                <label>Farmer's Full Name</label>
                <input
                  type="text"
                  placeholder="Enter farmer's name"
                  value={formData.farmer}
                  onChange={(e) =>
                    setFormData({ ...formData, farmer: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Maize Product</label>
                <select
                  value={formData.product}
                  onChange={(e) =>
                    setFormData({ ...formData, product: e.target.value })
                  }
                >
                  <option>White Maize</option>
                  <option>Yellow Maize</option>
                </select>
              </div>

              <div className="form-group">
                <label>Farm Location / Origin</label>
                <input
                  type="text"
                  placeholder="e.g. Kitale, Kenya"
                  value={formData.origin}
                  onChange={(e) =>
                    setFormData({ ...formData, origin: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Harvest Date</label>
                <input
                  type="date"
                  value={formData.harvestDate}
                  onChange={(e) =>
                    setFormData({ ...formData, harvestDate: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Quantity (Kilograms)</label>
                <input
                  type="number"
                  min="1"
                  placeholder="e.g. 500"
                  value={formData.quantity}
                  onChange={(e) =>
                    setFormData({ ...formData, quantity: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-actions">
                <button type="submit" className="submit-button">
                  Register Maize Batch
                </button>
              </div>

            </form>
          </section>
        )}

        {activePage === 'Supply Chain' && (
          <section className="page-card">
            <div className="form-heading">
              <div className="placeholder-icon">🚚</div>
              <h2>Supply Chain Tracking</h2>
              <p>Record and verify every stage of maize transportation.</p>
            </div>

            <form onSubmit={handleRecordEvent} className="registration-form">

              <div className="form-group">
                <label>Select Maize Batch</label>
                <select
                  value={eventForm.batchId}
                  onChange={(e) => {
                    setEventForm({
                      ...eventForm,
                      batchId: e.target.value
                    })
                    loadBatchHistory(e.target.value)
                  }}
                  required
                >
                  <option value="">Choose a batch</option>

                  {batches.map((batch) => (
                    <option key={batch.id} value={batch.id}>
                      {batch.id} - {batch.product}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Supply Chain Event</label>
                <select
                  value={eventForm.action}
                  onChange={(e) =>
                    setEventForm({
                      ...eventForm,
                      action: e.target.value
                    })
                  }
                >
                  <option>Collected from Farmer</option>
                  <option>In Transit</option>
                  <option>Arrived at Warehouse</option>
                  <option>Stored at Warehouse</option>
                  <option>Processing Started</option>
                  <option>Processing Completed</option>
                  <option>Received by Retailer</option>
                  <option>Quality Inspection</option>
                </select>
              </div>

              <div className="form-group">
                <label>Current Location</label>
                <input
                  type="text"
                  placeholder="e.g. Kitale Warehouse"
                  value={eventForm.location}
                  onChange={(e) =>
                    setEventForm({
                      ...eventForm,
                      location: e.target.value
                    })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Additional Notes</label>
                <textarea
                  placeholder="Enter details about this event..."
                  value={eventForm.notes}
                  onChange={(e) =>
                    setEventForm({
                      ...eventForm,
                      notes: e.target.value
                    })
                  }
                  rows="4"
                />
              </div>

              <button type="submit" className="submit-button">
                Record Event on Blockchain
              </button>
            </form>

            <div className="content-section">
              <h2>Supply Chain History</h2>
              <p>Blockchain records for the selected maize batch.</p>

              {!eventForm.batchId && (
                <p>Select a batch to view its history.</p>
              )}

              {historyLoading && <p>Loading blockchain history...</p>}

              {!historyLoading && eventForm.batchId && batchHistory.length === 0 && (
                <p>No supply-chain events recorded yet.</p>
              )}

              {batchHistory.map((event, index) => (
                <div className="info-card" key={index}>
                  <h3>{event.action}</h3>
                  <p><strong>Location:</strong> {event.location}</p>
                  <p><strong>Notes:</strong> {event.notes || 'No notes'}</p>
                  <p><strong>Recorded by:</strong> {event.actor}</p>
                  <small>{event.timestamp}</small>
                </div>
              ))}
            </div>
          </section>
        )}

        {activePage !== 'Dashboard' &&
          activePage !== 'Batch Records' &&
          activePage !== 'Supply Chain' && (<section className="page-card">

            {activePage === 'Traceability' && (
              <section className="page-card">
                <div className="form-heading">
                  <div className="placeholder-icon">🔍</div>
                  <h2>MaizeTrace Consumer Portal</h2>
                  <p>
                    Verify the origin and journey of maize using its
                    blockchain batch ID.
                  </p>
                </div>

                <form
                  onSubmit={handleTraceabilitySearch}
                  className="registration-form"
                >
                  <div className="form-group">
                    <label>Enter Maize Batch ID</label>
                    <input
                      type="text"
                      placeholder="e.g. MZ-001"
                      value={traceabilityBatchId}
                      onChange={(e) =>
                        setTraceabilityBatchId(e.target.value)
                      }
                      required
                    />
                  </div>

                  <button type="submit" className="submit-button">
                    Verify Maize Batch
                  </button>
                </form>

                {traceabilityLoading && (
                  <p>Searching blockchain records...</p>
                )}

                {traceabilitySearched &&
                  !traceabilityLoading &&
                  traceabilityHistory.length === 0 && (
                    <p>No supply-chain history found for this batch.</p>
                  )}

                {traceabilityHistory.length > 0 && (
                  <div className="content-section">
                    <h2>Verified Supply Chain Journey</h2>

                    <p>
                      Batch ID: {traceabilityBatchId.toUpperCase()}
                    </p>

                    {batches
                      .filter(
                        (batch) =>
                          batch.id.toUpperCase() ===
                          traceabilityBatchId.trim().toUpperCase()
                      )
                      .map((batch) => (
                        <div className="info-card" key={batch.id}>
                          <h3>{batch.product}</h3>
                          <p><strong>Farmer:</strong> {batch.farmer}</p>
                          <p><strong>Origin:</strong> {batch.origin}</p>
                          <p><strong>Harvest Date:</strong> {batch.harvestDate}</p>
                          <p><strong>Quantity:</strong> {batch.quantity}</p>
                        </div>
                      ))}

                    {traceabilityHistory.map((event, index) => (
                      <div className="info-card" key={index}>
                        <h3>
                          {index + 1}. {event.action}
                        </h3>
                        <p><strong>Location:</strong> {event.location}</p>
                        <p><strong>Notes:</strong> {event.notes || 'No notes'}</p>
                        <p><strong>Participant:</strong> {event.actor}</p>
                        <small>{event.timestamp}</small>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {activePage !== 'Dashboard' &&
              activePage !== 'Batch Records' &&
              activePage !== 'Supply Chain' &&
              activePage !== 'Traceability' && (
                <section className="page-card">
                  <div className="placeholder-icon">🌽</div>
                  <h2>{activePage}</h2>
                  <p>
                    This module will be developed and connected
                    to the MaizeTrace smart contract in the next stages.
                  </p>
                  <span className="development-label">
                    UNDER DEVELOPMENT
                  </span>
                </section>
              )}

          </section>
          )}

        <footer>
          MaizeTrace | Blockchain-Based Maize Traceability
          <span>SDG 2 – Zero Hunger</span>
        </footer>

      </main>
    </div>
  )
}

export default App
