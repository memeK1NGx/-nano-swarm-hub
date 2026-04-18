import { useEffect } from 'react'
import { Layout } from './components/Layout'
import { PhiFade } from './components/PhiFade'
import { HealerPanel } from './swarm1-healer/HealerPanel'
import { BuilderPanel } from './swarm2-builder/BuilderPanel'
import { MathCorePanel } from './swarm3-math-core/MathCorePanel'
import { UIUXPanel } from './swarm4-ui-ux/UIUXPanel'
import { useHub } from './state/store'

function App() {
  const { activeSwarm, tick } = useHub()

  useEffect(() => {
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [tick])

  return (
    <Layout>
      <PhiFade keyId={activeSwarm}>
        {activeSwarm === 'healer' && <HealerPanel />}
        {activeSwarm === 'builder' && <BuilderPanel />}
        {activeSwarm === 'math' && <MathCorePanel />}
        {activeSwarm === 'ui' && <UIUXPanel />}
      </PhiFade>
    </Layout>
  )
}

export default App
