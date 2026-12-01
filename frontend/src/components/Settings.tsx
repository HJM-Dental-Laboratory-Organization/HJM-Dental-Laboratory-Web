import React, { useState } from 'react'
import { Box } from '@mui/material'
import { useDesign } from '../theme/design'
import { useTheme } from '../context/ThemeContext'
import DashboardHeader from '../shared/components/DashboardHeader'
import { Card, Field, Button, useToast } from '../shared/ui'
import {
  Building2,
  Globe,
  Sliders,
  Palette,
  Save,
  RotateCcw,
  Sun,
  Moon,
  Sparkles,
} from 'lucide-react'

export interface LaboratorySettings {
  companyName: string
  taxId: string
  email: string
  phone: string
  address: string
  currency: string
  timezone: string
  dateFormat: string
  standardLeadTimeDays: number
  rushSurchargePercent: number
  dailyIntakeCutoff: string
}

const DEFAULT_SETTINGS: LaboratorySettings = {
  companyName: 'HJM Dental Laboratory',
  taxId: 'TIN-982-411-002',
  email: 'admin@hjmdental.com',
  phone: '(02) 8555-0100',
  address: '123 Laboratory Complex, Taft Avenue, Metro Manila',
  currency: 'PHP',
  timezone: 'Asia/Manila',
  dateFormat: 'DD/MM/YYYY',
  standardLeadTimeDays: 5,
  rushSurchargePercent: 20,
  dailyIntakeCutoff: '15:00',
}

const SETTINGS_STORAGE_KEY = 'hjm_laboratory_settings'

