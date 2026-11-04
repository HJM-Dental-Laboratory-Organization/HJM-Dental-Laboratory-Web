import React, { useState } from 'react'
import { Box } from '@mui/material'
import { Building, Stethoscope, Save, Phone, MapPin, Sliders, CheckCircle2 } from 'lucide-react'
import { Button, Card, Field } from '../../shared/ui'
import { useDesign } from '../../theme/design'

export const ClinicProfileView: React.FC = () => {
  const { c } = useDesign()
  const [clinicName, setClinicName] = useState('Smile Dental Care Clinic')
  const [doctorName, setDoctorName] = useState('Dr. John Doe, DMD')
  const [prcLicense, setPrcLicense] = useState('PRC #0084912')
  const [phone, setPhone] = useState('+63 917 123 4567')
  const [email, setEmail] = useState('smiledental@example.com')
  const [address, setAddress] = useState('Unit 402 Medical Plaza, Amorsolo St., Legaspi Village, Makati')
  const [contactMethod, setContactMethod] = useState('Viber')
  const [defaultShadeGuide, setDefaultShadeGuide] = useState('VITA Classical (A1-D4)')
  const [defaultOcclusion, setDefaultOcclusion] = useState('Normal (1.0mm contact clearance)')
  const [defaultMargin, setDefaultMargin] = useState('Chamfer (0.5mm)')
  const [courierNotes, setCourierNotes] = useState('Deliver to front desk reception. Request parking pass from building security.')
  const [saved, setSaved] = useState(false)

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <form onSubmit={handleSave}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {saved && (
          <Box
            sx={{
              p: '14px 18px',
              borderRadius: '12px',
              bgcolor: `${c.success}18`,
              border: `1px solid ${c.success}`,
              color: c.success,
              fontWeight: 600,
              fontSize: '0.9rem',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <CheckCircle2 size={18} /> Clinic profile and lab preferences updated successfully!
          </Box>
        )}

        {/* Practice Demographics */}
        <Card
          title="Dental Practice & Clinic Information"
          subtitle="Details used for case log tags, delivery slips, and monthly billing"
          icon={<Building size={20} />}
        >
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: '16px' }}>
            <Field label="Clinic Name" required>
              <input
                type="text"
                className="hjm-input"
                value={clinicName}
                onChange={(e) => setClinicName(e.target.value)}
                required
              />
            </Field>

            <Field label="Lead Dentist Name" required>
              <input
                type="text"
                className="hjm-input"
                value={doctorName}
                onChange={(e) => setDoctorName(e.target.value)}
                required
              />
            </Field>

            <Field label="PRC License #">
              <input
                type="text"
                className="hjm-input"
                value={prcLicense}
                onChange={(e) => setPrcLicense(e.target.value)}
              />
            </Field>

            <Field label="Primary Contact Phone" required>
              <input
                type="tel"
                className="hjm-input"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </Field>

            <Field label="Email Address" required>
              <input
                type="email"
                className="hjm-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </Field>

            <Field label="Preferred Notification Channel">
              <select
                className="hjm-input"
                value={contactMethod}
                onChange={(e) => setContactMethod(e.target.value)}
              >
                <option value="Viber">Viber</option>
                <option value="WhatsApp">WhatsApp</option>
                <option value="SMS">SMS</option>
                <option value="Phone Call">Direct Phone Call</option>
                <option value="Email">Email</option>
              </select>
            </Field>

            <Box sx={{ gridColumn: { md: 'span 2' } }}>
              <Field label="Delivery & Clinic Address" required>
                <input
                  type="text"
                  className="hjm-input"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                />
              </Field>
            </Box>
          </Box>
        </Card>

        {/* Clinical Defaults & Lab Preferences */}
        <Card
          title="Standard Clinical & Lab Preferences"
          subtitle="Preferred default specifications applied across all your incoming prescription cases"
          icon={<Sliders size={20} />}
        >
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 1fr' }, gap: '16px' }}>
            <Field label="Default Shade System">
              <select
                className="hjm-input"
                value={defaultShadeGuide}
                onChange={(e) => setDefaultShadeGuide(e.target.value)}
              >
                <option value="VITA Classical (A1-D4)">VITA Classical (A1-D4)</option>
                <option value="VITA 3D-Master">VITA 3D-Master</option>
                <option value="Ivoclar Chromascop">Ivoclar Chromascop</option>
              </select>
            </Field>

            <Field label="Occlusal Clearance Preference">
              <select
                className="hjm-input"
                value={defaultOcclusion}
                onChange={(e) => setDefaultOcclusion(e.target.value)}
              >
                <option value="Light contact (0.5mm foil)">Light contact (0.5mm foil)</option>
                <option value="Normal (1.0mm contact clearance)">Normal (1.0mm clearance)</option>
                <option value="Relieved / Out of occlusion">Relieved / Out of occlusion</option>
              </select>
            </Field>

            <Field label="Default Margin Design">
              <select
                className="hjm-input"
                value={defaultMargin}
                onChange={(e) => setDefaultMargin(e.target.value)}
              >
                <option value="Chamfer (0.5mm)">Chamfer (0.5mm)</option>
                <option value="Deep Chamfer (0.8mm)">Deep Chamfer (0.8mm)</option>
                <option value="Rounded Shoulder (1.0mm)">Rounded Shoulder (1.0mm)</option>
                <option value="Feather Edge">Feather Edge</option>
              </select>
            </Field>

            <Box sx={{ gridColumn: { md: 'span 3' } }}>
              <Field label="Courier Dispatch & Delivery Instructions">
                <textarea
                  className="hjm-input"
                  rows={2}
                  value={courierNotes}
                  onChange={(e) => setCourierNotes(e.target.value)}
                />
              </Field>
            </Box>
          </Box>
        </Card>

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', pt: '8px' }}>
          <Button type="submit" variant="primary" icon={<Save size={18} />}>
            Save Practice Profile
          </Button>
        </Box>
      </Box>
    </form>
  )
}

