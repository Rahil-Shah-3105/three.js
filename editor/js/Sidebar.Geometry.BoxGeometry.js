import * as THREE from 'three';
const logger = console;

import { UIDiv, UIRow, UIText, UINumber, UIInteger } from './libs/ui.js';

import { SetGeometryCommand } from './commands/SetGeometryCommand.js';

function GeometryParametersPanel( editor, object ) {
logger.debug(`>>> Entering GeometryParametersPanel(editor=${editor},object=${object})`);

	const strings = editor.strings;
	const signals = editor.signals;

	const container = new UIDiv();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): container → ${container}`);

	const geometry = object.geometry;
	const parameters = geometry.parameters;

	// width

	const widthRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): widthRow → ${widthRow}`);
	const width = new UINumber().setPrecision( 3 ).setValue( parameters.width ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): width → ${width}`);

	widthRow.add( new UIText( strings.getKey( 'sidebar/geometry/box_geometry/width' ) ).setClass( 'Label' ) );
	widthRow.add( width );

	container.add( widthRow );

	// height

	const heightRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): heightRow → ${heightRow}`);
	const height = new UINumber().setPrecision( 3 ).setValue( parameters.height ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): height → ${height}`);

	heightRow.add( new UIText( strings.getKey( 'sidebar/geometry/box_geometry/height' ) ).setClass( 'Label' ) );
	heightRow.add( height );

	container.add( heightRow );

	// depth

	const depthRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): depthRow → ${depthRow}`);
	const depth = new UINumber().setPrecision( 3 ).setValue( parameters.depth ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): depth → ${depth}`);

	depthRow.add( new UIText( strings.getKey( 'sidebar/geometry/box_geometry/depth' ) ).setClass( 'Label' ) );
	depthRow.add( depth );

	container.add( depthRow );

	// widthSegments

	const widthSegmentsRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): widthSegmentsRow → ${widthSegmentsRow}`);
	const widthSegments = new UIInteger( parameters.widthSegments ).setRange( 1, Infinity ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): widthSegments → ${widthSegments}`);

	widthSegmentsRow.add( new UIText( strings.getKey( 'sidebar/geometry/box_geometry/widthseg' ) ).setClass( 'Label' ) );
	widthSegmentsRow.add( widthSegments );

	container.add( widthSegmentsRow );

	// heightSegments

	const heightSegmentsRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): heightSegmentsRow → ${heightSegmentsRow}`);
	const heightSegments = new UIInteger( parameters.heightSegments ).setRange( 1, Infinity ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): heightSegments → ${heightSegments}`);

	heightSegmentsRow.add( new UIText( strings.getKey( 'sidebar/geometry/box_geometry/heightseg' ) ).setClass( 'Label' ) );
	heightSegmentsRow.add( heightSegments );

	container.add( heightSegmentsRow );

	// depthSegments

	const depthSegmentsRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): depthSegmentsRow → ${depthSegmentsRow}`);
	const depthSegments = new UIInteger( parameters.depthSegments ).setRange( 1, Infinity ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): depthSegments → ${depthSegments}`);

	depthSegmentsRow.add( new UIText( strings.getKey( 'sidebar/geometry/box_geometry/depthseg' ) ).setClass( 'Label' ) );
	depthSegmentsRow.add( depthSegments );

	container.add( depthSegmentsRow );

	logger.debug(`<<< Exiting GeometryParametersPanel(editor=${editor},object=${object})`);
	//

	function refreshUI() {
	logger.debug('>>> Entering refreshUI()');

		const parameters = object.geometry.parameters;

		width.setValue( parameters.width );
		height.setValue( parameters.height );
		depth.setValue( parameters.depth );
		widthSegments.setValue( parameters.widthSegments );
		heightSegments.setValue( parameters.heightSegments );
		depthSegments.setValue( parameters.depthSegments );

	logger.debug('<<< Exiting refreshUI()');
	}

	signals.geometryChanged.add( function ( mesh ) {
	logger.debug(`>>> Entering add(mesh=${mesh})`);

		if ( mesh === object ) {

			refreshUI();

		}

	} );

	//

	function update() {
	logger.debug('>>> Entering update()');

		editor.execute( new SetGeometryCommand( editor, object, new THREE.BoxGeometry(
			width.getValue(),
			height.getValue(),
			depth.getValue(),
			widthSegments.getValue(),
			heightSegments.getValue(),
			depthSegments.getValue()
		) ) );

	logger.debug('<<< Exiting update()');
	}

	logger.debug(`<<< Exiting add(mesh=${mesh})`);
	return container;

}

export { GeometryParametersPanel };
