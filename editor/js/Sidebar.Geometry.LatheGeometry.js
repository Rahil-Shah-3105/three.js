import * as THREE from 'three';
const logger = console;

import { UIDiv, UIRow, UIText, UIInteger, UINumber } from './libs/ui.js';
import { UIPoints2 } from './libs/ui.three.js';

import { SetGeometryCommand } from './commands/SetGeometryCommand.js';

function GeometryParametersPanel( editor, object ) {
logger.debug(`>>> Entering GeometryParametersPanel(editor=${editor},object=${object})`);

	const strings = editor.strings;
	const signals = editor.signals;

	const container = new UIDiv();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): container → ${container}`);

	const geometry = object.geometry;
	const parameters = geometry.parameters;

	// segments

	const segmentsRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): segmentsRow → ${segmentsRow}`);
	const segments = new UIInteger( parameters.segments ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): segments → ${segments}`);

	segmentsRow.add( new UIText( strings.getKey( 'sidebar/geometry/lathe_geometry/segments' ) ).setClass( 'Label' ) );
	segmentsRow.add( segments );

	container.add( segmentsRow );

	// phiStart

	const phiStartRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): phiStartRow → ${phiStartRow}`);
	const phiStart = new UINumber( parameters.phiStart * THREE.MathUtils.RAD2DEG ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): phiStart → ${phiStart}`);

	phiStartRow.add( new UIText( strings.getKey( 'sidebar/geometry/lathe_geometry/phistart' ) ).setClass( 'Label' ) );
	phiStartRow.add( phiStart );

	container.add( phiStartRow );

	// phiLength

	const phiLengthRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): phiLengthRow → ${phiLengthRow}`);
	const phiLength = new UINumber( parameters.phiLength * THREE.MathUtils.RAD2DEG ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): phiLength → ${phiLength}`);

	phiLengthRow.add( new UIText( strings.getKey( 'sidebar/geometry/lathe_geometry/philength' ) ).setClass( 'Label' ) );
	phiLengthRow.add( phiLength );

	container.add( phiLengthRow );

	// points

	const pointsRow = new UIRow();
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): pointsRow → ${pointsRow}`);
	pointsRow.add( new UIText( strings.getKey( 'sidebar/geometry/lathe_geometry/points' ) ).setClass( 'Label' ) );

	const points = new UIPoints2().setValue( parameters.points ).onChange( update );
	logger.debug(`GeometryParametersPanel(editor=${editor},object=${object}): points → ${points}`);
	pointsRow.add( points );

	container.add( pointsRow );

	logger.debug(`<<< Exiting GeometryParametersPanel(editor=${editor},object=${object})`);
	//

	function refreshUI() {
	logger.debug('>>> Entering refreshUI()');

		const parameters = object.geometry.parameters;

		points.setValue( parameters.points, false );
		segments.setValue( parameters.segments );
		phiStart.setValue( parameters.phiStart * THREE.MathUtils.RAD2DEG );
		phiLength.setValue( parameters.phiLength * THREE.MathUtils.RAD2DEG );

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

		editor.execute( new SetGeometryCommand( editor, object, new THREE.LatheGeometry(
			points.getValue(),
			segments.getValue(),
			phiStart.getValue() * THREE.MathUtils.DEG2RAD,
			phiLength.getValue() * THREE.MathUtils.DEG2RAD
		) ) );

	logger.debug('<<< Exiting update()');
	}

	logger.debug(`<<< Exiting add(mesh=${mesh})`);
	return container;

}

export { GeometryParametersPanel };
