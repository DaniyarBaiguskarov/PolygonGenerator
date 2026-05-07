import './assets/main.scss'
import { PolygonsCanvas } from './components/PolygonCanvas.js'
import { CustomButton } from './components/CustomButton.js'
import { InfoPanel } from './components/InfoPanel.js'


customElements.define('polygon-canvas', PolygonsCanvas)
customElements.define('custom-button', CustomButton)
customElements.define('info-panel', InfoPanel)
