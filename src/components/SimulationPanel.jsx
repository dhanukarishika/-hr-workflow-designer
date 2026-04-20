import styles from './SimulationPanel.module.css'

const TYPE_COLORS = {
  startNode: 'var(--node-start)',
  taskNode: 'var(--node-task)',
  approvalNode: 'var(--node-approval)',
  automatedNode: 'var(--node-auto)',
  endNode: 'var(--node-end)',
}

export default function SimulationPanel({ result, isSimulating, validationError, onRun, onClear }) {
  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <div className={styles.title}>Simulation</div>
        <div className={styles.actions}>
          {result && (
            <button className={styles.clearBtn} onClick={onClear}>
              Clear
            </button>
          )}
          <button
            className={`${styles.runBtn} ${isSimulating ? styles.running : ''}`}
            onClick={onRun}
            disabled={isSimulating}
          >
            {isSimulating ? (
              <>
                <span className={styles.spinner} />
                Running...
              </>
            ) : (
              <>▶ Run Workflow</>
            )}
          </button>
        </div>
      </div>

      {/* Validation error */}
      {validationError && (
        <div className={styles.errorBanner}>
          <span className={styles.errorIcon}>⚠</span>
          {validationError}
        </div>
      )}

      {/* Results */}
      {result && (
        <div className={styles.results}>
          {/* Summary */}
          <div className={`${styles.summary} ${result.success ? styles.summarySuccess : styles.summaryError}`}>
            <div className={styles.summaryStatus}>
              {result.success ? '✅ Simulation complete' : '❌ Simulation failed'}
            </div>
            {result.success && (
              <div className={styles.summaryMeta}>
                <span>{result.totalSteps} steps executed</span>
                {result.disconnectedNodes?.length > 0 && (
                  <span className={styles.warningText}>
                    ⚠ {result.disconnectedNodes.length} disconnected node(s)
                  </span>
                )}
              </div>
            )}
            {!result.success && (
              <div className={styles.errorDetail}>{result.error}</div>
            )}
          </div>

          {/* Disconnected nodes warning */}
          {result.disconnectedNodes?.length > 0 && (
            <div className={styles.disconnectedWarning}>
              Disconnected: {result.disconnectedNodes.join(', ')}
            </div>
          )}

          {/* Step log */}
          {result.steps?.length > 0 && (
            <div className={styles.stepLog}>
              {result.steps.map(step => (
                <div key={step.step} className={styles.step}>
                  <div
                    className={styles.stepDot}
                    style={{ background: TYPE_COLORS[step.nodeType] || 'var(--text-muted)' }}
                  />
                  <div className={styles.stepContent}>
                    <div className={styles.stepHeader}>
                      <span className={styles.stepNum}>#{step.step}</span>
                      <span className={styles.stepLabel}>{step.label}</span>
                      <span
                        className={styles.stepType}
                        style={{ color: TYPE_COLORS[step.nodeType] }}
                      >
                        {step.nodeType?.replace('Node', '')}
                      </span>
                    </div>
                    <div className={styles.stepMessage}>{step.message}</div>
                    <div className={styles.stepTime}>
                      {new Date(step.timestamp).toLocaleTimeString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Empty state */}
      {!result && !isSimulating && !validationError && (
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>▶</div>
          <div className={styles.emptyText}>Click "Run Workflow" to simulate execution</div>
        </div>
      )}
    </div>
  )
}