const Settings: React.FC = () => {
  const { c } = useDesign()
  const { darkMode, setDarkMode, uiScale, setUiScale } = useTheme()
  const { show, toast } = useToast()

  const [settings, setSettings] = useState<LaboratorySettings>(() => {
    try {
      const stored = localStorage.getItem(SETTINGS_STORAGE_KEY)
      if (stored) {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(stored) }
      }
    } catch {
      // Fallback to defaults
    }
    return DEFAULT_SETTINGS
  })

  const [isDirty, setIsDirty] = useState(false)

  const handleInputChange = <K extends keyof LaboratorySettings>(
    field: K,
    value: LaboratorySettings[K],
  ) => {
    setSettings((prev) => ({ ...prev, [field]: value }))
    setIsDirty(true)
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings))
      setIsDirty(false)
      show('Laboratory settings saved successfully.', 'success')
    } catch {
      show('Failed to save settings. Please try again.', 'error')
    }
  }

  const handleResetDefaults = () => {
    if (window.confirm('Reset all laboratory settings back to factory defaults?')) {
      setSettings(DEFAULT_SETTINGS)
      localStorage.removeItem(SETTINGS_STORAGE_KEY)
      setIsDirty(false)
      show('Settings have been reset to factory defaults.', 'info')
    }
  }

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, display: 'flex', flexDirection: 'column', gap: 3 }}>
      {toast}

      {/* Page Header (action={null} removes + New Job Order) */}
      <DashboardHeader
        title="Settings"
        subtitle="Manage laboratory profile, operational turnaround rules, and security"
        action={null}
      />

      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* 1. Laboratory Profile & Business Identity */}
        <Card
          title="Laboratory Profile"
          subtitle="Official laboratory identity printed on prescription job orders, invoices, and delivery slips"
          icon={<Building2 size={20} />}
        >
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
              gap: 2.5,
            }}
          >
            <Field label="Laboratory / Company Name" required htmlFor="settings-company-name">
              <input
                id="settings-company-name"
                className="hjm-input"
                type="text"
                required
                value={settings.companyName}
                onChange={(e) => handleInputChange('companyName', e.target.value)}
                placeholder="e.g. HJM Dental Laboratory"
              />
            </Field>

            <Field label="Tax Registration / License ID" htmlFor="settings-tax-id" hint="TIN, SEC, or FDA Registration">
              <input
                id="settings-tax-id"
                className="hjm-input"
                type="text"
                value={settings.taxId}
                onChange={(e) => handleInputChange('taxId', e.target.value)}
                placeholder="e.g. TIN-123-456-789"
              />
            </Field>

            <Field label="Official Support Email" required htmlFor="settings-email">
              <input
                id="settings-email"
                className="hjm-input"
                type="email"
                required
                value={settings.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                placeholder="contact@hjmdental.com"
              />
            </Field>

            <Field label="Official Contact Phone" htmlFor="settings-phone">
              <input
                id="settings-phone"
                className="hjm-input"
                type="tel"
                value={settings.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                placeholder="(02) 8555-0100 / 0917-000-0000"
              />
            </Field>

            <Box sx={{ gridColumn: '1 / -1' }}>
              <Field label="Laboratory Facility Address" htmlFor="settings-address" hint="Full physical lab address for delivery dispatches">
                <textarea
                  id="settings-address"
                  className="hjm-input"
                  rows={3}
                  value={settings.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  placeholder="Enter complete facility street address, city, and zip code"
                  style={{ resize: 'vertical' }}
                />
              </Field>
            </Box>
          </Box>
        </Card>

        {/* 2. Regional & Localization Standards */}
        <Card
          title="Regional & System Formatting"
          subtitle="Define default monetary currency symbols, timezone calculations, and calendar date displays"
          icon={<Globe size={20} />}
        >
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' },
              gap: 2.5,
            }}
          >
            <Field label="Operating Currency" htmlFor="settings-currency">
              <select
                id="settings-currency"
                className="hjm-input"
                value={settings.currency}
                onChange={(e) => handleInputChange('currency', e.target.value)}
              >
                <option value="PHP">PHP - Philippine Peso (₱)</option>
                <option value="USD">USD - US Dollar ($)</option>
                <option value="EUR">EUR - Euro (€)</option>
                <option value="GBP">GBP - British Pound (£)</option>
                <option value="JPY">JPY - Japanese Yen (¥)</option>
                <option value="AUD">AUD - Australian Dollar (A$)</option>
              </select>
            </Field>

            <Field label="Timezone" htmlFor="settings-timezone">
              <select
                id="settings-timezone"
                className="hjm-input"
                value={settings.timezone}
                onChange={(e) => handleInputChange('timezone', e.target.value)}
              >
                <option value="Asia/Manila">Asia/Manila (GMT+8)</option>
                <option value="Asia/Singapore">Asia/Singapore (GMT+8)</option>
                <option value="Asia/Tokyo">Asia/Tokyo (GMT+9)</option>
                <option value="America/New_York">America/New York (GMT-5)</option>
                <option value="America/Los_Angeles">America/Los Angeles (GMT-8)</option>
                <option value="Europe/London">Europe/London (GMT+0)</option>
              </select>
            </Field>

            <Field label="Date Format Display" htmlFor="settings-date-format">
              <select
                id="settings-date-format"
                className="hjm-input"
                value={settings.dateFormat}
                onChange={(e) => handleInputChange('dateFormat', e.target.value)}
              >
                <option value="DD/MM/YYYY">DD/MM/YYYY (e.g. 04/11/2026)</option>
                <option value="MM/DD/YYYY">MM/DD/YYYY (e.g. 11/04/2026)</option>
                <option value="YYYY-MM-DD">YYYY-MM-DD (ISO standard)</option>
              </select>
            </Field>
          </Box>
        </Card>

        {/* 3. Production & Manufacturing Turnaround Rules */}
        <Card
          title="Turnaround & Production Rules"
          subtitle="Default lead times and scheduling parameters applied when dental clinics book prescriptions"
          icon={<Sliders size={20} />}
        >
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' },
              gap: 2.5,
            }}
          >
            <Field
              label="Standard Lead Time (Days)"
              htmlFor="settings-lead-time"
              hint="Normal manufacturing turnaround window"
            >
              <input
                id="settings-lead-time"
                className="hjm-input"
                type="number"
                min={1}
                max={30}
                value={settings.standardLeadTimeDays}
                onChange={(e) => handleInputChange('standardLeadTimeDays', parseInt(e.target.value) || 5)}
              />
            </Field>

            <Field
              label="Rush Case Surcharge (%)"
              htmlFor="settings-rush-surcharge"
              hint="Expedited order price premium"
            >
              <input
                id="settings-rush-surcharge"
                className="hjm-input"
                type="number"
                min={0}
                max={100}
                value={settings.rushSurchargePercent}
                onChange={(e) => handleInputChange('rushSurchargePercent', parseInt(e.target.value) || 0)}
              />
            </Field>

            <Field
              label="Daily Order Intake Cutoff"
              htmlFor="settings-cutoff"
              hint="Cases after cutoff start next business day"
            >
              <input
                id="settings-cutoff"
                className="hjm-input"
                type="time"
                value={settings.dailyIntakeCutoff}
                onChange={(e) => handleInputChange('dailyIntakeCutoff', e.target.value)}
              />
            </Field>
          </Box>
        </Card>

        {/* 4. Display & Interface Appearance */}
        <Card
          title="Display & Appearance"
          subtitle="Customize interface theme and typography scaling for optimal laboratory viewing"
          icon={<Palette size={20} />}
        >
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
              gap: 2.5,
            }}
          >
            {/* Dark Mode Switcher */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px 20px',
                borderRadius: '12px',
                bgcolor: c.surfaceAlt,
                border: `1px solid ${c.border}`,
              }}
            >
              <Box>
                <Box sx={{ fontSize: '0.92rem', fontWeight: 600, color: c.text, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {darkMode ? <Moon size={16} style={{ color: c.primary }} /> : <Sun size={16} style={{ color: c.warning }} />}
                  Color Theme
                </Box>
                <Box sx={{ fontSize: '0.8rem', color: c.textMute, mt: '3px' }}>
                  Currently using {darkMode ? 'Dark theme' : 'Light theme'}
                </Box>
              </Box>

              <Button
                type="button"
                variant={darkMode ? 'primary' : 'secondary'}
                size="md"
                onClick={() => setDarkMode(!darkMode)}
              >
                {darkMode ? 'Dark Mode' : 'Light Mode'}
              </Button>
            </Box>

            {/* Accessibility Interface Scaling */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px 20px',
                borderRadius: '12px',
                bgcolor: c.surfaceAlt,
                border: `1px solid ${c.border}`,
              }}
            >
              <Box>
                <Box sx={{ fontSize: '0.92rem', fontWeight: 600, color: c.text, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Sparkles size={16} style={{ color: c.primary }} />
                  Interface Text Scaling
                </Box>
                <Box sx={{ fontSize: '0.8rem', color: c.textMute, mt: '3px' }}>
                  Current scale: {uiScale}%
                </Box>
              </Box>

              <Box sx={{ display: 'flex', gap: '4px' }}>
                <Button
                  type="button"
                  variant={uiScale === 90 ? 'primary' : 'secondary'}
                  size="md"
                  onClick={() => setUiScale(90)}
                >
                  A
                </Button>
                <Button
                  type="button"
                  variant={uiScale === 100 ? 'primary' : 'secondary'}
                  size="md"
                  onClick={() => setUiScale(100)}
                >
                  A+
                </Button>
                <Button
                  type="button"
                  variant={uiScale === 110 ? 'primary' : 'secondary'}
                  size="md"
                  onClick={() => setUiScale(110)}
                >
                  A++
                </Button>
              </Box>
            </Box>
          </Box>
        </Card>

        {/* Action Controls Bar */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 2,
            pt: 1,
            pb: 4,
          }}
        >
          <Button
            type="button"
            variant="secondary"
            size="md"
            onClick={handleResetDefaults}
          >
            <RotateCcw size={16} />
            <span>Reset to Defaults</span>
          </Button>

          <Button
            type="submit"
            variant="primary"
            size="lg"
          >
            <Save size={16} />
            <span>{isDirty ? 'Save Changes *' : 'Save Changes'}</span>
          </Button>
        </Box>
      </form>
    </Box>
  )
}

export default Settings
