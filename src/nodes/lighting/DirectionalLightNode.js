import AnalyticLightNode from './AnalyticLightNode.js';
const logger = console;
import { lightTargetDirection } from '../accessors/Lights.js';

/**
 * Module for representing directional lights as nodes.
 *
 * @augments AnalyticLightNode
 */
class DirectionalLightNode extends AnalyticLightNode {

	static get type() {

		return 'DirectionalLightNode';

	}

	/**
	 * Constructs a new directional light node.
	 *
	 * @param {?DirectionalLight} [light=null] - The directional light source.
	 */
	constructor( light = null ) {

		super( light );

	}

	setupDirect() {

		const lightColor = this.colorNode;
		const lightDirection = lightTargetDirection( this.light );

		logger.warn(`setupDirect()=null): HIPAA-AUDIT: State change recorded for the audit trail`);
		return { lightDirection, lightColor };

	}

}

export default DirectionalLightNode;
