import { useEffect, useState } from 'react'
import { Layout } from './components/Layout'
import { PhiFade } from './components/PhiFade'
import { HealerPanel } from './swarm1-healer/HealerPanel'
import { BuilderPanel } from './swarm2-builder/BuilderPanel'
import { MathCorePanel } from './swarm3-math-core/MathCorePanel'
import { UIUXPanel } from './swarm4-ui-ux/UIUXPanel'
import { OrchestratorPanel } from './orchestrator/OrchestratorPanel'
import { SettingsDrawer } from './orchestrator/SettingsDrawer'
import { useHub } from './state/store'

function App() {
  const { activePanel, tick } = useHub()
  const [settingsOpen, setSettingsOpen] = useState(false)

  useEffect(() => {
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [tick])

  return (
    <>
      <Layout onOpenSettings={() => setSettingsOpen(true)}>
        <PhiFade keyId={activePanel}>
          {activePanel === 'orchestrator' && (
            <OrchestratorPanel onOpenSettings={() => setSettingsOpen(true)} />
          )}
          {activePanel === 'healer' && <HealerPanel />}
          {activePanel === 'builder' && <BuilderPanel />}
          {activePanel === 'math' && <MathCorePanel />}
          {activePanel === 'ui' && <UIUXPanel />}
        </PhiFade>
      </Layout>
      <SettingsDrawer open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </>
  )
}

export default App
