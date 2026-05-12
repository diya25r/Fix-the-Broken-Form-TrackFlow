import { useState } from 'react'
import { submitBugReport } from './api.js'

const EMPTY_FORM = {
  title: '',
  severity: '',
  description: '',
  stepsCount: '',
}

const validate = (data) => {
  const errs = {}

  if (!data.title.trim()) {
    errs.title = 'Bug title is required.'
  }

  if (!data.severity) {
    errs.severity = 'Please select a severity level.'
  }

  if (!data.description.trim()) {
    errs.description = 'Description is required.'
  }

  if (!String(data.stepsCount).trim()) {
    errs.stepsCount = 'Number of steps is required.'
  } else {
    const stepsValue = Number(data.stepsCount)
    if (Number.isNaN(stepsValue) || stepsValue < 1) {
      errs.stepsCount = 'Steps count must be 1 or more.'
    }
  }

  return errs
}

function App() {
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [serverError, setServerError] = useState('')
  const [successId, setSuccessId] = useState('')

  const clearFieldError = (field) => {
    setErrors((prev) => {
      if (!prev[field]) return prev
      const next = { ...prev }
      delete next[field]
      return next
    })
  }

  const handleChange = (event) => {
    const { name, value } = event.target

    setForm((prev) => ({
      ...prev,
      [name]: name === 'stepsCount' ? value : value,
    }))

    clearFieldError(name)
    setServerError('')
    setSuccessId('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const validationErrors = validate(form)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setLoading(true)
    setErrors({})
    setServerError('')
    setSuccessId('')

    try {
      const payload = {
        ...form,
        stepsCount: Number(form.stepsCount),
      }

      const result = await submitBugReport(payload)
      setSuccessId(result.id)
      setForm(EMPTY_FORM)
    } catch (error) {
      if (error?.field) {
        setErrors({ [error.field]: error.message })
      } else {
        setServerError(error?.message || 'Unable to submit the bug report.')
      }
    } finally {
      setLoading(false)
    }
  }

  const errorStyle = (field) =>
    errors[field]
      ? { borderColor: 'var(--danger)' }
      : undefined

  return (
    <div className="app-wrapper">
      <header className="app-header">
        <p className="badge">TrackFlow</p>
        <h1>Bug report form</h1>
        <p>
          Report bugs that the engineering and QA teams need to triage before the next sprint.
          Required fields must be filled and the submit button disables while the form is sending.
        </p>
      </header>

      <section className="card">
        {serverError && (
          <div
            style={{
              background: 'rgba(247, 95, 95, 0.08)',
              border: '1px solid rgba(247, 95, 95, 0.2)',
              color: 'var(--danger)',
              padding: '16px',
              borderRadius: '12px',
              marginBottom: '20px',
            }}
          >
            {serverError}
          </div>
        )}

        {successId && (
          <div
            style={{
              background: 'rgba(76, 175, 125, 0.12)',
              border: '1px solid rgba(76, 175, 125, 0.2)',
              color: 'var(--success)',
              padding: '16px',
              borderRadius: '12px',
              marginBottom: '20px',
            }}
          >
            Bug report submitted successfully! Reference ID: {successId}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="title">
              Bug title <span className="req">*</span>
            </label>
            <input
              id="title"
              name="title"
              type="text"
              value={form.title}
              onChange={handleChange}
              placeholder="Example: Search results not loading"
              style={errorStyle('title')}
              aria-invalid={Boolean(errors.title)}
            />
            {errors.title && (
              <p style={{ color: 'var(--danger)', fontSize: 12, marginTop: 8 }}>
                {errors.title}
              </p>
            )}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="severity">
                Severity <span className="req">*</span>
              </label>
              <select
                id="severity"
                name="severity"
                value={form.severity}
                onChange={handleChange}
                style={errorStyle('severity')}
                aria-invalid={Boolean(errors.severity)}
              >
                <option value="">Select severity</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
              {errors.severity && (
                <p style={{ color: 'var(--danger)', fontSize: 12, marginTop: 8 }}>
                  {errors.severity}
                </p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="stepsCount">
                No. of Steps <span className="req">*</span>
              </label>
              <input
                id="stepsCount"
                name="stepsCount"
                type="number"
                min="1"
                step="1"
                value={form.stepsCount}
                onChange={handleChange}
                placeholder="e.g. 3"
                style={errorStyle('stepsCount')}
                aria-invalid={Boolean(errors.stepsCount)}
              />
              {errors.stepsCount && (
                <p style={{ color: 'var(--danger)', fontSize: 12, marginTop: 8 }}>
                  {errors.stepsCount}
                </p>
              )}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="description">
              Description <span className="req">*</span>
            </label>
            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe the bug, expected behaviour, and actual behaviour"
              style={errorStyle('description')}
              aria-invalid={Boolean(errors.description)}
            />
            {errors.description && (
              <p style={{ color: 'var(--danger)', fontSize: 12, marginTop: 8 }}>
                {errors.description}
              </p>
            )}
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Submitting…' : 'Submit Bug Report'}
          </button>
        </form>
      </section>
    </div>
  )
}

export default App
