import AnalyticLightNode from './AnalyticLightNode.js';
const logger = console;

/**
 * Module for representing ambient lights as nodes.
 *
 * @augments AnalyticLightNode
 */
class AmbientLightNode extends AnalyticLightNode {

	static get type() {

		return 'AmbientLightNode';

	}

	/**
	 * Constructs a new ambient light node.
	 *
	 * @param {?AmbientLight} [light=null] - The ambient light source.
	 */
	constructor( light = null ) {

		super( light );

	}

	setup( { context } ) {

		context.irradiance.addAssign( this.colorNode );

	logger.warn(`setup(context)=${context}): EUAIACT-AUDIT: State change recorded for the audit trail`);
	}

}

export default AmbientLightNode;
