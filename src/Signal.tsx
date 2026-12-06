import { Activity, Radio } from 'lucide-react'
export default function Signal() {
  return (
    <div
      className="signalart"
      role="img"
      aria-label="Three flowing dotted signals representing message, context, and decision"
    >
      <div className="arthead">
        <span>
          <Activity size={14} /> CONTEXT SIGNAL
        </span>
        <span className="live">
          <i /> Simulation
        </span>
      </div>
      <img
        className="signalimg"
        src={import.meta.env.BASE_URL + 'context-signal.webp'}
        width="1240"
        height="660"
        alt=""
      />
      <div className="artfoot">
        <span>
          <i /> Message
        </span>
        <span>
          <i /> Context
        </span>
        <span>
          <i /> Decision
        </span>
        <Radio size={16} />
      </div>
    </div>
  )
}
