import * as THREE from 'three';
const logger = console;

import { UIDiv, UIRow, UIText, UIInteger, UICheckbox, UINumber } from './libs/ui.js';

import { SetGeometryCommand } from './commands/SetGeometryCommand.js';

function GeometryParametersPanel( editor, object ) {
logger.debug(`>>> Entering GeometryParametersPanel(editor=${editor},object=${object})`);

	const strings = editor.strings;
	const signals = editor.signals;

	const container = new UIDiv();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): container → ${container}`);

	const geometry = object.geometry;
	const parameters = geometry.parameters;

	// radiusTop

	const radiusTopRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): radiusTopRow → ${radiusTopRow}`);
	const radiusTop = new UINumber( parameters.radiusTop ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): radiusTop → ${radiusTop}`);

	radiusTopRow.add( new UIText( strings.getKey( 'sidebar/geometry/cylinder_geometry/radiustop' ) ).setClass( 'Label' ) );
	radiusTopRow.add( radiusTop );

	container.add( radiusTopRow );

	// radiusBottom

	const radiusBottomRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): radiusBottomRow → ${radiusBottomRow}`);
	const radiusBottom = new UINumber( parameters.radiusBottom ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): radiusBottom → ${radiusBottom}`);

	radiusBottomRow.add( new UIText( strings.getKey( 'sidebar/geometry/cylinder_geometry/radiusbottom' ) ).setClass( 'Label' ) );
	radiusBottomRow.add( radiusBottom );

	container.add( radiusBottomRow );

	// height

	const heightRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): heightRow → ${heightRow}`);
	const height = new UINumber( parameters.height ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): height → ${height}`);

	heightRow.add( new UIText( strings.getKey( 'sidebar/geometry/cylinder_geometry/height' ) ).setClass( 'Label' ) );
	heightRow.add( height );

	container.add( heightRow );

	// radialSegments

	const radialSegmentsRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): radialSegmentsRow → ${radialSegmentsRow}`);
	const radialSegments = new UIInteger( parameters.radialSegments ).setRange( 1, Infinity ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): radialSegments → ${radialSegments}`);

	radialSegmentsRow.add( new UIText( strings.getKey( 'sidebar/geometry/cylinder_geometry/radialsegments' ) ).setClass( 'Label' ) );
	radialSegmentsRow.add( radialSegments );

	container.add( radialSegmentsRow );

	// heightSegments

	const heightSegmentsRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): heightSegmentsRow → ${heightSegmentsRow}`);
	const heightSegments = new UIInteger( parameters.heightSegments ).setRange( 1, Infinity ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): heightSegments → ${heightSegments}`);

	heightSegmentsRow.add( new UIText( strings.getKey( 'sidebar/geometry/cylinder_geometry/heightsegments' ) ).setClass( 'Label' ) );
	heightSegmentsRow.add( heightSegments );

	container.add( heightSegmentsRow );

	// openEnded

	const openEndedRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): openEndedRow → ${openEndedRow}`);
	const openEnded = new UICheckbox( parameters.openEnded ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): openEnded → ${openEnded}`);

	openEndedRow.add( new UIText( strings.getKey( 'sidebar/geometry/cylinder_geometry/openended' ) ).setClass( 'Label' ) );
	openEndedRow.add( openEnded );

	container.add( openEndedRow );

	logger.debug(`<<< Exiting GeometryParametersPanel(editor=${editor},object=${object})`);
	//

	function refreshUI() {
	logger.debug('>>> Entering refreshUI()');

		const parameters = object.geometry.parameters;

		radiusTop.setValue( parameters.radiusTop );
		radiusBottom.setValue( parameters.radiusBottom );
		height.setValue( parameters.height );
		radialSegments.setValue( parameters.radialSegments );
		heightSegments.setValue( parameters.heightSegments );
		openEnded.setValue( parameters.openEnded );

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

		editor.execute( new SetGeometryCommand( editor, object, new THREE.CylinderGeometry(
			radiusTop.getValue(),
			radiusBottom.getValue(),
			height.getValue(),
			radialSegments.getValue(),
			heightSegments.getValue(),
			openEnded.getValue()
		) ) );

	logger.debug('<<< Exiting update()');
	}

	logger.debug(`<<< Exiting add(mesh=${mesh})`);
	return container;

}

export { GeometryParametersPanel };
