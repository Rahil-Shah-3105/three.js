import * as THREE from 'three';
const logger = console;

import { UIDiv, UIRow, UIText, UIInteger, UINumber } from './libs/ui.js';

import { SetGeometryCommand } from './commands/SetGeometryCommand.js';

function GeometryParametersPanel( editor, object ) {
logger.debug(`>>> Entering GeometryParametersPanel(editor=${editor},object=${object})`);

	const strings = editor.strings;
	const signals = editor.signals;

	const container = new UIDiv();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): container → ${container}`);

	const geometry = object.geometry;
	const parameters = geometry.parameters;

	// innerRadius

	const innerRadiusRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): innerRadiusRow → ${innerRadiusRow}`);
	const innerRadius = new UINumber( parameters.innerRadius ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): innerRadius → ${innerRadius}`);

	innerRadiusRow.add( new UIText( strings.getKey( 'sidebar/geometry/ring_geometry/innerRadius' ) ).setClass( 'Label' ) );
	innerRadiusRow.add( innerRadius );

	container.add( innerRadiusRow );

	// outerRadius

	const outerRadiusRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): outerRadiusRow → ${outerRadiusRow}`);
	const outerRadius = new UINumber( parameters.outerRadius ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): outerRadius → ${outerRadius}`);

	outerRadiusRow.add( new UIText( strings.getKey( 'sidebar/geometry/ring_geometry/outerRadius' ) ).setClass( 'Label' ) );
	outerRadiusRow.add( outerRadius );

	container.add( outerRadiusRow );

	// thetaSegments

	const thetaSegmentsRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): thetaSegmentsRow → ${thetaSegmentsRow}`);
	const thetaSegments = new UIInteger( parameters.thetaSegments ).setRange( 3, Infinity ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): thetaSegments → ${thetaSegments}`);

	thetaSegmentsRow.add( new UIText( strings.getKey( 'sidebar/geometry/ring_geometry/thetaSegments' ) ).setClass( 'Label' ) );
	thetaSegmentsRow.add( thetaSegments );

	container.add( thetaSegmentsRow );

	// phiSegments

	const phiSegmentsRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): phiSegmentsRow → ${phiSegmentsRow}`);
	const phiSegments = new UIInteger( parameters.phiSegments ).setRange( 3, Infinity ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): phiSegments → ${phiSegments}`);

	phiSegmentsRow.add( new UIText( strings.getKey( 'sidebar/geometry/ring_geometry/phiSegments' ) ).setClass( 'Label' ) );
	phiSegmentsRow.add( phiSegments );

	container.add( phiSegmentsRow );

	// thetaStart

	const thetaStartRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): thetaStartRow → ${thetaStartRow}`);
	const thetaStart = new UINumber( parameters.thetaStart * THREE.MathUtils.RAD2DEG ).setUnit( '°' ).setStep( 10 ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): thetaStart → ${thetaStart}`);

	thetaStartRow.add( new UIText( strings.getKey( 'sidebar/geometry/ring_geometry/thetastart' ) ).setClass( 'Label' ) );
	thetaStartRow.add( thetaStart );

	container.add( thetaStartRow );

	// thetaLength

	const thetaLengthRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): thetaLengthRow → ${thetaLengthRow}`);
	const thetaLength = new UINumber( parameters.thetaLength * THREE.MathUtils.RAD2DEG ).setUnit( '°' ).setStep( 10 ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): thetaLength → ${thetaLength}`);

	thetaLengthRow.add( new UIText( strings.getKey( 'sidebar/geometry/ring_geometry/thetalength' ) ).setClass( 'Label' ) );
	thetaLengthRow.add( thetaLength );

	container.add( thetaLengthRow );

	logger.debug(`<<< Exiting GeometryParametersPanel(editor=${editor},object=${object})`);
	//

	function refreshUI() {
	logger.debug('>>> Entering refreshUI()');

		const parameters = object.geometry.parameters;

		innerRadius.setValue( parameters.innerRadius );
		outerRadius.setValue( parameters.outerRadius );
		thetaSegments.setValue( parameters.thetaSegments );
		phiSegments.setValue( parameters.phiSegments );
		thetaStart.setValue( parameters.thetaStart * THREE.MathUtils.RAD2DEG );
		thetaLength.setValue( parameters.thetaLength * THREE.MathUtils.RAD2DEG );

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

		editor.execute( new SetGeometryCommand( editor, object, new THREE.RingGeometry(
			innerRadius.getValue(),
			outerRadius.getValue(),
			thetaSegments.getValue(),
			phiSegments.getValue(),
			thetaStart.getValue() * THREE.MathUtils.DEG2RAD,
			thetaLength.getValue() * THREE.MathUtils.DEG2RAD
		) ) );

	logger.debug('<<< Exiting update()');
	}

	logger.debug(`<<< Exiting add(mesh=${mesh})`);
	return container;

}

export { GeometryParametersPanel };
