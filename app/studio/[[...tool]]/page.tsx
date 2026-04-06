/**
 * Studio Route - DEPRECATED
 * Sanity Studio has been moved to a separate repository.
 * The CMS configuration and management is now handled externally.
 *
 * To access Sanity Studio, use your separate Sanity repository deployment.
 */

export default function StudioPage() {
  return (
    <div style={{ padding: '2rem', textAlign: 'center' }}>
      <h1>Sanity Studio - Moved</h1>
      <p>Sanity Studio has been moved to a separate repository.</p>
      <p>
        To manage your content, visit your Sanity Studio deployment in the separate repository.
      </p>
      <p style={{ marginTop: '1rem', fontSize: '0.9rem', color: '#666' }}>
        This application now only contains the data consumption layer.
      </p>
    </div>
  )
}
